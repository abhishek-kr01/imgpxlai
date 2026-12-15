export default function Slider({
  label,
  id,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  className = '',
}) {
  return (
    <div className={`flex flex-col gap-2 w-full ${className}`}>
      <div className="flex items-center justify-between text-xs">
        {label && (
          <label htmlFor={id} className="font-medium text-secondary-text">
            {label}
          </label>
        )}
        <span className="font-medium text-primary-text tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full h-1.5 bg-elevated-surface rounded-full appearance-none cursor-pointer accent-primary-purple"
      />
    </div>
  );
}
