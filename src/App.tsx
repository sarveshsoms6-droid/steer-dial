import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { ChatPage } from './pages/ChatPage';
import { ComparePage } from './pages/ComparePage';
import { JourneysPage } from './pages/JourneysPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';
import { useAppStore } from './store/useAppStore';

export function App() {
  const { theme, mode, language, lowBandwidth } = useAppStore();

  useEffect(() => {
    document.title = 'Steer Dialed';
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-low-bandwidth', String(lowBandwidth));
    root.lang = language;
    try {
      window.localStorage.setItem('interaction-dial-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme, mode, language, lowBandwidth]);

  return (
    <MotionConfig reducedMotion={lowBandwidth ? 'always' : 'user'}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/journeys" element={<JourneysPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
