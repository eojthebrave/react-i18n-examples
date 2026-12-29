// The main page. Read this file to see how text is written in the code.
//
// It shows the four kinds of string this approach uses:
//
//   - a plain string                     the title
//   - a string with a value put into it  the hours (components/BranchHours.js)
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
// This page is also a class component, which many apps of this age still
// have. The same page as a function component is
// ../standalone-vite/src/pages/HoursPage.tsx
import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Translation, Trans } from 'react-i18next';

import { BRANCHES, DAYS, isDay, openCount, dayName } from '../data/branches';
import BranchHours from '../components/BranchHours';

// A class component. It cannot use the useTranslation() hook, so render()
// asks <Translation> for the t() of this request and hands it on.
//
// t is the function that turns a key into text. It must be the one that
// belongs to this request, and <Translation> gets that one from the
// provider in pages/_app.js. Importing i18next and calling its global t()
// here would compile and would look right when tried alone. Under load it
// would show one visitor another visitor's language (see lib/i18n.js).
export default class HoursPage extends React.Component {
  static getInitialProps({ query }) {
    return { day: isDay(query.day) ? query.day : 'mon' };
  }

  render() {
    return (
      <Translation>{(t, { lng }) => this.renderPage(t, lng)}</Translation>
    );
  }

  renderPage(t, lang) {
    const { day } = this.props;

    return (
      <main>
        <Head>
          {/* A plain string: the key, then the English. The key is what the
              translation files are indexed by; visitors never see it. */}
          <title>{t('title', 'Library hours')}</title>
        </Head>

        {/* The same key twice is one string, translated once. */}
        <h1>{t('title', 'Library hours')}</h1>

        {/* A whole sentence with a link in it is one string. The translator
            sees: "Choose a day ... on holidays: <1>about these hours</1>."

            Why not three strings, before, inside and after the link? Word
            order differs between languages, and a translator given three
            fragments cannot move the link to where it belongs.

            The 1 is the link's position among the pieces of the sentence,
            counting from 0: the text before it is 0, the link is 1. The
            translator keeps the tag and translates the words inside it. The
            link itself (the href) stays in the code, out of the translator's
            reach. "t={t}" makes <Trans> use this request's translator. */}
        <p id="intro">
          <Trans i18nKey="intro" t={t}>
            Choose a day to see which branches are open. Hours can change on holidays: <a href="/about">about these hours</a>.
          </Trans>
        </p>

        {/* aria-label is read out by screen readers. It is text for a
            person, so it is translated like any other. */}
        <nav aria-label={t('day', 'Day')}>
          {/* The day names are not in the translation files. dayName() asks
              the JavaScript runtime for them in the current language. */}
          {DAYS.map(code =>
            code === day ? (
              <strong key={code}>{dayName(code, lang)} </strong>
            ) : (
              <Link key={code} href={{ pathname: '/', query: { day: code } }}>
                <a id={`day-${code}`}>{dayName(code, lang)} </a>
              </Link>
            )
          )}
        </nav>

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
          {t('openCount', {
            count: openCount(day),
            defaultValue_one: '{{count}} branch is open on this day.',
            defaultValue_other: '{{count}} branches are open on this day.',
          })}
        </p>

        {/* Branch names come from data, not from the translation files.
            See data/branches.js. */}
        <ul>
          {BRANCHES.map(branch => (
            <BranchHours key={branch.id} branch={branch} day={day} />
          ))}
        </ul>
      </main>
    );
  }
}
