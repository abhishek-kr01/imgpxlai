import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../components/shared/Logo';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';

const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { label: 'Tools', to: '/tools' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
];

export default function PublicLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-primary-bg text-primary-text">
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-primary-bg/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm text-secondary-text hover:text-primary-text transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/login">
              <Button size="sm">Start Free</Button>
            </Link>
          </div>
          <div className="md:hidden">
            <IconButton
              icon={mobileOpen ? X : Menu}
              label="Toggle navigation menu"
              onClick={() => setMobileOpen((v) => !v)}
            />
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden border-b border-border bg-secondary-bg px-4 py-4 flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-secondary-text hover:text-primary-text py-1"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/login" onClick={() => setMobileOpen(false)}>
              <Button className="w-full" size="sm">Start Free</Button>
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-secondary-bg py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-text">
          <div className="flex items-center gap-4">
            <Logo />
            <span>© {CURRENT_YEAR} imgpxlai. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-secondary-text">Privacy</Link>
            <Link to="/terms" className="hover:text-secondary-text">Terms</Link>
            <Link to="/refund-policy" className="hover:text-secondary-text">Refund Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
