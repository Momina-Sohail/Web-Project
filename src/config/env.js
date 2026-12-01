/**
 * Safe environment configuration reader for ClientFlow.
 * In Phase 1, Supabase variables are optional; the app runs in local mock mode
 * until Day 2 credentials are supplied in `.env.local` (never committed).
 */
export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL?.trim() || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '',
  appEnv: import.meta.env.VITE_APP_ENV?.trim() || 'development',
};

export function isSupabaseConfigured() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}
