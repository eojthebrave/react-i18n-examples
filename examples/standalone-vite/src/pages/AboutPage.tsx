import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <main>
      <h1>{t('aboutTitle', 'About the opening hours')}</h1>
      <p>{t('aboutBody', 'This is a made-up example. The branches and their hours are invented.')}</p>
      <p>
        <Link id="back" to="/">
          {t('back', 'Back to the hours')}
        </Link>
      </p>
    </main>
  );
}
