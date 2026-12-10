import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderTree, FolderPlus, Files } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getFoldersWithCounts,
  getUnfiledDocumentCount,
} from "@/server/data/documents";
import { buildFolderTree, type FolderTreeNode } from "@/lib/folder-tree";
import { PageHeader } from "@/components/dashboard/page-header";
import { FolderCard } from "@/components/dashboard/folder-card";
import { CreateFolderDialog } from "@/components/dashboard/create-folder-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { UploadButton } from "@/components/dashboard/upload-context";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "My folders" };
export const dynamic = "force-dynamic";

function countDescendants(node: FolderTreeNode): number {
  return node.children.reduce((total, child) => total + 1 + countDescendants(child), 0);
}

function countDocuments(node: FolderTreeNode, direct: Map<string, number>): number {
  return (
    (direct.get(node.id) ?? 0) +
    node.children.reduce((total, child) => total + countDocuments(child, direct), 0)
  );
}

export default async function FoldersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/folders");

  const [folders, unfiledCount] = await Promise.all([
    getFoldersWithCounts(user.id),
    getUnfiledDocumentCount(user.id),
  ]);

  const tree = buildFolderTree(folders);
  const directCounts = new Map(folders.map((folder) => [folder.id, folder.documentCount ?? 0]));
  const totalFolders = folders.length;

  return (
    <div>
      <PageHeader
        title="My folders"
        description={`${totalFolders} ${totalFolders === 1 ? "folder" : "folders"} keeping your vault organized.`}
      >
        <CreateFolderDialog label="New folder" />
        <UploadButton label="Upload document" variant="gradient" />
      </PageHeader>

      {totalFolders === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No folders yet"
          description="Folders are the easiest way to group related documents — taxes, education, identity papers, anything you like."
        >
          <CreateFolderDialog label="Create your first folder" variant="gradient" size="sm" />
          <UploadButton label="Upload a document" variant="outline" size="sm" />
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {tree.map((node) => {
              const subfolders = countDescendants(node);
              const documents = countDocuments(node, directCounts);
              return (
                <FolderCard
                  key={node.id}
                  folder={{ id: node.id, name: node.name, documentCount: documents }}
                  subtitle={
                    subfolders > 0
                      ? `${subfolders} ${subfolders === 1 ? "subfolder" : "subfolders"}`
                      : undefined
                  }
                />
              );
            })}
          </div>

          <Card className="mt-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FolderPlus className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-semibold">Build a deeper structure</p>
                <p className="text-[11px] text-muted-foreground">
                  Open any folder to add subfolders and upload documents directly into it.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/documents"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <Files className="h-3.5 w-3.5" /> View all documents
            </Link>
          </Card>

          {unfiledCount > 0 && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-border bg-card/60 p-3.5 text-xs text-muted-foreground">
              <span>
                <strong className="font-semibold text-foreground">{unfiledCount}</strong>{" "}
                {unfiledCount === 1 ? "document is" : "documents are"} not in a folder yet.
              </span>
              <Link href="/dashboard/documents" className="font-medium text-primary hover:underline">
                Browse
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
