import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../hooks/usePageMeta';

const ERROR_MESSAGES = {
  oauth_cancelled: 'Google sign-in was cancelled. Please try again.',
  invalid_state: 'Security validation failed. Please try signing in again.',
  missing_code: 'Missing authorization code from Google.',
  auth_failed: 'Authentication failed. Please try again.',
};

export default function Login() {
  usePageMeta({
    title: 'Sign In — imgpxlai',
    description: 'Sign in to imgpxlai with Google to get 10 free image editing credits.',
    path: '/login',
    noindex: true,
  });
  const { isAuthenticated, loading, loginWithGoogle } = useAuth();
  const [searchParams] = useSearchParams();
  const errorKey = searchParams.get('error');
  const errorMessage = errorKey ? ERROR_MESSAGES[errorKey] || ERROR_MESSAGES.auth_failed : null;

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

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

      {errorMessage && (
        <div
          role="alert"
          className="p-3 rounded bg-error/10 border border-error/30 text-xs text-error text-left"
        >
          {errorMessage}
        </div>
      )}

      <Button size="lg" className="w-full" onClick={loginWithGoogle} isLoading={loading}>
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
