import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { deserializeTags } from "@/lib/tags";

export interface FolderListItem {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: Date;
}

export interface FolderTreeItem extends FolderListItem {
  children: FolderTreeItem[];
  documentCount?: number;
}

/** Total storage is calculated from every stored file, including trash. */
export async function getStorageUsage(userId: string) {
  const result = await prisma.document.aggregate({
    where: { userId },
    _sum: { size: true },
    _count: { _all: true },
  });

  return {
    bytes: result._sum.size ?? 0,
    fileCount: result._count._all,
  };
}

export async function getDocumentCounts(userId: string) {
  const [active, trashed] = await Promise.all([
    prisma.document.count({ where: { userId, isTrashed: false } }),
    prisma.document.count({ where: { userId, isTrashed: true } }),
  ]);
  return { active, trashed };
}

export async function getUnfiledDocumentCount(userId: string) {
  return prisma.document.count({
    where: { userId, isTrashed: false, folderId: null },
  });
}

export async function getCategoryCounts(userId: string) {
  const rows = await prisma.document.groupBy({
    by: ["category"],
    where: { userId, isTrashed: false },
    _count: { _all: true },
    _sum: { size: true },
  });

  const map = new Map<string, { count: number; bytes: number }>();
  for (const row of rows) {
    map.set(row.category, { count: row._count._all, bytes: row._sum.size ?? 0 });
  }
  return map;
}

export async function getFolders(userId: string): Promise<FolderListItem[]> {
  return prisma.folder.findMany({
    where: { userId },
    select: { id: true, name: true, parentId: true, createdAt: true },
    orderBy: { name: "asc" },
  });
}

export async function getFoldersWithCounts(userId: string) {
  const folders = await prisma.folder.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      parentId: true,
      createdAt: true,
      _count: { select: { documents: { where: { isTrashed: false } } } },
    },
    orderBy: { name: "asc" },
  });

  return folders.map((folder) => ({
    id: folder.id,
    name: folder.name,
    parentId: folder.parentId,
    createdAt: folder.createdAt,
    documentCount: folder._count.documents,
  }));
}

export async function getFolder(userId: string, folderId: string) {
  return prisma.folder.findFirst({
    where: { id: folderId, userId },
    select: { id: true, name: true, parentId: true, createdAt: true },
  });
}

export async function getFolderBreadcrumbs(userId: string, folderId: string | null) {
  const crumbs: { id: string; name: string }[] = [];
  let currentId = folderId;
  let guard = 0;

  while (currentId && guard < 20) {
    const folder = await prisma.folder.findFirst({
      where: { id: currentId, userId },
      select: { id: true, name: true, parentId: true },
    });
    if (!folder) break;
    crumbs.unshift({ id: folder.id, name: folder.name });
    currentId = folder.parentId;
    guard += 1;
  }

  return crumbs;
}

/** Returns the folder and every descendant folder id. */
export async function getFolderSubtreeIds(userId: string, rootId: string): Promise<string[]> {
  const all: { id: string; parentId: string | null }[] = await prisma.folder.findMany({
    where: { userId },
    select: { id: true, parentId: true },
  });

  const ids = new Set<string>([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const folder of all) {
      if (folder.parentId && ids.has(folder.parentId) && !ids.has(folder.id)) {
        ids.add(folder.id);
        changed = true;
      }
    }
  }

  return Array.from(ids);
}

export function buildFolderTree(folders: FolderListItem[]): FolderTreeItem[] {
  const map = new Map<string, FolderTreeItem>();
  folders.forEach((folder) => map.set(folder.id, { ...folder, children: [] }));

  const roots: FolderTreeItem[] = [];
  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortRecursive = (nodes: FolderTreeItem[]) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name));
    nodes.forEach((node) => sortRecursive(node.children));
  };
  sortRecursive(roots);

  return roots;
}

export const documentListSelect = {
  id: true,
  name: true,
  fileType: true,
  mimeType: true,
  size: true,
  category: true,
  description: true,
  tags: true,
  isTrashed: true,
  trashedAt: true,
  folderId: true,
  createdAt: true,
  updatedAt: true,
  folder: { select: { id: true, name: true } },
} satisfies Prisma.DocumentSelect;

export type RawDocumentListItem = Prisma.DocumentGetPayload<{
  select: typeof documentListSelect;
}>;

export interface DocumentListItem {
  id: string;
  name: string;
  fileType: string;
  mimeType: string;
  size: number;
  category: string;
  description: string | null;
  tags: string[];
  isTrashed: boolean;
  trashedAt: Date | null;
  folderId: string | null;
  createdAt: Date;
  updatedAt: Date;
  folder: { id: string; name: string } | null;
}

/** SQLite stores tags as a comma-separated string; expose them as an array. */
export function mapDocumentItem(document: RawDocumentListItem): DocumentListItem {
  return { ...document, tags: deserializeTags(document.tags) };
}

export async function getRecentDocuments(userId: string, take = 5): Promise<DocumentListItem[]> {
  const documents = await prisma.document.findMany({
    where: { userId, isTrashed: false },
    select: documentListSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
  return documents.map(mapDocumentItem);
}

export interface DocumentFilters {
  query?: string;
  category?: string;
  fileType?: string;
  folderId?: string | null;
  tags?: string[];
}

export function buildDocumentWhere(
  userId: string,
  filters: DocumentFilters,
  trashed = false,
): Prisma.DocumentWhereInput {
  const where: Prisma.DocumentWhereInput = { userId, isTrashed: trashed };

  if (filters.query) {
    // SQLite's `contains` is case-insensitive for ASCII, and `mode` is not
    // supported by the SQLite connector.
    where.OR = [
      { name: { contains: filters.query } },
      { description: { contains: filters.query } },
      { tags: { contains: filters.query.toLowerCase() } },
    ];
  }

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.fileType) {
    where.fileType = filters.fileType;
  }

  if (filters.folderId !== undefined) {
    where.folderId = filters.folderId;
  }

  if (filters.tags && filters.tags.length > 0) {
    // Tags are comma-separated text in SQLite, so match each one as a substring.
    where.AND = filters.tags.map((tag) => ({ tags: { contains: tag.toLowerCase() } }));
  }

  return where;
}

export async function paginateDocuments(
  userId: string,
  filters: DocumentFilters,
  options: { page?: number; pageSize?: number; trashed?: boolean } = {},
) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 24));
  const where = buildDocumentWhere(userId, filters, options.trashed ?? false);

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      select: documentListSelect,
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.document.count({ where }),
  ]);

  return {
    documents: documents.map(mapDocumentItem),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
