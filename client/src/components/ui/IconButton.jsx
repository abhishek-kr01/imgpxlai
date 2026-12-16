export default function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}) {
  const sizes = {
    sm: 'w-8 h-8 rounded',
    md: 'w-9 h-9 rounded',
    lg: 'w-10 h-10 rounded-md',
  };
  const variants = {
    ghost: 'text-secondary-text hover:text-primary-text hover:bg-elevated-surface',
    secondary: 'bg-card-bg border border-border text-secondary-text hover:text-primary-text hover:border-border-hover',
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size] || sizes.md} ${variants[variant] || variants.ghost} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" aria-hidden="true" />}
    </button>
  );
}
