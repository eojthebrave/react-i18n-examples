#!/bin/sh
# The three checks for a pull request. Each exits non-zero on a problem.
set -e
CLI="${I18NEXT_CLI:-npx --no-install i18next-cli}"
# 1. English file matches the code: no new, removed or changed strings left unextracted.
$CLI extract --ci --dry-run --sync-primary
# 2. Every language has every string (also fails on invalid JSON).
$CLI status
# 3. Placeholders in translations match the English.
$CLI lint
