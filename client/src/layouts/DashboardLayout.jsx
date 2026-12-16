import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wand2, History, CreditCard, Settings, Menu, X, LogOut } from 'lucide-react';
import Logo from '../components/shared/Logo';
import CreditBadge from '../components/shared/CreditBadge';
import IconButton from '../components/ui/IconButton';
import { useAuth } from '../hooks/useAuth';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Editor', to: '/editor', icon: Wand2 },
  { label: 'My Images', to: '/history', icon: History },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const credits = user?.credits ?? 0;

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-primary-bg text-primary-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col border-r border-border bg-secondary-bg overflow-y-auto shrink-0">
        <div className="h-16 px-5 flex items-center border-b border-border">
          <Logo to="/dashboard" />
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-1" aria-label="Dashboard navigation">
          {SIDEBAR_ITEMS.map(({ label, to, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary-purple/15 text-primary-text border border-primary-purple/30'
                    : 'text-secondary-text hover:text-primary-text hover:bg-elevated-surface'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-full bg-secondary-bg border-r border-border flex flex-col z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-border">
              <Logo to="/dashboard" />
              <IconButton icon={X} label="Close sidebar" onClick={() => setSidebarOpen(false)} />
            </div>
            <nav className="p-3 flex flex-col gap-1">
              {SIDEBAR_ITEMS.map(({ label, to, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-secondary-text hover:text-primary-text hover:bg-elevated-surface"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-border bg-secondary-bg/90 backdrop-blur-sm flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <IconButton icon={Menu} label="Open sidebar" onClick={() => setSidebarOpen(true)} />
            </div>
            <span className="text-sm font-medium text-secondary-text hidden sm:inline">
              Workspace
            </span>
          </div>
          <div className="flex items-center gap-3">
            <CreditBadge credits={credits} />
            {user?.name && (
              <span className="text-xs text-secondary-text hidden sm:inline">{user.name}</span>
            )}
            <IconButton icon={LogOut} label="Log out" onClick={logout} size="sm" />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
