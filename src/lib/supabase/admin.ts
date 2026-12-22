import 'server-only';
import { createClient } from '@supabase/supabase-js';

/**
 * SERVER-ONLY Supabase service-role client.
 * Never import this file from any Client Component.
 * Used strictly for verified webhooks, cron maintenance, and privileged backend operations.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Server-side Supabase credentials are not configured.');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
