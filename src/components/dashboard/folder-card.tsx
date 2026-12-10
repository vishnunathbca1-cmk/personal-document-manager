import Link from "next/link";
import { Folder as FolderIcon } from "lucide-react";
import { FolderActions } from "@/components/dashboard/folder-actions";
import { cn } from "@/lib/utils";

export function FolderCard({
  folder,
  subtitle,
  className,
  redirectOnDelete = "/dashboard/folders",
}: {
  folder: { id: string; name: string; documentCount?: number };
  subtitle?: string;
  className?: string;
  redirectOnDelete?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col rounded-xl border border-border/80 bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/dashboard/folders/${folder.id}`}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-400/10 text-amber-600 dark:text-amber-400">
            <FolderIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold group-hover:text-primary">
              {folder.name}
            </span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">
              {folder.documentCount ?? 0} {(folder.documentCount ?? 0) === 1 ? "document" : "documents"}
              {subtitle ? ` · ${subtitle}` : ""}
            </span>
          </span>
        </Link>
        <FolderActions id={folder.id} name={folder.name} redirectOnDelete={redirectOnDelete} />
      </div>
    </div>
  );
}
