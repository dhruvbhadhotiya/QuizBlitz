import { Check } from 'lucide-react';
import { getAnswerTheme } from '../../utils/colors.js';

export default function AnswerButton({
  index,
  text,
  selected = false,
  disabled = false,
  onClick,
  showText = true
}) {
  const theme = getAnswerTheme(index);

  const handlePress = () => {
    if (disabled) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(50);
      } catch {
        // Ignore browsers blocking vibration without a gesture.
      }
    }
    onClick?.();
  };

  return (
    <button
      type="button"
      onClick={handlePress}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={showText ? undefined : 'Answer ' + (index + 1) + ', ' + theme.label}
      style={{ backgroundColor: theme.color }}
      className={`qb-answer relative flex min-h-[72px] w-full items-center justify-between gap-3 rounded-control px-4 py-3 text-left text-white ${
        selected ? 'ring-2 ring-cream ring-offset-2 ring-offset-stage' : ''
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-black/20 text-2xl leading-none">
          {theme.shape}
        </span>
        {showText && <span className="break-words text-base font-medium leading-snug">{text}</span>}
      </span>
      {selected && (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stage-text text-stage">
          <Check className="h-4 w-4" strokeWidth={2.4} />
        </span>
      )}
    </button>
  );
}
