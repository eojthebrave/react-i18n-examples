// A tiny static server for trying the built app. It behaves like most static
// hosts set up for single-page apps: files come from dist/, and any path that
// is not a file gets index.html with status 200.
//
// Like the app's own server in the Next 9 example, it knows nothing about
// languages. Every visitor gets the same files; the script chooses the
// language after it loads (src/lang.ts). It is here only so the example can
// be run and tested, and is not something to copy into an app.
//   npm run build && PORT=5421 node serve.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const PORT = Number(process.env.PORT || 5421);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

const isFile = async (p) => {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
};

createServer(async (req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(ROOT, normalize(urlPath));
  if (!file.startsWith(ROOT) || !(await isFile(file))) {
    file = join(ROOT, 'index.html');
  }
  const body = await readFile(file);
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`serving dist/ on http://127.0.0.1:${PORT}`);
});
