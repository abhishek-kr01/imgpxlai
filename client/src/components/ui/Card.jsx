export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`bg-card-bg border border-border rounded-md p-5 ${
        hover ? 'transition-colors hover:border-border-hover hover:bg-elevated-surface/60' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
