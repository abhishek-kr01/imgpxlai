export default function Select({
  label,
  id,
  options = [],
  error,
  className = '',
  ...props
}) {
  const selectId = id || props.name;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="text-xs font-medium text-secondary-text">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-10 px-3 rounded bg-secondary-bg border text-sm text-primary-text transition-colors focus:outline-none focus:border-primary-purple ${
          error ? 'border-error' : 'border-border hover:border-border-hover'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-card-bg text-primary-text">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
