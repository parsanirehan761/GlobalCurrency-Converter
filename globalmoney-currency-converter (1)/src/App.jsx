import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import Analytics from './pages/Analytics';
import Converter from './pages/Converter';
import Dashboard from './pages/Dashboard';
import Favorites from './pages/Favorites';
import History from './pages/History';
import MultiCurrency from './pages/MultiCurrency';
import Rates from './pages/Rates';
import Settings from './pages/Settings';

export default function App() {
  const location = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/converter" element={<Converter />} />
          <Route path="/rates" element={<Rates />} />
          <Route path="/charts" element={<Analytics />} />
          <Route path="/multi" element={<MultiCurrency />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </MotionConfig>
  );
}
