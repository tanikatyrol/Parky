import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client. Only the public anon/publishable key is used
 * here — service-role keys never reach the client bundle.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
