# Optional: the language as a path prefix (`/es/about`)

**This is not the recommended default.** The default is `?lang=`, cookie,
browser language, English, as in [standalone-next9](../standalone-next9) and
[standalone-vite](../standalone-vite). Read
[choosing the language](../../docs/choosing-the-language.md) first.

Use prefixes for an app whose pages should be found by search engines in each
language, or shared as links that keep their language.

These are **not full apps**. Each folder holds only the files that differ from
the standalone example of the same stack. English has no prefix; other
languages have `/es`, `/ru`.

## How to read this folder

Read the standalone example for your stack first. Then open each file here
next to the file it replaces. Every file starts with a comment that says what
it replaces and what changed, and the tables below give the pairs. The point
of the comparison is to see how much more code the prefix approach needs, so
you can decide whether an app is worth it.

## Why prefixes cost more

With the default rule the language lives outside the address: in a cookie.
The app's routes, links and server do not know translation exists, and adding
it changes none of them.

With prefixes the language is part of every address. So everything that
makes or reads an address has to take part:

- **Every link and every navigation call** must add the current prefix. One
  that is forgotten sends the visitor back to English, with no error.
- **The server or host** must answer `/es/about` with the page for `/about`.
- **The router** must be told about the prefix, or be given cleaned-up
  addresses.
- **Odd addresses** (`/ES/`, `/zz/about`, old bookmarks) need a decision
  each, in code.

What you get for that is real: one address per page per language. Links keep
their language when shared, and a search engine can list each language.

## What you give up, and what you take on

- No cookie and no browser-language detection: the address alone decides.
  A visitor who lands on `/` gets English until they use the switcher.
- No route may ever be named like a language code.
- Every link and every navigation call has to keep the prefix, for ever.

## Next 9: `next9/`

| File | Replaces or adds |
|---|---|
| `next9/lang.js` | Replaces `lib/lang.js`: `splitLang`, `withLang`, and a `resolveLang` that reads the path |
| `next9/localized-nav.js` | New `lib/localized-nav.js`: `LocalizedLink` and `pushLocalized` |
| `next9/LanguageSwitcher.js` | Replaces `components/LanguageSwitcher.js` |
| `next9/server.js` | Replaces `server.js`: renders `/es/about` with the page at `/about` |

Other changes, by hand:

1. In `pages/_app.js`, remove the `saveLangCookie` call and its import.
   `resolveLang(ctx)` stays as it is.
2. In every page and component, replace `next/link` with `LocalizedLink` and
   `Router.push(url)` with `pushLocalized(url)`. Pass a plain string as
   `href`, for example `` href={`/?day=${code}`} ``.
3. Plain `<a href>` links inside translated sentences need the prefix too:
   `<a href={withLang('/about', lang)}>`.
4. Server redirects must add the prefix: `withLang(url, lang)`.
5. Keep the list of prefixed languages in `server.js` in step with
   `lib/config.js`. It is in two places because one file is CommonJS.
6. For search engines, add `<link rel="alternate" hreflang>` tags per page.
   Not included here.

On hapi, the same idea is one extra route per language (`/es/{p*}`) whose
handler asks Next to render the rest of the path. An earlier trial did that;
it is not in this repo.

`next9/server.js` uses Node's older `url.parse`, because Next 9 expects that
shape. Node prints a deprecation warning for it.

## Vite: `vite/`

Two variants.

**A. Prefix in front of hash routing** (`/es/#/about`). The smallest change.
Gives search engines nothing extra, because the part after `#` is not sent to
them.

| File | Replaces |
|---|---|
| `vite/lang.hash.ts` | `src/lang.ts` |
| `vite/i18n.ts` | `src/i18n.ts` |
| `vite/LanguageSwitcher.hash.tsx` | `src/LanguageSwitcher.tsx` |

**B. Prefix with real paths** (`/es/about`). Needs `BrowserRouter`. This is
the variant that gives each page its own address in each language.

| File | Replaces |
|---|---|
| `vite/lang.paths.ts` | `src/lang.ts` |
| `vite/i18n.ts` | `src/i18n.ts` |
| `vite/LanguageSwitcher.paths.tsx` | `src/LanguageSwitcher.tsx` |
| `vite/App.paths.tsx` | `src/App.tsx` (adds a "not found" route and one new string) |

For both, also remove the cookie settings from `src/config.ts` if nothing
else uses them.

### The `base: './'` pitfall

`base` tells Vite what to write in front of the script's address in
`index.html`. `'./'` means "next to this page", which is right while every
page is at the root.

**Change `base` in `vite.config.ts` from `'./'` to `'/'`.** With `'./'` the
page at `/es/` asks for its script at `/es/assets/...`. A static host answers
that with `index.html`, the script never loads, and the visitor sees a blank
page. Seen here: with `'./'`, `/es/` rendered nothing; with `'/'` it rendered
Spanish.

Other things to know:

- The host serves the same page for every path. So `/zz/about` cannot be a
  real "not found": the app corrects it to English, with status 200.
- Switching language is a full page load.
- Variant B: old `/#/about` links are redirected in the browser by
  `langFromPath()`. `hreflang` tags would have to be kept up to date by
  script; not included here.
- If the app is served from a sub-folder and not from the root of its host,
  `base` and the prefixes both need that folder. Not tried.

## Tested

These files were copied over a scratch copy of each standalone example, built,
and tried once. The scratch copies and their test scripts were not kept.

- Next 9: 9 server requests (`/`, `/es`, `/es?day=sat`, `/ru/about`,
  `/zz/about` gives 404, and so on) and 4 browser checks (click inside `/es`,
  switcher to `/ru`, a `withLang` link, a `LocalizedLink`).
- Vite A: 5 addresses with `base: './'` (blank under `/es/`) and with
  `base: '/'` (correct), the switcher, and a click.
- Vite B: 10 addresses, the switcher, and a link.

## Not tested

- Any of this as a kept, repeatable test.
- `i18n:check` on the changed files (variant B adds one string that would
  need extracting and translating).
- hapi, `hreflang` tags, search engines, real hosting, sub-folders.
