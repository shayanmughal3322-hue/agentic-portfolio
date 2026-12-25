import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { configuredAdminEmail, isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  reverifyAdmin: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const verifyAdminStatus = useCallback(async (activeUser: User | null): Promise<boolean> => {
    if (!supabase || !activeUser) {
      setIsAdmin(false);
      return false;
    }

    // Optional UI-level email match guard in addition to strict DB check.
    if (configuredAdminEmail && activeUser.email?.toLowerCase() !== configuredAdminEmail) {
      setIsAdmin(false);
      return false;
    }

    try {
      // Authoritative server-side verification via PostgreSQL SECURITY DEFINER function
      const { data, error } = await supabase.rpc('is_admin');
      if (error) {
        console.error('Admin verification failed:', error.message);
        setIsAdmin(false);
        return false;
      }
      const allowed = data === true;
      setIsAdmin(allowed);
      return allowed;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const initialize = async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        if (!mounted) return;
        const currentSession = data.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        await verifyAdminStatus(currentSession?.user ?? null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    void initialize();

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      // Run verification asynchronously outside the auth callback lock
      void verifyAdminStatus(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [verifyAdminStatus]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        return {
          error:
            'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
        };
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password) {
        return { error: 'Please enter both your email and password.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        return { error: error.message || 'Invalid email or password.' };
      }

      const verified = await verifyAdminStatus(data.user);
      if (!verified) {
        // Immediately revoke unauthorized session so non-admin users cannot linger
        await supabase.auth.signOut();
        return {
          error:
            'Access denied. This account is not registered as the authorized administrator in public.admin_config.',
        };
      }

      return { error: null };
    },
    [verifyAdminStatus]
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const sendPasswordReset = useCallback(
    async (email: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        return { error: 'Supabase is not configured yet.' };
      }
      const trimmed = email.trim().toLowerCase();
      if (!trimmed) {
        return { error: 'Please enter your administrator email address.' };
      }
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, { redirectTo });
      if (error) {
        return { error: error.message };
      }
      return { error: null };
    },
    []
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        return { error: 'Supabase is not configured yet.' };
      }
      if (newPassword.length < 10) {
        return { error: 'Password must be at least 10 characters long.' };
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { error: error.message };
      }
      return { error: null };
    },
    []
  );

  const reverifyAdmin = useCallback(async () => verifyAdminStatus(user), [verifyAdminStatus, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isAdmin,
      isLoading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
      reverifyAdmin,
    }),
    [user, session, isAdmin, isLoading, signIn, signOut, sendPasswordReset, updatePassword, reverifyAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
