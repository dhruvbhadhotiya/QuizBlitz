import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Flame,
  PauseCircle,
  Send,
  ShieldAlert,
  Trophy,
  Wifi,
  WifiOff,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { PLAYER_SESSION_KEY } from '../services/api.js';
import { useSocket } from '../hooks/useSocket.js';
import { useCountdown } from '../hooks/useCountdown.js';
import { soundEffects } from '../utils/soundEffects.js';
import Logo from '../components/common/Logo.jsx';
import Button from '../components/common/Button.jsx';
import Spinner from '../components/common/Spinner.jsx';
import AnswerButton from '../components/game/AnswerButton.jsx';
import ArenaScene from '../components/game/ArenaScene.jsx';

export default function Play() {
  const navigate = useNavigate();
  const [session] = useState(() => {
    try {
      const raw = localStorage.getItem(PLAYER_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [gameState, setGameState] = useState({
    phase: 'CONNECTING',
    currentIndex: -1,
    stateVersion: 0,
    score: 0,
    streak: 0,
    paused: false,
    pausedRemainingMs: null,
    question: null,
    submitted: false,
    result: null,
    top: [],
    final: null,
    kicked: false,
    endedReason: null,
    serverOffsetMs: 0
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [textAnswer, setTextAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [connectError, setConnectError] = useState('');
  const pendingAnswer = useRef(null);

  const applySnapshot = useCallback(snap => {
    if (!snap) return;
    const serverOffsetMs =
      typeof snap.serverTime === 'number' ? snap.serverTime - Date.now() : 0;

    setGameState(prev => (snap.stateVersion < prev.stateVersion ? prev : {
      ...prev,
      phase: snap.phase || prev.phase,
      currentIndex: snap.currentIndex ?? prev.currentIndex,
      stateVersion: snap.stateVersion ?? prev.stateVersion,
      score: snap.score ?? prev.score,
      streak: snap.streak ?? prev.streak,
      paused: Boolean(snap.paused),
      pausedRemainingMs:
        typeof snap.remainingMs === 'number' && snap.paused ? snap.remainingMs : null,
      question: snap.question ?? (snap.phase === 'QUESTION' ? prev.question : null),
      submitted: Boolean(snap.submitted),
      result: snap.result ?? (snap.phase === 'QUESTION' ? null : prev.result),
      top: snap.top ?? prev.top,
      final: snap.final ?? prev.final,
      serverOffsetMs
    }));
  }, []);

  const handleSocketConnect = useCallback(
    async socket => {
      if (!session?.pin || !session?.playerToken) return;
      try {
        const res = await socket.timeout(6000).emitWithAck('player:connect', {
          pin: session.pin,
          playerToken: session.playerToken
        });
        if (!res?.success) {
          const code = res?.error?.code || 'CONNECT_FAILED';
          if (code === 'KICKED') {
            localStorage.removeItem(PLAYER_SESSION_KEY);
            setGameState(prev => ({ ...prev, kicked: true }));
            return;
          }
          if (['GAME_NOT_FOUND', 'INVALID_TOKEN'].includes(code)) {
            localStorage.removeItem(PLAYER_SESSION_KEY);
          }
          setConnectError(
            code === 'GAME_NOT_FOUND'
              ? 'This game has ended or no longer exists.'
              : 'Unable to rejoin this session.'
          );
          return;
        }
        setConnectError('');
        applySnapshot(res.data);
      } catch {
        setConnectError('Connection timed out while joining the game.');
      }
    },
    [session, applySnapshot]
  );

  const { socketRef, connected, emitAck } = useSocket({
    enabled: Boolean(session?.pin && session?.playerToken),
    onConnect: handleSocketConnect
  });

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return undefined;

    const onGameState = state => {
      if (state.gameId) {
        applySnapshot(state);
        return;
      }
      if (state.phase === 'LOBBY' || state.phase === 'QUESTION' || state.phase === 'ENDED') {
        setGameState(prev => ({
          ...prev,
          phase: state.phase,
          currentIndex: state.currentIndex ?? prev.currentIndex,
          stateVersion: state.stateVersion ?? prev.stateVersion,
          paused: Boolean(state.paused),
          serverOffsetMs:
            typeof state.serverTime === 'number'
              ? state.serverTime - Date.now()
              : prev.serverOffsetMs
        }));
      } else {
        setGameState(prev => ({
          ...prev,
          phase: state.phase ?? prev.phase,
          currentIndex: state.currentIndex ?? prev.currentIndex,
          stateVersion: state.stateVersion ?? prev.stateVersion,
          paused: Boolean(state.paused)
        }));
      }
    };

    const onQuestionShow = q => {
      pendingAnswer.current = null;
      setSelectedIds([]);
      setTextAnswer('');
      setSubmitting(false);
      setGameState(prev => ({
        ...prev,
        phase: 'QUESTION',
        currentIndex: q.index,
        question: q,
        submitted: false,
        result: null,
        paused: false,
        pausedRemainingMs: null
      }));
    };

    const onAnswerResult = res => {
      setGameState(prev => (res.questionIndex !== prev.currentIndex ? prev : {
        ...prev,
        result: res.submitted === false ? null : res,
        streak: res.streak ?? prev.streak,
        score: res.totalScore ?? prev.score
      }));
    };

    const onQuestionReveal = () => {
      soundEffects.reveal();
      setGameState(prev => ({ ...prev, phase: 'REVEAL' }));
    };

    const onLeaderboard = top => {
      setGameState(prev => ({
        ...prev,
        phase: 'LEADERBOARD',
        top: Array.isArray(top) ? top : []
      }));
    };

    const onPodium = top => {
      setGameState(prev => ({
        ...prev,
        phase: 'PODIUM',
        top: Array.isArray(top) ? top : []
      }));
    };

    const onFinalRank = final => {
      soundEffects.podium();
      setGameState(prev => ({
        ...prev,
        final,
        score: final?.score ?? prev.score
      }));
    };

    const onPaused = payload => {
      setGameState(prev => ({
        ...prev,
        paused: true,
        stateVersion: payload?.stateVersion ?? prev.stateVersion,
        pausedRemainingMs: payload?.remainingMs ?? null
      }));
    };

    const onResumed = payload => {
      setGameState(prev => ({
        ...prev,
        paused: false,
        stateVersion: payload?.stateVersion ?? prev.stateVersion,
        pausedRemainingMs: null,
        question:
          prev.question && payload?.deadlineAt
            ? { ...prev.question, deadlineAt: payload.deadlineAt }
            : prev.question
      }));
    };

    const onKicked = () => {
      localStorage.removeItem(PLAYER_SESSION_KEY);
      setGameState(prev => ({ ...prev, kicked: true }));
    };

    const onEnded = payload => {
      localStorage.removeItem(PLAYER_SESSION_KEY);
      setGameState(prev => ({
        ...prev,
        phase: 'ENDED',
        paused: false,
        endedReason: payload?.reason || 'ENDED'
      }));
    };

    socket.on('game:state', onGameState);
    socket.on('question:show', onQuestionShow);
    socket.on('answer:result', onAnswerResult);
    socket.on('question:reveal', onQuestionReveal);
    socket.on('leaderboard', onLeaderboard);
    socket.on('game:podium', onPodium);
    socket.on('final:rank', onFinalRank);
    socket.on('game:paused', onPaused);
    socket.on('game:resumed', onResumed);
    socket.on('kicked', onKicked);
    socket.on('game:ended', onEnded);

    return () => {
      socket.off('game:state', onGameState);
      socket.off('question:show', onQuestionShow);
      socket.off('answer:result', onAnswerResult);
      socket.off('question:reveal', onQuestionReveal);
      socket.off('leaderboard', onLeaderboard);
      socket.off('game:podium', onPodium);
      socket.off('final:rank', onFinalRank);
      socket.off('game:paused', onPaused);
      socket.off('game:resumed', onResumed);
      socket.off('kicked', onKicked);
      socket.off('game:ended', onEnded);
    };
  }, [socketRef, applySnapshot]);

  const { remainingSec, remainingMs } = useCountdown({
    deadlineAt: gameState.question?.deadlineAt,
    paused: gameState.paused,
    pausedRemainingMs: gameState.pausedRemainingMs,
    serverOffsetMs: gameState.serverOffsetMs
  });

  const submitAnswer = async payload => {
    if (!connected || !gameState.question || gameState.submitted || pendingAnswer.current !== null) return;
    const index = gameState.question.index;
    pendingAnswer.current = index;
    setSubmitting(true);
    try {
      await emitAck('answer:submit', {
        questionIndex: index,
        ...payload
      });
      soundEffects.lockIn();
      setGameState(prev => prev.currentIndex === index ? { ...prev, submitted: true } : prev);
    } catch (err) {
      if (err.code === 'ANSWER_WINDOW_CLOSED') {
        toast.error("Time's up");
      } else if (err.code === 'TIMEOUT' || err.code === 'ALREADY_ANSWERED') {
        try { applySnapshot(await emitAck('game:sync')); }
        catch { toast.error('Could not confirm your answer'); }
      } else if (err.code !== 'STALE_QUESTION') {
        toast.error(err.code || 'Could not submit answer');
      }
    } finally {
      if (pendingAnswer.current === index) {
        pendingAnswer.current = null;
        setSubmitting(false);
      }
    }
  };

  const handleSingleChoice = optionId => {
    setSelectedIds([optionId]);
    submitAnswer({ optionIds: [optionId] });
  };

  const toggleMultiChoice = optionId => {
    setSelectedIds(prev =>
      prev.includes(optionId) ? prev.filter(id => id !== optionId) : [...prev, optionId]
    );
  };

  const handleMultiSubmit = () => {
    if (selectedIds.length === 0) return;
    submitAnswer({ optionIds: selectedIds });
  };

  const handleTypeSubmit = e => {
    e.preventDefault();
    const clean = textAnswer.trim();
    if (!clean) return;
    submitAnswer({ text: clean });
  };

  const handleManualSync = async () => {
    try {
      const snap = await emitAck('game:sync', {});
      applySnapshot(snap);
      toast.success('Synced with game server');
    } catch {
      toast.error('Unable to sync right now');
    }
  };

  if (!session?.playerToken) {
    return (
      <div className="qb-stage flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="qb-stage-card w-full max-w-md space-y-4 p-7">
          <h1 className="font-display text-2xl text-stage-text">No active player session</h1>
          <p className="text-sm leading-relaxed text-stage-muted">
            Enter the six-digit game PIN from the projector to join a live game.
          </p>
          <Link to="/">
            <Button className="w-full" size="lg">
              Enter game PIN
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (gameState.kicked) {
    return (
      <div className="qb-stage flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="qb-stage-card w-full max-w-md space-y-4 p-7">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#d99a8c]" strokeWidth={1.5} />
          <h1 className="font-display text-2xl text-stage-text">Removed from game</h1>
          <p className="text-sm text-stage-muted">
            The host removed your session from game #{session.pin}.
          </p>
          <Button onClick={() => navigate('/')} className="w-full" size="lg">
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="qb-stage flex min-h-screen flex-col">
      <header className="border-b border-stage-line bg-stage/90 px-4 py-3">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2">
          <Logo to="/" size="sm" tone="inverse" />
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-control border border-stage-line px-2.5 font-mono text-xs text-stage-muted">
              <Flame className="h-3.5 w-3.5" strokeWidth={1.6} /> {gameState.streak}
            </span>
            <span className="inline-flex h-8 items-center rounded-control border border-stage-line px-2.5 font-mono text-xs text-stage-text">
              {gameState.score.toLocaleString()} pts
            </span>
            <button
              type="button"
              onClick={handleManualSync}
              title="Tap to sync state"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-control border ${
                connected
                  ? 'border-signal-green/40 text-[#8fb99a]'
                  : 'border-signal-red/40 text-[#d99a8c]'
              }`}
            >
              {connected ? <Wifi className="h-4 w-4" strokeWidth={1.6} /> : <WifiOff className="h-4 w-4" strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-6">
        <ArenaScene phase={gameState.phase} round={gameState.currentIndex}>
          {connectError ? (
            <div className="qb-stage-card space-y-4 p-7 text-center">
              <p className="text-base font-medium text-[#d99a8c]">{connectError}</p>
              <Button onClick={() => navigate('/')} className="w-full">
                Join another game
              </Button>
            </div>
          ) : gameState.phase === 'CONNECTING' || (gameState.phase === 'QUESTION' && !gameState.question) ? (
            <Spinner label="Connecting to the live game" size="lg" tone="inverse" />
          ) : gameState.paused ? (
            <div className="qb-stage-card space-y-4 p-8 text-center">
              <PauseCircle className="mx-auto h-10 w-10 text-signal-gold" strokeWidth={1.5} />
              <h2 className="font-display text-2xl text-stage-text">Game paused</h2>
              <p className="text-sm text-stage-muted">
                Waiting for the host to reconnect or resume the round.
              </p>
            </div>
          ) : gameState.phase === 'LOBBY' ? (
            <div className="qb-stage-card space-y-4 p-8 text-center">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8fb99a]">
                <span className="h-1.5 w-1.5 rounded-full bg-signal-green" /> You are in
              </span>
              <h1 className="font-display text-3xl text-stage-text">{session.nickname}</h1>
              <p className="text-sm leading-relaxed text-stage-muted">
                Waiting for the host to start game #{session.pin}. Keep this tab open.
              </p>
              <Spinner label="Waiting for question 1" tone="inverse" />
            </div>
          ) : gameState.phase === 'QUESTION' && gameState.question ? (
            gameState.submitted ? (
              <div className="qb-stage-card space-y-4 p-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#8fb99a]" strokeWidth={1.5} />
                <h2 className="font-display text-2xl text-stage-text">Answer locked</h2>
                <p className="text-sm text-stage-muted">Keep your eyes on the projector for the reveal.</p>
                <span className="inline-flex items-center gap-1.5 rounded-control border border-stage-line px-3 py-1.5 font-mono text-xs text-stage-muted">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.6} /> {remainingSec}s remaining
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-stage-muted">
                    Question {gameState.question.index + 1} of {gameState.question.total}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-control border border-stage-line px-2.5 py-1 font-mono text-xs text-stage-text">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.6} /> {remainingSec}s
                  </span>
                </div>

                <div className="qb-stage-card p-4">
                  <p className="font-display text-lg leading-snug text-stage-text">
                    {gameState.question.projectorOnly
                      ? 'Read the question on the host screen.'
                      : gameState.question.text}
                  </p>
                  {remainingMs <= 0 && (
                    <p className="mt-2 font-mono text-xs text-signal-gold">Closing answer window</p>
                  )}
                </div>

                {gameState.question.type === 'TYPE_ANSWER' ? (
                  <form onSubmit={handleTypeSubmit} className="space-y-3">
                    <input
                      type="text"
                      maxLength={200}
                      aria-label="Type your answer"
                      placeholder="Type your answer"
                      value={textAnswer}
                      onChange={e => setTextAnswer(e.target.value)}
                      className="h-12 w-full rounded-control border border-stage-line bg-cream px-4 text-base text-ink placeholder-ink-muted outline-none focus:border-accent"
                    />
                    <Button
                      type="submit"
                      size="lg"
                      loading={submitting}
                      disabled={!connected || !textAnswer.trim()}
                      className="h-12 w-full"
                    >
                      <Send className="h-4 w-4" strokeWidth={1.6} /> Submit answer
                    </Button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className={`grid gap-2.5 ${gameState.question.projectorOnly ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {(gameState.question.options || []).map((opt, idx) => (
                        <AnswerButton
                          key={opt.id}
                          index={idx}
                          text={opt.text}
                          showText={!gameState.question.projectorOnly}
                          selected={selectedIds.includes(opt.id)}
                          disabled={!connected || submitting}
                          onClick={() =>
                            gameState.question.type === 'MULTI'
                              ? toggleMultiChoice(opt.id)
                              : handleSingleChoice(opt.id)
                          }
                        />
                      ))}
                    </div>
                    {gameState.question.type === 'MULTI' && (
                      <Button
                        size="lg"
                        loading={submitting}
                        disabled={!connected || selectedIds.length === 0}
                        onClick={handleMultiSubmit}
                        className="h-12 w-full"
                      >
                        Submit {selectedIds.length} selected
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          ) : gameState.phase === 'REVEAL' ? (
            <div className="qb-stage-card space-y-4 p-8 text-center">
              {!gameState.result ? (
                <>
                  <Clock className="mx-auto h-10 w-10 text-stage-muted" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl text-stage-text">Time's up</h2>
                  <p className="text-sm text-stage-muted">No answer submitted for this round.</p>
                </>
              ) : gameState.result.correct === null ? (
                <>
                  <CheckCircle2 className="mx-auto h-10 w-10 text-signal-blue" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl text-stage-text">Poll recorded</h2>
                  <p className="text-sm text-stage-muted">Check the projector for live poll results.</p>
                </>
              ) : gameState.result.correct ? (
                <>
                  <CheckCircle2 className="animate-stamp mx-auto h-10 w-10 text-[#8fb99a]" strokeWidth={1.5} />
                  <h2 className="font-display text-3xl text-[#8fb99a]">
                    Correct, +{gameState.result.points}
                  </h2>
                  <p className="text-sm text-stage-muted">
                    Streak {gameState.result.streak} · Rank #{gameState.result.rank ?? '—'}
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="mx-auto h-10 w-10 text-[#d99a8c]" strokeWidth={1.5} />
                  <h2 className="font-display text-3xl text-[#d99a8c]">Not quite</h2>
                  <p className="text-sm text-stage-muted">
                    Rank #{gameState.result.rank ?? '—'} · Keep going
                  </p>
                </>
              )}
            </div>
          ) : gameState.phase === 'LEADERBOARD' ? (
            <div className="qb-stage-card space-y-4 p-8 text-center">
              <Trophy className="mx-auto h-9 w-9 text-signal-gold" strokeWidth={1.5} />
              <h2 className="font-display text-2xl text-stage-text">Leaderboard up</h2>
              <p className="text-sm text-stage-muted">
                You have <span className="qb-figure text-stage-text">{gameState.score.toLocaleString()}</span> points.
                Next question coming up.
              </p>
            </div>
          ) : (
            <div className="qb-stage-card space-y-5 p-8 text-center">
              <Trophy className="mx-auto h-10 w-10 text-signal-gold" strokeWidth={1.5} />
              <div>
                <p className="font-mono text-[11px] text-stage-muted">Final result</p>
                <h1 className="mt-1 font-display text-4xl text-stage-text">
                  {gameState.final?.rank ? `Rank #${gameState.final.rank}` : 'Game complete'}
                </h1>
                {gameState.final?.total && (
                  <p className="mt-1 text-sm text-stage-muted">out of {gameState.final.total} players</p>
                )}
              </div>
              <div className="rounded-control border border-stage-line py-4">
                <p className="font-mono text-[11px] text-stage-muted">Total score</p>
                <p className="qb-figure mt-1 text-3xl text-stage-text">
                  {gameState.score.toLocaleString()} pts
                </p>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  localStorage.removeItem(PLAYER_SESSION_KEY);
                  navigate('/');
                }}
              >
                Play another quiz
              </Button>
            </div>
          )}
        </ArenaScene>
      </main>
    </div>
  );
}
