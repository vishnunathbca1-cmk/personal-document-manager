import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Layers } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getCategoryCounts, getDocumentCounts } from "@/server/data/documents";
import { CATEGORIES } from "@/lib/categories";
import { PageHeader } from "@/components/dashboard/page-header";
import { UploadButton } from "@/components/dashboard/upload-context";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/utils";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/categories");

  const [categoryMap, counts] = await Promise.all([
    getCategoryCounts(user.id),
    getDocumentCounts(user.id),
  ]);

  const totalDocuments = counts.active;
  const totalBytes = Array.from(categoryMap.values()).reduce(
    (total, item) => total + item.bytes,
    0,
  );

  return (
    <div>
      <PageHeader
        title="Categories"
        description="See how your vault is organized across the six core areas of life."
      >
        <UploadButton label="Upload document" variant="gradient" />
      </PageHeader>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-soft">
          <p className="text-xs text-muted-foreground">Filed documents</p>
          <p className="mt-1.5 font-display text-xl font-bold">{totalDocuments}</p>
        </div>
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-soft">
          <p className="text-xs text-muted-foreground">Categories in use</p>
          <p className="mt-1.5 font-display text-xl font-bold">
            {Array.from(categoryMap.values()).filter((item) => item.count > 0).length}
            <span className="text-sm font-normal text-muted-foreground"> / 6</span>
          </p>
        </div>
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-soft">
          <p className="text-xs text-muted-foreground">Across categories</p>
          <p className="mt-1.5 font-display text-xl font-bold">{formatBytes(totalBytes)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((category) => {
          const stats = categoryMap.get(category.value) ?? { count: 0, bytes: 0 };
          const share = totalDocuments > 0 ? (stats.count / totalDocuments) * 100 : 0;

          return (
            <Link
              key={category.value}
              href={`/dashboard/documents?category=${category.value}`}
              className="group relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${category.tint} opacity-60`}
              />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${category.bubble}`}>
                    <category.icon className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <h2 className="mt-4 font-display text-base font-semibold">{category.label}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {category.description}
                </p>

                <div className="mt-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold tabular-nums">{stats.count}</p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {stats.count === 1 ? "document" : "documents"} · {formatBytes(stats.bytes)}
                    </p>
                  </div>
                  <span className="rounded-full border border-border/60 bg-background/70 px-2 py-1 text-[10px] font-medium text-muted-foreground">
                    {share.toFixed(0)}%
                  </span>
                </div>
                <Progress value={share} className="mt-3 h-1.5 bg-background/70" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold">Want to browse everything at once?</p>
            <p className="text-[11px] text-muted-foreground">
              Use filters on the documents page to combine category, type and search.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/documents"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          All documents <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
