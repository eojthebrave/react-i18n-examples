# Prompts

Plain text to paste into an AI tool. Replace the parts in CAPITALS.

## Why have standard prompts

A translation file has rules that a general-purpose AI tool does not know
unless told: copy every `{{placeholder}}` exactly, keep the numbered tags,
fill in every plural form, return only JSON. A tool that is not told can
break any of them. Some breaks fail the checks and cost a second round.
Others pass the checks and reach a reviewer, or a visitor (see
[what the checks miss](../docs/what-the-checks-miss.md)). Writing the rules
down once also means every app and every language gets the same
instructions, including the same tone.

Each prompt file has a short note for you at the top, then a line (`---`),
then the text to paste. The "Rules" section in the three translation prompts
was written from what went wrong in earlier trials.

## Which one to use

| File | Use it when |
|---|---|
| [translate-new-language.md](translate-new-language.md) | Adding a language to an app |
| [update-translations.md](update-translations.md) | English changed and some strings were emptied |
| [review-translation.md](review-translation.md) | Before a person reviews: a second look for the mistakes the checks miss |
| [convert-an-app.md](convert-an-app.md) | Asking a coding agent to convert an app to i18next |

## Before you use them

- **These prompts have not been tried yet.** They were written from what went
  wrong in two trial conversions. Expect to adjust them.
- Use only an AI tool your organisation has approved for this text.
- An AI translation is a first draft. Run the checks, then have a person who
  reads the language review it. See [first translation](../docs/first-translation.md).
- The rules section is the same in the three translation prompts on purpose.
  If you change it, change all three.
