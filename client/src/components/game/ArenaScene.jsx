import { motion, useReducedMotion } from 'framer-motion';

export default function ArenaScene({ children, phase, round }) {
  const reduceMotion = useReducedMotion();
  const scene = phase === 'ENDED' ? 'PODIUM' : phase;
  return (
    <motion.section
      key={scene + ':' + round}
      className="w-full"
      data-phase={phase}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}
