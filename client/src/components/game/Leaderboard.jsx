import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

export default function Leaderboard({ players = [] }) {
  return (
    <div className="qb-stage-card p-6">
      <div className="flex items-baseline justify-between gap-3 border-b border-stage-line pb-4">
        <h3 className="font-display text-2xl text-stage-text">Top 5</h3>
        <span className="font-mono text-[11px] text-stage-muted">Live standings</span>
      </div>

      {players.length === 0 ? (
        <p className="py-8 text-center text-sm text-stage-muted">No scores recorded yet.</p>
      ) : (
        <div className="pt-2">
          <AnimatePresence initial={false}>
            {players.map(player => (
              <motion.div
                key={player.nickname}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex h-14 items-center justify-between gap-4 border-b border-stage-line/60 px-1 last:border-0"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control font-mono text-sm ${
                      player.rank === 1
                        ? 'bg-accent text-stage-text'
                        : player.rank === 2
                          ? 'bg-stage-text text-stage'
                          : player.rank === 3
                            ? 'bg-[#4a3b2a] text-stage-text'
                            : 'border border-stage-line text-stage-muted'
                    }`}
                  >
                    {player.rank}
                  </span>
                  <span className="truncate text-base text-stage-text">{player.nickname}</span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {typeof player.rankDelta === 'number' && player.rankDelta !== 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono text-[11px] ${
                        player.rankDelta > 0 ? 'text-[#8fb99a]' : 'text-[#d99a8c]'
                      }`}
                    >
                      {player.rankDelta > 0 ? (
                        <ArrowUp className="h-3 w-3" strokeWidth={1.8} />
                      ) : (
                        <ArrowDown className="h-3 w-3" strokeWidth={1.8} />
                      )}
                      {Math.abs(player.rankDelta)}
                    </span>
                  )}
                  {player.rankDelta === 0 && (
                    <span className="text-stage-muted">
                      <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </span>
                  )}
                  <span className="qb-figure text-lg text-stage-text">
                    {player.score.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
