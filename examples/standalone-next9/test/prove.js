// Proof for this example: a script that checks the claims the README makes.
//
// It is not part of the approach and an app does not need to copy it. It is
// here so that every statement such as "the cookie beats the browser's
// language" has a line that tests it. Read the check() names below as a
// list of what the example promises.
//
// Two kinds of check:
//   - serverChecks(): plain HTTP requests with chosen headers, no browser.
//     They show what the server sends before any script runs, which is what
//     a screen reader or a search engine gets first.
//   - the browser checks: a real browser clicking through the app, to show
//     the language holds across navigation and the switcher.
//
// Build first, then run:
//   npm run build && node test/prove.js
// Starts server.js on 127.0.0.1 (PORT, default 5411) and stops it at the end.
// Playwright is not a dependency of the example. Point PLAYWRIGHT_MODULE at an
// installed copy, for example /path/to/node_modules/playwright.
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const PORT = process.env.PORT || '5411';
const BASE = `http://127.0.0.1:${PORT}`;

let passed = 0;
let failed = 0;
function check(name, ok, detail) {
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `  [${detail}]` : ''}`);
}

function startServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', [path.join(__dirname, '..', 'server.js')], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PORT, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' },
    });
    proc.stdout.on('data', d => /Ready/.test(String(d)) && resolve(proc));
    proc.stderr.on('data', d => console.error(String(d)));
    proc.on('exit', code => reject(new Error(`server exited with ${code}`)));
  });
}

// Plain HTTP GET: no JavaScript, no cookie jar. This is what the server sends.
function get(urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    http
      .get(BASE + urlPath, { headers }, res => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', d => (body += d));
        res.on('end', () => resolve({ headers: res.headers, body }));
      })
      .on('error', reject);
  });
}

const H1 = { en: 'Library hours', es: 'Horarios de las bibliotecas', ru: 'Часы работы библиотек' };
const is = (r, lang) => r.body.includes(`<html lang="${lang}"`) && r.body.includes(`<h1>${H1[lang]}</h1>`);

async function serverChecks() {
  let r = await get('/');
  check('server: no hints gives English and <html lang="en">', is(r, 'en'));
  check('server: no ?lang= sets no cookie', !r.headers['set-cookie']);

  r = await get('/?lang=es');
  check('server: ?lang=es gives Spanish and <html lang="es">', is(r, 'es'));
  check('server: ?lang=es saves the cookie', /^lang=es; path=\//.test(String((r.headers['set-cookie'] || [])[0])));
  check('server: sentence with a link keeps the link in Spanish', r.body.includes('festivos: <a href="/about">acerca de estos horarios</a>.'));
  check('server: placeholders filled in Spanish', r.body.includes('Abierta de 09:00 a 18:00'));

  r = await get('/', { Cookie: 'other=1; lang=es' });
  check('server: cookie alone gives Spanish', is(r, 'es'));
  r = await get('/', { 'Accept-Language': 'fr-CA,es-MX;q=0.8,en;q=0.5' });
  check('server: browser language (es-MX) alone gives Spanish', is(r, 'es'));
  r = await get('/', { Cookie: 'lang=en', 'Accept-Language': 'es' });
  check('server: cookie beats browser language', is(r, 'en'));
  r = await get('/?lang=ru', { Cookie: 'lang=es', 'Accept-Language': 'es' });
  check('server: ?lang= beats cookie and browser language', is(r, 'ru'));

  r = await get('/?lang=fr');
  check('server: ?lang=fr (no French file) gives English, no cookie', is(r, 'en') && !r.headers['set-cookie']);
  r = await get('/', { 'Accept-Language': 'fr-CA,de;q=0.8' });
  check('server: French browser gives English', is(r, 'en'));

  const count = async (day, lang) => {
    const m = (await get(`/?day=${day}&lang=${lang}`)).body.match(/<p id="open-count">([^<]*)</);
    return m && m[1];
  };
  check('plural: English 1 and 5', (await count('sun', 'en')) === '1 branch is open on this day.' && (await count('mon', 'en')) === '5 branches are open on this day.');
  check('plural: Russian 1 (one)', (await count('sun', 'ru')) === 'В этот день открыт 1 филиал.');
  check('plural: Russian 3 (few)', (await count('sat', 'ru')) === 'В этот день открыто 3 филиала.');
  check('plural: Russian 5 (many)', (await count('mon', 'ru')) === 'В этот день открыто 5 филиалов.');

  // Overlapping requests in different languages must not share a language.
  // This is the test for "one i18next instance per request" (lib/i18n.js).
  // With a single shared instance some of these 30 pages would come back in
  // the wrong language.
  const langs = ['en', 'es', 'ru'];
  const many = await Promise.all(
    Array.from({ length: 30 }, (_, i) => get('/', { Cookie: `lang=${langs[i % 3]}` }).then(res => is(res, langs[i % 3])))
  );
  check('server: 30 overlapping requests in 3 languages, none mixed', many.every(Boolean));
}

async function browserChecks(browser) {
  const outside = [];
  const problems = [];
  const newContext = async options => {
    const context = await browser.newContext(options);
    await context.route('**/*', route => {
      const host = new URL(route.request().url()).hostname;
      if (host === '127.0.0.1' || host === 'localhost') return route.continue();
      outside.push(route.request().url());
      return route.abort();
    });
    return context;
  };
  const watch = page => {
    page.on('console', m => (m.type() === 'error' || /Warning:|did not match/i.test(m.text())) && problems.push(m.text()));
    page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
  };
  const hydrated = page =>
    page.waitForFunction(() => !!(document.getElementById('__next') || {})._reactRootContainer);
  const h1 = page => page.textContent('h1');
  const htmlLang = page => page.evaluate(() => document.documentElement.lang);
  const cookie = async context => ((await context.cookies(BASE)).find(c => c.name === 'lang') || {}).value;

  const context = await newContext();
  const page = await context.newPage();
  watch(page);

  await page.goto(`${BASE}/`);
  await hydrated(page);
  check('browser: default is English', (await h1(page)) === H1.en && (await htmlLang(page)) === 'en');

  await page.goto(`${BASE}/?lang=es`);
  await hydrated(page);
  check('browser: ?lang=es shows Spanish and saves the cookie', (await h1(page)) === H1.es && (await cookie(context)) === 'es');

  await page.evaluate(() => (window.__noReload = true));
  await page.click('#day-sat');
  await page.waitForFunction(() => document.getElementById('open-count').textContent.startsWith('3 '));
  check('browser: next click stays Spanish without ?lang= and without a page load',
    (await h1(page)) === H1.es && page.url() === `${BASE}/?day=sat` && (await page.evaluate(() => window.__noReload === true)), page.url());

  await page.reload();
  await hydrated(page);
  check('browser: reload keeps Spanish (cookie only)', (await h1(page)) === H1.es && (await htmlLang(page)) === 'es');

  await page.click('#lang-ru');
  await page.waitForFunction(t => document.querySelector('h1').textContent === t, H1.ru);
  check('browser: switcher changes to Russian, keeps ?day=sat, updates <html lang> and cookie',
    new URL(page.url()).searchParams.get('day') === 'sat' && (await htmlLang(page)) === 'ru' && (await cookie(context)) === 'ru' &&
    (await page.textContent('#open-count')) === 'В этот день открыто 3 филиала.', page.url());

  await page.click('#intro a');
  await page.waitForFunction(() => location.pathname === '/about');
  check('browser: second page (function component) is Russian too', (await h1(page)) === 'Об этом расписании');
  await context.close();

  const esContext = await newContext({ locale: 'es-MX' });
  const esPage = await esContext.newPage();
  watch(esPage);
  await esPage.goto(`${BASE}/`);
  await hydrated(esPage);
  check('browser: Spanish browser gets Spanish, no cookie written', (await h1(esPage)) === H1.es && (await cookie(esContext)) === undefined);
  await esPage.click('#day-sun');
  await esPage.waitForFunction(() => document.getElementById('open-count').textContent.startsWith('1 '));
  check('browser: Spanish browser stays Spanish after a click', (await h1(esPage)) === H1.es);
  await esContext.close();

  const frContext = await newContext({ locale: 'fr-FR' });
  const frPage = await frContext.newPage();
  watch(frPage);
  await frPage.goto(`${BASE}/`);
  await hydrated(frPage);
  check('browser: French browser (no French file) gets English', (await h1(frPage)) === H1.en && (await htmlLang(frPage)) === 'en');
  await frContext.close();

  check('browser: no console errors or hydration warnings', problems.length === 0, problems.join(' | '));
  check('browser: no requests to outside hosts', outside.length === 0, outside.join(', '));
  console.log(`outside hosts attempted: ${outside.length ? [...new Set(outside.map(u => new URL(u).hostname))].join(', ') : 'none'}`);
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  try {
    await serverChecks();
    await browserChecks(browser);
  } finally {
    await browser.close();
    server.removeAllListeners('exit');
    server.kill('SIGTERM');
  }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(err => {
  console.error('FAIL  test run crashed:', err);
  process.exit(1);
});
