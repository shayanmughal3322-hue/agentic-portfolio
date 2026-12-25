import { useState, type FormEvent } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BrandLogo } from '../components/BrandLogo';
import { ConfigBanner } from '../components/ConfigBanner';
import { useToast } from '../components/Toast';

export function ResetPasswordPage() {
  const { updatePassword, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 10) {
      setError('Password must be at least 10 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSaving(true);
    const { error: err } = await updatePassword(password);
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    showToast('Password updated successfully. Please sign in.', 'success');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy px-4 py-12 ai-grid-bg text-cloud">
      <div className="glass-card max-w-md w-full p-8">
        <div className="flex justify-center mb-6">
          <BrandLogo />
        </div>
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-brand/15 text-cyan-brand">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-navy dark:text-cloud">Set New Admin Password</h1>
          <p className="mt-1 text-xs text-ink/65 dark:text-cloud/65">
            Choose a strong password (minimum 10 characters) for your administrator account.
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-4">
            <ConfigBanner message="Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first." />
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-500 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="label-field">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="Minimum 10 characters"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="label-field">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={10}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input-field"
              placeholder="Re-enter your new password"
            />
          </div>
          <button type="submit" disabled={saving || !isConfigured} className="btn-primary w-full">
            <ShieldCheck className="h-4 w-4" />
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/admin/login" className="text-xs font-medium text-cyan-glow dark:text-cyan-brand hover:underline">
            Back to Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
