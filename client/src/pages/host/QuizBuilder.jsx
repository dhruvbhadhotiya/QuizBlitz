import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Play, Save, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { quizService } from '../../services/quizService.js';
import { gameService } from '../../services/gameService.js';
import Navbar from '../../components/common/Navbar.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import QuestionList from '../../components/builder/QuestionList.jsx';
import QuestionEditor from '../../components/builder/QuestionEditor.jsx';
import AIGenerateDrawer from '../../components/builder/AIGenerateDrawer.jsx';

function makeUid() {
  return `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createBlankQuestion(type = 'MCQ') {
  if (type === 'TRUE_FALSE') {
    return {
      _uid: makeUid(),
      type,
      text: '',
      options: [
        { id: 'true', text: 'True', isCorrect: true },
        { id: 'false', text: 'False', isCorrect: false }
      ],
      acceptedAnswers: [],
      timeLimitSec: 20,
      pointsMultiplier: 1
    };
  }
  if (type === 'TYPE_ANSWER') {
    return {
      _uid: makeUid(),
      type,
      text: '',
      options: [],
      acceptedAnswers: [''],
      timeLimitSec: 30,
      pointsMultiplier: 1
    };
  }
  return {
    _uid: makeUid(),
    type,
    text: '',
    options: [
      { id: 'a', text: '', isCorrect: type !== 'POLL' },
      { id: 'b', text: '', isCorrect: type === 'MULTI' },
      { id: 'c', text: '', isCorrect: false },
      { id: 'd', text: '', isCorrect: false }
    ],
    acceptedAnswers: [],
    timeLimitSec: 20,
    pointsMultiplier: type === 'POLL' ? 0 : 1
  };
}

function validateQuestion(q) {
  if (!q.text?.trim()) return 'Question prompt cannot be empty.';
  if (q.timeLimitSec < 5 || q.timeLimitSec > 120) return 'Time limit must be between 5 and 120s.';
  if (q.type === 'TYPE_ANSWER') {
    const clean = (q.acceptedAnswers || []).map(a => a.trim()).filter(Boolean);
    if (clean.length === 0) return 'TYPE_ANSWER needs at least 1 accepted answer.';
    return null;
  }
  const opts = q.options || [];
  if (opts.some(o => !o.text?.trim())) return 'All options must have text.';
  const correctCount = opts.filter(o => o.isCorrect).length;
  if (q.type === 'POLL') {
    if (opts.length < 2) return 'Poll needs at least 2 options.';
    if (correctCount !== 0 || q.pointsMultiplier !== 0) {
      return 'Poll must have 0 correct options and 0x points.';
    }
    return null;
  }
  if (q.type === 'TRUE_FALSE' && (opts.length !== 2 || correctCount !== 1)) {
    return 'TRUE_FALSE needs 2 options and 1 correct answer.';
  }
  if (q.type === 'MULTI' && correctCount < 2) {
    return 'MULTI requires at least 2 correct options.';
  }
  if (q.type === 'MCQ' && (opts.length < 2 || correctCount !== 1)) {
    return 'MCQ requires at least 2 options and exactly 1 correct answer.';
  }
  return null;
}

function serializeQuizPayload(state) {
  return {
    title: state.title.trim(),
    description: state.description || '',
    coverUrl: state.coverUrl?.trim() ? state.coverUrl.trim() : null,
    visibility: state.visibility,
    subject: state.subject || '',
    questions: state.questions.map(q => {
      const base = {
        type: q.type,
        text: q.text.trim(),
        timeLimitSec: Number(q.timeLimitSec),
        pointsMultiplier: q.type === 'POLL' ? 0 : Number(q.pointsMultiplier),
        options:
          q.type === 'TYPE_ANSWER'
            ? []
            : q.options.map(o => ({
                id: o.id,
                text: o.text.trim(),
                isCorrect: q.type === 'POLL' ? false : Boolean(o.isCorrect)
              })),
        acceptedAnswers:
          q.type === 'TYPE_ANSWER'
            ? q.acceptedAnswers.map(a => a.trim()).filter(Boolean)
            : []
      };
      if (q.imageUrl?.trim()) base.imageUrl = q.imageUrl.trim();
      return base;
    })
  };
}

export default function QuizBuilder() {
  const { id } = useParams();
  const { user } = useAuth();
  const recoveryKey = 'quizblitz:builder:' + (user?._id ?? user?.email) + ':' + (id ?? 'new');
  const isNew = !id;
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    coverUrl: '',
    visibility: 'PRIVATE',
    subject: '',
    questions: [createBlankQuestion('MCQ')]
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [etag, setEtag] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const dirtyRef = useRef(false);
  const changeVersion = useRef(0);
  const [recovery, setRecovery] = useState(null);
  const staleRevision = useRef(false);

  useEffect(() => {
    dirtyRef.current = false;
    staleRevision.current = false;
    try {
      setRecovery(JSON.parse(sessionStorage.getItem(recoveryKey) || 'null'));
    } catch {
      setRecovery(null);
    }
  }, [recoveryKey]);

  useEffect(() => {
    function warn(event) {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  useEffect(() => {
    if (!dirtyRef.current) return;
    try {
      sessionStorage.setItem(recoveryKey, JSON.stringify({ quiz }));
    } catch {
      // Browser storage can be unavailable. The unload warning still applies.
    }
  }, [quiz, recoveryKey]);

  function saveRecovery() {
    if (!dirtyRef.current) return;
    try {
      sessionStorage.setItem(recoveryKey, JSON.stringify({ quiz }));
      toast.success('Draft saved in this browser tab');
    } catch {
      toast.error('Browser storage is unavailable');
    }
  }

  function clearRecovery() {
    try { sessionStorage.removeItem(recoveryKey); } catch { /* storage unavailable */ }
    setRecovery(null);
  }

  useEffect(() => {
    if (isNew) return undefined;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await quizService.getById(id);
        if (!active) return;
        const loaded = res.quiz;
        setQuiz({
          title: loaded.title || '',
          description: loaded.description || '',
          coverUrl: loaded.coverUrl || '',
          visibility: loaded.visibility || 'PRIVATE',
          subject: loaded.subject || '',
          questions: (loaded.questions || []).map(q => ({ ...q, _uid: makeUid() }))
        });
        setEtag(res.etag);
        dirtyRef.current = false;
      } catch (err) {
        toast.error(err.message || 'Could not load quiz');
        navigate('/host/quizzes');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isNew, navigate]);

  const updateQuiz = updater => {
    dirtyRef.current = true;
    changeVersion.current += 1;
    setQuiz(prev => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
  };

  const currentQuestion = quiz.questions[selectedIndex] || null;
  const validationErrors = useMemo(
    () => quiz.questions.map(q => validateQuestion(q)),
    [quiz.questions]
  );

  const handleSave = useCallback(
    async ({ silent = false } = {}) => {
      if (!quiz.title.trim()) {
        if (!silent) toast.error('Quiz title is required');
        return null;
      }
      const firstErrIdx = validationErrors.findIndex(Boolean);
      if (firstErrIdx !== -1) {
        if (!silent) {
          setSelectedIndex(firstErrIdx);
          toast.error(`Question ${firstErrIdx + 1}: ${validationErrors[firstErrIdx]}`);
        }
        return null;
      }
      const savedVersion = changeVersion.current;
      setSaving(true);
      try {
        const payload = serializeQuizPayload(quiz);
        if (isNew) {
          const created = await quizService.create(payload);
          if (savedVersion === changeVersion.current) {
            dirtyRef.current = false;
            clearRecovery();
          } else {
            try {
              const draft = sessionStorage.getItem(recoveryKey);
              if (draft) sessionStorage.setItem(recoveryKey.replace(/[^:]+$/, created.quiz._id), draft);
            } catch { /* storage unavailable */ }
          }
          setEtag(created.etag);
          toast.success('Quiz created');
          navigate(`/host/quizzes/${created.quiz._id}/edit`, { replace: true });
          return created.quiz._id;
        }
        const updated = await quizService.update(id, payload, etag);
        if (savedVersion === changeVersion.current) {
          dirtyRef.current = false;
          clearRecovery();
        }
        setEtag(updated.etag);
        if (!silent) toast.success('Quiz saved');
        return updated.quiz._id;
      } catch (err) {
        if (err.code === 'STALE_REVISION') {
          staleRevision.current = true;
          toast.error('This quiz changed in another tab. Reload to merge your edits.');
        } else if (!silent) {
          toast.error(err.message || 'Save failed');
        }
        return null;
      } finally {
        setSaving(false);
      }
    },
    [quiz, validationErrors, isNew, id, etag, navigate, recoveryKey]
  );

  useEffect(() => {
    if (isNew || loading || !dirtyRef.current || staleRevision.current) return undefined;
    if (!quiz.title.trim() || validationErrors.some(Boolean)) return undefined;
    const timer = setTimeout(() => {
      handleSave({ silent: true });
    }, 5000);
    return () => clearTimeout(timer);
  }, [quiz, isNew, loading, validationErrors, handleSave]);

  const handleTypeChange = newType => {
    if (!currentQuestion || currentQuestion.type === newType) return;
    const replacement = createBlankQuestion(newType);
    replacement._uid = currentQuestion._uid;
    replacement.text = currentQuestion.text;
    replacement.imageUrl = currentQuestion.imageUrl;
    replacement.timeLimitSec = currentQuestion.timeLimitSec;
    updateQuiz(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === selectedIndex ? replacement : q))
    }));
  };

  const handleLaunchNow = async () => {
    const savedId = await handleSave({ silent: false });
    if (!savedId) return;
    try {
      const { gameId } = await gameService.launch(savedId, crypto.randomUUID());
      navigate(`/host/game/${gameId}`);
    } catch (err) {
      toast.error(err.message || 'Unable to launch game');
    }
  };

  const handleCoverUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const { url } = await quizService.uploadImage(file);
      updateQuiz({ coverUrl: url });
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error(
        err.code === 'MEDIA_UNAVAILABLE'
          ? 'Cloudinary is not configured on the server.'
          : err.message
      );
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <Spinner label="Loading quiz editor" size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/host/quizzes"
            onClick={event => {
              if (dirtyRef.current && !window.confirm('Leave the editor? Your local draft can be restored in this tab.')) {
                event.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} /> My quizzes
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAiOpen(true)}>
              <Sparkles className="h-4 w-4" strokeWidth={1.6} /> Generate with AI
            </Button>
            {recovery && (
              <Button variant="secondary" size="sm" onClick={() => {
                if (!window.confirm('Restore the local draft into the editor?')) return;
                updateQuiz(recovery.quiz);
                setRecovery(null);
              }}>
                Restore draft
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={saveRecovery}>
              Save locally
            </Button>
            <Button variant="secondary" size="sm" loading={saving} onClick={() => handleSave()}>
              <Save className="h-4 w-4" strokeWidth={1.6} /> Save
            </Button>
            <Button size="sm" onClick={handleLaunchNow}>
              <Play className="h-4 w-4" strokeWidth={1.6} /> Host live
            </Button>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <h1 className="font-display text-2xl text-ink">Quiz builder</h1>
          <span className="font-mono text-[11px] text-ink-muted">
            {isNew ? 'New quiz' : 'Saved quiz'}
          </span>
        </div>

        <Card className="mt-3 p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="quiz-title" className="qb-label">Quiz title</label>
              <input
                id="quiz-title"
                type="text"
                maxLength={120}
                placeholder="Friday science round"
                value={quiz.title}
                onChange={e => updateQuiz({ title: e.target.value })}
                className="qb-input mt-1.5 h-11 font-display text-lg"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor="quiz-subject" className="qb-label">Subject</label>
              <input
                id="quiz-subject"
                type="text"
                maxLength={80}
                placeholder="Science"
                value={quiz.subject}
                onChange={e => updateQuiz({ subject: e.target.value })}
                className="qb-input mt-1.5"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="quiz-visibility" className="qb-label">Visibility</label>
              <select
                id="quiz-visibility"
                value={quiz.visibility}
                onChange={e => updateQuiz({ visibility: e.target.value })}
                className="qb-select mt-1.5 w-full"
              >
                <option value="PRIVATE">Private</option>
                <option value="PUBLIC">Public</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <span className="qb-label">Cover</span>
              <label className="mt-1.5 flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-control border border-ink-line bg-cream px-3 text-xs font-medium text-ink transition-colors hover:bg-paper">
                <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                {uploadingCover ? 'Uploading' : quiz.coverUrl ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
              </label>
            </div>
          </div>

          <div className="mt-3">
            <label htmlFor="quiz-description" className="qb-label">Description</label>
            <input
              id="quiz-description"
              type="text"
              maxLength={500}
              placeholder="A short note for players or the public library"
              value={quiz.description}
              onChange={e => updateQuiz({ description: e.target.value })}
              className="qb-input mt-1.5"
            />
          </div>
        </Card>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <QuestionList
              questions={quiz.questions}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
              onReorder={(next, nextIndex) => {
                updateQuiz({ questions: next });
                setSelectedIndex(nextIndex);
              }}
              onAdd={() => {
                if (quiz.questions.length >= 100) {
                  toast.error('Maximum 100 questions per quiz');
                  return;
                }
                updateQuiz(prev => ({
                  ...prev,
                  questions: [...prev.questions, createBlankQuestion('MCQ')]
                }));
                setSelectedIndex(quiz.questions.length);
              }}
              onDuplicate={idx => {
                const copy = structuredClone(quiz.questions[idx]);
                copy._uid = makeUid();
                const next = [...quiz.questions];
                next.splice(idx + 1, 0, copy);
                updateQuiz({ questions: next });
                setSelectedIndex(idx + 1);
              }}
              onDelete={idx => {
                if (quiz.questions.length <= 1) {
                  toast.error('A quiz needs at least one question');
                  return;
                }
                updateQuiz(prev => ({
                  ...prev,
                  questions: prev.questions.filter((_, i) => i !== idx)
                }));
                setSelectedIndex(Math.max(0, idx - 1));
              }}
            />
          </div>

          <div className="lg:col-span-6">
            <QuestionEditor
              question={currentQuestion}
              validationError={validationErrors[selectedIndex]}
              onChange={updated =>
                updateQuiz(prev => ({
                  ...prev,
                  questions: prev.questions.map((q, i) => (i === selectedIndex ? updated : q))
                }))
              }
            />
          </div>

          <div className="lg:col-span-3">
            {currentQuestion && (
              <Card className="space-y-4 p-4">
                <h2 className="text-sm font-medium text-ink">Question settings</h2>

                <div className="space-y-1.5">
                  <label htmlFor="question-type" className="qb-label">Type</label>
                  <select
                    id="question-type"
                    value={currentQuestion.type}
                    onChange={e => handleTypeChange(e.target.value)}
                    className="qb-select w-full"
                  >
                    <option value="MCQ">Multiple choice, one correct</option>
                    <option value="MULTI">Multiple choice, partial credit</option>
                    <option value="TRUE_FALSE">True or false</option>
                    <option value="TYPE_ANSWER">Short text answer</option>
                    <option value="POLL">Poll, no points</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="question-time" className="qb-label">
                    Time limit ({currentQuestion.timeLimitSec}s)
                  </label>
                  <select
                    id="question-time"
                    value={currentQuestion.timeLimitSec}
                    onChange={e =>
                      updateQuiz(prev => ({
                        ...prev,
                        questions: prev.questions.map((q, i) =>
                          i === selectedIndex ? { ...q, timeLimitSec: Number(e.target.value) } : q
                        )
                      }))
                    }
                    className="qb-select w-full"
                  >
                    {[5, 10, 15, 20, 30, 45, 60, 90, 120].map(sec => (
                      <option key={sec} value={sec}>
                        {sec} seconds
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="qb-label">Points</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map(mult => (
                      <button
                        key={mult}
                        type="button"
                        disabled={currentQuestion.type === 'POLL' && mult !== 0}
                        onClick={() =>
                          updateQuiz(prev => ({
                            ...prev,
                            questions: prev.questions.map((q, i) =>
                              i === selectedIndex ? { ...q, pointsMultiplier: mult } : q
                            )
                          }))
                        }
                        className={`h-9 rounded-control border text-xs font-medium transition-colors ${
                          currentQuestion.pointsMultiplier === mult
                            ? 'border-accent bg-accent-soft/60 text-accent-dark'
                            : 'border-ink-line bg-cream text-ink-soft hover:bg-paper'
                        } disabled:opacity-40`}
                      >
                        {mult === 0 ? '0x' : mult === 1 ? '1x' : '2x'}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      <AIGenerateDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onApproveQuestions={approved => {
          const withUids = approved.map(q => ({ ...q, _uid: makeUid() }));
          updateQuiz(prev => ({
            ...prev,
            questions: [...prev.questions, ...withUids]
          }));
        }}
      />
    </div>
  );
}
