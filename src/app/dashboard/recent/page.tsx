import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { paginateDocuments } from "@/server/data/documents";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentTable } from "@/components/dashboard/document-table";
import { Pagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/dashboard/empty-state";
import { UploadButton } from "@/components/dashboard/upload-context";

export const metadata: Metadata = { title: "Recently uploaded" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function RecentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/recent");

  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(
    typeof params.page === "string" ? params.page : "1",
    10,
  ) || 1);

  const result = await paginateDocuments(
    user.id,
    {},
    { page, pageSize: PAGE_SIZE },
  );

  return (
    <div>
      <PageHeader
        title="Recently uploaded"
        description="The newest additions to your vault, sorted by upload date."
      >
        <UploadButton label="Upload document" variant="gradient" />
      </PageHeader>

      <div className="space-y-4">
        <DocumentTable
          documents={result.documents}
          emptyState={
            <EmptyState
              icon={Clock}
              title="Nothing uploaded yet"
              description="When you add documents to DocuVault, your most recent uploads will appear here first."
            >
              <UploadButton label="Upload a document" variant="gradient" size="sm" />
            </EmptyState>
          }
        />

        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          basePath="/dashboard/recent"
          query={{}}
        />
      </div>
    </div>
  );
}
