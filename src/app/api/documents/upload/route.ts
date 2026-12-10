import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getMaxFileSize, getStorageBucket, getStorageQuota, usesLocalStorage } from "@/lib/env";
import { categorySchema } from "@/lib/category-schema";
import { parseTags, validateUpload } from "@/lib/validations";
import { serializeTags } from "@/lib/tags";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveLocalFile } from "@/lib/local-storage";
import { deleteStorageObject } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to upload documents." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderIdRaw = formData.get("folderId");
    const categoryRaw = formData.get("category");
    const descriptionRaw = formData.get("description");
    const tagsRaw = formData.get("tags");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    }

    const validation = validateUpload(
      { name: file.name, size: file.size, type: file.type },
      getMaxFileSize(),
    );
    if (!validation.ok || !validation.fileType || !validation.mimeType || !validation.extension) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const category = categorySchema.safeParse(
      typeof categoryRaw === "string" && categoryRaw ? categoryRaw : "OTHER",
    );
    if (!category.success) {
      return NextResponse.json({ error: "Choose a valid category." }, { status: 400 });
    }

    const description =
      typeof descriptionRaw === "string" ? descriptionRaw.trim().slice(0, 1000) : "";
    const tags = parseTags(typeof tagsRaw === "string" ? tagsRaw : "");

    const folderId = typeof folderIdRaw === "string" && folderIdRaw ? folderIdRaw : null;
    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: user.id },
        select: { id: true },
      });
      if (!folder) {
        return NextResponse.json({ error: "The selected folder no longer exists." }, { status: 404 });
      }
    }

    const usage = await prisma.document.aggregate({
      where: { userId: user.id },
      _sum: { size: true },
    });
    const usedBytes = usage._sum.size ?? 0;
    if (usedBytes + file.size > getStorageQuota()) {
      return NextResponse.json(
        { error: "This upload would exceed your storage quota. Delete some files and try again." },
        { status: 413 },
      );
    }

    const storagePath = `${user.id}/${crypto.randomUUID()}.${validation.extension}`;

    if (usesLocalStorage()) {
      try {
        await saveLocalFile(storagePath, Buffer.from(await file.arrayBuffer()));
      } catch (error) {
        console.error("Local storage write failed:", error);
        return NextResponse.json(
          { error: "We couldn't store the file on disk. Please try again." },
          { status: 500 },
        );
      }
    } else {
      const supabase = await createSupabaseServerClient();
      const { error: uploadError } = await supabase.storage
        .from(getStorageBucket())
        .upload(storagePath, Buffer.from(await file.arrayBuffer()), {
          contentType: validation.mimeType,
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Storage upload failed:", uploadError);
        return NextResponse.json(
          {
            error:
              "We couldn't store the file. Check that the private storage bucket exists and storage policies are applied.",
          },
          { status: 500 },
        );
      }
    }

    const displayName = file.name.replace(/[\\/]/g, "-").slice(0, 200);

    try {
      const document = await prisma.document.create({
        data: {
          name: displayName,
          storagePath,
          mimeType: validation.mimeType,
          fileType: validation.fileType,
          size: file.size,
          category: category.data,
          description: description || null,
          tags: serializeTags(tags),
          userId: user.id,
          folderId,
        },
        select: { id: true, name: true },
      });

      [
        "/dashboard",
        "/dashboard/documents",
        "/dashboard/folders",
        "/dashboard/categories",
        "/dashboard/recent",
        "/dashboard/trash",
      ].forEach((path) => revalidatePath(path));
      if (folderId) revalidatePath(`/dashboard/folders/${folderId}`);

      return NextResponse.json({ document }, { status: 201 });
    } catch (dbError) {
      console.error("Database insert failed, rolling back storage object:", dbError);
      await deleteStorageObject(storagePath).catch((cleanupError) =>
        console.error("Rollback failed:", cleanupError),
      );
      return NextResponse.json(
        { error: "The file was uploaded but couldn't be saved. Please try again." },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Something went wrong while uploading. Please try again." },
      { status: 500 },
    );
  }
}
