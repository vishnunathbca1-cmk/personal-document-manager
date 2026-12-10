import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { isDatabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };

const errorMessages: Record<string, string> = {
  db_not_ready:
    "Your account is authenticated, but the database isn't ready. Apply the schema (see README) and try again.",
  not_configured:
    "Supabase authentication isn't configured. Add your environment variables and restart the app.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const initialError = params.error
    ? errorMessages[params.error] ?? decodeURIComponent(params.error)
    : undefined;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-[1.7rem] font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to open your private document vault.
        </p>
      </div>

      {!isDatabaseConfigured() && (
        <div className="mb-6 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-[13px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span className="font-medium">Database not configured.</span> Set{" "}
          <code className="rounded bg-black/5 px-1 dark:bg-white/10">DATABASE_URL</code> and{" "}
          <code className="rounded bg-black/5 px-1 dark:bg-white/10">DIRECT_URL</code>, then run{" "}
          <code className="rounded bg-black/5 px-1 dark:bg-white/10">npm run db:push</code>.
        </div>
      )}

      <LoginForm next={params.next ?? "/dashboard"} initialError={initialError} />

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Need help? Read the{" "}
        <Link href="/" className="underline underline-offset-2 hover:text-foreground">
          project documentation
        </Link>{" "}
        to finish setup.
      </p>
    </div>
  );
}
