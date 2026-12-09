export default function Spinner({ label = 'Loading', size = 'md', tone = 'default' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-10 w-10 border-2'
  };
  const inverse = tone === 'inverse';

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-10 ${
        inverse ? 'text-stage-muted' : 'text-ink-muted'
      }`}
    >
      <div
        className={`animate-spin rounded-full border-2 ${sizes[size]} ${
          inverse ? 'border-stage-line border-t-cream' : 'border-ink-line border-t-accent'
        }`}
      />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
