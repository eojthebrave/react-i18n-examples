#!/bin/sh
# The three translation checks. Run them before every pull request, and let
# the build server run them on every pull request (see
# ../../.github/workflows/translation-checks.yml, which runs the same three).
#
#   sh check.sh          or: npm run i18n:check
#
# Each command exits with a non-zero code when it finds a problem. "set -e"
# stops the script at the first one, so the last line printed tells you which
# check failed. None of the three changes a file.
#
# What they cannot see is listed in ../../docs/what-the-checks-miss.md.
set -e

# "npx --no-install" runs the copy in node_modules and never downloads one.
# I18NEXT_CLI lets a caller point at a copy installed somewhere else.
CLI="${I18NEXT_CLI:-npx --no-install i18next-cli}"

# 1. Do the files match the code?
#    "extract" works out what the files should contain. "--dry-run" stops it
#    writing anything, and "--ci" makes it fail if it would have. With
#    "--sync-primary" a changed English default in the code also counts.
#    So this fails when someone changed, added or removed English text and
#    did not run "npm run i18n:extract".
$CLI extract --ci --dry-run --sync-primary

# 2. Does every language have every string?
#    Fails on an empty value, a missing key or a missing plural form. Also
#    fails when a file is not valid JSON. This is the check that fails after
#    an English change until the other languages are translated again.
$CLI status

# 3. Do the translations still fit the code?
#    Fails when a translation has lost or renamed a {{placeholder}} or a
#    numbered tag. Also fails on text in the code that is not wrapped for
#    translation, which catches new hard-coded English.
$CLI lint
