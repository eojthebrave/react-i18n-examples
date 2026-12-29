# Translating React apps with i18next: examples

Examples and short guides for a small team that has to make several
existing React apps translatable, without a translation management system.

**Most of the code and text in this repository was written with AI assistance
and has not yet been reviewed by a person. The translations are unreviewed
machine output. No licence has been chosen yet.**

## The approach in six lines

1. Each app uses [i18next](https://www.i18next.com/). English text stays in the code as each string's default.
2. `i18next-cli` extracts the strings into JSON files that live in the app's repo.
3. An AI tool writes the first translation of each file.
4. Three automated checks run on every pull request.
5. A person who reads the language reviews the pull request.
6. When English changes, a check fails until the other languages are updated.

Everything here is made up: a "Library hours" lookup with invented branches.
It is examples and documentation to copy from, not anyone's real app.

## How this repo is organised, and how to read it

This is a teaching repo. The examples are small working apps whose main job
is to be read. Every source file starts with a comment saying what the file
is for and what it demonstrates, and the comments inside explain why each
line is the way it is and what goes wrong otherwise. The docs then describe
the process around the code: converting an app, translating it, and keeping
it translated.

There are three kinds of thing here:

- **Examples** (`examples/`). The same small app three times, once per kind
  of app. Each stands alone: read the one that matches yours and you have
  the whole approach. Each has a README with what it teaches, how to run it,
  and the order to read its files in.
- **Checks** (`checks/`, `.github/workflows/`). The three commands that keep
  translations in step with the code, a demo that shows them failing, and
  the workflow files that run them on every pull request.
- **Process** (`docs/`, `prompts/`). Step-by-step pages for the people doing
  the work, and text to paste into an AI tool.

### A reading order

About an hour, without converting anything yet.

1. **Pick your example and run it.** Follow its README, including the
   "read the files in this order" table.
   - server-rendered, Next 9, React 16: [examples/standalone-next9](examples/standalone-next9)
   - browser-only, Vite, React 18: [examples/standalone-vite](examples/standalone-vite)
   - embedded in a CMS page: [examples/embedded-drupal](examples/embedded-drupal)
2. **Watch the checks fail and pass.** Run `sh checks/demo.sh` with
   [checks/README.md](checks/README.md) open. This is the part that replaces
   a translation management system, so it is worth ten minutes.
3. **Read how the language is chosen**, and why:
   [docs/choosing-the-language.md](docs/choosing-the-language.md).
4. **Read the process pages** in the order the work happens:
   [convert an app](docs/convert-an-app.md) (the 14-step checklist),
   [first translation](docs/first-translation.md),
   [when English changes](docs/when-english-changes.md),
   [checks on GitHub](docs/checks-on-github.md).
5. **Read what can still go wrong:**
   [what the checks miss](docs/what-the-checks-miss.md).

Keep [troubleshooting](docs/troubleshooting.md) for when something breaks.
[examples/path-prefix](examples/path-prefix) is optional and only matters if
you want the language in the address (`/es/about`).

Paths written in code comments are relative to the example's own folder, the
one that holds its `package.json`.

## Map

| Folder | What is in it |
|---|---|
| `docs/` | [convert an app](docs/convert-an-app.md), [first translation](docs/first-translation.md), [when English changes](docs/when-english-changes.md), [choosing the language](docs/choosing-the-language.md), [what the checks miss](docs/what-the-checks-miss.md), [checks on GitHub](docs/checks-on-github.md), [troubleshooting](docs/troubleshooting.md) |
| `examples/standalone-next9/` | Full app. Language rule on the server and in the browser, switcher, class and function components |
| `examples/standalone-vite/` | Full app. The same rule in the browser, TypeScript, hooks |
| `examples/embedded-drupal/` | Small app for a CMS page. Takes its language from the page. Static test pages included |
| `examples/path-prefix/` | Optional. Not full apps: the extra files for `/es/...` addresses on each stack |
| `checks/` | The three checks explained, a minimal app, and `demo.sh` |
| `prompts/` | Text to paste into an AI tool: translate, update, review, convert |
| `.github/workflows/` | A reusable workflow for the checks, an optional one that lists strings to translate, and an example caller |
| `scripts/` | Helpers used to check this repo itself |

## Status

Last run 2026-12-29, on Linux, Node 24.23.0, npm 11.21.3, Chromium through
Playwright 1.59. "Tested locally" means on one machine, once or twice.

| Piece | Tested locally | Not tested |
|---|---|---|
| `examples/standalone-next9` | Clean install, build, checks pass; 28 of 28 browser and server checks | Older Node; dev mode; a cache in front; TypeScript |
| `examples/standalone-vite` | Clean install, build, checks pass; 22 of 22 browser checks | `BrowserRouter`; dev mode; real static hosting |
| `examples/embedded-drupal` | Clean install, build, checks pass; 22 of 22 browser checks against static test pages | Inside a real Drupal site |
| `examples/path-prefix` | Each variant copied over an example once, built and tried by hand | No kept test; `hreflang`; hosting |
| `checks/` | `demo.sh` run; output kept in `checks/demo-output.txt` | |
| The three check commands | Run by hand on a clean clone of this repo, in all four app folders | |
| `.github/workflows/` | Run on GitHub in this repo's pull requests 1 and 2 (2026-12-29): all jobs pass when nothing changed; both workflows fail on changed English, fail again after extracting, and pass after translating | Calling the workflows from another repository; yarn; a monorepo; an app pinned to an old Node; making the check required |
| Shared cookie on a parent domain | | Not tested at all |
| `prompts/` | | **Not tried with any AI tool** |
| Translations (Spanish, Russian) | Structure only, by the checks | **Not read by anyone who knows the language** |
| `docs/convert-an-app.md` | | Nobody has converted an app by following it yet |
| The comments and READMEs as a tutorial | | Nobody new to i18next has read them yet and said whether they explain enough |
| Browsers | Chromium | Every other browser |

## Things to check before relying on this

- **Dependencies.** All versions are pinned and lockfiles are committed.
  Confirm each package name and source yourself. The React 16 examples need
  old major versions: `i18next` 23.16.8 and `react-i18next` 13.5.0.
- **The Next 9 example uses old packages on purpose** and must not be
  deployed. See its README.
- **Action versions.** The workflows use `actions/checkout@v7` and
  `actions/setup-node@v7`, the current major versions on 2026-12-29. Check
  these against the current releases.
- **`i18next-cli` has commands that send text to an outside service**
  (`localize`, `locize-*`). Nothing here uses them. Do not use them unless
  your organisation has agreed to that.
- **Licence.** None has been chosen, so there is no `LICENSE` file. Until
  there is one, you have no stated right to reuse this.

## Running the proofs

Playwright is not a dependency of any example. Install it somewhere and point
`PLAYWRIGHT_MODULE` at it.

```sh
cd examples/standalone-next9
npm ci && npm run build && npm run i18n:check
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.js
```

The other two examples are the same with `node test/prove.cjs`. Each test
starts its own local server and stops it, blocks every request to a host
other than `127.0.0.1`, and reports any it saw.
