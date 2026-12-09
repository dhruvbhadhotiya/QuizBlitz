import { ArrowRight, Check, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../common/ThemeToggle.jsx';

export function BoltLogo({ className = 'h-7 w-7' }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-control bg-accent text-onaccent ${className}`}>
      <Zap className="h-[60%] w-[60%] fill-current" strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.6 7.5l3.2 2.3C7.7 7.7 9.7 6.3 12 6.3c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.5z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.5-1.9.9-3.3.9-2.5 0-4.7-1.7-5.5-4l-3.2 2.5C4.8 19.3 8.1 21.5 12 21.5z"
      />
      <path
        fill="#4285F4"
        d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4c1.7-1.6 2.8-4 2.8-7.6z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.86.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.24C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

export function AuthPageShell({ showLoginHeaderButton = false, footerRightItem, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="border-b border-ink-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2" aria-label="QuizBlitz home">
            <BoltLogo className="h-8 w-8" />
            <span className="font-display text-xl font-semibold tracking-tight text-ink">QuizBlitz</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {showLoginHeaderButton ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="hidden text-[13px] font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-9 items-center rounded-control bg-accent px-4 text-[13px] font-medium text-onaccent transition-colors hover:bg-accent-dark"
                >
                  Create account
                </Link>
              </div>
            ) : (
              <Link
                to="/register"
                className="inline-flex h-9 items-center gap-1.5 rounded-control bg-accent px-4 text-[13px] font-medium text-onaccent transition-colors hover:bg-accent-dark"
              >
                Create account <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-14">
        {children}
      </main>

      <footer className="border-t border-ink-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-xs text-ink-muted sm:px-6">
          <span>Live quiz nights for classrooms and events</span>
          <span className="hidden h-3 w-px bg-ink-line sm:block" />
          {footerRightItem}
        </div>
      </footer>
    </div>
  );
}

export function AuthCardShell({
  maxWidthClass = 'max-w-[460px]',
  title,
  subtitle,
  children
}) {
  return (
    <div className="flex justify-center lg:justify-end">
      <div className={`w-full ${maxWidthClass}`}>
        <div className="qb-ticket p-6 sm:p-8" style={{ '--ticket-notch': '64px' }}>
          <div className="mb-6 space-y-1.5">
            <p className="font-mono text-[11px] text-ink-muted">Host access</p>
            <h2 className="font-display text-2xl text-ink">{title}</h2>
            <p className="text-sm text-ink-soft">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function AuthSocialSection({
  onOAuthInfo,
  promptText,
  linkTo,
  linkLabel
}) {
  return (
    <>
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink-line" />
        <span className="font-mono text-[11px] text-ink-muted">or</span>
        <span className="h-px flex-1 bg-ink-line" />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOAuthInfo('Google')}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-ink-line bg-cream px-3 text-[13px] font-medium text-ink transition-colors hover:bg-paper"
        >
          <GoogleIcon /> Google
        </button>
        <button
          type="button"
          onClick={() => onOAuthInfo('GitHub')}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-ink-line bg-cream px-3 text-[13px] font-medium text-ink transition-colors hover:bg-paper"
        >
          <GitHubIcon /> GitHub
        </button>
      </div>

      <p className="mt-5 text-center text-[13px] text-ink-soft">
        {promptText}{' '}
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1 font-medium text-accent-ink hover:text-accent-ink/80"
        >
          {linkLabel} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Link>
      </p>
    </>
  );
}

const SAMPLE_PLAYERS = [
  { name: 'Maya', score: 8_420, delta: '+2' },
  { name: 'Rohan', score: 7_960, delta: '+1' },
  { name: 'Iris', score: 7_310, delta: '-1' },
  { name: 'Dev', score: 6_880, delta: '+3' }
];

export function NightScorecard({ pin = '482 913', label = 'Lobby open' }) {
  return (
    <div className="qb-stage rounded-panel p-5 ring-1 ring-stage-line/60 sm:p-6">
      <div className="flex items-center justify-between border-b border-stage-line pb-4">
        <div>
          <p className="font-mono text-[11px] text-stage-muted">{label}</p>
          <p className="font-mono text-2xl tracking-[0.14em] text-stage-text">{pin}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-control border border-stage-line px-2.5 py-1 font-mono text-[11px] text-stage-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-signal-green" /> 4 joined
        </span>
      </div>

      <ul className="mt-4 space-y-1">
        {SAMPLE_PLAYERS.map((player, index) => (
          <li
            key={player.name}
            className="flex h-10 items-center justify-between gap-3 border-b border-stage-line/60 px-1 text-sm last:border-0"
          >
            <span className="flex items-center gap-3 text-stage-text">
              <span className="w-5 font-mono text-xs text-stage-muted">{index + 1}</span>
              {player.name}
            </span>
            <span className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-stage-muted">{player.delta}</span>
              <span className="qb-figure text-stage-text">{player.score.toLocaleString()}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-stage-line pt-4">
        <span className="font-mono text-[11px] text-stage-muted">Question 3 of 9</span>
        <span className="inline-flex items-center gap-1.5 text-xs text-stage-muted">
          <Check className="h-3.5 w-3.5" strokeWidth={1.6} /> Ready to start
        </span>
      </div>
    </div>
  );
}
