import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Files, SearchX } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { paginateDocuments } from "@/server/data/documents";
import { CATEGORY_VALUES, type CategoryValue } from "@/lib/categories";
import { FILE_TYPES } from "@/lib/file-types";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentFilters } from "@/components/dashboard/document-filters";
import { DocumentTable } from "@/components/dashboard/document-table";
import { Pagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/dashboard/empty-state";
import { UploadButton } from "@/components/dashboard/upload-context";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "All documents" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/documents");

  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : undefined;
  };

  const query = get("q")?.trim().slice(0, 100);
  const categoryRaw = get("category");
  const category = CATEGORY_VALUES.includes(categoryRaw as CategoryValue)
    ? categoryRaw
    : undefined;
  const fileTypeRaw = get("fileType");
  const fileType = FILE_TYPES.some((type) => type.value === fileTypeRaw)
    ? fileTypeRaw
    : undefined;
  const page = Math.max(1, Number.parseInt(get("page") ?? "1", 10) || 1);

  const result = await paginateDocuments(
    user.id,
    { query, category, fileType },
    { page, pageSize: PAGE_SIZE },
  );

  const hasFilters = Boolean(query || category || fileType);

  return (
    <div>
      <PageHeader
        title="All documents"
        description="Every file in your vault — private, searchable and ready when you are."
      >
        <UploadButton label="Upload document" variant="gradient" />
      </PageHeader>

      <div className="space-y-4">
        <DocumentFilters
          pathname="/dashboard/documents"
          q={query}
          category={category}
          fileType={fileType}
          total={result.total}
        />

        <DocumentTable
          documents={result.documents}
          emptyState={
            hasFilters ? (
              <EmptyState
                icon={SearchX}
                title="No documents match your filters"
                description="Try a different search term, category or file type. Your documents are still safe in the vault."
              >
                <Button asChild variant="outline" size="sm">
                  <Link href="/dashboard/documents">Clear all filters</Link>
                </Button>
              </EmptyState>
            ) : (
              <EmptyState
                icon={Files}
                title="Your vault is empty"
                description="Upload a PDF, DOCX, image or text file to get started. Everything you add stays private to your account."
              >
                <UploadButton label="Upload your first document" variant="gradient" size="sm" />
              </EmptyState>
            )
          }
        />

        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          basePath="/dashboard/documents"
          query={{ q: query, category, fileType }}
        />
      </div>
    </div>
  );
}
