// OPTIONAL. Replaces server.js for path prefixes: a plain Node server that
// renders /es/about with the page at /about.
//
// The default server (../standalone-next9/server.js) has no language code in
// it at all. This one has to know the languages, because Next 9 only has a
// page at /about. A request for /es/about must be answered by that page,
// while the address the app sees keeps its prefix so the app can read the
// language from it. If your app sits behind another server, this routing has
// to be written again for that server.
const http = require('http');
const { parse } = require('url');
const next = require('next');

// Keep in step with SUPPORTED_LANGS minus DEFAULT_LANG in lib/config.js.
// (That file is an ES module for the Next bundle; this one is CommonJS.)
const PREFIXED_LANGS = ['es', 'ru'];

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '5410', 10);

const app = next({ dev, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    const match = parsedUrl.pathname.match(/^\/([^/]+)(\/.*)?$/);

    if (match && PREFIXED_LANGS.includes(match[1])) {
      // Render the page found at the rest of the path. req.url is left
      // alone, so Next's asPath keeps the prefix and resolveLang() reads it.
      return app.render(req, res, match[2] || '/', parsedUrl.query);
    }

    // Everything else, including /_next/ files and unknown prefixes such as
    // /zz/about, which Next answers with its "not found" page.
    return handle(req, res, parsedUrl);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`> Ready on http://127.0.0.1:${port}`);
  });
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
});
