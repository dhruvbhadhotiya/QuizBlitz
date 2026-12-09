export default function Badge({ children, tone = 'accent', className = '' }) {
  const tones = {
    accent: 'bg-accent-soft text-accent-ink border-accent/25',
    emerald: 'bg-signal-green/10 text-signal-green border-signal-green/25',
    green: 'bg-signal-green/10 text-signal-green border-signal-green/25',
    amber: 'bg-signal-gold/10 text-signal-gold border-signal-gold/25',
    gold: 'bg-signal-gold/10 text-signal-gold border-signal-gold/25',
    rose: 'bg-signal-red/10 text-signal-red border-signal-red/25',
    red: 'bg-signal-red/10 text-signal-red border-signal-red/25',
    sky: 'bg-signal-blue/10 text-signal-blue border-signal-blue/25',
    blue: 'bg-signal-blue/10 text-signal-blue border-signal-blue/25',
    slate: 'bg-ink/5 text-ink-soft border-ink-line'
  };

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium ${tones[tone] || tones.slate} ${className}`}
    >
      {children}
    </span>
  );
}
