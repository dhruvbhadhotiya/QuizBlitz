import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useReducedMotion } from 'framer-motion';
import { soundEffects } from '../../utils/soundEffects.js';

export default function Podium({ topPlayers = [] }) {
  const [step, setStep] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setStep(3);
      return undefined;
    }
    setStep(0);
    const t1 = setTimeout(() => setStep(1), 200);
    const t2 = setTimeout(() => setStep(2), 450);
    const t3 = setTimeout(() => {
      setStep(3);
      soundEffects.podium();
      try {
        const fire = confetti.create(null, { resize: true, useWorker: false });
        fire({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#b93a22', '#f4ecdc', '#8f620e', '#3f6b47']
        });
      } catch {
        // Ignore confetti failures in headless environments.
      }
    }, 800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [topPlayers, reduceMotion]);

  const first = topPlayers.find(p => p.rank === 1) || topPlayers[0];
  const second = topPlayers.find(p => p.rank === 2) || topPlayers[1];
  const third = topPlayers.find(p => p.rank === 3) || topPlayers[2];

  const slots = [
    {
      player: second,
      rank: 2,
      visible: step >= 2,
      height: 'h-36',
      blockClass: 'bg-[#3a332b] border-[#5b5145]',
      badgeClass: 'bg-stage-text text-stage'
    },
    {
      player: first,
      rank: 1,
      visible: step >= 3,
      height: 'h-48',
      blockClass: 'bg-accent border-[#d88a72]',
      badgeClass: 'bg-stage-text text-stage'
    },
    {
      player: third,
      rank: 3,
      visible: step >= 1,
      height: 'h-28',
      blockClass: 'bg-[#4a3b2a] border-[#6f5a40]',
      badgeClass: 'bg-stage-text text-stage'
    }
  ];

  return (
    <div className="qb-stage-card p-6 sm:p-8">
      <div className="text-center">
        <p className="font-mono text-[11px] text-stage-muted">Final podium</p>
        <h2 className="mt-1 font-display text-3xl text-stage-text sm:text-4xl">Arena champions</h2>
      </div>

      <div className="mx-auto mt-8 grid max-w-2xl grid-cols-3 items-end gap-3 sm:gap-5">
        {slots.map(slot => (
          <div key={slot.rank} className="flex flex-col items-center">
            {slot.player && slot.visible ? (
              <div className="mb-3 w-full text-center">
                <p className="truncate font-display text-lg text-stage-text sm:text-xl">
                  {slot.player.nickname}
                </p>
                <p className="qb-figure mt-0.5 text-sm text-stage-muted">
                  {slot.player.score.toLocaleString()} pts
                </p>
              </div>
            ) : (
              <div className="mb-3 h-12" />
            )}

            <div
              className={`qb-podium-block flex w-full ${slot.height} flex-col items-center justify-start rounded-t-card border pt-4 transition-opacity duration-300 ${slot.blockClass} ${
                slot.player && slot.visible ? 'opacity-100' : 'opacity-30'
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-lg ${slot.badgeClass}`}
              >
                {slot.rank}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
