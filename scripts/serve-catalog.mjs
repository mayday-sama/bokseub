// Serves catalog/ on http://localhost:8787 so the "Get more decks" screen can be
// tried before the files are on GitHub. Set EXPO_PUBLIC_CATALOG_URL to that address.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'catalog');
const port = Number(process.env.PORT ?? 8787);

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  const path = normalize(new URL(req.url ?? '/', 'http://localhost').pathname).replace(/^(\.\.[/\\])+/, '');
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Catalog on http://localhost:${port}/`));
