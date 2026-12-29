# When English changes

The rule that makes this work: **English lives in the code**, as each
string's default.

```jsx
t('closed', 'Closed')
```

Change the text there. Never edit `locales/en/translation.json` by hand: if
you do, nothing notices that the other languages are now out of date.

Why this works: the tool can compare the English in the code with the
English in the file. When they differ, it knows the sentence changed, and so
it knows which translations are now translations of something else. If
English lived only in the file, an edit would leave nothing to compare with.

## Steps

1. **Change the English in the code.** For a new string, add a new
   `t('key', 'Text')`.

2. **The check now fails.** That is the reminder.

   ```
   $ npm run i18n:check
   ❌ Some files were updated. This should not happen in CI mode.
       ~ bye: "See you soon" → "See you later"
   ```

3. **Extract.**

   ```sh
   npm run i18n:extract
   ```

   This updates the English file and **empties that string in every other
   language**. Strings that did not change are not touched.

4. **The check fails again, at the next command.** Now it says a language is
   incomplete (output shortened).

   ```
   - es: 80% (4/5 keys), 1 untranslated
   Error: Incomplete translations detected.
   ```

   To see which strings: `npx --no-install i18next-cli status es`.

5. **Translate only the emptied strings.** Use the
   [update prompt](../prompts/update-translations.md), once per language.
   Then look at `git diff`: only the lines that were empty should differ.

6. **Run the checks again**, open a pull request, and have the changed
   strings reviewed.

`checks/demo.sh` runs this whole loop on a tiny app. Its output is in
[checks/demo-output.txt](../checks/demo-output.txt).

## In between

Until step 5 is done the app shows the new English for that string in every
language. It does not show the old translation and it does not show a blank.

You can merge the English change first and the translations later only if
you accept a failing check in between. The simple way is one pull request
with both.

## Small edits

A typo fix in English also empties every translation of that string. There
is no "minor change" switch. If the meaning did not change, put the old
translation back from `git diff`.

## Removing a string

Delete the `t()` call and run `npm run i18n:extract`. The key is removed from
every language file.

## On GitHub

The [workflows](../.github/workflows) run the same checks on each pull
request. The optional one lists the strings that need translating. See
[checks on GitHub](checks-on-github.md) for how to add them to an app.
They have been run on GitHub in this repository only.

## Tested and not tested

- Tested here: steps 1 to 4 and 6 on `checks/minimal-app` (the demo), and
  the listing step on a copy of the Vite example with two changed strings
  and one new one.
- From the trials, not re-run here: the same loop on two real apps.
- Tested here: removing a string, on a copy of `checks/minimal-app`.
- The update prompt has not been tried.
