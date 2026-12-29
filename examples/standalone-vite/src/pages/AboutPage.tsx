// A second page, there so that navigation can be tried.
//
// Notice that nothing about the language appears in this file: no
// parameter, no cookie, no prefix on the link. The language was chosen once
// in src/i18n.ts, so pages only ask for text.
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <main>
      <h1>{t('aboutTitle', 'About these hours')}</h1>
      {/* A whole paragraph is one string. Keep sentences that belong
          together in one string, so the translator sees them together. */}
      <p>{t('aboutBody', 'This is a made-up example. The branches and their hours are invented.')}</p>
      <p>
        {/* An ordinary router link. The language holds across it because
            i18next is still running; nothing has to be passed along. */}
        <Link id="back" to="/">
          {t('back', 'Back to the hours')}
        </Link>
      </p>
    </main>
  );
}
