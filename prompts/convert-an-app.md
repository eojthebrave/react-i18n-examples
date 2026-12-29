# Prompt: convert an app to i18next (for a coding agent)

Give this to a coding agent that can read and change the app's repository and
run commands in it. Replace the parts in CAPITALS. A person must still read
every change: see [convert an app](../docs/convert-an-app.md).

---

Convert the app in APP_FOLDER so that its text can be translated with
i18next. Follow the checklist in `docs/convert-an-app.md` of the examples
repository at EXAMPLES_REPO_PATH, step by step and in order. Copy shared files
from the example that matches this app:

- server-rendered Next 9 or similar: `examples/standalone-next9`
- browser-only (Vite or similar): `examples/standalone-vite`
- embedded in a CMS page: `examples/embedded-drupal`

Do not add languages or translate anything unless I ask. The goal of this
task is: English output unchanged, every string extracted, the checks pass.

## Ground rules

- Work on a new branch. Do not push.
- Use only the package registry for installs. Do not run `i18next-cli localize`
  or any `locize-*` command: they send text to an outside service.
- Pin exact versions. React 16 apps: `i18next@23.16.8` and
  `react-i18next@13.5.0`. Add `i18next-cli@1.99.1` as a development dependency.
- Do not change the English wording. If text looks out of date or wrong, list
  it in your report and leave it.
- Before you start, install, build and run the tests. Write down what already
  fails. Do not fix unrelated failures and do not hide them (for example by
  regenerating snapshots) without saying so.

## Commits

Make separate commits so a person can review them one at a time:

1. Packages and the i18next-cli config.
2. **The raw output of `i18next-cli instrument`, with nothing edited.** Run
   `instrument --dry-run` first and keep its list for your report.
3. Your hand fixes on top of it.
4. The extracted English file, `check.sh` and the npm scripts.
5. The language rule (standalone) or the page-language helper (embedded).

## What to fix by hand after `instrument`

Read every edit the tool made. Then:

- **Undo anything that is not text for a person to read.** CSS selectors,
  class names, ids, meta tag values, file names, URLs, people's names,
  addresses, codes. **Never invent a key for something that is not text.**
  Where text is left in English on purpose, add the comment
  `i18next-instrument-ignore` (or `i18next-instrument-ignore-next-line`) so
  the `lint` check accepts it.
- **Rejoin sentences** the tool split at a variable or a tag. One sentence is
  one string. Use a placeholder for a variable and `<Trans>` for a tag.
- **Split a key** when one English word is used with two meanings (a label
  "Search" and a button "Search").
- **Search for text the tool missed:** strings passed as function arguments,
  object fields, `&&`, `||` and `? :` expressions, `title`, `alt`,
  `placeholder` and `aria-label` attributes, attributes on tags inside a
  wrapped sentence, arrays of labels.
- **Check every wrapped string that is also used as a key or compared with
  data.** If a displayed string is looked up in an object, sent to a server,
  or compared with a value from data, translating it will break the app.
  Keep a fixed id or the English value for the lookup and translate only
  what is shown.
- **Dates, numbers, day and month names:** do not translate hard-coded
  formats or name lists. Use `Intl.DateTimeFormat` and `Intl.NumberFormat`
  with the current language.
- **Server-rendered apps:** never call the global `i18next.t()`. Use the
  translator of the current request (`useTranslation()` in function
  components, `<Translation>` in class components). Set `<html lang>`.
- Replace the start-up file the tool generates with the example's set-up
  file. Keep `returnEmptyString: false` and `interpolation: { escapeValue: false }`.

## How to write strings in the code

- English stays in the code as the default: `t('closed', 'Closed')`. Never
  edit the English JSON file by hand; run `i18next-cli extract`.
- **Placeholders:** `t('openHours', 'Open from {{opens}} to {{closes}}', { opens, closes })`.
  Give placeholders names a translator can understand.
- **Numbered tags:** a sentence with a link or bold text goes in one
  `<Trans i18nKey="...">` so the translator sees `<1>link text</1>`. Keep the
  whole sentence, with its final full stop, inside.
- **Plural keys:** pass `count` and give both English forms:
  `t('openCount', { count, defaultValue_one: '{{count}} branch is open.', defaultValue_other: '{{count}} branches are open.' })`.
  Do not build plurals with `count === 1 ? ... : ...`.
- **Tone:** this is text for the public. Do not rewrite it, but report any
  string that is not plain language so a person can decide.
- Keep `{{namespace}}` in the `extract.output` path of the config.

## If I ask you to write or change a translation file

- Return or write only valid JSON with exactly the same keys as the file that
  `extract` produced, in the same order. Do not add, remove or rename keys.
- Keep every `{{placeholder}}` and every numbered tag (`<1>…</1>`) exactly;
  translate the words inside tags.
- Fill every plural key the file has (`_one`, `_few`, `_many`, `_other`) and
  keep `{{count}}` in each.
- Plain language for the public; formal "you".
- Mark the result as unreviewed machine translation in the commit message
  and in a README next to the files.

## Prove it

- `npm run i18n:check` passes.
- The app builds, and the tests give the same result as before you started.
- English output has not changed. Show how you checked: snapshot tests that
  were passing before, or the visible text of each page before and after.

## Report back

1. What failed before you started.
2. The `instrument --dry-run` list, and for each edit: kept, changed (why),
   or undone (why).
3. Strings you added by hand and where you found them.
4. **Text you could not reach:** anything a visitor can see that is not in
   the strings file. Data from a database or service, text in JSON or YAML
   data files, shared header and footer components, emails, PDFs, error pages
   of the framework, the CMS page around an embedded app. Say where each
   lives.
5. Strings that double as keys or are compared with data, and what you did.
6. English that looks out of date or is not plain language.
7. Anything you did not verify.
