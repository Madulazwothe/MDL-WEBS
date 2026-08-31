import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

/**
 * No cookies, no per-request state — this is the client to use for data that
 * is the same for every visitor (like the service catalogue) and gets wrapped
 * in unstable_cache. Never use this for anything RLS-gated to a specific user.
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
