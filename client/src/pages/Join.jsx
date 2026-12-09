import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import { gameService } from '../services/gameService.js';
import { PLAYER_SESSION_KEY } from '../services/api.js';
import Navbar from '../components/common/Navbar.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';

const NICKNAME_REGEX = /^[\p{L}\p{N} _-]+$/u;

export default function Join() {
  const { pin = '' } = useParams();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);

  const validPin = /^\d{6}$/.test(pin);

  const validateNickname = value => {
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 15) {
      return 'Nickname must be 2 to 15 characters.';
    }
    if (!NICKNAME_REGEX.test(trimmed)) {
      return 'Use only letters, numbers, spaces, hyphens, or underscores.';
    }
    return '';
  };

  const handleJoin = async e => {
    e.preventDefault();
    if (!validPin) {
      setError('Invalid 6-digit Game PIN.');
      return;
    }
    const validationError = validateNickname(nickname);
    if (validationError) {
      setError(validationError);
      return;
    }
    setJoining(true);
    setError('');
    try {
      const cleanName = nickname.trim();
      const data = await gameService.join(pin, cleanName);
      localStorage.setItem(
        PLAYER_SESSION_KEY,
        JSON.stringify({
          gameId: data.gameId,
          playerId: data.playerId,
          playerToken: data.playerToken,
          pin,
          nickname: cleanName
        })
      );
      toast.success(`You are in as ${cleanName}`);
      navigate('/play', { replace: true });
    } catch (err) {
      const messages = {
        GAME_NOT_FOUND: 'No active game found for that PIN.',
        LOBBY_LOCKED: 'This lobby is locked by the host.',
        GAME_FULL: 'This game has reached the 300-player capacity.',
        NICKNAME_TAKEN: 'That nickname is already taken in this game.',
        INVALID_NICKNAME: 'That nickname is not allowed. Pick another.',
        RATE_LIMITED: 'Too many join requests. Wait a moment and retry.'
      };
      setError(messages[err.code] || err.message);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} /> Change game PIN
          </Link>

          <div className="qb-ticket p-6 sm:p-7" style={{ '--ticket-notch': '96px' }}>
            <div className="flex items-start justify-between gap-3 border-b border-ink-line pb-4">
              <div>
                <p className="font-mono text-[11px] text-ink-muted">Game PIN</p>
                <p className="qb-figure mt-1 text-2xl tracking-[0.14em] text-ink">
                  {validPin ? `${pin.slice(0, 3)} ${pin.slice(3)}` : '— — — — — —'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-control border border-ink-line px-2.5 py-1 font-mono text-[11px] text-ink-muted">
                <Hash className="h-3 w-3" strokeWidth={1.6} /> Lobby
              </span>
            </div>

            <div className="pt-5">
              <h1 className="font-display text-2xl text-ink">Pick your nickname</h1>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                This is what everyone will see on the projector leaderboard.
              </p>

              {!validPin ? (
                <div className="mt-5 space-y-4">
                  <p
                    role="alert"
                    className="rounded-control border border-signal-red/30 bg-signal-red/10 p-3 text-sm text-signal-red"
                  >
                    The game PIN in this link is invalid. Enter a six-digit PIN to join.
                  </p>
                  <Link to="/">
                    <Button className="w-full">Back to PIN entry</Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleJoin} className="mt-5 space-y-4" noValidate>
                  <Input
                    label="Nickname"
                    name="nickname"
                    type="text"
                    maxLength={15}
                    autoFocus
                    placeholder="e.g. Aarav_99"
                    value={nickname}
                    onChange={e => {
                      setNickname(e.target.value);
                      if (error) setError('');
                    }}
                    error={error}
                    hint={`${nickname.trim().length}/15 characters`}
                  />

                  <Button type="submit" size="lg" loading={joining} className="w-full">
                    {joining ? 'Looking for game' : 'Enter Arena'}
                  </Button>
                </form>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-ink-muted">
            No account needed. Your nickname is scoped to this game only.
          </p>
        </div>
      </main>
    </div>
  );
}
