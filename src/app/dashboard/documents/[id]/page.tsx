import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  Folder as FolderIcon,
  HardDrive,
  Info,
  Pencil,
  Tag,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCategory } from "@/lib/categories";
import { deserializeTags } from "@/lib/tags";
import { getFileTypeConfig } from "@/lib/file-types";
import { formatBytes, formatDateTime, formatRelative } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { CategoryBadge } from "@/components/dashboard/category-badge";
import { FileTypeIcon } from "@/components/dashboard/file-type-icon";
import { DocumentActions } from "@/components/dashboard/document-actions";
import { DocumentPreview } from "@/components/dashboard/document-preview";
import { DocumentDetailsForm } from "@/components/dashboard/document-details-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Document" };
  const { id } = await params;
  const document = await prisma.document.findFirst({
    where: { id, userId: user.id },
    select: { name: true },
  });
  return { title: document?.name ?? "Document" };
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/documents");

  const { id } = await params;
  const [document, folders] = await Promise.all([
    prisma.document.findFirst({
      where: { id, userId: user.id },
      include: { folder: { select: { id: true, name: true } } },
    }),
    prisma.folder.findMany({
      where: { userId: user.id },
      select: { id: true, name: true, parentId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!document) notFound();

  const category = getCategory(document.category);
  const fileType = getFileTypeConfig(document.fileType);
  const tags = deserializeTags(document.tags);

  return (
    <div>
      <Link
        href="/dashboard/documents"
        className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all documents
      </Link>

      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <FileTypeIcon fileType={document.fileType} className="hidden h-11 w-11 sm:flex" />
            <span className="min-w-0 break-words">{document.name}</span>
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge category={document.category} />
            <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[10.5px] font-medium">
              {fileType.label}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {formatBytes(document.size)} · uploaded {formatRelative(document.createdAt)}
            </span>
            {document.isTrashed && (
              <Badge variant="destructive" className="text-[10.5px]">
                In trash
              </Badge>
            )}
          </span>
        }
      >
        <DocumentActions
          id={document.id}
          name={document.name}
          isTrashed={document.isTrashed}
          redirectOnDelete="/dashboard/documents"
        />
        <Button asChild variant="gradient">
          <a href={`/api/documents/${document.id}/file?download=1`}>
            <Download /> Download
          </a>
        </Button>
      </PageHeader>

      {document.isTrashed && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300/50 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            This document is in Trash. Use the actions menu to restore it or delete it
            permanently. Trashed files still count toward storage.
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <DocumentPreview
            id={document.id}
            name={document.name}
            fileType={document.fileType}
          />

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Info className="h-4 w-4 text-muted-foreground" /> Document information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-[13px] sm:grid-cols-2">
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    File name
                  </dt>
                  <dd className="mt-0.5 break-all font-medium">{document.name}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    File type
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                    <fileType.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {fileType.label}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    File size
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                    <HardDrive className="h-3.5 w-3.5 text-muted-foreground" />
                    {formatBytes(document.size)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    Category
                  </dt>
                  <dd className="mt-1">
                    <CategoryBadge category={document.category} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    Folder
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                    <FolderIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {document.folder ? (
                      <Link
                        href={`/dashboard/folders/${document.folder.id}`}
                        className="hover:text-primary hover:underline"
                      >
                        {document.folder.name}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Unfiled</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    Uploaded
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                    {formatDateTime(document.createdAt)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                    Last updated
                  </dt>
                  <dd className="mt-0.5 font-medium">{formatDateTime(document.updatedAt)}</dd>
                </div>
              </dl>

              <div className="border-t border-border/70 pt-3">
                <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  Description
                </p>
                <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-foreground/90">
                  {document.description || (
                    <span className="text-muted-foreground">No description added yet.</span>
                  )}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1 text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  <Tag className="h-3 w-3" /> Tags
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {tags.length > 0 ? (
                    tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/dashboard/documents?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10.5px] text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        #{tag}
                      </Link>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No tags yet.</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          {document.isTrashed ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Pencil className="h-4 w-4 text-muted-foreground" /> Details locked in trash
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Restore this document first if you want to edit its name, category, folder, tags or
                description.
              </CardContent>
            </Card>
          ) : (
            <Card className="lg:sticky lg:top-20">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Pencil className="h-4 w-4 text-muted-foreground" /> Edit details
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Changes are saved to your vault immediately.
                </p>
              </CardHeader>
              <CardContent className="pt-0">
                <DocumentDetailsForm
                  document={{
                    id: document.id,
                    name: document.name,
                    category: document.category,
                    description: document.description,
                    tags: tags,
                    folderId: document.folderId,
                  }}
                  folders={folders}
                />
              </CardContent>
            </Card>
          )}

          <div className="mt-5 rounded-xl border border-border/80 bg-card p-4 shadow-soft">
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <span className={`flex h-5 w-5 items-center justify-center rounded ${category.bubble}`}>
                <category.icon className="h-3 w-3" />
              </span>
              {category.label} document
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {category.description}. Private to your account, protected by row-level access
              control.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
