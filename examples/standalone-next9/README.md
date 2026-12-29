# Standalone app, Next 9 and React 16 (server-rendered)

A made-up "Library hours" lookup. The branches and hours are invented.
It shows the recommended language rule on an old server-rendered stack.

## What to look at

| File | What it shows |
|---|---|
| `lib/config.js` | Languages, cookie name and cookie domain, in one place |
| `lib/lang.js` | The rule: `?lang=`, then cookie, then browser language, then English |
| `lib/i18n.js` | A new i18next instance per request |
| `pages/_app.js` | Applies the rule on the server and in the browser; saves the cookie |
| `pages/_document.js` | Sets `<html lang>` on the server |
| `pages/index.js` | A class component: `<Translation>`, a plural, a sentence with a link |
| `components/BranchHours.js`, `pages/about.js` | Function components: `useTranslation()` |
| `components/LanguageSwitcher.js` | The switcher |
| `server.js` | A plain Node server. It has no language code in it |
| `i18next.config.mjs`, `check.sh` | Extraction settings and the three checks |

English text stays in the code as each string's default:
`t('closed', 'Closed')`. `npm run i18n:extract` copies it to
`locales/en/translation.json`.

## Run it

```sh
npm ci
npm run build        # sets NODE_OPTIONS=--openssl-legacy-provider, needed by Next 9 on Node 17 and later
PORT=5410 npm run start
```

Then open `http://127.0.0.1:5410/`, `/?lang=es` and `/?day=sat&lang=ru`.

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Using hapi, Express or another server

The rule does not live in the server. `resolveLang()` reads Node's request
(`ctx.req`: the `cookie` and `accept-language` headers) and `saveLangCookie()`
writes Node's response (`ctx.res`). Next passes both to `_app.js` and
`_document.js`. So the only requirement is that your server hands Node's raw
request and response to Next. On hapi these are `request.raw.req` and
`request.raw.res`, which a hapi adapter for Next already passes on.
An earlier trial ran the same two functions behind hapi 17. That server is not
part of this repo.

## Tested

- `npm ci`, build, and `npm run i18n:check` on Node 24.
- `test/prove.js`: 28 checks with Playwright (Chromium) against the production
  build. Run with `npm run build && PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.js`.

## Not tested

- Node 12 or 14, which apps of this age often run on. Their built-in `Intl`
  may only know English, so the day names (from `Intl.DateTimeFormat`) could
  differ between server and browser.
- `npm run dev`.
- A shared cookie on a parent domain.
- A cache or CDN in front of the app. The same address now returns different
  languages depending on the cookie and the browser, so a cache needs to know.
- TypeScript. This example is plain JavaScript; see
  [troubleshooting](../../docs/troubleshooting.md) for old TypeScript.
- Any browser other than Chromium.

## Dependencies

**Do not deploy this example.** Next 9.0.6 and React 16.8.5 are years old and
pull in packages with known security problems (26 entries in the lockfile
are marked deprecated by their authors). They are here only because apps of
this age exist and need a worked example. One of those deprecation notices,
copied into `package-lock.json` by npm, contains its author's email address.

All pinned. `i18next` 23.16.8 and `react-i18next` 13.5.0 are old major
versions: current `react-i18next` needs React 18. `i18next-cli` 1.99.1 is for
development only.
