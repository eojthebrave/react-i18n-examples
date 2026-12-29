// A plain Node server in front of Next 9. Nothing here knows about languages:
// the language is chosen in pages/_app.js and pages/_document.js, which get
// Node's own request and response objects from Next.
//
// Using another server (Express, hapi, ...)? Keep handing Node's raw request
// and response to Next, as that server's Next adapter already does. On hapi
// those are request.raw.req and request.raw.res. The two functions that read
// and write them are resolveLang() and saveLangCookie() in lib/lang.js; they
// need nothing else from the server.
const http = require('http');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '5410', 10);

const app = next({ dev, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(
  () => {
    const server = http.createServer((req, res) => handle(req, res));
    server.listen(port, '127.0.0.1', () => {
      console.log(`> Ready on http://127.0.0.1:${port}`);
    });
    const stop = () => server.close(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
  },
  err => {
    console.error(err);
    process.exit(1);
  }
);
