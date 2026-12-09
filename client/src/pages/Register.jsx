import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { AuthCardShell, AuthPageShell, AuthSocialSection } from '../components/auth/AuthChrome.jsx';

const FEATURES = [
  ['Build', 'Write five question types, or draft them from a topic or PDF'],
  ['Host', 'Open a lobby, share a PIN, and pace the rounds from the projector'],
  ['Review', 'See per-question accuracy and export the final table as CSV']
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length > 80) {
      next.name = 'Name must be between 1 and 80 characters';
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    const byteLen = new TextEncoder().encode(password).length;
    if (!password || password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    } else if (byteLen > 72) {
      next.password = 'Password must be 72 bytes or fewer';
    }
    if (
      !next.password &&
      (!/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        !/[0-9]/.test(password) ||
        !/[^A-Za-z0-9\s]/.test(password))
    ) {
      next.password = 'Include uppercase, lowercase, a number and a special character';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password
      });
      navigate('/host/quizzes', { replace: true });
      toast.success(`Account created for ${user.name}`);
    } catch (err) {
      const msg =
        err.code === 'EMAIL_TAKEN'
          ? 'An account with this email already exists.'
          : err.code === 'RATE_LIMITED'
            ? 'Too many signup attempts. Try again later.'
            : err.message;
      toast.error(msg);
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuthInfo = provider => {
    toast(`${provider} sign-up is not enabled on this server. Use your email and password.`);
  };

  const passwordField = ({
    id,
    label,
    value,
    onChange,
    show,
    setShow,
    error,
    autoComplete
  }) => (
    <div className="space-y-1.5">
      <label htmlFor={id} className="qb-label">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.5} />
        <input
          id={id}
          name={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder="At least 8 characters"
          aria-invalid={error ? 'true' : undefined}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="qb-input pl-9 pr-10"
        />
        <button
          type="button"
          onClick={() => setShow(prev => !prev)}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-control p-2 text-ink-muted transition-colors hover:text-ink"
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {show ? <Eye className="h-4 w-4" strokeWidth={1.5} /> : <EyeOff className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-signal-red">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <AuthPageShell
      showLoginHeaderButton
      footerRightItem={<span>Hosts sign in with email and password</span>}
    >
      <div className="animate-rise">
        <p className="font-mono text-[11px] text-ink-muted">Host account</p>
        <h1 className="mt-3 max-w-md font-display text-4xl leading-[1.08] text-ink sm:text-5xl">
          Your quiz night starts here
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
          One account covers the whole evening: write the questions, run the lobby, and keep the
          results.
        </p>

        <div className="mt-8 max-w-md rounded-panel border border-ink-line bg-cream p-5 sm:p-6">
          <p className="font-mono text-[11px] text-ink-muted">Host pass</p>
          <ul className="mt-3 divide-y divide-ink-line">
            {FEATURES.map(([title, detail], index) => (
              <li key={title} className="flex gap-4 py-3 first:pt-0 last:pb-0">
                <span className="qb-figure mt-0.5 text-sm text-ink-muted">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <p className="text-sm font-medium text-ink">{title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-soft">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 max-w-md text-[13px] text-ink-muted">
          Players never need an account. They join from a phone with the six-digit PIN.
        </p>
      </div>

      <AuthCardShell
        title="Create account"
        subtitle="For hosts running quizzes on this server."
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errors.form && (
            <div
              role="alert"
              className="rounded-control border border-signal-red/30 bg-signal-red/10 px-3 py-2 text-[13px] text-signal-red"
            >
              {errors.form}
            </div>
          )}

          <Input
            label="Full name"
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            icon={User}
            value={name}
            onChange={e => {
              setName(e.target.value);
              if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
            }}
            error={errors.name}
          />

          <Input
            label="Email address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@school.edu"
            icon={Mail}
            value={email}
            onChange={e => {
              setEmail(e.target.value);
              if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
          />

          {passwordField({
            id: 'password',
            label: 'Password',
            value: password,
            onChange: value => {
              setPassword(value);
              if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
            },
            show: showPassword,
            setShow: setShowPassword,
            error: errors.password,
            autoComplete: 'new-password'
          })}

          {passwordField({
            id: 'confirmPassword',
            label: 'Confirm password',
            value: confirmPassword,
            onChange: value => {
              setConfirmPassword(value);
              if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: undefined }));
            },
            show: showConfirm,
            setShow: setShowConfirm,
            error: errors.confirmPassword,
            autoComplete: 'new-password'
          })}

          <p className="text-xs leading-relaxed text-ink-muted">
            Use 8 or more characters with uppercase, lowercase, a number and a symbol.
          </p>

          <Button type="submit" size="lg" loading={submitting} className="w-full">
            Create account <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </Button>
        </form>

        <AuthSocialSection
          onOAuthInfo={handleOAuthInfo}
          promptText="Already have an account?"
          linkTo="/login"
          linkLabel="Log in"
        />
      </AuthCardShell>
    </AuthPageShell>
  );
}
