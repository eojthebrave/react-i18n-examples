import React from 'react';
import { Trans } from 'react-i18next';

import i18next, { shownLanguage } from './i18n';
import { getPathPrefix } from './pageLanguage';
import { BRANCHES, DAYS, openCount, dayName } from './branches';
import BranchHours from './BranchHours';

// A class component. In an embedded app the language is fixed when the page
// loads and the strings are bundled, so calling i18next.t() in render() is
// correct. (Do not do this in a server-rendered app: see ../standalone-next9.)
export default class HoursApp extends React.Component {
  constructor(props) {
    super(props);
    this.state = { day: 'mon' };
  }

  render() {
    const { day } = this.state;
    const lang = shownLanguage();

    return (
      <section>
        <h2>{i18next.t('title', 'Library hours')}</h2>

        {/* A whole sentence with a link in it is one string. The link goes to
            another page of the site, in the page's language. */}
        <p id="intro">
          <Trans i18nKey="intro">
            Choose a day to see which branches are open. Hours can change on holidays: <a href={`/${getPathPrefix()}library/about-hours`}>about these hours</a>.
          </Trans>
        </p>

        <p role="group" aria-label={i18next.t('day', 'Day')}>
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

        {/* A plural. English has two forms; other languages have more. */}
        <p id="open-count">
          {i18next.t('openCount', {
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
      </section>
    );
  }
}
