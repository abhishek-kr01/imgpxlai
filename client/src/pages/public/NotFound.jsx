import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
      <p className="text-sm font-display font-semibold text-primary-purple tracking-widest uppercase">
        404 Error
      </p>
      <h1 className="text-3xl sm:text-4xl font-display font-bold text-primary-text">
        Page not found
      </h1>
      <p className="text-sm text-secondary-text">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="inline-block">
        <Button variant="secondary">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Button>
      </Link>
    </div>
  );
}
