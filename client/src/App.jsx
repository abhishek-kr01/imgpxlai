import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import EditorLayout from './layouts/EditorLayout';
import DesignSystemShowcase from './pages/DesignSystemShowcase';
import Home from './pages/public/Home';
import ToolsOverview from './pages/public/ToolsOverview';
import Pricing from './pages/public/Pricing';
import Login from './pages/public/Login';
import LegalPage from './pages/public/LegalPage';
import NotFound from './pages/public/NotFound';
import Dashboard from './pages/protected/Dashboard';

function Placeholder({ name }) {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4 text-center">
      <h1 className="text-2xl font-display font-bold mb-2">{name}</h1>
      <p className="text-sm text-secondary-text">Placeholder route — to be implemented in upcoming phases.</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/tools" element={<PublicLayout><ToolsOverview /></PublicLayout>} />
          <Route path="/pricing" element={<PublicLayout><Pricing /></PublicLayout>} />
          <Route path="/privacy" element={<PublicLayout><LegalPage type="privacy" /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout><LegalPage type="terms" /></PublicLayout>} />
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
                <EditorLayout
                  toolRail={<span className="text-xs text-muted-text">Tools</span>}
                  canvas={<span className="text-sm text-secondary-text">Editor Canvas</span>}
                  settingsPanel={<span className="text-sm text-secondary-text">Settings Panel</span>}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <DashboardLayout><Placeholder name="My Images" /></DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <ProtectedRoute>
                <DashboardLayout><Placeholder name="Payment History" /></DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout><Placeholder name="Settings" /></DashboardLayout>
              </ProtectedRoute>
            }
          />

          {import.meta.env.DEV && (
            <Route path="/dev/design-system" element={<DesignSystemShowcase />} />
          )}
          <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
