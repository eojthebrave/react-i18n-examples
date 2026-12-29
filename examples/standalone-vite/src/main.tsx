// The entry point: the first file the browser runs.
//
// The order of the imports matters. './i18n' is imported for what it does,
// not for a value: it chooses the language and starts i18next. That has to
// be finished before React draws the first component, or the first paint
// would have no strings to show.
import React from 'react';
import ReactDOM from 'react-dom/client';
import './i18n'; // must run before any component renders
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
