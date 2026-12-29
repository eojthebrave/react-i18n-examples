// OPTIONAL. Replaces src/App.tsx for prefixes with real paths.
//
// Two changes from ../standalone-vite/src/App.tsx, and both come from
// leaving hash routing: the router is given the language prefix as its
// "basename", and the app gains its own "not found" page.
//
// Note the new string below ('notFound'). It would have to be extracted and
// translated like any other; that was not done for this optional file.
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import { DEFAULT_LANG } from './config';
import { prefixFor } from './lang';
import LanguageSwitcher from './LanguageSwitcher';
import HoursPage from './pages/HoursPage';
import AboutPage from './pages/AboutPage';

// The host serves index.html for every path, so the app needs its own
// "not found" page. It is still sent with status 200.
function NotFoundPage() {
  const { t } = useTranslation();
  return <h1>{t('notFound', 'Page not found')}</h1>;
}

// The language is fixed for the life of the page, so the basename is too:
// every <Link> and navigate() stays inside the prefix without being changed.
export const App = () => (
  <Router basename={prefixFor(i18n.resolvedLanguage ?? DEFAULT_LANG) || '/'}>
    <LanguageSwitcher />
    <Routes>
      <Route path="/" element={<HoursPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Router>
);

export default App;
