import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/formatters';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const validateClient = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const localErrors = validateClient();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      addToast(`Welcome back, u/${user.username}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, 'Invalid credentials');
      setErrors(parsed.fieldErrors);
      addToast(parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoUser = () => {
    setForm({ email: 'elena@threadly.dev', password: 'Password123!' });
    setErrors({});
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <section className="bg-sand/85 border border-sand rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-burgundy">Sign In to Threadly</h1>
          <p className="text-xs text-ink/80 mt-1">
            Join discussions, vote on threads, and track your communities.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-email" className="block text-sm font-semibold text-burgundy">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                setErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="elena@threadly.dev"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.email && <p className="text-xs font-semibold text-burgundy">{errors.email}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="login-password" className="block text-sm font-semibold text-burgundy">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => {
                setForm((p) => ({ ...p, password: e.target.value }));
                setErrors((p) => ({ ...p, password: '' }));
              }}
              placeholder="••••••••"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.password && (
              <p className="text-xs font-semibold text-burgundy">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-full bg-burgundy text-creme text-sm font-semibold uppercase tracking-wider hover:bg-burgundy/90 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="bg-creme/85 border border-sand rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
          <div>
            <p className="font-semibold text-burgundy">Demo account</p>
            <p className="text-ink/75">elena@threadly.dev / Password123!</p>
          </div>
          <button
            type="button"
            onClick={fillDemoUser}
            className="px-3 py-1.5 rounded-full bg-dusty text-ink font-semibold hover:bg-sand transition-colors shrink-0"
          >
            Fill
          </button>
        </div>

        <p className="text-xs text-center text-ink/80">
          New to Threadly?{' '}
          <Link to="/register" className="font-semibold text-burgundy hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const validateClient = () => {
    const next = {};
    if (!form.username.trim()) next.username = 'Username is required.';
    else if (form.username.trim().length < 3)
      next.username = 'Username must be at least 3 characters.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const localErrors = validateClient();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const user = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      addToast(`Welcome to Threadly, u/${user.username}!`);
      navigate('/', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, 'Registration failed');
      setErrors(parsed.fieldErrors);
      addToast(parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <section className="bg-sand/85 border border-sand rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-burgundy">Create Your Account</h1>
          <p className="text-xs text-ink/80 mt-1">
            Start contributing to communities on Threadly.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="reg-username" className="block text-sm font-semibold text-burgundy">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={form.username}
              onChange={(e) => {
                setForm((p) => ({ ...p, username: e.target.value }));
                setErrors((p) => ({ ...p, username: '' }));
              }}
              placeholder="alex_rivera"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.username && (
              <p className="text-xs font-semibold text-burgundy">{errors.username}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-email" className="block text-sm font-semibold text-burgundy">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                setErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="alex@example.com"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.email && <p className="text-xs font-semibold text-burgundy">{errors.email}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-password" className="block text-sm font-semibold text-burgundy">
              Password (8+ characters)
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => {
                setForm((p) => ({ ...p, password: e.target.value }));
                setErrors((p) => ({ ...p, password: '' }));
              }}
              placeholder="••••••••"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.password && (
              <p className="text-xs font-semibold text-burgundy">{errors.password}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-confirm" className="block text-sm font-semibold text-burgundy">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => {
                setForm((p) => ({ ...p, confirmPassword: e.target.value }));
                setErrors((p) => ({ ...p, confirmPassword: '' }));
              }}
              placeholder="••••••••"
              className="w-full rounded-xl bg-creme border border-sand px-3.5 py-2.5 text-sm text-ink"
            />
            {errors.confirmPassword && (
              <p className="text-xs font-semibold text-burgundy">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-full bg-burgundy text-creme text-sm font-semibold uppercase tracking-wider hover:bg-burgundy/90 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-center text-ink/80">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-burgundy hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
