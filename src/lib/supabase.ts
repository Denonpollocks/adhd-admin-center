import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PLATFORM_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_PLATFORM_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] Missing VITE_PLATFORM_SUPABASE_URL or VITE_PLATFORM_SUPABASE_ANON_KEY. Check your .env file.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
