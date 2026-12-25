import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BrandLogo } from '../components/BrandLogo';
import { ConfigBanner } from '../components/ConfigBanner';
import { SeoHead } from '../components/SeoHead';
import { useToast } from '../components/Toast';

export function AdminLogin() {
  const { user, isAdmin, isLoading, isConfigured, signIn, sendPasswordReset } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      if (mode === 'reset') {
        const { error: resetErr } = await sendPasswordReset(email);
        if (resetErr) {
          setError(resetErr);
        } else {
          setInfo(
            'If that email belongs to the authorized administrator account, a password reset link has been sent.'
          );
          showToast('Password reset email requested.', 'success');
        }
        return;
      }

      const { error: signInErr } = await signIn(email, password);
      if (signInErr) {
        setError(signInErr);
        return;
      }

      showToast('Welcome back to SHANO NEXORA AI Admin.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-navy px-4 py-12 ai-grid-bg text-cloud relative overflow-hidden">
      <SeoHead
        title="Admin Login — SHANO NEXORA AI"
        description="Private administrator sign-in for SHANO NEXORA AI portfolio management."
      />
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-cyan-brand/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-violet-soft/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card border-cyan-brand/20 bg-navy-soft/80 p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <BrandLogo className="[&_span]:text-cloud [&_span:nth-child(2)]:text-cloud/60" />
          </div>

          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-brand/30 bg-cyan-brand/10 text-cyan-brand">
              {mode === 'login' ? <Lock className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <h1 className="text-xl font-bold text-cloud">
              {mode === 'login' ? 'Administrator Sign In' : 'Reset Admin Password'}
            </h1>
            <p className="mt-1.5 text-xs text-cloud/65 leading-relaxed">
              {mode === 'login'
                ? 'Private access for the single authorized administrator only. Public registration is disabled.'
                : 'Enter your administrator email to receive a secure password reset link via Supabase Auth.'}
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-5">
              <ConfigBanner message="Supabase is not configured yet. Copy .env.example to .env, add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, run migrations 001–003, and register your admin UUID in public.admin_config. There is no frontend-only password bypass." />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200 leading-relaxed"
            >
              {error}
            </div>
          )}

          {info && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200 leading-relaxed"
            >
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-cloud/80 mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your administrator email"
                className="w-full rounded-xl border border-white/15 bg-navy-deep/80 px-4 py-2.5 text-sm text-cloud placeholder:text-cloud/35 focus:border-cyan-brand focus:outline-none focus:ring-2 focus:ring-cyan-brand/30"
              />
            </div>

            {mode === 'login' && (
              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-cloud/80 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-white/15 bg-navy-deep/80 px-4 py-2.5 pr-11 text-sm text-cloud placeholder:text-cloud/35 focus:border-cyan-brand focus:outline-none focus:ring-2 focus:ring-cyan-brand/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cloud/50 hover:text-cyan-brand"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="btn-primary w-full py-3"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting
                ? mode === 'login'
                  ? 'Verifying...'
                  : 'Sending...'
                : mode === 'login'
                ? 'Sign In Securely'
                : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'reset' : 'login');
                setError(null);
                setInfo(null);
              }}
              className="font-medium text-cyan-brand hover:underline"
            >
              {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1 font-medium text-cloud/65 hover:text-cloud transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Portfolio
            </Link>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-cloud/45">
          Protected by Supabase Authentication & PostgreSQL Row Level Security (RLS).
        </p>
      </div>
    </div>
  );
}
