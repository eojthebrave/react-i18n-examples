// The app's routes.
//
// Notice what is not here: nothing about languages. No route per language,
// no language in any path. The language is not part of the address in this
// approach (except for a moment, as ?lang=), so the routes of an existing
// app stay exactly as they are. That is the main reason for choosing this
// rule over path prefixes such as /es/about. For what prefixes would change
// in this file, see ../path-prefix/vite/App.paths.tsx
//
// HashRouter keeps the route after a # sign (/#/about). A static host then
// only ever serves one file, with no rewrite rules to set up.
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import HoursPage from './pages/HoursPage';
import AboutPage from './pages/AboutPage';

export const App = () => (
  <Router>
    {/* Outside <Routes>, so it shows on every page. */}
    <LanguageSwitcher />
    <Routes>
      <Route path="/" element={<HoursPage />} />
      <Route path="/about" element={<AboutPage />} />
    </Routes>
  </Router>
);

export default App;
