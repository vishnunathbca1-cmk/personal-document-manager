import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Demo-mode file storage. Files live under `.demo-storage/` in the project
 * root so uploads, previews, downloads and deletion all work without Supabase.
 * Paths are validated to stay inside the storage root.
 */
const STORAGE_ROOT = path.join(process.cwd(), ".demo-storage");

function resolveSafePath(storagePath: string): string {
  const target = path.resolve(STORAGE_ROOT, storagePath);
  const relative = path.relative(STORAGE_ROOT, target);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Invalid storage path.");
  }
  return target;
}

export async function saveLocalFile(storagePath: string, data: Buffer): Promise<void> {
  const target = resolveSafePath(storagePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data);
}

export async function readLocalFile(storagePath: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(resolveSafePath(storagePath));
  } catch {
    return null;
  }
}

export async function localFileExists(storagePath: string): Promise<boolean> {
  try {
    await fs.access(resolveSafePath(storagePath));
    return true;
  } catch {
    return false;
  }
}

export async function deleteLocalFile(storagePath: string): Promise<void> {
  try {
    await fs.unlink(resolveSafePath(storagePath));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    // Missing files are already "deleted".
    if (code !== "ENOENT") throw error;
  }
}

export async function deleteLocalFiles(storagePaths: string[]): Promise<void> {
  await Promise.all(storagePaths.map((storagePath) => deleteLocalFile(storagePath)));
}
