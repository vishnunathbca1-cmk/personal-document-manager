import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStorageBucket, usesLocalStorage } from "@/lib/env";
import { deleteLocalFile, deleteLocalFiles } from "@/lib/local-storage";

/** Creates a short-lived signed URL for a private storage object. */
export async function createSignedFileUrl(
  storagePath: string,
  options?: { download?: string; expiresIn?: number },
): Promise<string> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage
    .from(getStorageBucket())
    .createSignedUrl(storagePath, options?.expiresIn ?? 600, {
      download: options?.download ?? false,
    });

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Could not create a secure file URL.");
  }

  return data.signedUrl;
}

/** Deletes an object from the private bucket (or the local demo storage). */
export async function deleteStorageObject(storagePath: string): Promise<void> {
  if (usesLocalStorage()) {
    await deleteLocalFile(storagePath);
    return;
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage.from(getStorageBucket()).remove([storagePath]);
  if (error) {
    throw new Error(error.message);
  }
}

/** Removes multiple objects (used for folder / bulk deletion). */
export async function deleteStorageObjects(storagePaths: string[]): Promise<void> {
  if (storagePaths.length === 0) return;

  if (usesLocalStorage()) {
    await deleteLocalFiles(storagePaths);
    return;
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage.from(getStorageBucket()).remove(storagePaths);
  if (error) {
    throw new Error(error.message);
  }
}
