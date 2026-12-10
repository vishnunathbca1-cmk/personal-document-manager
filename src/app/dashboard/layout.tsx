import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getDocumentCounts,
  getFolders,
  getStorageUsage,
} from "@/server/data/documents";
import { getMaxFileSize, getStorageQuota } from "@/lib/env";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [usage, counts, folders] = await Promise.all([
    getStorageUsage(user.id),
    getDocumentCounts(user.id),
    getFolders(user.id),
  ]);

  return (
    <DashboardShell
      user={{ fullName: user.fullName, email: user.email, avatarUrl: user.avatarUrl }}
      folders={folders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId,
      }))}
      usedBytes={usage.bytes}
      quotaBytes={getStorageQuota()}
      documentCount={counts.active}
      trashCount={counts.trashed}
      maxFileSize={getMaxFileSize()}
    >
      {children}
    </DashboardShell>
  );
}
