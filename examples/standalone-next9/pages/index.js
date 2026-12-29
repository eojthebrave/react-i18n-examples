import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Translation, Trans } from 'react-i18next';

import { BRANCHES, DAYS, isDay, openCount, dayName } from '../data/branches';
import BranchHours from '../components/BranchHours';

// A class component. It cannot use the useTranslation() hook, so render()
// asks <Translation> for the t() of this request and hands it on.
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
          <title>{t('title', 'Library hours')}</title>
        </Head>

        <h1>{t('title', 'Library hours')}</h1>

        {/* A whole sentence with a link in it is one string. The translator
            sees: "Choose a day ... on holidays: <1>about these hours</1>." */}
        <p id="intro">
          <Trans i18nKey="intro" t={t}>
            Choose a day to see which branches are open. Hours can change on holidays: <a href="/about">about these hours</a>.
          </Trans>
        </p>

        <nav aria-label={t('day', 'Day')}>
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

        {/* A plural. English has two forms; other languages have more. */}
        <p id="open-count">
          {t('openCount', {
            count: openCount(day),
            defaultValue_one: '{{count}} branch is open on this day.',
            defaultValue_other: '{{count}} branches are open on this day.',
          })}
        </p>

        <ul>
          {BRANCHES.map(branch => (
            <BranchHours key={branch.id} branch={branch} day={day} />
          ))}
        </ul>
      </main>
    );
  }
}
