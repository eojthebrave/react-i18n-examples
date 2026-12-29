#!/bin/sh
# A helper for working on this repo, not part of the approach. An app does
# not need it.
#
# Why it exists: a workflow can normally only be tried by pushing to GitHub
# and waiting. The interesting part of strings-needing-translation.yml is
# one shell script inside the YAML. This pulls that script out and runs it
# here, so it can be tried in seconds. The step's script is read from the
# workflow file each time, so what runs here is what GitHub would run.
#
# Runs the "List strings that need translating" step of
# .github/workflows/strings-needing-translation.yml on this machine, in the
# given app folder, the way a GitHub runner would run it under bash.
# It CHANGES the translation files in that folder (as the step does in the
# runner), so use it on a throwaway copy.
#   sh scripts/run-needs-translation-step.sh /path/to/copy/of/app
# Needs PyYAML and bash.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="${1:?usage: run-needs-translation-step.sh APP_FOLDER}"
STEP="$(mktemp)"
python3 - "$ROOT/.github/workflows/strings-needing-translation.yml" > "$STEP" <<'PY'
import sys, yaml
doc = yaml.safe_load(open(sys.argv[1]))
steps = doc["jobs"]["list"]["steps"]
print(next(s["run"] for s in steps if s.get("name", "").startswith("List strings")))
PY
cd "$APP"
set +e
LOCALES_DIR="${LOCALES_DIR:-locales}" PRIMARY="${PRIMARY:-en}" GITHUB_STEP_SUMMARY="${GITHUB_STEP_SUMMARY:-/dev/null}" bash -e "$STEP"
code=$?
rm -f "$STEP"
echo "==> step exit code: $code"
exit $code
