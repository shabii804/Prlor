// ============================================================================
// Supabase Client — Production Configuration
// ----------------------------------------------------------------------------
// This client connects to your Supabase project. Set the environment
// variables in .env.local before running the app.
//
// ENVIRONMENT VARIABLES (create .env.local):
//   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
//   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
//   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  (server-side only)
// ============================================================================

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

const createSupabaseClient = (url: string, key: string, options?: any) => {
  if (!url || !key || !url.startsWith("https://")) {
    return null;
  }

  return createClient(url, key, options);
};

// Browser-safe client (uses anon key, subject to RLS policies)
export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Server-side admin client (uses service role key, bypasses RLS)
// ONLY use this in server components or API routes — never in client code
export const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Check if Supabase is configured
export const isSupabaseConfigured = () =>
  !!supabaseUrl && !!supabaseAnonKey && supabaseUrl.startsWith("https://");
