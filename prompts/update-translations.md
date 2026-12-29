# Prompt: update translations after English changed

Use after `npm run i18n:extract` has emptied the strings whose English
changed. Only the empty values are to be filled. Paste everything below the
line, then the two files. Repeat for each language.

Afterwards, look at `git diff` for the language file. Only the lines that were
empty should have changed.

---

You are updating the LANGUAGE (language code: CODE) translation of a
public-service web app. Some English text changed.

I will give you two JSON files:

1. The current English file.
2. The CODE file. Most values are already translated. Some values are empty
   (`""`). Those are the strings whose English changed, or new strings.

Do this:

- For every key whose value is empty, write the translation of the current
  English text for that key.
- **Copy every value that is not empty exactly as it is, character for
  character.** Do not improve, correct or reformat it, even if you think it
  is wrong.
- Match the wording of the existing translations: use the same words for the
  same things.
- For an empty plural key that the English file does not have (for example
  `openCount_few`), translate the English `_other` form using the grammar that
  form needs.

## Rules

**Output**

- Return only valid JSON. No explanation, no notes, no code fence.
- Use exactly the same keys as the file you were given, in the same order. Do not add, remove or rename a key.
- Every value is a string.

**Placeholders**

- Text in double curly braces, such as `{{name}}` or `{{count}}`, is filled in by the app. Copy each placeholder exactly as written. Do not translate the word inside the braces.
- You may move a placeholder to where it belongs in the sentence.
- Every placeholder in the English must be in the translation. Do not add new ones.

**Numbered tags**

- Tags such as `<1>about these hours</1>` mark a link or bold text. Keep every tag, with the same number. Translate the words inside it.
- Do not add, remove or renumber tags. Do not turn them into HTML.
- The words inside a tag must mean the same as the English words inside the tag with that number. If the English has two links, check that each link text is still on the right link.

**Plural keys**

- Keys ending in `_zero`, `_one`, `_two`, `_few`, `_many` or `_other` are forms of one sentence for different numbers. The file already has the forms this language needs. Fill in every one.
- Keep `{{count}}` in every form. Do not write the number as a word.
- Use the grammar each form needs in this language. For example Russian uses `_one` for 1, 21, 31; `_few` for 2 to 4, 22 to 24; `_many` for 0, 5 to 20; `_other` for fractions.

**Tone**

- This is a public service. Write in plain language that anyone can follow.
- Short sentences. Everyday words. No slang, no legal or technical wording.
- Be polite and neutral. Use the formal "you" where the language has one (Spanish: usted. Russian: вы).
- Use the same word for the same thing every time.
- Do not translate names of places, buildings, people or products, web addresses, or email addresses.

## The files

English file:

```json
PASTE locales/en/translation.json HERE
```

CODE file with empty values to fill in:

```json
PASTE locales/CODE/translation.json HERE
```

Return the complete CODE file as JSON and nothing else.
