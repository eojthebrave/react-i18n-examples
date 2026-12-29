import React from 'react';
import Document, { Head, Main, NextScript } from 'next/document';

import { resolveLang } from '../lib/lang';

// Sets <html lang> on the server from the same rule the app uses, so screen
// readers and browsers know the page's language before any script runs.
export default class ExampleDocument extends Document {
  static async getInitialProps(ctx) {
    const page = await ctx.renderPage();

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
