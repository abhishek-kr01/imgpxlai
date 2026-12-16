export default function Input({
  label,
  id,
  error,
  helperText,
  className = '',
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-secondary-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`h-10 px-3 rounded bg-secondary-bg border text-sm text-primary-text placeholder:text-muted-text transition-colors focus:outline-none focus:border-primary-purple ${
          error ? 'border-error' : 'border-border hover:border-border-hover'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-error">{error}</p>}
      {!error && helperText && <p className="text-xs text-muted-text">{helperText}</p>}
    </div>
  );
}
