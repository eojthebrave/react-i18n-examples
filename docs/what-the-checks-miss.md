# What the checks miss

The three checks look at structure: keys, plural forms, placeholders, tags,
valid JSON. They cannot read. This page is the list for the person who
reviews a translation.

A green check means "this file has the right shape". It does not mean "this
translation is right". Knowing exactly where that line is tells a reviewer
where to spend their attention: the rows of the first table.

## Passes the checks, and is wrong

| Mistake | Why it matters | How to find it |
|---|---|---|
| **Link tags swapped.** `<1>` and `<3>` exchanged in a sentence with two links | Each link goes to the wrong page | Read every sentence with two or more tags against the English |
| **`{{count}}` missing from one plural form.** For example the Russian `_few` form says "three branches" in words | The page shows the wrong number for some counts | Look at every `_one`, `_few`, `_many`, `_other` line |
| **Translation identical to English** | The string was skipped | `npx --no-install i18next-cli status es` prints "identical to en". It does not fail |
| **Spaces.** Leading, trailing or doubled spaces; a no-break space turned into a plain one | Words run together, or a line breaks in a bad place | Hard to see in a diff. Look in the browser |
| **Wrong meaning, wrong tone, wrong word** | Everything else | Only a reader of the language can tell |
| **Assumed gender** of a person or of what a placeholder will hold | Wrong for some people | Read every string with a placeholder |

The first three and the plain-space cases were tried here on a scratch copy
of an example: all passed with exit code 0. The no-break space case comes
from an earlier trial.

## Caught by the checks

| Mistake | Fails at |
|---|---|
| A key missing from a language | `extract --ci --dry-run --sync-primary`, and `status` |
| A plural form missing | the same two |
| Invalid JSON | the same two |
| A key that is not in the code | `extract --ci --dry-run --sync-primary` |
| An empty value | `status` |
| A placeholder renamed or dropped (`{{nombre}}`) | `lint` |
| A tag dropped or renumbered (`<1>` became `<2>`) | `lint` |
| English changed in code and not extracted | `extract --ci --dry-run --sync-primary` |
| New hard-coded text in the code | `lint` |

Each row was run here once, on a scratch copy of an example.

## Not looked at by anything

- Text that comes from data, a CMS, another service, emails or PDFs.
- Whether the translated text fits the layout.
- Right-to-left languages. Nothing here has been tried with one.

## What helps

- A person who reads the language reviews every pull request with
  translations. Without that, the review only proves the file is well formed.
- The [review prompt](../prompts/review-translation.md) asks an AI tool to
  check the rows of the first table. It can miss things too, and it has not
  been tried yet.
- Look at the app, not only the JSON. Try counts of 1, 3 and 5.
- Keep sentences with two links rare. One link per sentence cannot be
  swapped.
