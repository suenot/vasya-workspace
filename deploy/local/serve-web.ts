// Static server for the built VasyaApp web UI. Loopback only, SPA fallback.
// Usage: bun serve-web.ts <dist-dir> [port]
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, normalize } from 'node:path';

const root = normalize(process.argv[2] ?? './dist');
const port = Number(process.argv[3] ?? 8791);
// The API next to this UI. The page asks GET /local-config for them, so nobody pastes a token.
const localToken = process.env.VASYA_LOCAL_TOKEN ?? '';
const apiUrl = process.env.VASYA_API_URL ?? 'http://127.0.0.1:8790';
const ownHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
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

Bun.serve({
  hostname: '127.0.0.1',
  port,
  async fetch(req) {
    const { pathname } = new URL(req.url);
    if (pathname === '/local-config') {
      // Only this UI may read the token: no CORS headers (another site cannot read the answer),
      // the loopback Host (a DNS-rebinding page arrives with its own host name) and a same-origin fetch.
      const site = req.headers.get('sec-fetch-site');
      if (!localToken || !ownHosts.has(req.headers.get('host') ?? '') || (site !== null && site !== 'same-origin')) {
        return new Response('not found', { status: 404 });
      }
      return Response.json({ baseUrl: apiUrl, token: localToken }, { headers: { 'cache-control': 'no-store' } });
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
  },
});
console.log(`vasyaapp web on http://127.0.0.1:${port} serving ${root}`);
