import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, PlayCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { gameService } from '../../services/gameService.js';
import Navbar from '../../components/common/Navbar.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Spinner from '../../components/common/Spinner.jsx';

export default function GameHistory() {
  const [games, setGames] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadGames = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const data = await gameService.list({
          page,
          limit: 15,
          sort: '-createdAt',
          ...(status ? { status } : {}),
          ...(search.trim() ? { search: search.trim() } : {})
        });
        setGames(data.items || []);
        setMeta({ page: data.page || 1, totalPages: data.totalPages || 1, total: data.total || 0 });
      } catch (err) {
        toast.error(err.message || 'Failed to load game history');
      } finally {
        setLoading(false);
      }
    },
    [status, search]
  );

  useEffect(() => {
    const timer = setTimeout(() => loadGames(1), 220);
    return () => clearTimeout(timer);
  }, [loadGames]);

  const badgeTone = gameStatus => {
    if (gameStatus === 'ACTIVE') return 'emerald';
    if (gameStatus === 'ENDED') return 'slate';
    return 'amber';
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] text-ink-muted">Archive</p>
            <h1 className="mt-1 font-display text-3xl text-ink">Game history</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Resume a live lobby or open the report for a finished game.
            </p>
          </div>
          <Link to="/host/quizzes">
            <Button variant="secondary">Back to my quizzes</Button>
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-y border-ink-line py-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.6} />
            <input
              type="text"
              aria-label="Search by quiz title"
              placeholder="Search by quiz title"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="qb-input pl-9"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="qb-select"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ENDED">Ended</option>
            <option value="INTERRUPTED">Interrupted</option>
          </select>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner label="Loading game sessions" size="lg" />
          ) : games.length === 0 ? (
            <Card className="px-6 py-14 text-center">
              <h2 className="font-display text-xl text-ink">No games recorded</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Launch a quiz from My quizzes to start a game.
              </p>
            </Card>
          ) : (
            <Card className="overflow-x-auto">
              <table className="qb-table">
                <thead>
                  <tr>
                    <th>Quiz</th>
                    <th>PIN</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {games.map(g => (
                    <tr key={g._id}>
                      <td className="font-medium text-ink">{g.title}</td>
                      <td className="qb-figure tracking-[0.12em] text-ink-soft">{g.pin}</td>
                      <td>
                        <Badge tone={badgeTone(g.status)}>{g.status}</Badge>
                      </td>
                      <td className="text-ink-soft">
                        {g.createdAt ? new Date(g.createdAt).toLocaleString() : '—'}
                      </td>
                      <td className="text-right">
                        {g.status === 'ACTIVE' ? (
                          <Link to={`/host/game/${g._id}`}>
                            <Button size="sm">
                              <PlayCircle className="h-4 w-4" strokeWidth={1.6} /> Resume
                            </Button>
                          </Link>
                        ) : g.status === 'ENDED' ? (
                          <Link to={`/host/reports/${g._id}`}>
                            <Button size="sm" variant="secondary">
                              <BarChart3 className="h-4 w-4" strokeWidth={1.6} /> Report
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-xs text-ink-muted">Interrupted</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>

        {meta.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              disabled={meta.page <= 1}
              onClick={() => loadGames(meta.page - 1)}
            >
              Previous
            </Button>
            <span className="font-mono text-xs text-ink-muted">
              Page {meta.page} of {meta.totalPages}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={meta.page >= meta.totalPages}
              onClick={() => loadGames(meta.page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
