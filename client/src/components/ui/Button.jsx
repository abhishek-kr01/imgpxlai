import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-primary-purple to-secondary-indigo text-primary-text hover:opacity-90 border border-transparent',
  secondary:
    'bg-card-bg text-primary-text border border-border hover:border-border-hover hover:bg-elevated-surface',
  ghost:
    'bg-transparent text-secondary-text hover:text-primary-text hover:bg-elevated-surface border border-transparent',
  danger:
    'bg-error/15 text-error border border-error/30 hover:bg-error/25',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded',
  md: 'h-10 px-4 text-sm rounded',
  lg: 'h-11 px-6 text-sm rounded-md',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
