import { Link, useSearchParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { BRANCHES, DAYS, openCount, dayName } from '../branches';
import BranchHours from '../BranchHours';

export default function HoursPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const asked = params.get('day') ?? '';
  const day = DAYS.includes(asked) ? asked : 'mon';
  const lang = i18n.resolvedLanguage ?? 'en';

  return (
    <main>
      <h1>{t('title', 'Library hours')}</h1>

      {/* A whole sentence with a link in it is one string. The translator
          sees: "Choose a day ... on holidays: <1>about these hours</1>." */}
      <p id="intro">
        <Trans i18nKey="intro">
          Choose a day to see which branches are open. Hours can change on holidays: <Link to="/about">about these hours</Link>.
        </Trans>
      </p>

      <nav aria-label={t('day', 'Day')}>
        {DAYS.map((code) =>
          code === day ? (
            <strong key={code}>{dayName(code, lang)} </strong>
          ) : (
            <Link key={code} id={`day-${code}`} to={{ pathname: '/', search: `?day=${code}` }}>
              {dayName(code, lang)}{' '}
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
        {BRANCHES.map((branch) => (
          <BranchHours key={branch.id} branch={branch} day={day} />
        ))}
      </ul>
    </main>
  );
}
