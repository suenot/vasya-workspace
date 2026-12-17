// Static server for the built VasyaApp web UI. Loopback only, SPA fallback.
// Usage: bun serve-web.ts <dist-dir> [port]
import { join, normalize } from 'node:path';

const root = normalize(process.argv[2] ?? './dist');
const port = Number(process.argv[3] ?? 8791);
// The API next to this UI. The page asks GET /local-config for them, so nobody pastes a token.
const localToken = process.env.VASYA_LOCAL_TOKEN ?? '';
const apiUrl = process.env.VASYA_API_URL ?? 'http://127.0.0.1:8790';
const ownHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);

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
