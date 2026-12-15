const BADGE_VARIANTS = {
  default: 'bg-elevated-surface text-secondary-text border-border',
  purple: 'bg-primary-purple/15 text-primary-purple border-primary-purple/30',
  cyan: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
  success: 'bg-success/15 text-success border-success/30',
  warning: 'bg-warning/15 text-warning border-warning/30',
  error: 'bg-error/15 text-error border-error/30',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border tabular-nums ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default
      } ${className}`}
    >
      {children}
    </span>
  );
}
