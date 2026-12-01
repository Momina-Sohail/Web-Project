import { env, isSupabaseConfigured } from '../config/env';

/**
 * Day 2 Supabase Client Boundary.
 *
 * Phase 1 keeps backend calls decoupled in `src/services/*` so Day 2 only needs:
 * 1) `npm install @supabase/supabase-js`
 * 2) Replacing the null client below with `createClient(env.supabaseUrl, env.supabaseAnonKey)`
 * 3) Wiring each service adapter to query Supabase tables with RLS enabled.
 */
export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  // Day 2: return createClient(env.supabaseUrl, env.supabaseAnonKey);
  return {
    configured: true,
    url: env.supabaseUrl,
    status: 'ready_for_sdk_wiring',
  };
}

export const DATA_PROVIDER_MODE = isSupabaseConfigured() ? 'supabase' : 'phase1-mock';
