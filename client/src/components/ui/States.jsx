import { Loader2, ImageOff, AlertTriangle } from 'lucide-react';
import Button from './Button';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <Loader2
      className={`animate-spin text-primary-purple ${sizes[size] || sizes.md} ${className}`}
      aria-label="Loading"
    />
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-elevated-surface rounded ${className}`} />;
}

export function EmptyState({
  icon: Icon = ImageOff,
  title = 'Nothing here yet',
  description = 'Get started by uploading your first image.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-border rounded-lg bg-secondary-bg/50">
      <div className="w-12 h-12 rounded-full bg-elevated-surface flex items-center justify-center mb-4 text-secondary-text">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h4 className="text-base font-semibold text-primary-text mb-1">{title}</h4>
      <p className="text-sm text-secondary-text max-w-sm mb-5">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content. Please try again.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4 border border-error/30 rounded-lg bg-error/5">
      <div className="w-11 h-11 rounded-full bg-error/15 flex items-center justify-center mb-3 text-error">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h4 className="text-base font-semibold text-primary-text mb-1">{title}</h4>
      <p className="text-sm text-secondary-text max-w-sm mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
