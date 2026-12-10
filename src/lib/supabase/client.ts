"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/env";

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

/** Singleton Supabase client for client components. */
export function createSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const env = getSupabaseEnv();
  if (!env) {
    throw new Error("Supabase is not configured.");
  }

  browserClient = createBrowserClient(env.url, env.anonKey);
  return browserClient;
}
