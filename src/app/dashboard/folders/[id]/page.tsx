import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight, Files, FolderTree } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getFolder,
  getFolderBreadcrumbs,
  getFoldersWithCounts,
  paginateDocuments,
} from "@/server/data/documents";
import { PageHeader } from "@/components/dashboard/page-header";
import { FolderCard } from "@/components/dashboard/folder-card";
import { CreateFolderDialog } from "@/components/dashboard/create-folder-dialog";
import { FolderActions } from "@/components/dashboard/folder-actions";
import { UploadButton } from "@/components/dashboard/upload-context";
import { DocumentTable } from "@/components/dashboard/document-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Folder" };
  const { id } = await params;
  const folder = await getFolder(user.id, id);
  return { title: folder?.name ?? "Folder" };
}

export default async function FolderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/folders");

  const { id } = await params;
  const folder = await getFolder(user.id, id);
  if (!folder) notFound();

  const queryParams = await searchParams;
  const page = Math.max(
    1,
    Number.parseInt(
      typeof queryParams.page === "string" ? queryParams.page : "1",
      10,
    ) || 1,
  );

  const [breadcrumbs, allFolders, documents] = await Promise.all([
    getFolderBreadcrumbs(user.id, folder.parentId),
    getFoldersWithCounts(user.id),
    paginateDocuments(user.id, { folderId: folder.id }, { page, pageSize: 20 }),
  ]);

  const subfolders = allFolders.filter((item) => item.parentId === folder.id);
  const hasContent = subfolders.length > 0 || documents.documents.length > 0;

  return (
    <div>
      <nav
        className="mb-3 flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <Link href="/dashboard/folders" className="inline-flex items-center gap-1 hover:text-foreground">
          <FolderTree className="h-3 w-3" /> My folders
        </Link>
        {breadcrumbs.map((crumb) => (
          <span key={crumb.id} className="inline-flex items-center gap-1">
            <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
            <Link href={`/dashboard/folders/${crumb.id}`} className="hover:text-foreground">
              {crumb.name}
            </Link>
          </span>
        ))}
        <span className="inline-flex items-center gap-1">
          <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
          <span className="font-medium text-foreground">{folder.name}</span>
        </span>
      </nav>

      <PageHeader
        title={folder.name}
        description={`${documents.total} ${documents.total === 1 ? "document" : "documents"} in this folder${
          subfolders.length ? ` · ${subfolders.length} ${subfolders.length === 1 ? "subfolder" : "subfolders"}` : ""
        }.`}
      >
        <FolderActions id={folder.id} name={folder.name} redirectOnDelete={folder.parentId ? `/dashboard/folders/${folder.parentId}` : "/dashboard/folders"} />
        <CreateFolderDialog parentId={folder.id} label="Subfolder" />
        <UploadButton label="Upload here" folderId={folder.id} variant="gradient" />
      </PageHeader>

      {!hasContent ? (
        <EmptyState
          icon={FolderTree}
          title="This folder is empty"
          description="Add documents to this folder or create a subfolder to keep things structured. Everything stays private to you."
        >
          <UploadButton label="Upload to this folder" folderId={folder.id} variant="gradient" size="sm" />
          <CreateFolderDialog parentId={folder.id} label="New subfolder" size="sm" />
        </EmptyState>
      ) : (
        <div className="space-y-7">
          {subfolders.length > 0 && (
            <section>
              <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">
                Subfolders
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {subfolders.map((subfolder) => (
                  <FolderCard
                    key={subfolder.id}
                    folder={subfolder}
                    redirectOnDelete={`/dashboard/folders/${folder.id}`}
                  />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">
                Documents
              </h2>
              <Link
                href="/dashboard/documents"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <Files className="h-3.5 w-3.5" /> All documents
              </Link>
            </div>

            <DocumentTable
              documents={documents.documents}
              showFolder={false}
              emptyState={
                <EmptyState
                  icon={Files}
                  title="No documents in this folder yet"
                  description="Upload a file directly here, or move documents from elsewhere into this folder using their details page."
                >
                  <UploadButton label="Upload here" folderId={folder.id} variant="gradient" size="sm" />
                </EmptyState>
              }
            />

            <Pagination
              page={documents.page}
              totalPages={documents.totalPages}
              basePath={`/dashboard/folders/${folder.id}`}
              query={{}}
            />
          </section>
        </div>
      )}
    </div>
  );
}
