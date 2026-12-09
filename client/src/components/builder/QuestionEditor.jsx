import { useState } from 'react';
import { Check, ImagePlus, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { quizService } from '../../services/quizService.js';
import { getAnswerTheme } from '../../utils/colors.js';
import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';

export default function QuestionEditor({ question, onChange, validationError }) {
  const [uploadingImage, setUploadingImage] = useState(false);

  if (!question) {
    return (
      <Card className="p-8 text-center text-sm text-ink-soft">
        Select or add a question to start editing.
      </Card>
    );
  }

  const updateOption = (idx, patch) => {
    const nextOptions = question.options.map((opt, i) => (i === idx ? { ...opt, ...patch } : opt));
    onChange({ ...question, options: nextOptions });
  };

  const setCorrectSingle = idx => {
    const nextOptions = question.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === idx
    }));
    onChange({ ...question, options: nextOptions });
  };

  const addOption = () => {
    if (question.options.length >= 4) return;
    const id = `opt_${Date.now().toString(36)}_${question.options.length}`;
    onChange({
      ...question,
      options: [...question.options, { id, text: '', isCorrect: false }]
    });
  };

  const removeOption = idx => {
    if (question.options.length <= 2) return;
    onChange({
      ...question,
      options: question.options.filter((_, i) => i !== idx)
    });
  };

  const handleImageFile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const { url } = await quizService.uploadImage(file);
      onChange({ ...question, imageUrl: url });
      toast.success('Question image uploaded');
    } catch (err) {
      toast.error(
        err.code === 'MEDIA_UNAVAILABLE'
          ? 'Cloudinary is not configured on the server. Paste an HTTPS image URL instead.'
          : err.message
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const updateAcceptedAnswer = (idx, value) => {
    const next = question.acceptedAnswers.map((ans, i) => (i === idx ? value : ans));
    onChange({ ...question, acceptedAnswers: next });
  };

  const addAcceptedAnswer = () => {
    if (question.acceptedAnswers.length >= 20) return;
    onChange({ ...question, acceptedAnswers: [...question.acceptedAnswers, ''] });
  };

  const removeAcceptedAnswer = idx => {
    if (question.acceptedAnswers.length <= 1) return;
    onChange({
      ...question,
      acceptedAnswers: question.acceptedAnswers.filter((_, i) => i !== idx)
    });
  };

  return (
    <Card className="space-y-5 p-5 sm:p-6">
      {validationError && (
        <div
          role="alert"
          className="rounded-control border border-signal-red/30 bg-signal-red/10 px-3 py-2 text-xs font-medium text-signal-red"
        >
          {validationError}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="question-prompt" className="qb-label">Question prompt</label>
        <textarea
          id="question-prompt"
          rows={3}
          maxLength={500}
          placeholder="Ask something crisp and specific"
          value={question.text}
          onChange={e => onChange({ ...question, text: e.target.value })}
          className="qb-textarea text-base"
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="qb-label">Question image (optional)</span>
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-control border border-ink-line bg-cream px-2.5 text-xs font-medium text-ink transition-colors hover:bg-paper">
            <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.6} />
            {uploadingImage ? 'Uploading' : 'Upload image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploadingImage}
              onChange={handleImageFile}
            />
          </label>
        </div>

        <input
          type="url"
          aria-label="Question image URL"
          placeholder="https://example.com/image.png"
          value={question.imageUrl || ''}
          onChange={e => onChange({ ...question, imageUrl: e.target.value })}
          className="qb-input"
        />

        {question.imageUrl && (
          <div className="inline-block overflow-hidden rounded-control border border-ink-line">
            <img
              src={question.imageUrl}
              alt="Question preview"
              className="max-h-40 bg-paper object-contain"
            />
          </div>
        )}
      </div>

      {question.type === 'TYPE_ANSWER' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="qb-label">Accepted short answers</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={addAcceptedAnswer}
              disabled={question.acceptedAnswers.length >= 20}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} /> Add Variant
            </Button>
          </div>
          <p className="text-xs text-ink-muted">Case and spacing are normalized when grading.</p>
          <div className="space-y-2">
            {question.acceptedAnswers.map((ans, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={200}
                  aria-label={`Accepted answer ${idx + 1}`}
                  placeholder={`Accepted answer ${idx + 1}`}
                  value={ans}
                  onChange={e => updateAcceptedAnswer(idx, e.target.value)}
                  className="qb-input flex-1"
                />
                {question.acceptedAnswers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAcceptedAnswer(idx)}
                    className="rounded-control p-2 text-ink-muted transition-colors hover:bg-signal-red/10 hover:text-signal-red"
                    title="Remove accepted answer"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="qb-label">
              Options{' '}
              <span className="font-normal text-ink-muted">
                {question.type === 'POLL'
                  ? '· poll, no correct option'
                  : question.type === 'MULTI'
                    ? '· mark two or more correct'
                    : '· mark one correct'}
              </span>
            </span>
            {question.type !== 'TRUE_FALSE' && question.options.length < 4 && (
              <Button size="sm" variant="secondary" onClick={addOption}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.8} /> Add Option
              </Button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {question.options.map((opt, idx) => {
              const theme = getAnswerTheme(idx);
              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-2 rounded-control border p-2 ${
                    opt.isCorrect ? 'border-signal-green/50 bg-signal-green/5' : 'border-ink-line bg-cream'
                  }`}
                >
                  <span
                    style={{ backgroundColor: theme.color }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-base text-white"
                  >
                    {theme.shape}
                  </span>

                  <input
                    type="text"
                    maxLength={200}
                    aria-label={`Option ${idx + 1}`}
                    placeholder={`Option ${idx + 1}`}
                    value={opt.text}
                    onChange={e => updateOption(idx, { text: e.target.value })}
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink placeholder-ink-muted outline-none"
                  />

                  {question.type !== 'POLL' && (
                    <button
                      type="button"
                      onClick={() =>
                        question.type === 'MULTI'
                          ? updateOption(idx, { isCorrect: !opt.isCorrect })
                          : setCorrectSingle(idx)
                      }
                      title="Toggle correct answer"
                      aria-pressed={opt.isCorrect}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        opt.isCorrect
                          ? 'border-signal-green bg-signal-green text-onaccent'
                          : 'border-ink-line text-ink-muted hover:border-ink-muted'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                    </button>
                  )}

                  {question.type !== 'TRUE_FALSE' && question.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      className="rounded-control p-1 text-ink-muted transition-colors hover:bg-signal-red/10 hover:text-signal-red"
                      title="Remove option"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
