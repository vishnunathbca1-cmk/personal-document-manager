"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  const looksLikeDb =
    /database|prisma|connect|DATABASE_URL|relation .* does not exist|P1001|P2021/i.test(
      error.message,
    );

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-xl font-bold">The vault couldn&apos;t load</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {looksLikeDb
          ? "We couldn't reach the database. Check that DATABASE_URL is set, then apply the schema with `npm run db:push`."
          : "Something unexpected happened while loading your documents. Try again — your files are safe."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset}>
          <RefreshCw /> Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
      {error.digest && (
        <p className="mt-6 text-[10px] text-muted-foreground/60">Reference: {error.digest}</p>
      )}
    </div>
  );
}
