import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import {
  AuthCardShell,
  AuthPageShell,
  AuthSocialSection,
  NightScorecard
} from '../components/auth/AuthChrome.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!password || password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      const fallback = user.role === 'ADMIN' ? '/admin' : '/host/quizzes';
      const target = location.state?.from;
      navigate(target && !target.startsWith('/login') ? target : fallback, { replace: true });
      toast.success(`Signed in as ${user.name}`);
    } catch (err) {
      const msg =
        err.code === 'UNAUTHORIZED'
          ? 'Invalid email or password.'
          : err.code === 'RATE_LIMITED'
            ? 'Too many attempts. Try again in 15 minutes.'
            : err.message;
      toast.error(msg);
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuthInfo = provider => {
    toast(`${provider} sign-in is not enabled on this server. Use your email and password.`);
  };

  return (
    <>
      <AuthPageShell
        footerRightItem={
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.6} /> Player answers stay hidden until reveal
          </span>
        }
      >
        <div className="animate-rise">
          <p className="font-mono text-[11px] text-ink-muted">Host studio</p>
          <h1 className="mt-3 max-w-md font-display text-4xl leading-[1.08] text-ink sm:text-5xl">
            Run the room from one screen
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
            Build a quiz, open a lobby, and let the projector keep score while everyone answers on
            their phones.
          </p>

          <div className="mt-8 max-w-md">
            <NightScorecard />
          </div>

          <dl className="mt-6 grid max-w-md grid-cols-3 gap-4 border-t border-ink-line pt-4">
            {[
              ['PIN', '6 digits'],
              ['Types', '5 formats'],
              ['Export', 'CSV report']
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="font-mono text-[11px] text-ink-muted">{term}</dt>
                <dd className="mt-0.5 text-sm text-ink">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <AuthCardShell
          title="Log in"
          subtitle="Use your host account to open the studio."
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

            <div className="space-y-1.5">
              <label htmlFor="password" className="qb-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.5} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Your password"
                  aria-invalid={errors.password ? 'true' : undefined}
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
                  }}
                  className="qb-input pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 rounded-control p-2 text-ink-muted transition-colors hover:text-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <Eye className="h-4 w-4" strokeWidth={1.5} /> : <EyeOff className="h-4 w-4" strokeWidth={1.5} />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="text-xs font-medium text-signal-red">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-[13px]">
              <label className="inline-flex cursor-pointer select-none items-center gap-2 text-ink-soft">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-ink-line accent-accent"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-medium text-accent-ink transition-colors hover:text-accent-ink/80"
              >
                Forgot password
              </button>
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              Login
            </Button>
          </form>

          <AuthSocialSection
            onOAuthInfo={handleOAuthInfo}
            promptText="New to QuizBlitz?"
            linkTo="/register"
            linkLabel="Create account"
          />
        </AuthCardShell>
      </AuthPageShell>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Password help">
        <p className="text-sm leading-relaxed text-ink-soft">
          Self-service password reset is not configured on this server. Create a new host account on
          the{' '}
          <Link to="/register" className="font-medium text-accent-ink underline underline-offset-2">
            Create account
          </Link>{' '}
          page, or ask your administrator to check your account status.
        </p>
      </Modal>
    </>
  );
}
