# Translation files

JSON cannot hold comments, so the explanation is here.

## What is in this folder

One folder per language, each with one file, `translation.json`. The file
name is the *namespace*: i18next's word for a group of strings. This app has
only the default one.

Each file is a flat list. The key is the short name used in the code. The
value is the text in that language.

```json
"closed": "Closed",
"openHours": "Open from {{opens}} to {{closes}}",
```

## Where each file comes from

- **`en/translation.json` is generated.** `npm run i18n:extract` writes it
  from the English text in the code. Do not edit it by hand. If you do,
  nothing notices that the other languages are now out of date, and the next
  extract overwrites your edit anyway. Change the text in the code and
  extract again.
- **`es/` and `ru/` are filled in by a translator.** `extract` creates them
  with every key and an empty value, and keeps their keys in step with the
  code afterwards. The values are the only part a person or an AI tool
  writes.

The Spanish and Russian here are **unreviewed machine translations**, written
by an AI tool for this example. Nobody who reads Spanish or Russian has
checked them. Do not copy them into a real app.

## Three things to recognise in the values

| In the file | What it is | Rule for a translator |
|---|---|---|
| `{{opens}}` | A placeholder. The app puts a value there | Copy it exactly. It may move within the sentence |
| `<1>about these hours</1>` | A numbered tag. The app puts a link around those words | Keep the tag and its number. Translate the words inside |
| `openCount_one`, `openCount_other` | Plural forms of one sentence | Fill in every form the file has. Keep `{{count}}` in each |

The Russian file has four `openCount_` keys where English has two. That is
correct: each language has its own set of plural forms, and `extract` creates
the keys each one needs.

## An empty value

An empty value (`""`) means "not translated yet". It appears when the English
for that string changed. The app shows the English until it is filled in, and
the `status` check fails until then. See
[when English changes](../../../docs/when-english-changes.md).
