// The document: the <html> and <body> around every page. Next renders it on
// the server only.
//
// It is here for one attribute: <html lang>. That attribute tells screen
// readers which voice to use, browsers whether to offer a translation, and
// search engines what language the page is in. It has to be right in the
// HTML the server sends, before any script runs.
//
// The value comes from the same resolveLang() that pages/_app.js uses, so
// the attribute and the text cannot disagree.
//
// A browser-only app has no server to do this. Compare applyToDocument() in
// ../standalone-vite/src/i18n.ts, which sets it by script.
import React from 'react';
import Document, { Head, Main, NextScript } from 'next/document';

import { resolveLang } from '../lib/lang';

// Sets <html lang> on the server from the same rule the app uses, so screen
// readers and browsers know the page's language before any script runs.
export default class ExampleDocument extends Document {
  static async getInitialProps(ctx) {
    const page = await ctx.renderPage();

    // ctx is the same Next context _app.js received: request and query.
    return { ...page, lang: resolveLang(ctx) };
  }

  render() {
    return (
      <html lang={this.props.lang}>
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </html>
    );
  }
}
