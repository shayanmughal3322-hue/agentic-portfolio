import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, isLoading, isConfigured, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy text-cloud">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-brand" />
          <p className="text-sm text-cloud/70">Verifying administrator authorization...</p>
        </div>
      </div>
    );
  }

  if (!isConfigured || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy p-4 text-cloud">
        <div className="glass-card max-w-md w-full p-8 text-center border-rose-500/30">
          <ShieldAlert className="h-12 w-12 text-rose-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold">Unauthorized Access</h1>
          <p className="mt-2 text-sm text-cloud/70 leading-relaxed">
            Your account does not have administrator permissions in{' '}
            <code className="text-cyan-brand">public.admin_config</code>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => void signOut()} className="btn-danger">
              Sign Out
            </button>
            <Link to="/" className="btn-secondary">
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
