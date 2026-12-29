// The entry point: the script a CMS page loads with a <script> tag.
//
// The page must contain an empty element with the id "library-hours". The
// app draws itself inside it and touches nothing else on the page.
//
// The order of the imports matters. './i18n' reads the page's language and
// starts i18next when it is imported, and that has to be finished before
// React draws the first component.
import React from 'react';
import ReactDOM from 'react-dom';

import { shownLanguage } from './i18n'; // must run before any component renders
import HoursApp from './HoursApp';

const container = document.getElementById('library-hours');

// The same script may be loaded on pages that have no box for it. Do
// nothing there, quietly.
if (container) {
  // When the page is in a language this app has no file for, the app shows
  // English. Say so on the container, so screen readers read it as English.
  //
  // The page says <html lang="fr">, so without this a screen reader would
  // read the English text with French pronunciation. A lang attribute on an
  // inner element overrides the page's for everything inside it. When the
  // app does have the page's language, the two attributes simply agree.
  container.setAttribute('lang', shownLanguage());
  ReactDOM.render(<HoursApp />, container);
}
