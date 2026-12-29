# Convert an app

The same 14 steps for every app. Steps marked with a stack apply only to it.
Do them in order. Budget most of your time for steps 5 to 7: they need
judgement, not typing.

Where this comes from: two trial conversions of real apps (one server-rendered
on Next 9, one embedded in a CMS page). The examples in this repo were built
afterwards from what was learned. **No app has been converted by following
this page yet.**

A coding agent can do much of this. See the
[prompt](../prompts/convert-an-app.md). A person still reads every change.

## What "converting" means

Today the app's English text is written straight into its components.
Converting means giving every piece of that text a key and passing it through
a translation function, so that another language can be swapped in. After a
good conversion the app looks exactly as it did, in English. No language has
been added yet. That is on purpose: it splits the work into a part that can
be reviewed by any developer (did anything change? it should not have) and a
part that needs a reader of each language (steps 13 and 14).

If you have not seen the pattern yet, read one example first. Its main page
shows every kind of string you will meet:
[Next 9](../examples/standalone-next9/pages/index.js),
[Vite](../examples/standalone-vite/src/pages/HoursPage.tsx),
[embedded](../examples/embedded-drupal/src/HoursApp.jsx).

## 1. Record the starting state

Install, build, run the tests. Write down what already fails. Later, "the
tests still pass" only means something if you know what passed before.

```sh
npm ci && npm run build && npm test 2>&1 | tee ../before.txt
```

The commands on this page use npm. If the app uses yarn, use its equivalents
(`yarn install --frozen-lockfile`, `yarn add --exact`, `yarn run`). Only npm
was used in this repo.

## 2. Add the packages

Pin exact versions. The tool writes the string files and decides whether a
pull request passes, so every developer and the build server must run the
same version of it. A new version could also word its output or order its
files differently.

```sh
# React 16 apps: current react-i18next needs React 18, so use this older pair
npm install --save-exact i18next@23.16.8 react-i18next@13.5.0
# React 18 apps: the versions the Vite example uses
npm install --save-exact i18next@27.2.17 react-i18next@18.0.5
# every app, for development only
npm install --save-dev --save-exact i18next-cli@1.99.1
```

## 3. Copy the shared files

Copy them, do not rewrite them. The language rule and the checks should be
the same in every app, so that a visitor gets the same behaviour everywhere
and a developer who knows one app knows them all.

| Kind of app | Copy from | Files |
|---|---|---|
| Server-rendered (Next 9) | `examples/standalone-next9` | `i18next.config.mjs`, `check.sh`, `lib/config.js`, `lib/lang.js`, `lib/i18n.js`, `components/LanguageSwitcher.js`, and the language parts of `pages/_app.js` and `pages/_document.js` |
| Browser-only (Vite) | `examples/standalone-vite` | `i18next.config.mjs`, `check.sh`, `src/config.ts`, `src/lang.ts`, `src/i18n.ts`, `src/LanguageSwitcher.tsx` |
| Embedded in a CMS page | `examples/embedded-drupal` | `i18next.config.mjs`, `check.sh`, `src/pageLanguage.js`, `src/i18n.js` |

Then set `extract.input` in the config to where your source files are, and
add the two npm scripts:

```json
"i18n:extract": "i18next-cli extract --sync-all",
"i18n:check": "sh check.sh"
```

Start with `locales: ['en']` only. Languages come in step 13. With English
alone, the checks can already prove that the files match the code, and there
is nothing to translate while the keys are still changing under you.

## 4. Run `instrument`, and commit its raw output alone

`instrument` finds hard-coded text and wraps it. Look first, then run it.

```sh
npx --no-install i18next-cli instrument --dry-run   # read the list
npx --no-install i18next-cli instrument
git add -A && git commit -m "Raw output of i18next-cli instrument, nothing edited"
```

The separate commit lets a reviewer see your hand fixes apart from the tool's
edits. A dry run on a small made-up file here printed, among others:

```
5: "Holiday closures" → holidayClosures
9: "width=device-width, initial-scale=1" → widthdevicewidthInitialscale1
15: "Elm Street Branch" → elmStreetBranch
```

The first is text. The second is a technical value and the third is data.
That is step 5.

In the trials the tool got 67% and 87% of its edits right. Read all of them.

## 5. Read every edit

The tool cannot tell text for a person from any other string in the code. It
wraps what looks like text, and it works one string at a time. The three
kinds of fix below are the ones the trials needed.

**Undo what is not text.** Selectors, technical values, people's names,
addresses, data.

```jsx
// wrong: the tool wrapped a technical value
<meta name="viewport" content={t('widthdevicewidth', 'width=device-width')} />
// right: put it back
<meta name="viewport" content="width=device-width" />
```

Text that stays in English on purpose needs a comment, or `lint` fails later
(the comment was tried here on `checks/minimal-app`: without it `lint` exits
with 1, with it 0):

```jsx
{/* A place name: not translated. i18next-instrument-ignore-next-line */}
<span>Springfield</span>
```

**Rejoin sentences** split at a variable or a tag. A translator needs the
whole sentence, because word order differs between languages.

```jsx
// wrong: three fragments
{t('returnsDue', 'Returns are due on')} {day}{t('fullStop', '.')}
// right: one string with a placeholder
{t('returnsDue', 'Returns are due on {{day}}.', { day })}
```

**Split keys** where one English word has two meanings.

```jsx
<label>{t('searchLabel', 'Search')}</label>     {/* a noun */}
<button>{t('searchButton', 'Search')}</button>  {/* a verb */}
```

## 6. Search for what it missed

The tool misses text that is not directly in JSX. Nothing warns you about
these: a missed string simply stays English in every language, and the
checks pass. Search the code for:

- strings passed as function arguments: `renderStep('Getting started', ...)`
- object fields: `{ label: 'Opening hours' }`
- `&&`, `||` and `? :` expressions: `closed && 'Closed today'`
- attributes on a tag inside a wrapped sentence: `<a title="Opening hours">`
- arrays of labels

## 7. Check whether a displayed string is also a key

If the app shows a string and also uses it to look something up or compares
it with data, translating it breaks the app without any error.

```js
// 'Reference desk' is shown AND used to find the row. Translated, the row is never found.
const row = table[title];
// keep a fixed id for the lookup, translate only what is shown
const row = table[step.id];
```

One of the two trial apps had exactly this. If the data has no fixed id,
keep the English value for the lookup and translate only what is shown.

## 8. Replace hard-coded date and number formats

Do not translate format strings or lists of day and month names. Ask the
runtime. The order of day, month and year, the decimal mark and the names
themselves differ by language, and the runtime already knows them. A format
string in a translation file also asks a translator to edit code.

```js
new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(date)  // "sábado"
new Intl.NumberFormat(lang).format(1234.5)
```

The examples do this for day names (`dayName()` in each example's data file).
On an old Node (12 was seen in a trial) the server's `Intl` may only know
English. Then format dates another way on the server.

## 9. Server-rendered apps only (Next 9)

One server process answers many visitors at the same moment. Anything global
is shared between them, including a global "current language". The first
point below is the fix; the reason is spelled out in
[`lib/i18n.js`](../examples/standalone-next9/lib/i18n.js) of the Next 9
example.

- Use the translator of the current request, never the global one. In a
  function component: `useTranslation()`. In a class component:

  ```jsx
  render() {
    return <Translation>{(t, { lng }) => this.renderPage(t, lng)}</Translation>;
  }
  ```

  `instrument` writes `i18next.t(...)`. Replace every one.
- Set `<html lang>` in `_document.js`.
- Add `<I18nextProvider>` in `_app.js`, and in Storybook or any test set-up
  that renders components.

Browser-only and embedded apps skip this step. In an embedded app,
`i18next.t()` in a class component is fine.

## 10. Extract, then read the English file top to bottom

```sh
npm run i18n:extract
```

Read `locales/en/translation.json` as a translator would. Is every entry a
whole sentence? Is anything unclear without seeing the page? Fix out-of-date
English now, in the code, before it is translated into every language.

This file is all a translator gets. They do not see the page or the code.
A fragment or a one-word entry with two possible meanings is cheap to fix
now, and has to be fixed once per language later.

## 11. Run the checks. Show that English output has not changed

```sh
npm run i18n:check
```

Then compare English before and after: snapshot tests if they passed in
step 1, or the visible text of each page.

This is the proof that the conversion did no harm. It is also the last point
at which a plain "before and after" comparison is possible: once a second
language is in, there is more than one right answer.

## 12. List the text that is not in the strings file

A translated page can still be partly English. Write down each source and who
owns it. The strings file only holds text that developers wrote in this
app's code. Everything else on the page comes from somewhere this process
does not reach, and each source needs its own decision. Making the list now
avoids the surprise of a "translated" app that is half English.

| Typical source | Example |
|---|---|
| Data from a database or service | branch names, addresses |
| Data files in the repo (JSON, YAML) | long descriptions |
| Shared header and footer components | converted once, in their own package |
| The CMS page around an embedded app | title, menus |
| Emails, PDFs, framework error pages | |

## 13. Add languages

Add the code to `locales` in the config, to the app's language list, and
import the new file in the set-up file. Then follow
[first translation](first-translation.md).

## 14. Look at each language in a browser

The checks cannot open the app. Check long words that break the layout, the
plural forms with 1, 3 and 5 (three numbers that take three different forms
in Russian, for example), and a language with no file (it must fall back to
English). The `test/` folder of
each example shows one way to script this.

## Stack notes

| Stack | Notes |
|---|---|
| Next 9, React 16 | The build needs `NODE_OPTIONS=--openssl-legacy-provider` on Node 17 and later. Old TypeScript may not read i18next's types: see [troubleshooting](troubleshooting.md). The language must be chosen per request |
| Vite, React 18 | Current packages work. No Vite app has been through a full conversion; only the example here was built |
| Embedded in a CMS page | The page's language wins; no switcher. Links to other pages of the site need the page's path prefix |
