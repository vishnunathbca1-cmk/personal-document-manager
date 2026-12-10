import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileText,
  FolderTree,
  HardDrive,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getCategoryCounts,
  getDocumentCounts,
  getFolders,
  getRecentDocuments,
  getStorageUsage,
} from "@/server/data/documents";
import { getStorageQuota } from "@/lib/env";
import { CATEGORIES } from "@/lib/categories";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FileTypeIcon } from "@/components/dashboard/file-type-icon";
import { CategoryBadge } from "@/components/dashboard/category-badge";
import { UploadButton } from "@/components/dashboard/upload-context";
import { CreateFolderDialog } from "@/components/dashboard/create-folder-dialog";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatBytes, formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [counts, usage, folders, recent, categoryMap] = await Promise.all([
    getDocumentCounts(user.id),
    getStorageUsage(user.id),
    getFolders(user.id),
    getRecentDocuments(user.id, 6),
    getCategoryCounts(user.id),
  ]);

  const quota = getStorageQuota();
  const usedPercent = quota > 0 ? (usage.bytes / quota) * 100 : 0;
  const firstName = (user.fullName ?? user.email).split(" ")[0].split("@")[0];
  const totalCategorized = Array.from(categoryMap.values()).reduce(
    (total, item) => total + item.count,
    0,
  );

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description="Here's what's happening in your vault today."
      >
        <CreateFolderDialog label="New folder" />
        <UploadButton label="Upload document" variant="gradient" />
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total documents"
          value={counts.active}
          hint="Stored privately"
          icon={FileText}
          iconClassName="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
          href="/dashboard/documents"
        />
        <StatCard
          label="Storage used"
          value={formatBytes(usage.bytes)}
          hint={`${usedPercent.toFixed(0)}% of ${formatBytes(quota)}`}
          icon={HardDrive}
          iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
          href="/dashboard/settings"
        />
        <StatCard
          label="Folders"
          value={folders.length}
          hint="Organized collections"
          icon={FolderTree}
          iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
          href="/dashboard/folders"
        />
        <StatCard
          label="In trash"
          value={counts.trashed}
          hint="Restorable anytime"
          icon={Trash2}
          iconClassName="bg-rose-500/10 text-rose-600 dark:text-rose-400"
          href="/dashboard/trash"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        {/* Recent documents */}
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle>Recently uploaded</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">Your latest additions</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/dashboard/recent">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {recent.length === 0 ? (
              <EmptyState
                icon={UploadCloud}
                title="Your vault is waiting"
                description="Upload your first document — a passport, a certificate, a receipt — and it will appear here."
                className="border-0 bg-muted/20 py-10"
              >
                <UploadButton label="Upload your first document" variant="gradient" size="sm" />
              </EmptyState>
            ) : (
              <div className="divide-y divide-border/60">
                {recent.map((document) => (
                  <Link
                    key={document.id}
                    href={`/dashboard/documents/${document.id}`}
                    className="group flex items-center gap-3 py-3 transition-colors first:pt-1 last:pb-1"
                  >
                    <FileTypeIcon fileType={document.fileType} className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium group-hover:text-primary">
                        {document.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <CategoryBadge category={document.category} />
                        <span className="text-[10.5px] text-muted-foreground">
                          {formatBytes(document.size)} · {formatRelative(document.createdAt)}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          {/* Quick upload */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-blue-600 p-5 text-white shadow-md shadow-indigo-600/20">
            <div className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-6 h-24 w-24 rounded-full bg-cyan-300/20 blur-2xl" />
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="relative mt-3 font-display text-[15px] font-semibold">
              Have a new document?
            </h3>
            <p className="relative mt-1 text-xs leading-relaxed text-indigo-100">
              Add it to your vault now — it takes just a few seconds.
            </p>
            <UploadButton
              label="Quick upload"
              size="sm"
              variant="secondary"
              className="relative mt-4 h-9 bg-white text-indigo-700 hover:bg-indigo-50"
            />
          </div>

          {/* Category breakdown */}
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle>Categories</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {totalCategorized} filed {totalCategorized === 1 ? "document" : "documents"}
                </p>
              </div>
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                <Link href="/dashboard/categories">
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {totalCategorized === 0 ? (
                <p className="rounded-lg bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                  Upload a document and assign a category to see your vault breakdown here.
                </p>
              ) : (
                CATEGORIES.map((category) => {
                  const stats = categoryMap.get(category.value) ?? { count: 0, bytes: 0 };
                  const percent = totalCategorized
                    ? (stats.count / totalCategorized) * 100
                    : 0;
                  return (
                    <Link
                      key={category.value}
                      href={`/dashboard/documents?category=${category.value}`}
                      className="block rounded-lg p-1 transition-colors hover:bg-muted/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 font-medium">
                          <category.icon className="h-3.5 w-3.5 text-muted-foreground" />
                          {category.label}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {stats.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Storage */}
          <Card>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold">
                  <HardDrive className="h-3.5 w-3.5 text-muted-foreground" /> Storage
                </p>
                <Link href="/dashboard/settings" className="text-[11px] font-medium text-primary hover:underline">
                  Manage
                </Link>
              </div>
              <p className="mt-2 font-display text-lg font-bold">
                {formatBytes(usage.bytes)}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  of {formatBytes(quota)}
                </span>
              </p>
              <Progress value={usedPercent} className="mt-2 h-1.5" />
              <div className="mt-2 flex items-center justify-between text-[10.5px] text-muted-foreground">
                <span>{usage.fileCount} files stored</span>
                <span>{formatBytes(Math.max(0, quota - usage.bytes))} free</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/documents"
          className="group flex items-center gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold group-hover:text-primary">Browse all documents</p>
            <p className="text-[11px] text-muted-foreground">Search, filter and manage every file</p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground/50" />
        </Link>
        <Link
          href="/dashboard/folders"
          className="group flex items-center gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <FolderTree className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold group-hover:text-primary">Organize with folders</p>
            <p className="text-[11px] text-muted-foreground">Create a structure that makes sense</p>
          </div>
          <Plus className="ml-auto h-4 w-4 text-muted-foreground/50" />
        </Link>
        <Link
          href="/dashboard/recent"
          className="group flex items-center gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift sm:col-span-2 lg:col-span-1"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Clock className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold group-hover:text-primary">Recently uploaded</p>
            <p className="text-[11px] text-muted-foreground">Jump back into what you added last</p>
          </div>
          <ShieldCheck className="ml-auto h-4 w-4 text-muted-foreground/50" />
        </Link>
      </div>
    </div>
  );
}
