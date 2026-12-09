import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md', tone = 'default' }) {
  const sizes = {
    sm: { icon: 'h-4 w-4', text: 'text-[17px]' },
    md: { icon: 'h-5 w-5', text: 'text-xl' },
    lg: { icon: 'h-6 w-6', text: 'text-2xl' }
  }[size];

  return (
    <Link to={to} className="inline-flex items-center gap-2" aria-label="QuizBlitz home">
      <span className="flex h-8 w-8 items-center justify-center rounded-control bg-accent text-onaccent">
        <Zap className={`${sizes.icon} fill-current`} strokeWidth={1.5} />
      </span>
      <span
        className={`font-display font-semibold tracking-tight ${tone === 'inverse' ? 'text-stage-text' : 'text-ink'} ${sizes.text}`}
      >
        QuizBlitz
      </span>
    </Link>
  );
}
