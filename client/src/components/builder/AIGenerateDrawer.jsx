import { useState } from 'react';
import { AlertTriangle, Check, FileText, ListPlus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../../services/quizService.js';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';

const ALL_TYPES = ['MCQ', 'TRUE_FALSE', 'MULTI', 'TYPE_ANSWER', 'POLL'];

export default function AIGenerateDrawer({ open, onClose, onApproveQuestions }) {
  const [sourceTab, setSourceTab] = useState('TOPIC');
  const [topic, setTopic] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [count, setCount] = useState(5);
  const [types, setTypes] = useState(['MCQ', 'TRUE_FALSE']);
  const [difficulty, setDifficulty] = useState('medium');
  const [generating, setGenerating] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [jobId, setJobId] = useState(null);
  const [regeneratingId, setRegeneratingId] = useState(null);
  const [error, setError] = useState('');

  const [history, setHistory] = useState(null);
  const [historyBusy, setHistoryBusy] = useState(false);

  async function showHistory() {
    setHistoryBusy(true);
    try {
      const data = await quizService.listAIJobs({ limit: 20 });
      setHistory(data.items);
    } catch (err) {
      toast.error(err.message || 'Could not load AI history');
    } finally {
      setHistoryBusy(false);
    }
  }

  async function openJob(id) {
    setHistoryBusy(true);
    try {
      const job = await quizService.getAIJob(id);
      setDrafts(job.draftQuestions.map((question, index) => ({
        ...question, _jobIndex: index, _draftId: id + '_' + index
      })));
      setJobId(id);
      setHistory(null);
      setError('');
    } catch (err) {
      toast.error(err.message || 'Could not reopen AI draft');
    } finally {
      setHistoryBusy(false);
    }
  }

  if (!open) return null;

  const toggleType = type => {
    setTypes(prev =>
      prev.includes(type)
        ? prev.length > 1
          ? prev.filter(t => t !== type)
          : prev
        : [...prev, type]
    );
  };

  const handleGenerate = async e => {
    e.preventDefault();
    setError('');
    if (sourceTab === 'TOPIC' && !topic.trim()) {
      setError('Enter a topic or source notes.');
      return;
    }
    if (sourceTab === 'PDF' && !pdfFile) {
      setError('Choose a text-based PDF file (max 10 MB).');
      return;
    }

    setGenerating(true);
    try {
      const data = await quizService.generateAI({
        topic: sourceTab === 'TOPIC' ? topic.trim() : undefined,
        pdfFile: sourceTab === 'PDF' ? pdfFile : undefined,
        count,
        types,
        difficulty
      });
      setDrafts((data.draftQuestions || []).map((q, i) => ({
        ...q, _jobIndex: i, _draftId: `${Date.now()}_${i}`
      })));
      setJobId(data.jobId || null);
      if (data.partial) {
        toast(
          `Only ${data.returnedCount} of ${data.requestedCount} requested drafts passed validation.`,
          { icon: <AlertTriangle className="h-4 w-4 text-signal-gold" strokeWidth={1.8} /> }
        );
      } else {
        toast.success(`Generated ${data.draftQuestions?.length || 0} draft questions`);
      }
    } catch (err) {
      const friendly = {
        AI_UNAVAILABLE: 'AI credentials (AI_API_KEY / AI_MODEL) are not configured on the server.',
        PDF_NO_TEXT: 'No extractable text found in that PDF. Scanned PDFs are unsupported.',
        PDF_UNREADABLE: 'Could not read this PDF file.',
        AI_INVALID_OUTPUT: 'The AI drafts failed validation. Try fewer questions or different types.',
        AI_QUOTA_EXHAUSTED: 'The AI project has no available credits. Check provider billing.',
        AI_RATE_LIMITED: 'The AI provider rate limit was reached. Try again shortly.',
        AI_TIMEOUT: 'The AI provider timed out. Request fewer questions.',
        AI_GENERATION_FAILED: 'The AI provider could not generate questions. Try again.'
      };
      const msg = friendly[err.code] || err.message;
      setError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const approveOne = draft => {
    const { _draftId, _jobIndex, ...clean } = draft;
    onApproveQuestions([clean]);
    setDrafts(prev => prev.filter(d => d._draftId !== _draftId));
    toast.success('Question added to quiz');
  };

  const approveAll = () => {
    const clean = drafts.map(({ _draftId, _jobIndex, ...rest }) => rest);
    onApproveQuestions(clean);
    setDrafts([]);
    toast.success(`Added ${clean.length} questions to quiz`);
    onClose();
  };

  const regenerateOne = async (draft, index) => {
    if (!jobId || regeneratingId) return;
    const jobIndex = draft._jobIndex ?? index;
    setRegeneratingId(draft._draftId);
    try {
      const data = await quizService.regenerateAI(jobId, jobIndex, draft.type);
      setDrafts(prev =>
        prev.map(item =>
          item._draftId === draft._draftId
            ? { ...data.draftQuestion, _jobIndex: jobIndex,
              _draftId: `${Date.now()}_${jobIndex}_regen` }
            : item
        )
      );
      toast.success('Question regenerated');
    } catch (err) {
      const friendly = {
        AI_JOB_NOT_READY: 'This draft can no longer be regenerated. Generate a new set.',
        AI_INVALID_OUTPUT: 'The AI replacement failed validation. Try again.',
        AI_QUOTA_EXHAUSTED: 'The AI project has no available credits. Check provider billing.',
        AI_RATE_LIMITED: 'The AI provider rate limit was reached. Try again shortly.',
        AI_TIMEOUT: 'The AI provider timed out while regenerating this question. Try again.',
        AI_GENERATION_FAILED: 'The AI provider could not regenerate this question. Try again.'
      };
      toast.error(friendly[err.code] || err.message || 'Could not regenerate question');
    } finally {
      setRegeneratingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AI question generator"
        className="flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-ink-line bg-paper"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-line px-5 py-4">
          <div className="flex items-center gap-2">
            <ListPlus className="h-5 w-5 text-accent-ink" strokeWidth={1.6} />
            <h2 className="font-display text-xl text-ink">AI question generator</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-control p-1.5 text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
            aria-label="Close generator"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="qb-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div>
            <Button size="sm" variant="secondary" loading={historyBusy} onClick={showHistory}>
              Recent AI jobs
            </Button>
            {history && (
              <ul className="mt-3 divide-y divide-ink-line rounded-card border border-ink-line bg-cream">
                {!history.length && <li className="px-3 py-2.5 text-sm text-ink-muted">No recent jobs.</li>}
                {history.map(job => (
                  <li key={job._id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="min-w-0 truncate text-xs text-ink-soft">
                      {job.source} · {new Date(job.createdAt).toLocaleString()} · {job.status}
                    </span>
                    {job.status === 'COMPLETED' && (
                      <Button size="sm" variant="secondary" disabled={historyBusy} onClick={() => {
                        if (!drafts.length || window.confirm('Replace the current review with drafts from this job?')) {
                          openJob(job._id);
                        }
                      }}>
                        Reopen
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded-control border border-ink-line bg-cream p-1">
              {['TOPIC', 'PDF'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSourceTab(tab)}
                  className={`h-8 rounded-[6px] text-xs font-medium transition-colors ${
                    sourceTab === tab
                      ? 'bg-paper text-ink shadow-[0_1px_0_rgba(28,25,21,0.06)]'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {tab === 'TOPIC' ? 'Topic or notes' : 'Upload PDF'}
                </button>
              ))}
            </div>

            {sourceTab === 'TOPIC' ? (
              <textarea
                rows={4}
                maxLength={2000}
                aria-label="Topic or source notes"
                placeholder="e.g. Operating Systems — deadlocks, Coffman conditions, Banker's algorithm"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                className="qb-textarea"
              />
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink-line bg-cream p-6 text-center transition-colors hover:bg-paper">
                <Upload className="h-6 w-6 text-ink-muted" strokeWidth={1.5} />
                <span className="text-sm font-medium text-ink">
                  {pdfFile ? pdfFile.name : 'Click to upload a PDF (max 10 MB)'}
                </span>
                <span className="text-xs text-ink-muted">
                  The server extracts up to 12,000 characters of text
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={e => setPdfFile(e.target.files?.[0] || null)}
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-count" className="qb-label">Question count (1–20)</label>
                <input
                  id="ai-count"
                  type="number"
                  min={1}
                  max={20}
                  value={count}
                  onChange={e => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  className="qb-input mt-1.5"
                />
              </div>

              <div>
                <label htmlFor="ai-difficulty" className="qb-label">Difficulty</label>
                <select
                  id="ai-difficulty"
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                  className="qb-select mt-1.5 w-full"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <span className="qb-label">Question types</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ALL_TYPES.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleType(t)}
                    className={`h-8 rounded-control border px-2.5 font-mono text-[11px] transition-colors ${
                      types.includes(t)
                        ? 'border-accent/40 bg-accent-soft/50 text-accent-ink'
                        : 'border-ink-line bg-cream text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-control border border-signal-red/30 bg-signal-red/10 px-3 py-2 text-xs text-signal-red">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" loading={generating} className="w-full">
              <FileText className="h-4 w-4" strokeWidth={1.6} /> Generate Drafts
            </Button>
          </form>

          {drafts.length > 0 && (
            <div className="space-y-3 border-t border-ink-line pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-ink">Review Drafts ({drafts.length})</h3>
                <Button size="sm" variant="success" onClick={approveAll}>
                  Approve All
                </Button>
              </div>

              {drafts.map((draft, index) => (
                <div
                  key={draft._draftId}
                  className="space-y-2 rounded-card border border-ink-line bg-cream p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="slate">{draft.type}</Badge>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => regenerateOne(draft, index)}
                        disabled={Boolean(regeneratingId)}
                        className="rounded-control p-1.5 text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-40"
                        title="Regenerate question"
                        aria-label="Regenerate question"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${regeneratingId === draft._draftId ? 'animate-spin' : ''}`}
                          strokeWidth={1.6}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => approveOne(draft)}
                        className="rounded-control p-1.5 text-signal-green transition-colors hover:bg-signal-green/10"
                        title="Approve and add"
                        aria-label="Approve and add"
                      >
                        <Check className="h-4 w-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrafts(prev => prev.filter(d => d._draftId !== draft._draftId))}
                        className="rounded-control p-1.5 text-ink-muted transition-colors hover:bg-signal-red/10 hover:text-signal-red"
                        title="Discard draft"
                        aria-label="Discard draft"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-ink">{draft.text}</p>
                  {draft.options?.length > 0 && (
                    <ul className="space-y-1 text-xs text-ink-soft">
                      {draft.options.map(opt => (
                        <li key={opt.id} className={opt.isCorrect ? 'font-medium text-signal-green' : ''}>
                          {opt.text} {opt.isCorrect && <Check className="inline h-3 w-3" strokeWidth={2} />}
                        </li>
                      ))}
                    </ul>
                  )}
                  {draft.acceptedAnswers?.length > 0 && (
                    <p className="text-xs text-ink-soft">
                      Accepted: {draft.acceptedAnswers.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
