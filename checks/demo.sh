#!/bin/sh
# A guided tour of the three translation checks.
#
# Walks checks/minimal-app through five states and prints the exit code of
# the checks in each. Puts every file back afterwards, also if interrupted.
#   cd checks/minimal-app && npm ci && cd .. && sh demo.sh
#
# The five states are the life of one string: everything agrees; a
# translation is damaged; the English changes; the tool notices and empties
# the translation; the translation is written again. States 3 to 5 are the
# loop a team goes through each time English text changes, described in
# ../docs/when-english-changes.md
#
# Read the output with this file open beside it. A recorded run is in
# demo-output.txt. What each check does is explained in
# minimal-app/check.sh and in README.md.
#
# Nothing here is needed in an app. It exists to show the checks working.
cd "$(dirname "$0")/minimal-app" || exit 1

# The demo edits real files. Keep a copy and put it back on any exit, so a
# run never leaves the repo changed.
BACKUP="$(mktemp -d)"
cp -R src locales "$BACKUP"/
restore() {
  rm -rf src locales
  cp -R "$BACKUP"/src "$BACKUP"/locales .
  rm -rf "$BACKUP"
}
trap restore EXIT
trap 'exit 130' INT TERM

CLI="npx --no-install i18next-cli"
ES=locales/es/translation.json

# Runs the three checks, hides the spinner lines, prints the exit code.
run_checks() {
  sh check.sh > "$BACKUP/out.txt" 2>&1
  code=$?
  # Drop spinner lines, colour codes and this machine's folder from the output.
  grep -v '⠋' "$BACKUP/out.txt" | sed -e "s/$(printf '\033')\[[0-9;]*m//g" -e "s#$PWD/##g" -e 's/^/    /'
  echo "==> exit code: $code"
  echo
}

# State 1. The starting point: all three checks pass.
echo "### 1. Good: code, English file and Spanish file agree"
run_checks

# State 2. A common mistake in a translation: the word inside the braces
# was translated too. The app would then show the braces to the visitor,
# because it has no value called "nombre" to put there. Only the third
# check, "lint", can see this. Afterwards the Spanish file is put back.
echo "### 2. Broken placeholder: the Spanish says {{nombre}} where English says {{name}}"
sed -i.bak 's/{{name}}/{{nombre}}/' "$ES" && rm "$ES.bak"
run_checks
cp "$BACKUP/locales/es/translation.json" "$ES"

# State 3. A developer changes English text in the code and does nothing
# else. The first check fails: the English file no longer matches the code.
echo "### 3. Changed English: 'See you soon' becomes 'See you later' in the code, not yet extracted"
sed -i.bak "s/See you soon/See you later/" src/app.jsx && rm src/app.jsx.bak
run_checks

# State 4. The developer runs the extract command (npm run i18n:extract in
# the examples). The English file is brought up to date. The Spanish for
# that one string is emptied, because it translates text that no longer
# exists. Now the first check passes and the second, "status", fails. That
# failure is the signal that a translation is needed.
echo "### 4. After 'extract --sync-all': English file updated, the Spanish for that string emptied"
$CLI extract --sync-all > /dev/null 2>&1
echo "    es file now has:  $(grep '"bye"' "$ES" | sed 's/^ *//')"
run_checks

# State 5. Somebody writes the new Spanish. All three checks pass again.
echo "### 5. Retranslated: the emptied Spanish string filled in again"
sed -i.bak 's/"bye": ""/"bye": "Hasta luego"/' "$ES" && rm "$ES.bak"
run_checks

echo "### Files restored to their committed state."
