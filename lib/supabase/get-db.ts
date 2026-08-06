import { createClient } from "@/lib/supabase/client";

/**
 * Module-level singleton Supabase client for client-side stores.
 * Reuses a single instance across all stores to share the underlying
 * WebSocket connection and prevent redundant channel subscriptions.
 */
let _db: ReturnType<typeof createClient> | null = null;

export function getDb() {
  return (_db ??= createClient());
}
