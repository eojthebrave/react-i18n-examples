#!/bin/sh
# The three translation checks for a pull request. Each exits non-zero on a
# problem. Run from this folder: sh check.sh   (or: npm run i18n:check)
set -e
CLI="${I18NEXT_CLI:-npx --no-install i18next-cli}"
# 1. English file matches the code: no new, removed or changed strings left unextracted.
$CLI extract --ci --dry-run --sync-primary
# 2. Every language has every string (also fails on invalid JSON).
$CLI status
# 3. Placeholders and tags in translations match the English; no new hard-coded text.
$CLI lint
