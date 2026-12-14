// Serves the web export (dist/) with the headers expo-sqlite needs on web
// (SharedArrayBuffer only exists on "cross-origin isolated" pages).
// Usage: npx expo export --platform web && node scripts/serve-web.mjs
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'dist');
const port = Number(process.env.PORT ?? 8082);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.css': 'text/css',
};

createServer(async (req, res) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname))
    .replace(/^(\.\.[/\\])+/, '');
  for (const candidate of [path, 'index.html']) {
    try {
      const body = await readFile(join(root, candidate));
      res.writeHead(200, { 'Content-Type': types[extname(candidate)] ?? 'application/octet-stream' });
      return res.end(body);
    } catch {
      // Not a file: single-page app, fall back to index.html for client-side routes.
    }
  }
  res.writeHead(404).end('Not found');
}).listen(port, () => console.log(`Web build on http://localhost:${port}/`));
