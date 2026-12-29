import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import HoursPage from './pages/HoursPage';
import AboutPage from './pages/AboutPage';

export const App = () => (
  <Router>
    <LanguageSwitcher />
    <Routes>
      <Route path="/" element={<HoursPage />} />
      <Route path="/about" element={<AboutPage />} />
    </Routes>
  </Router>
);

export default App;
