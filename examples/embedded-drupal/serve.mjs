// A tiny static server for the test pages: serves this folder as it is.
// It stands in for the CMS so the example can be run and tested without
// one, and is not something to copy into an app.
//   npm run build && PORT=5431 node serve.mjs
//   then open http://127.0.0.1:5431/test-pages/es.html
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 5431);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

createServer(async (req, res) => {
  const file = join(ROOT, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  try {
    if (!file.startsWith(ROOT) || !/^\/(dist|test-pages)\//.test(req.url)) throw new Error('not served');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`serving on http://127.0.0.1:${PORT}/test-pages/en.html`);
});
