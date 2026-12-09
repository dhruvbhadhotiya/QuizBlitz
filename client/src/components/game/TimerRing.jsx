export default function TimerRing({ timeLimitSec = 20, remainingMs = 0, size = 104 }) {
  const totalMs = Math.max(1000, timeLimitSec * 1000);
  const clamped = Math.max(0, Math.min(totalMs, remainingMs));
  const progress = clamped / totalMs;
  const secondsLeft = Math.ceil(clamped / 1000);

  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const ringColor =
    secondsLeft <= 5 ? '#b23a2b' : secondsLeft <= 10 ? '#8f620e' : '#f4ecdc';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="#16120e"
          stroke="#3b3128"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 120ms linear, stroke 200ms ease' }}
        />
      </svg>
      <span className="absolute qb-figure text-xl text-stage-text">{secondsLeft}s</span>
    </div>
  );
}
