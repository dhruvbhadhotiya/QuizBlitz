export default function Input({
  label,
  error,
  hint,
  icon: Icon,
  className = '',
  id,
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="qb-label">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        )}
        <input
          id={inputId}
          aria-invalid={error ? 'true' : undefined}
          className={`qb-input ${Icon ? 'pl-9' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-signal-red">
          {error}
        </p>
      )}
      {!error && hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}
