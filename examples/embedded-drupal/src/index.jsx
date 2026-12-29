import React from 'react';
import ReactDOM from 'react-dom';

import { shownLanguage } from './i18n'; // must run before any component renders
import HoursApp from './HoursApp';

const container = document.getElementById('library-hours');

if (container) {
  // When the page is in a language this app has no file for, the app shows
  // English. Say so on the container, so screen readers read it as English.
  container.setAttribute('lang', shownLanguage());
  ReactDOM.render(<HoursApp />, container);
}
