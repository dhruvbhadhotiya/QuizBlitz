import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock3, QrCode, Users } from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Modal from '../components/common/Modal.jsx';
import { PLAYER_SESSION_KEY } from '../services/api.js';

const PREVIEW_ANSWERS = [
  { text: 'Mars', shape: '▲', color: '#b23a2b' },
  { text: 'Jupiter', shape: '●', color: '#2f5d9e' },
  { text: 'Venus', shape: '♦', color: '#a06f12' },
  { text: 'Saturn', shape: '■', color: '#3f6b47' }
];

const PREVIEW_ROWS = [
  { name: 'Maya', score: '9,850' },
  { name: 'Rohan', score: '8,420' },
  { name: 'Iris', score: '8,120' }
];

const HOW_IT_WORKS = [
  {
    title: 'Build the quiz',
    description: 'Write multiple choice, multi-select, true or false, short answer or poll questions.'
  },
  {
    title: 'Open the lobby',
    description: 'Share a six-digit PIN or QR code. Players join from a phone without an account.'
  },
  {
    title: 'Run the rounds',
    description: 'Reveal answers, pause the timer, and finish with a podium and a full report.'
  }
];

export default function Landing() {
  const navigate = useNavigate();
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [infoModal, setInfoModal] = useState(null);

  const savedSession = (() => {
    try {
      const raw = localStorage.getItem(PLAYER_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const cleanDigits = pinInput.replace(/\D/g, '').slice(0, 6);
  const formattedPin =
    cleanDigits.length > 3 ? `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3)}` : cleanDigits;

  const handleJoinSubmit = e => {
    e.preventDefault();
    if (cleanDigits.length !== 6) {
      setPinError('Enter the 6-digit game PIN shown on the host screen.');
      return;
    }
    setPinError('');
    navigate(`/join/${cleanDigits}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pb-20 lg:pt-16">
          <div className="animate-rise lg:col-span-5">
            <p className="font-mono text-[11px] text-ink-muted">Live quiz nights</p>
            <h1 className="mt-3 font-display text-[2.9rem] leading-[1.02] text-ink sm:text-[3.5rem]">
              Bring the room{' '}
              <span className="mt-1 block text-accent-ink">to life</span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft sm:text-base">
              One screen runs the show. Everyone else plays from their phone. Build the questions,
              share a PIN, and watch the scoreboard move.
            </p>

            <div
              id="join-card"
              className="qb-ticket mt-8 max-w-md p-5 sm:p-6"
              style={{ '--ticket-notch': '72px' }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] text-ink-muted">Player entry</p>
                  <h2 className="mt-0.5 font-display text-xl text-ink">Join a game</h2>
                </div>
                {savedSession?.playerToken && savedSession?.pin && (
                  <Link
                    to="/play"
                    className="text-right text-xs font-medium text-accent-ink hover:text-accent-ink/80"
                  >
                    Rejoin #{savedSession.pin}
                    <span className="block text-ink-muted">{savedSession.nickname}</span>
                  </Link>
                )}
              </div>

              <form onSubmit={handleJoinSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={7}
                  aria-invalid={Boolean(pinError)}
                  aria-describedby={pinError ? 'pin-error' : undefined}
                  aria-label="6-digit Game PIN"
                  placeholder="000 000"
                  value={formattedPin}
                  onChange={e => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  className="qb-input h-12 flex-1 font-mono text-lg tracking-[0.18em]"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-control bg-accent px-5 text-sm font-medium text-onaccent transition-colors hover:bg-accent-dark active:scale-[0.99]"
                >
                  Join Game <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </form>

              {pinError && (
                <p id="pin-error" role="alert" className="mt-2 text-xs font-medium text-signal-red">
                  {pinError}
                </p>
              )}

              <div className="qb-perforation mt-5 pt-3">
                <p className="flex items-center gap-2 text-xs text-ink-muted">
                  <QrCode className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Or scan the QR code on the projector
                </p>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
              <Clock3 className="h-3.5 w-3.5" strokeWidth={1.6} />
              No player account needed. Nicknames stay scoped to one game.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="qb-stage rounded-panel p-4 ring-1 ring-stage-line/60 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-stage-line pb-3">
                <span className="inline-flex items-center gap-1.5 rounded-control border border-stage-line px-2.5 py-1 font-mono text-[11px] text-stage-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal-red" /> Live
                </span>
                <span className="font-mono text-[11px] text-stage-muted">Question 5 of 9</span>
                <span className="inline-flex items-center gap-1.5 rounded-control border border-stage-line px-2.5 py-1 font-mono text-[11px] text-stage-text">
                  <Clock3 className="h-3 w-3" strokeWidth={1.6} /> 18s
                </span>
              </div>

              <h2 className="mx-auto mt-6 max-w-lg text-center font-display text-2xl leading-snug text-stage-text sm:text-3xl">
                Which planet is known as the Red Planet?
              </h2>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {PREVIEW_ANSWERS.map(answer => (
                  <div
                    key={answer.text}
                    className="qb-answer flex min-h-[56px] items-center gap-3 rounded-control px-3.5 text-sm font-medium text-white sm:text-[15px]"
                    style={{ backgroundColor: answer.color }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-black/20 text-lg leading-none">
                      {answer.shape}
                    </span>
                    {answer.text}
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-card border border-stage-line bg-stage/60 p-3">
                <div className="flex items-center justify-between pb-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-stage-muted">
                    <Users className="h-3 w-3" strokeWidth={1.6} /> Top 3
                  </span>
                  <span className="font-mono text-[11px] text-stage-muted">128 players</span>
                </div>
                <ul>
                  {PREVIEW_ROWS.map((row, index) => (
                    <li
                      key={row.name}
                      className="flex h-9 items-center justify-between gap-3 border-t border-stage-line/60 text-sm"
                    >
                      <span className="flex items-center gap-3 text-stage-text">
                        <span className="w-4 font-mono text-xs text-stage-muted">{index + 1}</span>
                        {row.name}
                      </span>
                      <span className="qb-figure text-stage-text">{row.score}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-ink-line bg-cream/60">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className="font-display text-2xl text-ink">How it works</h2>
              <p className="text-sm text-ink-muted">Three steps, one screen, no player accounts.</p>
            </div>

            <ol className="mt-6 grid gap-6 sm:grid-cols-3">
              {HOW_IT_WORKS.map((step, index) => (
                <li key={step.title} className="border-t border-ink-line pt-4">
                  <span className="qb-figure text-sm text-accent-ink">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-lg font-medium text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-display text-sm font-semibold text-ink">QuizBlitz</span>
            {['Privacy', 'Terms', 'Help', 'Contact'].map(item => (
              <button
                key={item}
                type="button"
                onClick={() => setInfoModal(item)}
                className="transition-colors hover:text-ink"
              >
                {item}
              </button>
            ))}
          </div>
          <p>Play. Learn. Compete.</p>
        </div>
      </footer>

      <Modal open={Boolean(infoModal)} onClose={() => setInfoModal(null)} title={infoModal || ''}>
        <p className="text-sm leading-relaxed text-ink-soft">
          {infoModal === 'Help'
            ? 'Hosts sign in to create quizzes or generate drafts with AI, then launch a six-digit PIN. Players enter the PIN on this page without signing up.'
            : infoModal === 'Privacy'
              ? 'Players join anonymously with a game-scoped token stored only in their browser. Correct answers stay hidden on the server until each round reveals.'
              : infoModal === 'Terms'
                ? 'QuizBlitz is built for live classroom and event engagement. Hosts control lobby locking, nickname moderation, and game pacing.'
                : 'Built for the W3Grads Full Stack Examination (PS04, Live Quiz Arena). Reach out to your host or team lead for live session support.'}
        </p>
      </Modal>
    </div>
  );
}
