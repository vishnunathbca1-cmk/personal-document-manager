"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { deleteStorageObject, deleteStorageObjects } from "@/lib/storage";
import { categorySchema } from "@/lib/category-schema";
import { documentNameSchema, folderNameSchema, parseTags } from "@/lib/validations";
import { serializeTags } from "@/lib/tags";
import type { ActionResult } from "@/lib/types";
import { getFolderSubtreeIds } from "@/server/data/documents";

const NOT_AUTHENTICATED = "Your session expired. Please sign in again.";

function revalidateVault(documentId?: string) {
  [
    "/dashboard",
    "/dashboard/documents",
    "/dashboard/folders",
    "/dashboard/categories",
    "/dashboard/recent",
    "/dashboard/trash",
  ].forEach((path) => revalidatePath(path));
  if (documentId) revalidatePath(`/dashboard/documents/${documentId}`);
}

async function auth() {
  const user = await getCurrentUser();
  if (!user) throw new Error(NOT_AUTHENTICATED);
  return user;
}

function message(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export async function renameDocumentAction(
  documentId: string,
  rawName: string,
): Promise<ActionResult> {
  try {
    const user = await auth();
    const parsed = documentNameSchema.safeParse(rawName);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    const existing = await prisma.document.findFirst({
      where: { id: documentId, userId: user.id },
      select: { id: true, name: true },
    });
    if (!existing) return { success: false, error: "Document not found." };

    // Preserve the file extension if the user only renames the base name.
    let name = parsed.data.replace(/[\\/]/g, "-");
    const extension = existing.name.includes(".") ? existing.name.split(".").pop() : null;
    if (extension && !name.toLowerCase().endsWith(`.${extension.toLowerCase()}`)) {
      name = `${name}.${extension}`;
    }

    await prisma.document.updateMany({
      where: { id: documentId, userId: user.id },
      data: { name },
    });

    revalidateVault(documentId);
    return { success: true };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function updateDocumentAction(
  documentId: string,
  input: {
    name: string;
    category: string;
    description: string;
    tags: string;
    folderId: string | null;
  },
): Promise<ActionResult> {
  try {
    const user = await auth();

    const name = documentNameSchema.safeParse(input.name);
    if (!name.success) return { success: false, error: name.error.issues[0].message };

    const category = categorySchema.safeParse(input.category);
    if (!category.success) return { success: false, error: "Choose a valid category." };

    if (input.description.length > 1000) {
      return { success: false, error: "Description must be 1000 characters or less." };
    }

    if (input.folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: input.folderId, userId: user.id },
        select: { id: true },
      });
      if (!folder) return { success: false, error: "That folder no longer exists." };
    }

    const existing = await prisma.document.findFirst({
      where: { id: documentId, userId: user.id },
      select: { name: true },
    });
    if (!existing) return { success: false, error: "Document not found." };

    let nextName = name.data.trim().replace(/[\\/]/g, "-");
    const extension = existing.name.includes(".") ? existing.name.split(".").pop() : null;
    if (extension && !nextName.toLowerCase().endsWith(`.${extension.toLowerCase()}`)) {
      nextName = `${nextName}.${extension}`;
    }

    await prisma.document.updateMany({
      where: { id: documentId, userId: user.id },
      data: {
        name: nextName,
        category: category.data,
        description: input.description.trim() || null,
        tags: serializeTags(parseTags(input.tags)),
        folderId: input.folderId || null,
      },
    });

    revalidateVault(documentId);
    return { success: true, message: "Document updated." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function trashDocumentAction(documentId: string): Promise<ActionResult> {
  try {
    const user = await auth();
    const result = await prisma.document.updateMany({
      where: { id: documentId, userId: user.id, isTrashed: false },
      data: { isTrashed: true, trashedAt: new Date() },
    });
    if (result.count === 0) return { success: false, error: "Document not found." };
    revalidateVault(documentId);
    return { success: true, message: "Moved to trash." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function restoreDocumentAction(documentId: string): Promise<ActionResult> {
  try {
    const user = await auth();
    const result = await prisma.document.updateMany({
      where: { id: documentId, userId: user.id, isTrashed: true },
      data: { isTrashed: false, trashedAt: null },
    });
    if (result.count === 0) return { success: false, error: "Document not found." };
    revalidateVault(documentId);
    return { success: true, message: "Document restored." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function deleteDocumentAction(documentId: string): Promise<ActionResult> {
  try {
    const user = await auth();
    const document = await prisma.document.findFirst({
      where: { id: documentId, userId: user.id },
      select: { id: true, storagePath: true },
    });
    if (!document) return { success: false, error: "Document not found." };

    try {
      await deleteStorageObject(document.storagePath);
    } catch (storageError) {
      console.error("Failed to remove file from storage:", storageError);
      return {
        success: false,
        error: "The file could not be removed from storage. Please try again.",
      };
    }

    await prisma.document.delete({ where: { id: document.id } });
    revalidateVault(documentId);
    return { success: true, message: "Document deleted permanently." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function emptyTrashAction(): Promise<ActionResult<{ deleted: number }>> {
  try {
    const user = await auth();
    const documents = await prisma.document.findMany({
      where: { userId: user.id, isTrashed: true },
      select: { id: true, storagePath: true },
    });

    if (documents.length === 0) {
      return { success: true, data: { deleted: 0 }, message: "Trash is already empty." };
    }

    try {
      await deleteStorageObjects(documents.map((document) => document.storagePath));
    } catch (storageError) {
      console.error("Failed to empty trash storage:", storageError);
      return { success: false, error: "Some files could not be removed from storage. Try again." };
    }

    await prisma.document.deleteMany({ where: { userId: user.id, isTrashed: true } });
    revalidateVault();
    return {
      success: true,
      data: { deleted: documents.length },
      message: `Permanently deleted ${documents.length} document${documents.length === 1 ? "" : "s"}.`,
    };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function createFolderAction(
  rawName: string,
  parentId: string | null,
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await auth();
    const parsed = folderNameSchema.safeParse(rawName);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    if (parentId) {
      const parent = await prisma.folder.findFirst({
        where: { id: parentId, userId: user.id },
        select: { id: true },
      });
      if (!parent) return { success: false, error: "Parent folder not found." };
    }

    const siblings = await prisma.folder.findMany({
      where: { userId: user.id, parentId: parentId ?? null },
      select: { id: true, name: true },
    });
    const duplicate = siblings.find(
      (folder) => folder.name.toLowerCase() === parsed.data.toLowerCase(),
    );
    if (duplicate) {
      return { success: false, error: "A folder with that name already exists here." };
    }

    const folder = await prisma.folder.create({
      data: { name: parsed.data, userId: user.id, parentId: parentId ?? null },
      select: { id: true },
    });

    revalidateVault();
    return { success: true, data: { id: folder.id }, message: "Folder created." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function renameFolderAction(
  folderId: string,
  rawName: string,
): Promise<ActionResult> {
  try {
    const user = await auth();
    const parsed = folderNameSchema.safeParse(rawName);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId: user.id },
      select: { id: true, parentId: true },
    });
    if (!folder) return { success: false, error: "Folder not found." };

    const siblings = await prisma.folder.findMany({
      where: { userId: user.id, parentId: folder.parentId },
      select: { id: true, name: true },
    });
    const duplicate = siblings.find(
      (sibling) =>
        sibling.id !== folderId && sibling.name.toLowerCase() === parsed.data.toLowerCase(),
    );
    if (duplicate) {
      return { success: false, error: "A folder with that name already exists here." };
    }

    await prisma.folder.updateMany({
      where: { id: folderId, userId: user.id },
      data: { name: parsed.data },
    });

    revalidateVault();
    revalidatePath(`/dashboard/folders/${folderId}`);
    return { success: true, message: "Folder renamed." };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}

export async function deleteFolderAction(folderId: string): Promise<ActionResult> {
  try {
    const user = await auth();

    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId: user.id },
      select: { id: true },
    });
    if (!folder) return { success: false, error: "Folder not found." };

    const subtreeIds = await getFolderSubtreeIds(user.id, folderId);

    await prisma.$transaction([
      prisma.document.updateMany({
        where: { userId: user.id, folderId: { in: subtreeIds } },
        data: { isTrashed: true, trashedAt: new Date(), folderId: null },
      }),
      prisma.folder.delete({ where: { id: folderId } }),
    ]);

    revalidateVault();
    return {
      success: true,
      message: "Folder deleted. Its documents were moved to trash.",
    };
  } catch (error) {
    return { success: false, error: message(error) };
  }
}
