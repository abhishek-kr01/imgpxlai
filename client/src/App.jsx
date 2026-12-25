import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import ErrorBoundary from './components/shared/ErrorBoundary';
import { Spinner } from './components/ui';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Home from './pages/public/Home';
import ToolsOverview from './pages/public/ToolsOverview';
import Pricing from './pages/public/Pricing';
import Login from './pages/public/Login';
import LegalPage from './pages/public/LegalPage';
import NotFound from './pages/public/NotFound';

const Dashboard = lazy(() => import('./pages/protected/Dashboard'));
const Editor = lazy(() => import('./pages/protected/Editor'));
const ImageHistory = lazy(() => import('./pages/protected/ImageHistory'));
const Settings = lazy(() => import('./pages/protected/Settings'));
const PaymentHistory = lazy(() => import('./pages/protected/PaymentHistory'));
const About = lazy(() => import('./pages/public/About'));
const DesignSystemShowcase = lazy(() => import('./pages/DesignSystemShowcase'));

function RouteLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              <Route path="/tools" element={<PublicLayout><ToolsOverview /></PublicLayout>} />
              <Route path="/pricing" element={<PublicLayout><Pricing /></PublicLayout>} />
              <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
              <Route path="/privacy" element={<PublicLayout><LegalPage type="privacy" /></PublicLayout>} />
              <Route path="/terms" element={<PublicLayout><LegalPage type="terms" /></PublicLayout>} />
              <Route path="/refund-policy" element={<PublicLayout><LegalPage type="refund" /></PublicLayout>} />
              <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout><Dashboard /></DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/editor"
                element={
                  <ProtectedRoute>
                    <Editor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/editor/:imageId"
                element={
                  <ProtectedRoute>
                    <Editor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <DashboardLayout><ImageHistory /></DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payments"
                element={
                  <ProtectedRoute>
                    <DashboardLayout><PaymentHistory /></DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <DashboardLayout><Settings /></DashboardLayout>
                  </ProtectedRoute>
                }
              />

              {import.meta.env.DEV && (
                <Route path="/dev/design-system" element={<DesignSystemShowcase />} />
              )}
              <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
