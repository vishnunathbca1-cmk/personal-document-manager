import Link from "next/link";
import { Folder as FolderIcon } from "lucide-react";
import { CategoryBadge } from "@/components/dashboard/category-badge";
import { DocumentActions } from "@/components/dashboard/document-actions";
import { FileTypeIcon } from "@/components/dashboard/file-type-icon";
import type { DocumentListItem } from "@/server/data/documents";
import { cn, formatBytes, formatDate, formatRelative } from "@/lib/utils";

interface DocumentTableProps {
  documents: DocumentListItem[];
  showFolder?: boolean;
  showTrashDate?: boolean;
  emptyState?: React.ReactNode;
}

export function DocumentTable({
  documents,
  showFolder = true,
  showTrashDate = false,
  emptyState,
}: DocumentTableProps) {
  if (documents.length === 0) return <>{emptyState}</>;

  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-soft">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/70 bg-muted/30 text-[10.5px] uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5 font-semibold">Document</th>
              <th className="px-3 py-2.5 font-semibold">Category</th>
              {showFolder && <th className="px-3 py-2.5 font-semibold">Folder</th>}
              <th className="px-3 py-2.5 font-semibold">Size</th>
              <th className="px-3 py-2.5 font-semibold">
                {showTrashDate ? "Deleted" : "Added"}
              </th>
              <th className="w-12 px-2 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {documents.map((document) => (
              <tr
                key={document.id}
                className="group transition-colors hover:bg-muted/25"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <FileTypeIcon fileType={document.fileType} className="h-9 w-9" />
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/documents/${document.id}`}
                        className="line-clamp-1 text-[13px] font-medium hover:text-primary hover:underline"
                      >
                        {document.name}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-[10.5px] uppercase text-muted-foreground">
                          {document.fileType}
                        </span>
                        {document.tags.length > 0 && (
                          <>
                            <span className="text-muted-foreground/40">·</span>
                            <span className="line-clamp-1 text-[10.5px] text-muted-foreground">
                              {document.tags.slice(0, 2).map((tag) => `#${tag}`).join("  ")}
                            </span>
                          </>
                        )}
                        {document.description && (
                          <>
                            <span className="text-muted-foreground/40">·</span>
                            <span className="line-clamp-1 max-w-[220px] text-[10.5px] text-muted-foreground/80">
                              {document.description}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <CategoryBadge category={document.category} />
                </td>
                {showFolder && (
                  <td className="px-3 py-2.5">
                    {document.folder ? (
                      <Link
                        href={`/dashboard/folders/${document.folder.id}`}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <FolderIcon className="h-3 w-3" /> {document.folder.name}
                      </Link>
                    ) : (
                      <span className="text-xs text-muted-foreground/50">Unfiled</span>
                    )}
                  </td>
                )}
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                  {formatBytes(document.size)}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground">
                  <span title={formatDate(document.createdAt)}>
                    {showTrashDate && document.trashedAt
                      ? formatRelative(document.trashedAt)
                      : formatRelative(document.createdAt)}
                  </span>
                </td>
                <td className="px-2 py-2.5 text-right">
                  <DocumentActions
                    id={document.id}
                    name={document.name}
                    isTrashed={document.isTrashed}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-border/60 md:hidden">
        {documents.map((document) => (
          <div key={document.id} className="flex items-start gap-3 p-3.5">
            <FileTypeIcon fileType={document.fileType} className="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/dashboard/documents/${document.id}`}
                className="line-clamp-1 text-[13px] font-medium hover:text-primary"
              >
                {document.name}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <CategoryBadge category={document.category} />
                <span className="text-[10.5px] text-muted-foreground">
                  {formatBytes(document.size)} ·{" "}
                  {showTrashDate && document.trashedAt
                    ? formatRelative(document.trashedAt)
                    : formatDate(document.createdAt)}
                </span>
              </div>
              {document.folder && showFolder && (
                <Link
                  href={`/dashboard/folders/${document.folder.id}`}
                  className="mt-1 inline-flex items-center gap-1 text-[10.5px] text-muted-foreground hover:text-foreground"
                >
                  <FolderIcon className="h-2.5 w-2.5" /> {document.folder.name}
                </Link>
              )}
            </div>
            <DocumentActions
              id={document.id}
              name={document.name}
              isTrashed={document.isTrashed}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DocumentListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "h-14 animate-pulse rounded-xl border border-border/60 bg-card",
            index === 0 && "opacity-100",
          )}
        />
      ))}
    </div>
  );
}
