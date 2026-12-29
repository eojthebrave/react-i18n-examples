// The app itself. Read this file to see how text is written in the code.
//
// It shows the four kinds of string this approach uses:
//
//   - a plain string                     the title
//   - a string with a value put into it  the hours (src/BranchHours.jsx)
//   - a sentence with a link inside it   the intro, with <Trans>
//   - a plural                           the count of open branches
//
// The convention behind all four: the English text stays here in the code,
// as the default of each string. Each string has a short key, then its
// English. "npm run i18n:extract" copies the English into
// locales/en/translation.json, and the other languages are translations of
// that file. A developer changes English in one place, here, and the checks
// notice. See ../../docs/when-english-changes.md
//
// What is NOT in this file is as important: no language switcher. The page
// around the app has one language, chosen by the CMS, and the app follows it.
//
// The same page in a standalone app is ../standalone-next9/pages/index.js
// (class component) and ../standalone-vite/src/pages/HoursPage.tsx (hooks).
import React from 'react';
import { Trans } from 'react-i18next';

import i18next, { shownLanguage } from './i18n';
import { getPathPrefix } from './pageLanguage';
import { BRANCHES, DAYS, openCount, dayName } from './branches';
import BranchHours from './BranchHours';

// A class component. In an embedded app the language is fixed when the page
// loads and the strings are bundled, so calling i18next.t() in render() is
// correct. (Do not do this in a server-rendered app: see ../standalone-next9.)
//
// i18next.t is the function that turns a key into text. Calling it on the
// shared object is the simplest thing that works, and it is also what the
// tool's "instrument" command writes into class components. It is safe here
// for two reasons: the language never changes while the page is open, so
// nothing has to redraw; and the script serves one visitor, so there is
// nobody to share a language with by mistake.
export default class HoursApp extends React.Component {
  constructor(props) {
    super(props);
    // The chosen day is ordinary component state. It is a fixed id ('mon'),
    // not text: what the visitor reads comes from dayName() below.
    this.state = { day: 'mon' };
  }

  render() {
    const { day } = this.state;
    const lang = shownLanguage();

    return (
      <section>
        {/* A plain string: the key, then the English. The key is what the
            translation files are indexed by; visitors never see it. */}
        <h2>{i18next.t('title', 'Library hours')}</h2>

        {/* A whole sentence with a link in it is one string. The link goes to
            another page of the site, in the page's language.

            The translator sees:
            "Choose a day ... on holidays: <1>about these hours</1>."
            Why not three strings, before, inside and after the link? Word
            order differs between languages, and a translator given three
            fragments cannot move the link to where it belongs.

            The 1 is the link's position among the pieces of the sentence,
            counting from 0: the text before it is 0, the link is 1. The
            translator keeps the tag and translates the words inside it.

            The address stays in the code, out of the translator's reach.
            getPathPrefix() puts the page's language prefix in front of it,
            so a visitor on a Spanish page goes on to /es/library/about-hours
            and not to the English page. */}
        <p id="intro">
          <Trans i18nKey="intro">
            Choose a day to see which branches are open. Hours can change on holidays: <a href={`/${getPathPrefix()}library/about-hours`}>about these hours</a>.
          </Trans>
        </p>

        {/* aria-label is read out by screen readers. It is text for a
            person, so it is translated like any other. */}
        <p role="group" aria-label={i18next.t('day', 'Day')}>
          {/* The day names are not in the translation files. dayName() asks
              the browser for them in the language the app is showing. */}
          {DAYS.map(code => (
            <button
              key={code}
              type="button"
              id={`day-${code}`}
              aria-pressed={code === day}
              onClick={() => this.setState({ day: code })}
            >
              {dayName(code, lang)}
            </button>
          ))}
        </p>

        {/* A plural. English has two forms; other languages have more.

            Pass the number as "count" and give one English default per
            English form. i18next picks the form for the number in the
            current language. The files then hold one key per form:
            openCount_one and openCount_other in English, and four keys in
            Russian (_one, _few, _many, _other). "extract" creates the right
            keys for each language.

            Do not choose the form in code with a test for count equal to 1.
            That rule is only true of English. */}
        <p id="open-count">
          {i18next.t('openCount', {
            count: openCount(day),
            defaultValue_one: '{{count}} branch is open on this day.',
            defaultValue_other: '{{count}} branches are open on this day.',
          })}
        </p>

        {/* Branch names come from data, not from the translation files.
            See src/branches.js. */}
        <ul>
          {BRANCHES.map(branch => (
            <BranchHours key={branch.id} branch={branch} day={day} />
          ))}
        </ul>
      </section>
    );
  }
}
