import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  HardDrive,
  KeyRound,
  LogOut,
  Mail,
  Palette,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDocumentCounts, getStorageUsage } from "@/server/data/documents";
import { getStorageQuota } from "@/lib/env";
import { signOutAction } from "@/server/actions/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm, ChangePasswordForm } from "@/components/dashboard/settings-forms";
import { ThemeSelector } from "@/components/dashboard/theme-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDate, getInitials } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");

  const [usage, counts] = await Promise.all([
    getStorageUsage(user.id),
    getDocumentCounts(user.id),
  ]);
  const quota = getStorageQuota();
  const percent = quota > 0 ? (usage.bytes / quota) * 100 : 0;

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your profile, security and storage preferences."
      />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserRound className="h-3.5 w-3.5" />
                </span>
                Profile
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Your name is shown across your dashboard.
              </p>
            </CardHeader>
            <CardContent className="space-y-5 pt-0">
              <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <Avatar className="h-12 w-12 ring-1 ring-border">
                  <AvatarFallback className="text-sm">
                    {getInitials(user.fullName, user.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {user.fullName ?? "Your profile"}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" /> {user.email}
                  </p>
                </div>
              </div>
              <ProfileForm fullName={user.fullName} email={user.email} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <KeyRound className="h-3.5 w-3.5" />
                </span>
                Password &amp; security
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                We verify your current password before making changes.
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <ChangePasswordForm />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <Palette className="h-3.5 w-3.5" />
                </span>
                Appearance
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Choose how DocuVault looks on this device.
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <ThemeSelector />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <HardDrive className="h-3.5 w-3.5" />
                </span>
                Storage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-display text-2xl font-bold">{formatBytes(usage.bytes)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    of {formatBytes(quota)} free plan
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10.5px] font-semibold text-primary">
                  {percent.toFixed(0)}% used
                </span>
              </div>
              <Progress value={percent} className="h-2" />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
                  <p className="text-[10.5px] text-muted-foreground">Documents</p>
                  <p className="mt-0.5 text-sm font-semibold">{counts.active}</p>
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
                  <p className="text-[10.5px] text-muted-foreground">Files stored</p>
                  <p className="mt-0.5 text-sm font-semibold">{usage.fileCount}</p>
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
                  <p className="text-[10.5px] text-muted-foreground">In trash</p>
                  <p className="mt-0.5 text-sm font-semibold">{counts.trashed}</p>
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
                  <p className="text-[10.5px] text-muted-foreground">Space free</p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {formatBytes(Math.max(0, quota - usage.bytes))}
                  </p>
                </div>
              </div>
              <p className="flex items-start gap-1.5 pt-1 text-[10.5px] leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                Files are stored privately. Empty your trash to reclaim storage space.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm">Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-[13px]">
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" /> Email
                </span>
                <span className="max-w-[60%] truncate font-medium">{user.email}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" /> Member since
                </span>
                <span className="font-medium">{formatDate(user.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5" /> Vault status
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Private &amp; active
                </span>
              </div>

              <form action={signOutAction} className="pt-2">
                <Button type="submit" variant="outline" className="w-full">
                  <LogOut /> Sign out
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
