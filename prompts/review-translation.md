# Prompt: review a translation for what the checks miss

Use after the automated checks pass and before a person reviews. The checks
already catch missing keys, missing plural forms, broken JSON, and renamed or
dropped placeholders and tags. This prompt asks for the things they do not
catch. It does not replace a reader of the language.

Paste everything below the line, then the two files.

---

You are checking the LANGUAGE (language code: CODE) translation of a
public-service web app against the English. Do not rewrite the translation.
Report problems only.

I will give you the English JSON file and the CODE JSON file. For every key in
the CODE file, compare its value with the English and look for exactly these
problems:

1. **Links on the wrong words.** For each numbered tag (`<1>…</1>`,
   `<3>…</3>`), the words inside it must mean the same as the English words
   inside the tag with the same number. Report any sentence where two tags
   have swapped places or a tag wraps different words.
2. **`{{count}}` missing from a plural form.** Every key ending in `_zero`,
   `_one`, `_two`, `_few`, `_many` or `_other` must contain `{{count}}` if the
   English forms do. Report a form where the number is typed as a digit or a
   word.
3. **Wrong grammar in a plural form.** Each form must use the grammar that
   form needs in this language (for example Russian `_few` for 2 to 4,
   `_many` for 5 to 20).
4. **Left in English.** The value is the same as the English, or still partly
   English, and it is not a name, a number or a web address.
5. **Spaces.** A space at the start or end, two spaces together, a missing
   space after a full stop, or a space the English does not have before a
   placeholder or tag. Also report a no-break space in the English that
   became an ordinary space.
6. **Meaning.** The translation says something different from the English,
   leaves part of it out, or adds something.
7. **Tone.** Not plain language: long sentences, slang, legal or technical
   wording, or the informal "you" where the formal one is expected
   (Spanish: usted. Russian: вы).
8. **Consistency.** The same English word translated in two different ways
   in this file without a reason.
9. **Gender or number that cannot be known.** The translation assumes a
   person's gender, or the gender of something a placeholder will fill in.

## Rules the translation was meant to follow (for reference)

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

## What to return

Return only valid JSON. No explanation, no notes, no code fence.

Use exactly the same keys as the CODE file, in the same order. For each key
the value is:

- `""` (an empty string) if you found no problem, or
- a short note in English: the number of the problem from the list above,
  what is wrong, and a suggested correction.

Example:

```json
{
  "closed": "",
  "intro": "1: <1> wraps 'días festivos' but the English <1> wraps 'about these hours'. Suggest: ...",
  "openCount_few": "2: {{count}} is missing; the number is typed as 'три'."
}
```

## The files

English file:

```json
PASTE locales/en/translation.json HERE
```

CODE file to check:

```json
PASTE locales/CODE/translation.json HERE
```
