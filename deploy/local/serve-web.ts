// Static server for the built VasyaApp web UI. Loopback only, SPA fallback.
// Usage: bun serve-web.ts <dist-dir> [port]
// With a certificate from local-cert.sh it also serves https://<name>.local (local-name.py brings port 443 here).
import type { Server, ServerWebSocket } from 'bun';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, normalize } from 'node:path';

const root = normalize(process.argv[2] ?? './dist');
const port = Number(process.argv[3] ?? 8791);
// The API next to this UI. The page asks GET /local-config for them, so nobody pastes a token.
const localToken = process.env.VASYA_LOCAL_TOKEN ?? '';
const apiUrl = process.env.VASYA_API_URL ?? 'http://127.0.0.1:8790';
const agentUrl = process.env.VASYA_AGENT_URL ?? 'http://127.0.0.1:8792';
const ownHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);

// The named address: the page and the API on one origin, vasya-agent on a port of its own. A browser opens at most
// six connections to one origin, and every window keeps an event stream open to each of the two services.
const TLS_PAGE_PORT = 8795;
const TLS_AGENT_PORT = 8796; // vasyaapp src/agent/client.ts names this port too
const tlsDir = process.env.VASYA_TLS_DIR ?? join(homedir(), '.vasya-web/tls');
const localName = existsSync(join(tlsDir, 'name')) ? readFileSync(join(tlsDir, 'name'), 'utf8').trim() : '';
const namedOrigin = `https://${localName}`;
if (localName) ownHosts.add(localName);
// The instance's own extensions (vasyaapp docs/extensions.md), kept outside the build so an update
// does not remove them: browser files at /extensions/, and /ext/<name>/* proxied to the loopback
// backend that extensions/backends.json names ({"<name>": "http://127.0.0.1:<port>"}).
const extDir = normalize(process.env.VASYA_EXTENSIONS_DIR ?? join(homedir(), '.vasya-web/extensions'));
const LOOPBACK = /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/;

/** The backends file, read on each call so a new extension needs no restart; loopback URLs only. */
function extBackend(name: string): string | null {
  try {
    const url = (JSON.parse(readFileSync(join(extDir, 'backends.json'), 'utf8')) as Record<string, unknown>)[name];
    return typeof url === 'string' && LOOPBACK.test(url) ? url : null;
  } catch {
    return null;
  }
}

/**
 * Pins, folders and other view settings live in the browser, per address. Opening /move on the 127.0.0.1 address
 * hands them to this process, and the same page on the named address takes them, once. The API token is not among them.
 * /move?new, used by the Install button, keeps the settings the named address already has.
 */
const NOT_MOVED = ['vasya-server-config']; // vasyaapp src/transport/http.ts
let moving: string | null = null;
const moveHtml = `<!doctype html><meta charset="utf-8"><title>Vasyapp</title><script>
(async () => {
  const next = ${JSON.stringify(namedOrigin)};
  if (location.origin !== next) {
    const all = { ...localStorage };
    for (const key of ${JSON.stringify(NOT_MOVED)}) delete all[key];
    await fetch('/move', { method: 'POST', body: JSON.stringify(all) });
    location.replace(next + '/move' + location.search);
  } else {
    const res = await fetch('/move?take');
    const keep = location.search === '?new';
    if (res.ok) for (const [key, value] of Object.entries(await res.json())) if (!keep || localStorage.getItem(key) === null) localStorage.setItem(key, value);
    location.replace('/');
  }
})();
</script>`;

async function move(req: Request): Promise<Response> {
  const site = req.headers.get('sec-fetch-site');
  if (!localName || !ownHosts.has(req.headers.get('host') ?? '')) return new Response('not found', { status: 404 });
  const take = new URL(req.url).search === '?take';
  if (req.method === 'GET' && !take) return new Response(moveHtml, { headers: { 'content-type': 'text/html', 'cache-control': 'no-store' } });
  if (site !== 'same-origin') return new Response('forbidden', { status: 403 });
  if (req.method === 'POST') {
    moving = await req.text();
    return new Response(null, { status: 204 });
  }
  const settings = moving;
  moving = null;
  return settings === null ? new Response('nothing to move', { status: 404 }) : new Response(settings, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

/**
 * Whether browsers on this Mac trust the certificate, and the way to make them: local-cert.sh, where macOS shows its
 * own password window. The page asks for it from its Install button (vasyaapp src/services/installApp.ts).
 */
const certScript = join(import.meta.dir, 'local-cert.sh');
const certFile = join(tlsDir, 'cert.pem');
let asking = false;

async function trusted(): Promise<boolean> {
  const ok = async (...cmd: string[]) => (await Bun.spawn(cmd, { stdout: 'ignore', stderr: 'ignore' }).exited) === 0;
  // The last 30 days count as untrusted: local-cert.sh makes a new certificate then.
  return (await ok('/usr/bin/openssl', 'x509', '-in', certFile, '-noout', '-checkend', '2592000'))
    && (await ok('/usr/bin/security', 'verify-cert', '-c', certFile, '-p', 'ssl', '-s', localName));
}

async function askForTrust(): Promise<void> {
  try {
    const before = readFileSync(certFile, 'utf8');
    await Bun.spawn(['/bin/bash', certScript, localName], { stdout: 'inherit', stderr: 'inherit' }).exited;
    // A renewed certificate is read at start only; launchd starts this process again.
    if (readFileSync(certFile, 'utf8') !== before) process.exit(0);
  } finally {
    asking = false;
  }
}

async function appInstall(req: Request): Promise<Response> {
  const site = req.headers.get('sec-fetch-site');
  if (!localName || !existsSync(certScript) || !ownHosts.has(req.headers.get('host') ?? '')) return new Response('not found', { status: 404 });
  // Another site must not be able to open a password window.
  if (site !== 'same-origin') return new Response('forbidden', { status: 403 });
  if (req.method === 'POST') {
    if (!asking) {
      asking = true;
      void askForTrust().catch((e) => console.error('certificate:', e));
    }
    return new Response(null, { status: 202 });
  }
  return Response.json({ url: namedOrigin, trusted: !asking && (await trusted()), asking }, { headers: { 'cache-control': 'no-store' } });
}

interface Relay {
  upstream: WebSocket;
  waiting: (string | Uint8Array)[];
}

/** Only 1000 and 3000-4999 may be sent by an application; the rest are the protocol's own. */
const closeCode = (code: number) => (code === 1000 || (code >= 3000 && code <= 4999) ? code : 1011);

const relay = {
  idleTimeout: 120,
  backpressureLimit: 64 * 1024 * 1024,
  closeOnBackpressureLimit: true,
  open(ws: ServerWebSocket<Relay>) {
    const { upstream } = ws.data;
    upstream.onmessage = (e) => void ws.send(typeof e.data === 'string' ? e.data : new Uint8Array(e.data as ArrayBuffer));
    upstream.onclose = (e) => ws.close(closeCode(e.code), e.reason);
    if (upstream.readyState >= WebSocket.CLOSING) ws.close(1011);
  },
  message(ws: ServerWebSocket<Relay>, data: string | Buffer) {
    const { upstream, waiting } = ws.data;
    if (upstream.readyState === WebSocket.OPEN) upstream.send(data);
    else if (upstream.readyState === WebSocket.CONNECTING) waiting.push(typeof data === 'string' ? data : new Uint8Array(data));
  },
  close(ws: ServerWebSocket<Relay>, code: number) {
    ws.data.upstream.close(closeCode(code));
  },
};

/**
 * Passes a request of the named page to a loopback service. The services know this UI as http://127.0.0.1:<port>,
 * so the browser's own Host and Origin are checked here and replaced with that address.
 */
async function forward(req: Request, server: Server<Relay>, target: string, host: string, sites: string[]): Promise<Response | undefined> {
  const url = new URL(req.url);
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  if (req.headers.get('host') !== host || (origin !== null && origin !== namedOrigin) || (site !== null && !sites.includes(site))) {
    return new Response('forbidden', { status: 403 });
  }
  const webOrigin = `http://127.0.0.1:${port}`;
  if (req.headers.get('upgrade')?.toLowerCase() === 'websocket') {
    if (origin === null) return new Response('forbidden', { status: 403 });
    const protocols = (req.headers.get('sec-websocket-protocol') ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    const upstream = new WebSocket(target.replace(/^http/, 'ws') + url.pathname + url.search, { headers: { origin: webOrigin }, protocols });
    upstream.binaryType = 'arraybuffer';
    const waiting: Relay['waiting'] = [];
    upstream.onopen = () => waiting.splice(0).forEach((m) => upstream.send(m));
    // Bun refuses an empty headers object here, and the terminal socket names no protocol.
    const headers = protocols[0] ? { 'sec-websocket-protocol': protocols[0] } : undefined;
    if (server.upgrade(req, { data: { upstream, waiting }, ...(headers && { headers }) })) return undefined;
    upstream.close();
    return new Response('websocket expected', { status: 400 });
  }
  const headers = new Headers(req.headers);
  for (const h of ['host', 'connection', 'keep-alive', 'upgrade', 'transfer-encoding']) headers.delete(h);
  if (origin !== null) headers.set('origin', webOrigin);
  try {
    const res = await fetch(target + url.pathname + url.search, {
      method: req.method, headers, body: req.body, redirect: 'manual', signal: req.signal,
      decompress: false, timeout: false, // the bytes as they are, and event streams stay open
    } as RequestInit);
    const out = new Headers(res.headers);
    if (out.has('access-control-allow-origin')) out.set('access-control-allow-origin', namedOrigin);
    return new Response(res.body, { status: res.status, headers: out });
  } catch {
    return Response.json({ error: 'the local service is not running' }, { status: 502 });
  }
}

async function page(req: Request): Promise<Response> {
  const { pathname } = new URL(req.url);
  if (pathname === '/move') return move(req);
  if (pathname === '/app-install') return appInstall(req);
  // Where http://<name>.local and the installer lead: never to a certificate warning.
  if (pathname === '/open') {
    return new Response(null, { status: 307, headers: { location: localName && (await trusted()) ? `${namedOrigin}/` : '/', 'cache-control': 'no-store' } });
  }
  if (pathname === '/local-config') {
    // Only this UI may read the token: no CORS headers (another site cannot read the answer),
    // the loopback Host (a DNS-rebinding page arrives with its own host name) and a same-origin fetch.
    const site = req.headers.get('sec-fetch-site');
    if (!localToken || !ownHosts.has(req.headers.get('host') ?? '') || (site !== null && site !== 'same-origin')) {
      return new Response('not found', { status: 404 });
    }
    return Response.json({ baseUrl: req.headers.get('host') === localName ? namedOrigin : apiUrl, token: localToken }, { headers: { 'cache-control': 'no-store' } });
  }
  if (pathname.startsWith('/ext/')) {
    const [, , name, ...rest] = pathname.split('/');
    const backend = /^[a-z0-9-]{1,40}$/.test(name ?? '') ? extBackend(name!) : null;
    if (!backend || !ownHosts.has(req.headers.get('host') ?? '')) return new Response('not found', { status: 404 });
    // The backend checks the same things as this server: its own loopback Host and a same-site caller.
    const headers = new Headers({ host: new URL(backend).host });
    const site = req.headers.get('sec-fetch-site');
    if (site) headers.set('sec-fetch-site', site);
    try {
      const res = await fetch(`${backend}/${rest.join('/')}${new URL(req.url).search}`, { headers, redirect: 'manual' });
      return new Response(res.body, { status: res.status, headers: res.headers });
    } catch {
      return Response.json({ error: 'extension backend is not running' }, { status: 502 });
    }
  }
  if (pathname.startsWith('/extensions/')) {
    const sub = normalize(decodeURIComponent(pathname.slice('/extensions/'.length))).replace(/^(\.\.[/\\])+/, '');
    const path = join(extDir, sub);
    // Browser files only: never an extension's server code, its data or dot files (.git).
    const hidden = sub.split(/[/\\]/).some((part) => part.startsWith('.'));
    if (!path.startsWith(extDir + '/') || hidden || (/\.(ts|json)$/.test(sub) && sub !== 'index.json')) {
      return new Response('not found', { status: 404 });
    }
    const f = Bun.file(path);
    return (await f.exists()) ? new Response(f, { headers: { 'cache-control': 'no-cache' } }) : new Response('not found', { status: 404 });
  }
  const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  const target = join(root, rel);
  if (!target.startsWith(root)) return new Response('forbidden', { status: 403 });
  const file = Bun.file(target);
  // Hashed assets never change; the page itself must be fetched fresh or a new build is not seen.
  if (rel !== '/' && (await file.exists())) {
    return new Response(file, { headers: { 'cache-control': rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' } });
  }
  return new Response(Bun.file(join(root, 'index.html')), { headers: { 'cache-control': 'no-cache' } });
}

Bun.serve({ hostname: '127.0.0.1', port, fetch: page });
if (localName) {
  const tls = { cert: Bun.file(join(tlsDir, 'cert.pem')), key: Bun.file(join(tlsDir, 'key.pem')) };
  // No idle timeout: the event streams are silent for minutes. Media uploads are larger than Bun's default limit.
  const common = { hostname: '127.0.0.1', tls, idleTimeout: 0, maxRequestBodySize: 4 * 1024 ** 3, websocket: relay };
  Bun.serve<Relay>({
    ...common,
    port: TLS_PAGE_PORT,
    fetch: (req, server) => {
      if (req.headers.get('host') !== localName) return new Response('not found', { status: 404 });
      return new URL(req.url).pathname.startsWith('/api/')
        ? forward(req, server, apiUrl, localName, ['same-origin', 'none'])
        : page(req);
    },
  });
  Bun.serve<Relay>({
    ...common,
    port: TLS_AGENT_PORT,
    fetch: (req, server) => forward(req, server, agentUrl, `${localName}:${TLS_AGENT_PORT}`, ['same-site', 'same-origin']),
  });
  console.log(`vasyaapp web on ${namedOrigin}`);
}
console.log(`vasyaapp web on http://127.0.0.1:${port} serving ${root}`);
