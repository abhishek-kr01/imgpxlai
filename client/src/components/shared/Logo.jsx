import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', className = '' }) {
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 group ${className}`}>
      <span className="w-8 h-8 rounded bg-gradient-to-br from-primary-purple to-secondary-indigo flex items-center justify-center text-primary-text shadow-sm">
        <Sparkles className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="font-display font-bold text-lg tracking-tight text-primary-text">
        imgpxlai
      </span>
    </Link>
  );
}
