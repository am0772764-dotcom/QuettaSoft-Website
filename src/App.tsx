import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PortfolioDetailPage } from './pages/PortfolioDetailPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { UpdateDetailPage } from './pages/UpdateDetailPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <AuthProvider>
            <MotionConfig reducedMotion="user">
              <BrowserRouter>
                <ScrollToTop />
                <Routes>
                  {/* Standalone Separate Admin Portal (no public navbar/footer) */}
                  <Route path="/admin" element={<AdminPortalPage />} />
                  <Route path="/admin/login" element={<AdminPortalPage />} />

                  {/* Public QuettaSoft Website */}
                  <Route
                    path="*"
                    element={
                      <Layout>
                        <Routes>
                          <Route path="/" element={<HomePage />} />
                          <Route path="/about" element={<AboutPage />} />
                          <Route path="/services" element={<ServicesPage />} />
                          <Route
                            path="/services/:slug"
                            element={<ServiceDetailPage />}
                          />
                          <Route path="/courses" element={<CoursesPage />} />
                          <Route
                            path="/courses/:slug"
                            element={<CourseDetailPage />}
                          />
                          <Route path="/portfolio" element={<PortfolioPage />} />
                          <Route
                            path="/portfolio/:slug"
                            element={<PortfolioDetailPage />}
                          />
                          <Route path="/pricing" element={<HomePage />} />
                          <Route path="/updates" element={<UpdatesPage />} />
                          <Route
                            path="/updates/:slug"
                            element={<UpdateDetailPage />}
                          />
                          <Route path="/contact" element={<ContactPage />} />
                          <Route path="/login" element={<LoginPage />} />
                          <Route path="/signup" element={<SignUpPage />} />
                          <Route path="/register" element={<SignUpPage />} />
                          <Route path="/dashboard" element={<DashboardPage />} />
                          <Route path="/student" element={<DashboardPage />} />
                          <Route
                            path="/privacy"
                            element={<LegalPage mode="privacy" />}
                          />
                          <Route path="/terms" element={<LegalPage mode="terms" />} />
                          <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                      </Layout>
                    }
                  />
                </Routes>
              </BrowserRouter>
            </MotionConfig>
          </AuthProvider>
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  );
}
