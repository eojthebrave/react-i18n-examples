#!/bin/sh
# Walks checks/minimal-app through five states and prints the exit code of
# the checks in each. Puts every file back afterwards, also if interrupted.
#   cd checks/minimal-app && npm ci && cd .. && sh demo.sh
cd "$(dirname "$0")/minimal-app" || exit 1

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

echo "### 1. Good: code, English file and Spanish file agree"
run_checks

echo "### 2. Broken placeholder: the Spanish says {{nombre}} where English says {{name}}"
sed -i.bak 's/{{name}}/{{nombre}}/' "$ES" && rm "$ES.bak"
run_checks
cp "$BACKUP/locales/es/translation.json" "$ES"

echo "### 3. Changed English: 'See you soon' becomes 'See you later' in the code, not yet extracted"
sed -i.bak "s/See you soon/See you later/" src/app.jsx && rm src/app.jsx.bak
run_checks

echo "### 4. After 'extract --sync-all': English file updated, the Spanish for that string emptied"
$CLI extract --sync-all > /dev/null 2>&1
echo "    es file now has:  $(grep '"bye"' "$ES" | sed 's/^ *//')"
run_checks

echo "### 5. Retranslated: the emptied Spanish string filled in again"
sed -i.bak 's/"bye": ""/"bye": "Hasta luego"/' "$ES" && rm "$ES.bak"
run_checks

echo "### Files restored to their committed state."
