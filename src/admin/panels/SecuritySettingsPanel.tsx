import { useState, type FormEvent } from 'react';
import { CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../components/Toast';

export function SecuritySettingsPanel() {
  const { user, isAdmin, updatePassword, sendPasswordReset, reverifyAdmin } = useAuth();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      showToast('Password must be at least 10 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    setUpdating(true);
    try {
      const { error } = await updatePassword(newPassword);
      if (error) {
        showToast(error, 'error');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      showToast('Admin password updated successfully!', 'success');
    } finally {
      setUpdating(false);
    }
  };

  const handleResetEmail = async () => {
    if (!user?.email) return;
    setSendingReset(true);
    try {
      const { error } = await sendPasswordReset(user.email);
      if (error) showToast(error, 'error');
      else showToast('Password reset email sent to your inbox.', 'success');
    } finally {
      setSendingReset(false);
    }
  };

  const checklist = [
    'Row Level Security (RLS) enabled on every PostgreSQL table',
    'Singleton public.admin_config table enforces strictly one authorized admin UUID',
    'Public account signup must remain disabled in Supabase Auth settings',
    'Contact messages are write-only for public visitors (never publicly readable)',
    'Draft projects remain hidden from public visitors via RLS policy',
    'No service_role keys or admin passwords stored in frontend code',
  ];

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-navy dark:text-cloud">Active Admin Session</h3>
            <p className="text-xs text-ink/65 dark:text-cloud/65 mt-1">
              Signed in as <strong>{user?.email}</strong> · Status:{' '}
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {isAdmin ? 'Verified Administrator (RLS)' : 'Unverified'}
              </span>
            </p>
            <p className="text-[11px] text-ink/50 dark:text-cloud/50 mt-1 font-mono break-all">
              User UUID: {user?.id}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              const ok = await reverifyAdmin();
              showToast(
                ok ? 'Server-side admin authorization verified.' : 'Authorization check failed.',
                ok ? 'success' : 'error'
              );
            }}
            className="btn-secondary text-xs py-2"
          >
            <ShieldCheck className="h-4 w-4" />
            Re-verify RLS Admin
          </button>
        </div>
      </div>

      <form onSubmit={handlePasswordChange} className="glass-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-navy dark:text-cloud">
          <KeyRound className="h-5 w-5 text-cyan-glow dark:text-cyan-brand" />
          <h3 className="text-base font-bold">Change Administrator Password</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">New Password (min 10 characters)</label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
              placeholder="Strong unique password"
            />
          </div>
          <div>
            <label className="label-field">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={10}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
              placeholder="Re-enter password"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" disabled={updating} className="btn-primary">
            <ShieldCheck className="h-4 w-4" />
            {updating ? 'Updating...' : 'Update Password'}
          </button>
          <button
            type="button"
            onClick={() => void handleResetEmail()}
            disabled={sendingReset}
            className="btn-secondary"
          >
            <Mail className="h-4 w-4" />
            {sendingReset ? 'Sending...' : 'Send Reset Email'}
          </button>
        </div>
      </form>

      <div className="glass-card p-6 sm:p-8">
        <h3 className="text-base font-bold text-navy dark:text-cloud mb-4">
          Security Architecture Checklist
        </h3>
        <ul className="space-y-2.5 text-sm text-ink/80 dark:text-cloud/80">
          {checklist.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
