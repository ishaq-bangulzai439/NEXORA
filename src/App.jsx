
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import StartupIntro from './components/StartupIntro';

import Home from './pages/public/Home';
import About from './pages/About';
import PricingPage from './pages/PricingPage';
import AIStudioPage from './pages/AIStudioPage';
import DashboardPage from './pages/DashboardPage';
import SolutionsPage from './pages/SolutionsPage';
import AuthPage from './pages/AuthPage';

import ContactPage from './pages/ContactPages';
import TestimonialsPage from './pages/TestimonialsPage';
import FeaturesPage from './pages/FeaturesPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Admin Dashboard
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [showIntro, setShowIntro] = useState(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const isRefresh = navigation?.type === 'reload';

    try {
      const alreadyShown = sessionStorage.getItem('nexora-intro-shown');

      if (isRefresh || !alreadyShown) {
        sessionStorage.setItem('nexora-intro-shown', 'true');
        return true;
      }
    } catch {
      return false;
    }

    return false;
  });

  useEffect(() => {
    if (!showIntro) return;

    const introTimer = window.setTimeout(
      () => setShowIntro(false),
      2350
    );

    return () => window.clearTimeout(introTimer);
  }, [showIntro]);

  return (
    <BrowserRouter>
      {showIntro && <StartupIntro />}

      <div
        className={
          showIntro
            ? 'nexora-app nexora-app-loading'
            : 'nexora-app nexora-app-ready'
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/ai-studio" element={<AIStudioPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Admin Dashboard */}
          <Route path="/admin/login" element={<AuthPage />} />
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/solutions/:type" element={<SolutionsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />

          <Route
            path="*"
            element={
              <main
                style={{
                  padding: '80px 20px',
                  textAlign: 'center',
                }}
              >
                <h1>404 - Page Not Found</h1>
                <p>The page you are looking for does not exist.</p>
              </main>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
