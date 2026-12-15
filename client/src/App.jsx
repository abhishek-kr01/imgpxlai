import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import EditorLayout from './layouts/EditorLayout';
import DesignSystemShowcase from './pages/DesignSystemShowcase';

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
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout><Placeholder name="Landing Page" /></PublicLayout>} />
        <Route path="/login" element={<AuthLayout><Placeholder name="Login" /></AuthLayout>} />
        <Route path="/dashboard" element={<DashboardLayout><Placeholder name="Dashboard" /></DashboardLayout>} />
        <Route
          path="/editor"
          element={
            <EditorLayout
              toolRail={<span className="text-xs text-muted-text">Tools</span>}
              canvas={<span className="text-sm text-secondary-text">Editor Canvas</span>}
              settingsPanel={<span className="text-sm text-secondary-text">Settings Panel</span>}
            />
          }
        />
        {import.meta.env.DEV && (
          <Route path="/dev/design-system" element={<DesignSystemShowcase />} />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
