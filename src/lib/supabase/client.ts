import { createClient as createSupabaseJsClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export function createClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY environment variables.'
    );
  }

  return createSupabaseJsClient(supabaseUrl, supabasePublishableKey);
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createSupabaseJsClient(supabaseUrl, supabasePublishableKey)
  : null;
