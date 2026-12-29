// Proof for this example: a script that checks the claims the README makes.
//
// It is not part of the approach and an app does not need to copy it. It is
// here so that every statement such as "the cookie beats the browser's
// language" has a line that tests it. Read the check() names below as a
// list of what the example promises.
//
// Everything is checked in a real browser, because in this example
// everything happens in the browser: the server sends the same files to
// every visitor.
//
// Build first, then run:
//   npm run build && node test/prove.cjs
// Starts serve.mjs on 127.0.0.1 (PORT, default 5422) and stops it at the end.
// Playwright is not a dependency of the example. Point PLAYWRIGHT_MODULE at an
// installed copy, for example /path/to/node_modules/playwright.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = process.env.PORT || '5422';
const BASE = `http://127.0.0.1:${PORT}`;
const H1 = { en: 'Library hours', es: 'Horarios de las bibliotecas', ru: 'Часы работы библиотек' };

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

  const open = async (url, options = {}, cookies = []) => {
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
    await page.goto(BASE + url);
    await page.waitForSelector('h1');
    return { context, page };
  };
  const state = (page) =>
    page.evaluate(() => ({
      h1: document.querySelector('h1').textContent,
      lang: document.documentElement.lang,
      title: document.title,
      count: (document.getElementById('open-count') || {}).textContent,
      url: location.pathname + location.search + location.hash,
    }));
  const cookie = async (context) => ((await context.cookies(BASE)).find((c) => c.name === 'lang') || {}).value;
  const langCookie = (value) => [{ name: 'lang', value, url: BASE }];

  try {
    let { context, page } = await open('/');
    let s = await state(page);
    check('default is English, <html lang="en">', s.h1 === H1.en && s.lang === 'en', JSON.stringify(s));
    check('no cookie written without a choice', (await cookie(context)) === undefined);
    check('English plural for 5', s.count === '5 branches are open on this day.', s.count);
    await context.close();

    ({ context, page } = await open('/?lang=es'));
    s = await state(page);
    check('?lang=es shows Spanish, <html lang="es"> and a Spanish title', s.h1 === H1.es && s.lang === 'es' && s.title === H1.es, JSON.stringify(s));
    check('?lang=es saves the cookie and is removed from the address', (await cookie(context)) === 'es' && s.url === '/', s.url);
    check('sentence with a link keeps the link in Spanish',
      (await page.textContent('#intro a')) === 'acerca de estos horarios' && (await page.getAttribute('#intro a', 'href')) === '#/about');
    check('placeholders filled in Spanish', (await page.textContent('#branch-elm .hours')) === 'Abierta de 09:00 a 18:00');
    await page.click('#day-sat');
    await page.waitForFunction(() => document.getElementById('open-count').textContent.startsWith('3 '));
    s = await state(page);
    check('next click stays Spanish', s.h1 === H1.es && s.url === '/#/?day=sat', s.url);
    await page.reload();
    await page.waitForSelector('h1');
    s = await state(page);
    check('reload keeps Spanish (cookie only) and the day', s.h1 === H1.es && s.count.startsWith('3 '), JSON.stringify(s));

    await page.click('button[data-lang=ru]');
    await page.waitForFunction((t) => document.querySelector('h1').textContent === t, H1.ru);
    s = await state(page);
    check('switcher changes to Russian in place, updates <html lang> and cookie',
      s.lang === 'ru' && s.url === '/#/?day=sat' && (await cookie(context)) === 'ru', JSON.stringify(s));
    check('plural: Russian 3 (few)', s.count === 'В этот день открыто 3 филиала.', s.count);
    await page.click('#day-sun');
    await page.waitForFunction(() => /\b1\b/.test(document.getElementById('open-count').textContent));
    check('plural: Russian 1 (one)', (await state(page)).count === 'В этот день открыт 1 филиал.');
    await page.click('#day-mon');
    await page.waitForFunction(() => /\b5\b/.test(document.getElementById('open-count').textContent));
    check('plural: Russian 5 (many)', (await state(page)).count === 'В этот день открыто 5 филиалов.');
    await page.click('#intro a');
    await page.waitForFunction(() => location.hash === '#/about' && !document.getElementById('open-count'));
    s = await state(page);
    check('second page is Russian too', s.h1 === 'Об этом расписании', s.h1);
    await context.close();

    ({ context, page } = await open('/#/?day=sat&lang=es'));
    s = await state(page);
    check('lang= inside the hash works and is removed', s.h1 === H1.es && s.url === '/#/?day=sat', s.url);
    await context.close();

    ({ context, page } = await open('/', { locale: 'es-MX' }));
    check('Spanish browser gets Spanish, no cookie written', (await state(page)).h1 === H1.es && (await cookie(context)) === undefined);
    await context.close();

    ({ context, page } = await open('/', { locale: 'es-MX' }, langCookie('ru')));
    check('cookie beats browser language', (await state(page)).h1 === H1.ru);
    await context.close();

    ({ context, page } = await open('/?lang=en', { locale: 'es-MX' }, langCookie('ru')));
    check('?lang= beats cookie and browser language', (await state(page)).h1 === H1.en && (await cookie(context)) === 'en');
    await context.close();

    ({ context, page } = await open('/?lang=fr'));
    s = await state(page);
    check('?lang=fr (no French file) gives English, no cookie', s.h1 === H1.en && s.lang === 'en' && (await cookie(context)) === undefined, JSON.stringify(s));
    await context.close();

    ({ context, page } = await open('/', { locale: 'fr-FR' }));
    check('French browser (no French file) gets English', (await state(page)).h1 === H1.en);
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
