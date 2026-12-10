import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-hero-glow">
      <header className="container flex h-20 items-center">
        <Logo />
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-20 text-center">
        <div className="max-w-md">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FileQuestion className="h-7 w-7" />
          </span>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            404 — Not found
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            This page isn&apos;t in the vault
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The page you&apos;re looking for may have been moved, renamed or deleted — or it never
            existed. Your documents are unaffected.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <Button asChild variant="gradient">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
