import React from 'react';
import App from 'next/app';
import { I18nextProvider } from 'react-i18next';

import { LANG_PARAM } from '../lib/config';
import { makeI18n } from '../lib/i18n';
import { resolveLang, saveLangCookie } from '../lib/lang';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default class ExampleApp extends App {
  // Runs on the server for the first page and in the browser for each
  // navigation after that. Both go through the same rule.
  static async getInitialProps({ Component, ctx }) {
    const lang = resolveLang(ctx);

    // A supported ?lang= is a choice: save it so the next click keeps it.
    if (ctx.query[LANG_PARAM] === lang) {
      saveLangCookie(lang, ctx.res);
    }

    const pageProps = Component.getInitialProps
      ? await Component.getInitialProps(ctx)
      : {};

    return { pageProps, lang };
  }

  // One i18next instance per App instance. On the server Next constructs the
  // App for every request, so each request gets its own instance. In the
  // browser a new instance replaces the old one when the language changes.
  getI18n() {
    const { lang } = this.props;

    if (!this.i18n || this.i18n.language !== lang) {
      this.i18n = makeI18n(lang);
    }

    return this.i18n;
  }

  componentDidUpdate(prevProps) {
    if (prevProps.lang !== this.props.lang) {
      document.documentElement.lang = this.props.lang;
    }
  }

  render() {
    const { Component, pageProps, router } = this.props;

    return (
      <I18nextProvider i18n={this.getI18n()}>
        <LanguageSwitcher router={router} />
        <Component {...pageProps} />
      </I18nextProvider>
    );
  }
}
