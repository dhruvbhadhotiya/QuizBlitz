import { CheckCircle2 } from 'lucide-react';
import { getAnswerTheme } from '../../utils/colors.js';

export default function RevealChart({ question, reveal }) {
  if (!question || !reveal) return null;

  if (question.type === 'TYPE_ANSWER') {
    const accepted = reveal.acceptedAnswers || [];
    return (
      <div className="qb-stage-card p-6">
        <p className="font-mono text-[11px] text-stage-muted">Accepted short answers</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {accepted.map((ans, idx) => (
            <span
              key={`${ans}-${idx}`}
              className="inline-flex items-center gap-2 rounded-control border border-signal-green/50 bg-signal-green/15 px-3 py-1.5 text-sm text-stage-text"
            >
              <CheckCircle2 className="h-4 w-4 text-[#8fb99a]" strokeWidth={1.6} /> {ans}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const options = question.options || [];
  const distribution = reveal.distribution || {};
  const correctIds = new Set(reveal.correctIds || []);
  const maxCount = Math.max(1, ...options.map(o => distribution[o.id] || 0));

  return (
    <div className="qb-stage-card p-5 sm:p-6">
      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {options.map((opt, idx) => {
          const theme = getAnswerTheme(idx);
          const count = distribution[opt.id] || 0;
          const pct = count / maxCount;
          const isCorrect = correctIds.has(opt.id);
          const isPoll = question.type === 'POLL';

          return (
            <div key={opt.id} className="flex flex-col gap-2">
              <div className="flex h-32 items-end rounded-control border border-stage-line bg-stage/70 p-2">
                <div
                  className={`w-full origin-bottom rounded-[5px] ${!isPoll && !isCorrect ? 'opacity-40' : ''}`}
                  style={{
                    height: '100%',
                    backgroundColor: theme.color,
                    transform: `scaleY(${Math.max(0.06, pct)})`,
                    transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
                  }}
                  title={`${count} responses`}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 text-sm text-stage-text">
                  <span>{theme.shape}</span>
                  <span className="truncate">{opt.text}</span>
                </span>
                <span className={`qb-figure shrink-0 text-sm ${isCorrect ? 'text-stage-text' : 'text-stage-muted'}`}>
                  {count}
                </span>
              </div>
              {isCorrect && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#8fb99a]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} /> Correct
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
