"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HardDrive, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Progress } from "@/components/ui/progress";
import { cn, formatBytes } from "@/lib/utils";
import { dashboardNav } from "@/components/dashboard/nav";

interface SidebarProps {
  usedBytes: number;
  quotaBytes: number;
  documentCount: number;
  trashCount: number;
  onNavigate?: () => void;
}

export function SidebarContent({
  usedBytes,
  quotaBytes,
  documentCount,
  trashCount,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const percent = quotaBytes > 0 ? (usedBytes / quotaBytes) * 100 : 0;

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-3" aria-label="Dashboard">
        {dashboardNav.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href, item.exact);
                const badge =
                  item.badge === "trash"
                    ? trashCount
                    : item.badge === "documents"
                      ? documentCount
                      : undefined;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon
                      className={cn(
                        "h-[17px] w-[17px] shrink-0 transition-colors",
                        active ? "text-primary" : "text-muted-foreground/80 group-hover:text-foreground",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                    {badge !== undefined && badge > 0 && (
                      <span
                        className={cn(
                          "ml-auto min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold tabular-nums",
                          item.badge === "trash"
                            ? "bg-destructive/10 text-destructive"
                            : active
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        {badge > 999 ? "999+" : badge}
                      </span>
                    )}
                    {active && (
                      <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 p-3">
        <div className="rounded-xl border border-sidebar-border bg-background p-3.5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <HardDrive className="h-3.5 w-3.5" />
            </span>
            Storage
          </div>
          <div className="mt-3 space-y-1.5">
            <Progress value={percent} className="h-1.5" />
            <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
              <span className="tabular-nums">{formatBytes(usedBytes)} used</span>
              <span className="tabular-nums">{formatBytes(quotaBytes)}</span>
            </div>
          </div>
          <Link
            href="/dashboard/settings"
            onClick={onNavigate}
            className="mt-2.5 inline-block text-[11px] font-medium text-primary hover:underline"
          >
            Manage storage
          </Link>
        </div>

        <div className="flex items-center gap-1.5 px-1 text-[10.5px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          Private &amp; encrypted in transit
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <SidebarContent {...props} />
    </aside>
  );
}
