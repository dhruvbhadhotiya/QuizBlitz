import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Eye, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../services/quizService.js';
import Navbar from '../components/common/Navbar.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import Badge from '../components/common/Badge.jsx';
import Modal from '../components/common/Modal.jsx';
import Spinner from '../components/common/Spinner.jsx';

export default function Library() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const [copyingId, setCopyingId] = useState(null);

  const loadLibrary = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const data = await quizService.listLibrary({
          page,
          limit: 12,
          sort: '-createdAt',
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(subject.trim() ? { subject: subject.trim() } : {})
        });
        setItems(data.items || []);
        setMeta({ page: data.page || 1, totalPages: data.totalPages || 1, total: data.total || 0 });
      } catch (err) {
        toast.error(err.message || 'Failed to load public library');
      } finally {
        setLoading(false);
      }
    },
    [search, subject]
  );

  useEffect(() => {
    const timer = setTimeout(() => loadLibrary(1), 220);
    return () => clearTimeout(timer);
  }, [loadLibrary]);

  const handlePreview = async id => {
    try {
      const detail = await quizService.getLibraryItem(id);
      setPreview(detail);
    } catch (err) {
      toast.error(err.message || 'Could not load quiz details');
    }
  };

  const handleCopy = async quizId => {
    setCopyingId(quizId);
    try {
      const copy = await quizService.duplicate(quizId);
      toast.success('Copied to your quizzes');
      navigate(`/host/quizzes/${copy._id}/edit`);
    } catch (err) {
      toast.error(err.message || 'Could not copy quiz');
    } finally {
      setCopyingId(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <p className="font-mono text-[11px] text-ink-muted">Shared shelf</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Public quiz library</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Browse quizzes other hosts published. Copy one into your own studio to edit it.
          </p>
        </div>

        <div className="mt-6 grid gap-3 border-y border-ink-line py-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.6} />
            <input
              type="text"
              aria-label="Search public quizzes"
              placeholder="Search public quizzes"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="qb-input pl-9"
            />
          </div>
          <div className="sm:col-span-5">
            <input
              type="text"
              aria-label="Filter by subject"
              placeholder="Filter by subject, e.g. Science"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="qb-input"
            />
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner label="Loading public quizzes" size="lg" />
          ) : items.length === 0 ? (
            <Card className="px-6 py-14 text-center">
              <h2 className="font-display text-xl text-ink">No public quizzes found</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Clear the filters, or publish one of your own quizzes as public.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(item => (
                <Card key={item.id} className="flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-line px-5 py-3">
                    <Badge tone="sky">{item.subject || 'General'}</Badge>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {item.questionCount ?? 0} questions
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-5 py-4">
                    {item.coverUrl && (
                      <img
                        src={item.coverUrl}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        className="mb-3 h-28 w-full rounded-control object-cover"
                      />
                    )}
                    <h3 className="font-display text-xl leading-snug text-ink">{item.title}</h3>
                    <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-ink-soft">
                      {item.description || 'Community quiz template.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-t border-ink-line px-5 py-4">
                    <Button variant="secondary" size="sm" onClick={() => handlePreview(item.id)}>
                      <Eye className="h-4 w-4" strokeWidth={1.6} /> Preview
                    </Button>
                    <Button
                      size="sm"
                      loading={copyingId === item.id}
                      onClick={() => handleCopy(item.id)}
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.6} /> Copy
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {meta.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              disabled={meta.page <= 1}
              onClick={() => loadLibrary(meta.page - 1)}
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
              onClick={() => loadLibrary(meta.page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </main>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title || 'Quiz preview'}
      >
        {preview && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {preview.subject && <Badge tone="sky">{preview.subject}</Badge>}
              <Badge tone="slate">{preview.questionCount ?? 0} questions</Badge>
            </div>
            <p className="text-sm leading-relaxed text-ink-soft">
              {preview.description || 'No description provided.'}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setPreview(null)}>
                Close
              </Button>
              <Button
                loading={copyingId === preview.id}
                onClick={() => handleCopy(preview.id)}
              >
                <Copy className="h-4 w-4" strokeWidth={1.6} /> Copy to my quizzes
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
