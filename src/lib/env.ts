const DEFAULT_MAX_FILE_SIZE = 25 * 1024 * 1024;
const DEFAULT_STORAGE_QUOTA = 1024 * 1024 * 1024;

export function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

/**
 * Demo mode runs the whole app locally: SQLite for data, a seeded user instead
 * of Supabase Auth, and the filesystem instead of Supabase Storage.
 */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "1" || process.env.DEMO_MODE === "true";
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/** Local filesystem storage is used in demo mode, or when Supabase is absent. */
export function usesLocalStorage(): boolean {
  return isDemoMode() || !isSupabaseConfigured();
}

export function getStorageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "documents";
}

export function getMaxFileSize(): number {
  const parsed = Number(process.env.MAX_FILE_SIZE_BYTES);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_FILE_SIZE;
}

export function getStorageQuota(): number {
  const parsed = Number(process.env.STORAGE_QUOTA_BYTES);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_STORAGE_QUOTA;
}
