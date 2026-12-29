// The app wrapper. Next renders this component around every page, so it is
// the one place where the language is chosen and handed to the rest of the
// app.
//
// What happens on each page view:
//
//   1. getInitialProps() asks the rule in lib/lang.js for the language.
//   2. If the address carried ?lang=, the choice is saved to the cookie.
//   3. render() makes the i18next object for that language (lib/i18n.js)
//      and puts it in <I18nextProvider>. Every component below can then
//      get it with useTranslation() or <Translation>.
//
// The browser-only example does the same three things once, at start-up, in
// ../standalone-vite/src/i18n.ts
import React from 'react';
import App from 'next/app';
import { I18nextProvider } from 'react-i18next';

import { LANG_PARAM } from '../lib/config';
import { makeI18n } from '../lib/i18n';
import { resolveLang, saveLangCookie } from '../lib/lang';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default class ExampleApp extends App {
  // Runs on the server for the first page and in the browser for each
  // navigation after that. Both go through the same rule, so a page built
  // on the server and the same page reached by a click show one language.
  static async getInitialProps({ Component, ctx }) {
    const lang = resolveLang(ctx);

    // A supported ?lang= is a choice: save it so the next click keeps it.
    // The comparison is true only when the rule's answer came from the
    // address. A language guessed from the browser is not saved, and an
    // unsupported ?lang=zz is not saved either.
    if (ctx.query[LANG_PARAM] === lang) {
      saveLangCookie(lang, ctx.res);
    }

    // Standard Next 9: let the page load its own data.
    const pageProps = Component.getInitialProps
      ? await Component.getInitialProps(ctx)
      : {};

    // "lang" travels to the browser with the page's other props, so the
    // browser starts in the language the server rendered.
    return { pageProps, lang };
  }

  // One i18next instance per App instance. On the server Next constructs the
  // App for every request, so each request gets its own instance. In the
  // browser a new instance replaces the old one when the language changes.
  //
  // This is what keeps two visitors' languages apart on the server. A single
  // shared instance would have one current language for the whole process.
  getI18n() {
    const { lang } = this.props;

    if (!this.i18n || this.i18n.language !== lang) {
      this.i18n = makeI18n(lang);
    }

    return this.i18n;
  }

  // In the browser, a click on the switcher changes the language without
  // loading a new document, so pages/_document.js does not run again.
  // Keep <html lang> right by hand: screen readers use it to pick a voice.
  componentDidUpdate(prevProps) {
    if (prevProps.lang !== this.props.lang) {
      document.documentElement.lang = this.props.lang;
    }
  }

  render() {
    const { Component, pageProps, router } = this.props;

    // Everything inside the provider can translate. A component rendered
    // outside it (in a test or in Storybook, for example) needs its own
    // provider. Without one it shows the English default from the code in
    // every language, and no error says why.
    return (
      <I18nextProvider i18n={this.getI18n()}>
        <LanguageSwitcher router={router} />
        <Component {...pageProps} />
      </I18nextProvider>
    );
  }
}
