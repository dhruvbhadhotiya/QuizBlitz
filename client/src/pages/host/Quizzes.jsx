import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Edit3,
  Globe,
  Lock,
  Play,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../../services/quizService.js';
import { gameService } from '../../services/gameService.js';
import Navbar from '../../components/common/Navbar.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Spinner from '../../components/common/Spinner.jsx';

export default function Quizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [loading, setLoading] = useState(true);
  const [launchingId, setLaunchingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadQuizzes = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await quizService.list({
        page,
        limit: 12,
        sort,
        ...(search.trim() ? { search: search.trim() } : {})
      });
      setQuizzes(data.items || []);
      setMeta({ page: data.page || 1, totalPages: data.totalPages || 1, total: data.total || 0 });
    } catch (err) {
      toast.error(err.message || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadQuizzes(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [loadQuizzes]);

  const handleLaunch = async quiz => {
    setLaunchingId(quiz._id);
    try {
      const idempotencyKey = crypto.randomUUID();
      const { gameId } = await gameService.launch(quiz._id, idempotencyKey);
      toast.success('Live lobby created');
      navigate(`/host/game/${gameId}`);
    } catch (err) {
      toast.error(
        err.code === 'QUIZ_EMPTY'
          ? 'Add at least one question before hosting this quiz.'
          : err.message
      );
    } finally {
      setLaunchingId(null);
    }
  };

  const handleDuplicate = async quiz => {
    try {
      await quizService.duplicate(quiz._id);
      toast.success('Quiz duplicated');
      loadQuizzes(meta.page);
    } catch (err) {
      toast.error(err.message || 'Could not duplicate quiz');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await quizService.remove(deleteTarget._id);
      toast.success('Quiz deleted');
      setDeleteTarget(null);
      loadQuizzes(meta.page);
    } catch (err) {
      toast.error(err.message || 'Failed to delete quiz');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] text-ink-muted">Host studio</p>
            <h1 className="mt-1 font-display text-3xl text-ink">My quizzes</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Write questions, draft them with AI, or open a live room.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/library">
              <Button variant="secondary">Browse library</Button>
            </Link>
            <Link to="/host/quizzes/new">
              <Button>
                <Plus className="h-4 w-4" strokeWidth={1.8} /> Create quiz
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-y border-ink-line py-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.6} />
            <input
              type="text"
              aria-label="Search quizzes"
              placeholder="Search your quizzes"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="qb-input pl-9"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              aria-label="Sort quizzes"
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="qb-select"
            >
              <option value="-createdAt">Newest first</option>
              <option value="createdAt">Oldest first</option>
            </select>
            <span className="whitespace-nowrap font-mono text-xs text-ink-muted">
              {meta.total} total
            </span>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner label="Loading your quizzes" size="lg" />
          ) : quizzes.length === 0 ? (
            <Card className="px-6 py-14 text-center">
              <h2 className="font-display text-xl text-ink">No quizzes yet</h2>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-ink-soft">
                Build your first quiz by hand, or draft questions from a topic or PDF with AI.
              </p>
              <Link to="/host/quizzes/new" className="mt-5 inline-block">
                <Button size="lg">
                  <Plus className="h-4 w-4" strokeWidth={1.8} /> Create your first quiz
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {quizzes.map(quiz => (
                <Card key={quiz._id} className="flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-line px-5 py-3">
                    <Badge tone={quiz.visibility === 'PUBLIC' ? 'emerald' : 'slate'}>
                      {quiz.visibility === 'PUBLIC' ? (
                        <>
                          <Globe className="h-3 w-3" strokeWidth={1.6} /> Public
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" strokeWidth={1.6} /> Private
                        </>
                      )}
                    </Badge>
                    <span className="truncate font-mono text-[11px] text-ink-muted">
                      {quiz.subject || 'No subject'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-5 py-4">
                    {quiz.coverUrl && (
                      <img
                        src={quiz.coverUrl}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        className="mb-3 h-28 w-full rounded-control object-cover"
                      />
                    )}
                    <h3 className="font-display text-xl leading-snug text-ink">{quiz.title}</h3>
                    <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-ink-soft">
                      {quiz.description || 'No description yet.'}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-ink-muted">
                      {quiz.questionCount ?? 0} question{quiz.questionCount === 1 ? '' : 's'}
                      {' · '}{quiz.timesPlayed ?? 0} played
                      {quiz.lastPlayedAt && ' · ' + new Date(quiz.lastPlayedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-ink-line px-5 py-4">
                    <Button
                      size="sm"
                      loading={launchingId === quiz._id}
                      onClick={() => handleLaunch(quiz)}
                      className="col-span-2"
                    >
                      <Play className="h-4 w-4" strokeWidth={1.6} /> Host live
                    </Button>
                    <Link to={`/host/quizzes/${quiz._id}/edit`}>
                      <Button variant="secondary" size="sm" className="w-full">
                        <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} /> Edit
                      </Button>
                    </Link>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDuplicate(quiz)}
                        title="Duplicate quiz"
                        aria-label="Duplicate quiz"
                      >
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1 text-signal-red"
                        onClick={() => setDeleteTarget(quiz)}
                        title="Delete quiz"
                        aria-label="Delete quiz"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {meta.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => loadQuizzes(meta.page - 1)}
            >
              Previous
            </Button>
            <span className="font-mono text-xs text-ink-muted">
              Page {meta.page} of {meta.totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => loadQuizzes(meta.page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </main>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete quiz"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-ink-soft">
            Delete <span className="font-medium text-ink">{deleteTarget?.title}</span>? Past game
            reports remain available.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              Delete quiz
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
