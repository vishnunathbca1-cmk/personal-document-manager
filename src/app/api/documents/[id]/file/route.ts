import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { usesLocalStorage } from "@/lib/env";
import { createSignedFileUrl } from "@/lib/storage";
import { localFileExists, readLocalFile } from "@/lib/local-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function contentDisposition(name: string, download: boolean) {
  // Header values must be ASCII; the UTF-8 name is provided via filename*.
  const safe = name
    .replace(/["\\\r\n]/g, "_")
    .replace(/[^\x20-\x7e]/g, "_");
  return `${download ? "attachment" : "inline"}; filename="${safe}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

/**
 * Serves a user's file after verifying ownership. In demo mode the bytes are
 * read from local storage; otherwise the user is redirected to a short-lived
 * signed URL. `?download=1` forces an attachment download.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { id } = await context.params;
    const document = await prisma.document.findFirst({
      where: { id, userId: user.id },
      select: { name: true, storagePath: true, mimeType: true },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const isDownload = new URL(request.url).searchParams.get("download") === "1";

    if (usesLocalStorage()) {
      const file = await readLocalFile(document.storagePath);
      if (!file) {
        return NextResponse.json({ error: "Document file not found." }, { status: 404 });
      }

      return new NextResponse(new Uint8Array(file), {
        status: 200,
        headers: {
          "Content-Type": document.mimeType || "application/octet-stream",
          "Content-Length": String(file.byteLength),
          "Content-Disposition": contentDisposition(document.name, isDownload),
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }

    const signedUrl = await createSignedFileUrl(document.storagePath, {
      download: isDownload ? document.name : undefined,
      expiresIn: isDownload ? 120 : 900,
    });

    return NextResponse.redirect(signedUrl, {
      status: 307,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.error("File link error:", error);
    return NextResponse.json(
      { error: "Could not open this file. Please try again." },
      { status: 500 },
    );
  }
}

/**
 * Lightweight authorization probe used by the client preview before it loads
 * an iframe/image, so failures show a friendly message instead of raw JSON.
 */
export async function HEAD(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return new Response(null, { status: 401 });

    const { id } = await context.params;
    const document = await prisma.document.findFirst({
      where: { id, userId: user.id },
      select: { id: true, storagePath: true },
    });

    if (!document) return new Response(null, { status: 404 });

    const exists = usesLocalStorage()
      ? await localFileExists(document.storagePath)
      : true;

    return new Response(null, {
      status: exists ? 200 : 404,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.error("File HEAD error:", error);
    return new Response(null, { status: 500 });
  }
}
