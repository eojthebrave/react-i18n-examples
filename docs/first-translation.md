# First translation into a new language

Do this after the app is converted and the checks pass in English
([convert an app](convert-an-app.md)).

## Steps

1. **Add the language code** in three places. Three, because three things
   each need to know: the tool (to create and check the file), the language
   rule (to accept the code from a visitor), and the bundle (to ship the
   strings). Miss one and the language is quietly ignored. In the Next 9 example these are
   `locales` in `i18next.config.mjs`, `SUPPORTED_LANGS` and `LANG_NAMES` in
   `lib/config.js`, and the imports in `lib/i18n.js`. The other examples have
   the same three under `src/`.

2. **Create the empty file.**

   ```sh
   npm run i18n:extract
   ```

   Let the tool make the file; do not copy the English one. This writes
   `locales/CODE/translation.json` with every key and empty values. It includes the plural keys that language needs: Russian gets
   `_one`, `_few`, `_many` and `_other` where English has two.

3. **Translate.** Give the English file and the new file to an approved AI
   tool with the [translation prompt](../prompts/translate-new-language.md).
   Save the answer over the new file.

4. **Run the checks.**

   ```sh
   npm run i18n:check
   ```

   Fix what they report. A common one: a placeholder was translated
   (`{{nombre}}` for `{{name}}`). Run the checks before asking a person to
   review, so their time goes on the words and not on broken brackets.

5. **Optional second look.** Run the
   [review prompt](../prompts/review-translation.md). It looks for what the
   checks cannot see.

6. **Open a pull request.** Say in it that the text is machine translation
   and who is asked to review it. The pull request is the record of who
   checked what: there is no other system keeping track.

7. **A person who reads the language reviews it**, in the browser if
   possible, not only as JSON. A sentence can be correct by itself and wrong
   for the button or heading it sits on. See
   [what the checks miss](what-the-checks-miss.md) for what to look at.

8. **Look at the app in that language** with counts of 1, 3 and 5.

## What a valid translation file is

- Valid JSON.
- Exactly the keys that `extract` wrote for that language. No more, no fewer.
- No empty values.
- The same `{{placeholders}}` and the same numbered tags as the English.

There is no separate schema. The English file is the definition, and the
three checks compare against it. A fixed schema would have to be rewritten
every time a string was added; comparing with the English file needs no
upkeep.

## While a translation is missing

A string with an empty value shows the English text, not a blank. This needs
`returnEmptyString: false` in the i18next set-up (on in every example).

## Tested and not tested

- Tested here: steps 2 and 4 on the three examples, for Spanish and Russian.
- The Spanish and Russian files in this repo were written by an AI tool
  directly. **The prompts were not used to make them and have not been
  tried.**
- **No person who reads Spanish or Russian has reviewed any translation
  here.** Step 7 has never been done.
