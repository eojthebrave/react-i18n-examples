# Troubleshooting

Problems met while building this, and what fixed them. "Seen here" means it
was reproduced in this repo. "From the trials" means it was seen in two
earlier trial conversions and not reproduced here.

## Config and checks

**`status` says every string is missing, right after `extract`.**
The `extract.output` path has no `{{namespace}}`. `extract` then writes one
shape of file and `status` expects another. Use
`locales/{{language}}/{{namespace}}.json`. Seen here.

**Node prints a "module type" warning on every command.**
The config is named `i18next.config.js` in a package that is not
`"type": "module"`. Name it `i18next.config.mjs`. Seen here.

**`lint` fails on text that should stay in English** (a place name, a brand).
Put a comment before it. Seen here.

```jsx
{/* Not translated. i18next-instrument-ignore-next-line */}
<span>Springfield</span>
```

**`lint` reports a wrong placeholder but exits with 0.**
The config lacks `lint: { checkTranslationPlaceholders: 'error' }`.
From the trials.

**`extract --ci` fails with "Some files were updated".**
English in the code and the English file differ. Run `npm run i18n:extract`
and commit. See [when English changes](when-english-changes.md). Seen here.

**`status` wants `_few` and `_many` keys that English does not have.**
Correct. Each language has its own plural forms. Fill them all in.

## In the browser

**A blank where a string should be.**
A translation was emptied because its English changed, and the set-up lacks
`returnEmptyString: false`. Seen here on `i18next` 23, which returns `""`.
On `i18next` 27 a quick test returned the English without the setting. Keep
the setting on both.

**Names show as `O&#39;Neil &amp; Sons`.**
i18next escapes values and React escapes them again. Set
`interpolation: { escapeValue: false }` when rendering with React. Seen here.

**"Invalid hook call" or minified React error #321.**
Two copies of React are loaded. Seen here when `node_modules` was a symbolic
link to another folder. Check for a second `react` in a parent folder or a
linked package.

**Vite: a blank page under `/es/`.**
`base: './'` in `vite.config.ts`. See
[path prefixes](../examples/path-prefix/README.md). Seen here.

**Vite: the language jumps back after using the switcher and reloading.**
An old `?lang=` is still in the address. Remove it after reading it, as
`stripLangParam()` does in `examples/standalone-vite/src/lang.ts`.
From the trials.

## Server-rendered apps

**Visitors sometimes get another visitor's language.**
The code uses the global `i18next` instance, which has one language for the
whole server. Create an instance per request (`makeI18n()` in
`examples/standalone-next9/lib/i18n.js`) and use `useTranslation()` or
`<Translation>`. The example's test sends 30 overlapping requests in three
languages to check this.

**React warns that server and browser text differ.**
The two chose different languages, or formatted a date differently. Use the
same `resolveLang()` on both sides. On an old Node the built-in `Intl` may
only know English (Node 12, from the trials); format dates with a library
there, or upgrade Node.

**The start-up file that `instrument` generates.**
Replace it with the example's set-up file. The generated one uses one global
language and the browser's language, which is wrong for server rendering and
for embedded apps. From the trials.

## Old stacks

**Build fails with `error:0308010C:digital envelope routines::unsupported`.**
Next 9 uses webpack 4, which needs an OpenSSL setting that Node 17 and later
turn off. Seen here on Node 24. Set it for the build and for dev mode:

```sh
NODE_OPTIONS=--openssl-legacy-provider next build
```

The production server (`node server.js`) did not need it here.

**Current `react-i18next` will not install or build with React 16.**
It needs React 18. Use `react-i18next` 13.5.0 with `i18next` 23.16.8. These
are old major versions and will not get fixes for ever. From the trials; the
pair works here on React 16.8.5.

**TypeScript 3.9 cannot read i18next's type files.**
From the trials; not reproduced here (the Next 9 example is plain
JavaScript). The compiler stops inside the package's own type definitions,
which use syntax newer than it knows. What worked in the trial:

1. Write a small local declaration file for each of the two packages,
   declaring only what the app uses (`t`, `i18n`, `useTranslation`,
   `Translation`, `Trans`, `I18nextProvider`). About 55 lines in the trial.
2. Point the compiler at them with `paths` in `tsconfig.json`, so it reads
   the local files and never opens the packages' own types.
3. If a second `tsconfig` builds the server, give it the same `paths` or
   exclude the client files from it.

The alternative is to upgrade TypeScript. Whether TypeScript 4.5 needs the
workaround was not tried.

**`i18next-cli` on an old Node.**
The tool was only run on Node 24. If the app is pinned to an old Node, run
the checks with a newer one. The workflow has a separate `node-version`
input for this reason.

## Size

Every language is bundled into the script in all three examples. That keeps
start-up simple. In one trial each language of about 100 strings added
roughly 10 to 13 KB before compression. With many languages, loading one
file per language becomes worth it. Not built here.
