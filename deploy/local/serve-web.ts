// Static server for the built VasyaApp web UI. Loopback only, SPA fallback.
// Usage: bun serve-web.ts <dist-dir> [port]
import { join, normalize } from 'node:path';

const root = normalize(process.argv[2] ?? './dist');
const port = Number(process.argv[3] ?? 8791);

Bun.serve({
  hostname: '127.0.0.1',
  port,
  async fetch(req) {
    const { pathname } = new URL(req.url);
    const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
    const target = join(root, rel);
    if (!target.startsWith(root)) return new Response('forbidden', { status: 403 });
    const file = Bun.file(target);
    if (rel !== '/' && (await file.exists())) return new Response(file);
    return new Response(Bun.file(join(root, 'index.html')));
  },
});
console.log(`vasyaapp web on http://127.0.0.1:${port} serving ${root}`);
