// A second page, as a function component.
//
// Two things to notice. A function component gets its translator from the
// useTranslation() hook, which is shorter than the <Translation> wrapper a
// class needs (compare pages/index.js). And nothing about the language
// appears in this file: no parameter, no cookie, no prefix on the link. The
// language rule runs in pages/_app.js, so pages only ask for text.
import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function AboutPage() {
  // The translator for this request, from the provider in pages/_app.js.
  const { t } = useTranslation();

  return (
    <main>
      <Head>
        <title>{t('aboutTitle', 'About these hours')}</title>
      </Head>
      <h1>{t('aboutTitle', 'About these hours')}</h1>
      {/* A whole paragraph is one string. Keep sentences that belong
          together in one string, so the translator sees them together. */}
      <p>{t('aboutBody', 'This is a made-up example. The branches and their hours are invented.')}</p>
      <p>
        {/* An ordinary link. The cookie keeps the language across it. */}
        <Link href="/">
          <a id="back">{t('back', 'Back to the hours')}</a>
        </Link>
      </p>
    </main>
  );
}
