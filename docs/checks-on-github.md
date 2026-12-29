# Checks on GitHub

How to run the three checks on every pull request of an app.

A developer can run `npm run i18n:check` themselves, and should. Running it
on GitHub as well means it happens whether or not anyone remembers, and the
result is visible to the reviewer on the pull request. It is what turns "we
agreed to keep translations up to date" into something that is enforced.

The workflows have been run on GitHub in this repository only, on
2026-12-29. Using them from an app's own repository has not been tried, so
expect to fix things on the first run there.

## The two workflows

| File | What it does | Needed? |
|---|---|---|
| `.github/workflows/translation-checks.yml` | Runs the three checks. Fails at the first problem | Yes |
| `.github/workflows/strings-needing-translation.yml` | When English changed, fails and lists every string to translate, per language, in the log and the run summary. Commits nothing and posts no comment | Optional |

Both are reusable workflows: they do nothing until another workflow calls
them. `example-caller.yml` is the caller for this repo. The split keeps
*when to run* (the caller, a few lines, different in each app) apart from
*what to run* (the reusable file, the same everywhere). All three files are
commented line by line.

## Add them to an app

**Recommended: copy.** Copy `translation-checks.yml` into the app's `.github/workflows/`
folder and add a caller next to it:

```yaml
name: Translations
on:
  pull_request:
permissions:
  contents: read
jobs:
  translations:
    uses: ./.github/workflows/translation-checks.yml
```

Each app then has its own copy, and a fix has to be made in every app. For a
handful of apps and a file this short, that is less trouble than a shared
set-up. This is the set-up that was run on GitHub in this repository.

**Option, not tested: call one shared copy.** Keep the workflows in one
repository and call them from each app:

```yaml
jobs:
  translations:
    uses: OWNER/REPO/.github/workflows/translation-checks.yml@TAG
```

One place to fix. The shared repository must be public, or in the same
organisation with access to its workflows allowed in its settings. Use a tag
or a commit for `TAG`, not a branch, so an app does not change under you.

## Inputs

| Input | Default | When to set it |
|---|---|---|
| `working-directory` | `.` | The app is in a sub-folder of its repository (a monorepo) |
| `node-version` | `24` | Only if `i18next-cli` needs another version. This is the Node that runs the checks, not the one the app runs on, so an app pinned to an old Node can keep it |
| `locales-directory` | `locales` | Optional workflow only: the string files are somewhere else |
| `primary-language` | `en` | Optional workflow only |

## Things to change for your app

- **The install step is `npm ci`.** An app that uses yarn, or a monorepo with
  workspaces, needs its own install command there. Not tried.
- **An old app may not install on a new Node.** Then install `i18next-cli` by
  itself in the workflow and run the checks with that. Not tried.
- **Action versions.** The files use `actions/checkout@v7` and
  `actions/setup-node@v7`, current on 2026-12-29. Check them against the
  current releases. Version 4 of both still ran, with a warning that it is
  out of date.
- **Make the check required** in the repository's branch rules, or a failing
  check can still be merged.

## Known weak spot

The optional workflow finds its list by searching the tool's printed output
for the words "untranslated" and "missing". A new version of `i18next-cli`
could change that wording, and the list would then be empty or wrong. The
job would still fail when it should, because that comes from the tool's exit
code. `i18next-cli` is pinned for this reason: read the output again when you
upgrade it.

## Tested and not tested

- Tested here: the three commands, by hand, on a clean clone, in all four app
  folders. The listing script, by hand under bash, on a copy of the Vite
  example with two changed strings and one new one.
- Tested on GitHub, in this repository's pull requests 1 and 2: the
  `pull_request` trigger, the matrix in `example-caller.yml`, and both
  workflows called from the same repository. With no text changed, all eight
  jobs passed. After English was changed in one example, both of its jobs
  failed and the optional one listed the string for each language. After
  `npm run i18n:extract` they failed again at `status`. After the two
  translations were filled in, all eight passed.
- **Not tested:** calling a workflow from another repository, the "copy"
  set-up in an app's own repository, yarn, a monorepo with workspaces, an app
  pinned to an old Node, required checks.
