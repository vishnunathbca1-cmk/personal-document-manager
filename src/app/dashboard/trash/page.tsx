import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Info, Trash2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { paginateDocuments } from "@/server/data/documents";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentTable } from "@/components/dashboard/document-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { EmptyTrashButton } from "@/components/dashboard/empty-trash-button";
import { Pagination } from "@/components/dashboard/pagination";

export const metadata: Metadata = { title: "Trash" };
export const dynamic = "force-dynamic";

export default async function TrashPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/trash");

  const params = await searchParams;
  const page = Math.max(
    1,
    Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1,
  );

  const result = await paginateDocuments(user.id, {}, {
    page,
    pageSize: 20,
    trashed: true,
  });

  return (
    <div>
      <PageHeader
        title="Trash"
        description="Documents you've removed. Restore them anytime, or delete them permanently."
      >
        <EmptyTrashButton count={result.total} />
      </PageHeader>

      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300/50 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Trashed documents still count toward your storage usage until they are permanently
          deleted. Restoring a document puts it back in its original folder when possible.
        </span>
      </div>

      <DocumentTable
        documents={result.documents}
        showTrashDate
        emptyState={
          <EmptyState
            icon={Trash2}
            title="Trash is empty"
            description="Nothing to clean up. Documents you move to trash will show up here, ready to restore or remove for good."
          />
        }
      />

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/dashboard/trash"
        query={{}}
      />
    </div>
  );
}
