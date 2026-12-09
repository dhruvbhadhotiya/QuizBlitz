export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-accent text-cream border border-accent hover:bg-accent-dark hover:border-accent-dark shadow-[0_1px_0_rgba(0,0,0,0.08)]',
    secondary:
      'bg-cream text-ink border border-ink-line hover:bg-paper',
    danger:
      'bg-signal-red text-cream border border-signal-red hover:bg-[#972d18]',
    success:
      'bg-signal-green text-cream border border-signal-green hover:bg-[#33583a]',
    ghost:
      'bg-transparent text-ink-soft border border-transparent hover:bg-ink/5 hover:text-ink'
  };

  const sizes = {
    sm: 'h-9 px-3 text-[13px] rounded-control',
    md: 'h-10 px-4 text-sm rounded-control',
    lg: 'h-12 px-6 text-[15px] rounded-control'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" />
      )}
      {children}
    </button>
  );
}
