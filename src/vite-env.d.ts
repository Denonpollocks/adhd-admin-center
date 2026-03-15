/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PLATFORM_SUPABASE_URL: string;
  readonly VITE_PLATFORM_SUPABASE_ANON_KEY: string;
  readonly VITE_ADMIN_EMAILS?: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
