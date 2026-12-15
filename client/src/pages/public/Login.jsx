import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui';

export default function Login() {
  const [notice, setNotice] = useState(false);

  return (
    <div className="text-center space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-primary-text mb-2">
          Welcome to imgpxlai
        </h1>
        <p className="text-sm text-secondary-text">
          Sign in with your Google account to get 10 free credits and start editing.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="p-3 rounded bg-warning/10 border border-warning/30 text-xs text-warning text-left"
        >
          Google OAuth backend integration is pending in the next phase.
        </div>
      )}

      <Button
        size="lg"
        className="w-full"
        onClick={() => setNotice(true)}
      >
        Continue with Google
      </Button>

      <p className="text-xs text-muted-text leading-relaxed">
        By continuing, you agree to our{' '}
        <Link to="/terms" className="text-secondary-text hover:text-primary-text underline">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link to="/privacy" className="text-secondary-text hover:text-primary-text underline">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
