import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <main>
      <Head>
        <title>{t('aboutTitle', 'About these hours')}</title>
      </Head>
      <h1>{t('aboutTitle', 'About these hours')}</h1>
      <p>{t('aboutBody', 'This is a made-up example. The branches and their hours are invented.')}</p>
      <p>
        <Link href="/">
          <a id="back">{t('back', 'Back to the hours')}</a>
        </Link>
      </p>
    </main>
  );
}
