import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

const highlights = [
  "Private, encrypted document storage",
  "Smart categories and folder structure",
  "Instant search, preview and download",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_30rem_at_20%_0%,rgb(99_102_241_/_0.4),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_30rem_at_100%_100%,rgb(37_99_235_/_0.3),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 bg-grid-slate bg-[size:52px_52px] opacity-15 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_40%,black,transparent)]" />

        <div className="relative">
          <Logo textClassName="text-white" />
        </div>

        <div className="relative max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-indigo-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Your private document vault
          </div>
          <h2 className="mt-6 font-display text-4xl font-bold leading-[1.12] tracking-tight">
            The only home your documents need.
          </h2>
          <p className="mt-4 leading-relaxed text-slate-300">
            Keep every paper that matters — passports, certificates, medical records and more —
            organized, searchable and completely private.
          </p>
          <ul className="mt-8 space-y-3.5">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-indigo-300" />
          Protected by per-user access control and private storage.
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col bg-background">
        <header className="flex items-center justify-between px-6 py-5">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="flex items-center gap-2 lg:ml-auto">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-[420px]">
            {!configured && (
              <div className="mb-6 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <p className="font-medium">Supabase isn&apos;t configured yet</p>
                <p className="mt-1 text-[13px] leading-relaxed">
                  Add your Supabase URL and anon key to <code className="rounded bg-black/5 px-1 dark:bg-white/10">.env</code>,
                  then restart the app. See the README for setup steps.
                </p>
              </div>
            )}
            <div className="animate-fade-up">{children}</div>
          </div>
        </main>

        <footer className="px-6 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} DocuVault · Your documents stay yours.
        </footer>
      </div>
    </div>
  );
}
