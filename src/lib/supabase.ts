import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const configuredAdminEmail =
  import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase() ?? '';

const looksLikePlaceholder = (value: string): boolean =>
  !value ||
  value.includes('YOUR_PROJECT_REF') ||
  value.includes('YOUR_SUPABASE_ANON_PUBLIC_KEY');

export const isSupabaseConfigured: boolean =
  !looksLikePlaceholder(supabaseUrl) &&
  !looksLikePlaceholder(supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl);

/**
 * Shared Supabase client (uses public anon key ONLY — NEVER a service_role key).
 * When env vars are not configured yet, exports null so the app renders cleanly
 * with honest configuration notices instead of crashing or mocking security.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'shano-nexora-auth',
      },
    })
  : null;

export const MEDIA_BUCKET = 'portfolio-media';
