# The translation checks

Three commands, run on every pull request. Each exits with a non-zero code on
a problem. They come from `i18next-cli` (pinned at 1.99.1); there is no custom
checker.

## Why there are checks at all

Without a translation management system, nothing sends a translator a
message when a developer changes a sentence. The translation files are just
files in the repo, and they go stale silently: the English page changes and
the Spanish page keeps saying the old thing.

The checks are what replaces that message. They compare three things that
must agree: the text in the code, the generated English file, and each
translated file. When they disagree, the pull request fails, and the failure
says what to do next. The translation work then happens in the same pull
request as the English change, where a reviewer can see both.

To watch this happen before reading further, run the demo
([below](#the-demo)). Its script, `demo.sh`, is commented step by step.

## The three commands

```sh
npx --no-install i18next-cli extract --ci --dry-run --sync-primary
npx --no-install i18next-cli status
npx --no-install i18next-cli lint
```

`check.sh` in each example runs the three in order and stops at the first
failure. `npm run i18n:check` calls it. The file is commented line by line.

The order matters. Each check assumes the one before it passed: there is no
point asking whether Spanish is complete while the English file is itself
out of date.

## What each one catches

| Command | Fails when |
|---|---|
| `extract --ci --dry-run --sync-primary` | The files do not match the code: English text was added, removed or changed and nobody ran `npm run i18n:extract` (it prints the old and new text); or a language file has a key missing, a plural form missing, a key that is not in the code, or is not valid JSON. Changes no file |
| `status` | A language has an empty string, or is missing a string or a plural form |
| `lint` | A translation has a different `{{placeholder}}` or numbered tag (`<1>`) from the English. Also fails on new hard-coded text in the code that is not wrapped for translation |

Two settings make this work. Both are in every example's config and set-up.
Leave either one out and the checks still run, and still pass, but they no
longer protect anything:

- **`lint: { checkTranslationPlaceholders: 'error' }`** in the i18next-cli
  config. Without it a wrong placeholder is only a warning.
- **English stays in the code** as each string's default: `t('bye', 'See you soon')`.
  The English file is generated from the code. If someone edits the English
  file by hand, nothing notices that the other languages are out of date.

When English changes, `npm run i18n:extract` (which is `extract --sync-all`)
updates the English file and **empties that string in every other language**.
`status` then fails until it is translated again. See
[when English changes](../docs/when-english-changes.md).

## What they do NOT catch

The checks compare shapes: keys, placeholders, tags. They cannot read. A
translation with the right shape and the wrong words passes all three.

Tried on a scratch copy of `examples/standalone-next9` unless marked.

| Mistake | Result |
|---|---|
| Two link tags swapped in a sentence (`<1>` and `<3>` exchanged) | **Passes.** The links would point to the wrong pages |
| `{{count}}` left out of one plural form (for example "three branches" typed out in the Russian `_few` form) | **Passes** |
| A translation left identical to the English | **Passes.** `status es` prints "identical to en" but the exit code is 0 |
| Extra, missing or doubled spaces; a dropped no-break space | **Passes.** (The no-break space case was seen in an earlier trial, not re-run here) |
| A wrong, rude or misleading translation | **Passes.** No tool checks meaning |
| Text that is not in the code: data, the CMS page around an embedded app, emails, PDFs | Not looked at |

So a person who reads the language still has to read every translation. The
[review prompt](../prompts/review-translation.md) asks an AI tool to look for
exactly these, as a second pair of eyes, not as a replacement.

For comparison, these **are** caught: a tag renumbered (`<1>` to `<2>`) or
dropped, a renamed placeholder, a missing plural form.

## The demo

`demo.sh` walks `minimal-app` through five states and prints the exit code of
the checks in each. It puts every file back afterwards.

```sh
cd checks/minimal-app && npm ci && cd ..
sh demo.sh
```

| State | Exit code |
|---|---|
| 1. Good | 0 |
| 2. Placeholder renamed in the Spanish file | 1 (`lint`) |
| 3. English changed in the code, not extracted | 1 (`extract`) |
| 4. After `extract --sync-all`: Spanish string emptied | 1 (`status`) |
| 5. Spanish string translated again | 0 |

The full output of one run is in [demo-output.txt](demo-output.txt).

## Notes

- `minimal-app` is not a working app. It is one source file for the tool to
  read. Its Spanish file is unreviewed machine translation.
- `status` prints key names only when given a language: `i18next-cli status es`.
- The tool says values that are meant to stay identical to English can be
  listed in a `status.ignoreKeys` setting. Not tried here.
- **Do not use the tool's `localize` or `locize-*` commands.** They send
  strings to an outside service.
- Tested on Node 24 only.
