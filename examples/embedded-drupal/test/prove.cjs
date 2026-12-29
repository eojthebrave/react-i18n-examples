// Proof for this example: a script that checks the claims the README makes.
//
// It is not part of the approach and an app does not need to copy it. It is
// here so that every statement such as "drupalSettings beats <html lang>"
// has a line that tests it. Read the check() names below as a list of what
// the example promises.
//
// Each test page in test-pages/ is one situation the app can find itself
// in. The script opens each in a real browser and reads what the app drew.
//
// Build first, then run:
//   npm run build && node test/prove.cjs
// Starts serve.mjs on 127.0.0.1 (PORT, default 5432) and stops it at the end.
// Playwright is not a dependency of the example. Point PLAYWRIGHT_MODULE at an
// installed copy, for example /path/to/node_modules/playwright.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = process.env.PORT || '5432';
const BASE = `http://127.0.0.1:${PORT}`;
const H2 = { en: 'Library hours', es: 'Horarios de las bibliotecas', ru: 'Часы работы библиотек' };

let passed = 0;
let failed = 0;
const check = (name, ok, detail = '') => {
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail !== '' ? `  [got: ${detail}]` : ''}`);
};

const startServer = () =>
  new Promise((resolve, reject) => {
    const proc = spawn('node', [path.join(__dirname, '..', 'serve.mjs')], { env: { ...process.env, PORT } });
    proc.stdout.once('data', () => resolve(proc));
    proc.stderr.on('data', (d) => reject(new Error(String(d))));
  });

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  const outside = [];
  const problems = [];

  const open = async (file, options = {}, cookies = []) => {
    const context = await browser.newContext(options);
    await context.route('**/*', (route) => {
      const host = new URL(route.request().url()).hostname;
      if (host === '127.0.0.1' || host === 'localhost') return route.continue();
      outside.push(route.request().url());
      return route.abort();
    });
    if (cookies.length) await context.addCookies(cookies);
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    await page.goto(`${BASE}/test-pages/${file}`);
    await page.waitForSelector('#library-hours h2');
    return { context, page };
  };
  const state = (page) =>
    page.evaluate(() => ({
      h2: document.querySelector('#library-hours h2').textContent,
      pageLang: document.documentElement.getAttribute('lang'),
      appLang: document.getElementById('library-hours').getAttribute('lang'),
      count: document.getElementById('open-count').textContent,
      link: document.querySelector('#intro a').getAttribute('href'),
      linkText: document.querySelector('#intro a').textContent,
      hours: document.querySelector('#branch-elm .hours').textContent,
      cookies: document.cookie,
    }));
  const pick = async (page, day, n) => {
    await page.click(`#day-${day}`);
    await page.waitForFunction((x) => new RegExp(`(^|\\D)${x}(\\D|$)`).test(document.getElementById('open-count').textContent), n);
    return (await state(page)).count;
  };

  try {
    let { context, page } = await open('en.html');
    let s = await state(page);
    check('English page shows English', s.h2 === H2.en && s.appLang === 'en', JSON.stringify(s));
    check('English plural for 5 and 1', s.count === '5 branches are open on this day.' && (await pick(page, 'sun', 1)) === '1 branch is open on this day.');
    check('link on an English page has no prefix', s.link === '/library/about-hours', s.link);
    await context.close();

    ({ context, page } = await open('es.html'));
    s = await state(page);
    check('Spanish page shows Spanish', s.h2 === H2.es && s.appLang === 'es', JSON.stringify(s));
    check('sentence with a link: Spanish text, link under the page prefix', s.linkText === 'acerca de estos horarios' && s.link === '/es/library/about-hours', s.link);
    check('placeholders filled in Spanish', s.hours === 'Abierta de 09:00 a 18:00', s.hours);
    check('the app sets no cookie and leaves <html lang> alone', s.cookies === '' && s.pageLang === 'es');
    await context.close();

    ({ context, page } = await open('ru.html'));
    s = await state(page);
    check('Russian page shows Russian', s.h2 === H2.ru);
    check('plural: Russian 5 (many)', s.count === 'В этот день открыто 5 филиалов.', s.count);
    check('plural: Russian 3 (few)', (await pick(page, 'sat', 3)) === 'В этот день открыто 3 филиала.');
    check('plural: Russian 1 (one)', (await pick(page, 'sun', 1)) === 'В этот день открыт 1 филиал.');
    check('day names come from the browser in Russian', (await page.textContent('#day-mon')) === 'понедельник');
    await context.close();

    ({ context, page } = await open('fr.html'));
    s = await state(page);
    check('French page (no French file) shows English', s.h2 === H2.en && s.count === '5 branches are open on this day.');
    check('French page: the app marks itself lang="en", page stays lang="fr"', s.appLang === 'en' && s.pageLang === 'fr', JSON.stringify(s));
    await context.close();

    ({ context, page } = await open('html-lang-only.html'));
    check('no drupalSettings: <html lang="es"> gives Spanish', (await state(page)).h2 === H2.es);
    await context.close();

    ({ context, page } = await open('settings-win.html'));
    check('drupalSettings beats <html lang>', (await state(page)).h2 === H2.es);
    await context.close();

    ({ context, page } = await open('no-hints.html'));
    check('no hints at all gives English', (await state(page)).h2 === H2.en);
    await context.close();

    // The page wins over everything a standalone app would look at.
    ({ context, page } = await open('en.html', { locale: 'es-MX' }));
    check('page wins: Spanish browser on an English page stays English', (await state(page)).h2 === H2.en);
    await context.close();
    ({ context, page } = await open('en.html?lang=es', {}, [{ name: 'lang', value: 'es', url: BASE }]));
    check('page wins: ?lang=es and a lang cookie on an English page stay English', (await state(page)).h2 === H2.en);
    await context.close();
    ({ context, page } = await open('ru.html', { locale: 'es-MX' }));
    check('page wins: Spanish browser on a Russian page shows Russian', (await state(page)).h2 === H2.ru);
    await context.close();

    check('no console errors', problems.length === 0, problems.join(' | '));
    check('no requests to outside hosts', outside.length === 0, outside.join(', '));
    console.log(`outside hosts attempted: ${outside.length ? [...new Set(outside.map((u) => new URL(u).hostname))].join(', ') : 'none'}`);
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('FAIL  test run crashed:', err);
  process.exit(1);
});
