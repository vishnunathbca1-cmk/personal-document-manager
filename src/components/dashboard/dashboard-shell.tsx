"use client";

import * as React from "react";
import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sidebar, SidebarContent } from "@/components/dashboard/sidebar";
import { UserMenu } from "@/components/dashboard/user-menu";
import { UploadButton, UploadProvider } from "@/components/dashboard/upload-context";
import type { FlatFolder } from "@/lib/folder-tree";

interface DashboardShellProps {
  user: { fullName: string | null; email: string; avatarUrl: string | null };
  folders: FlatFolder[];
  usedBytes: number;
  quotaBytes: number;
  documentCount: number;
  trashCount: number;
  maxFileSize: number;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  folders,
  usedBytes,
  quotaBytes,
  documentCount,
  trashCount,
  maxFileSize,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <UploadProvider folders={folders} maxFileSize={maxFileSize}>
      <div className="min-h-screen bg-muted/20">
        <Sidebar
          usedBytes={usedBytes}
          quotaBytes={quotaBytes}
          documentCount={documentCount}
          trashCount={trashCount}
        />

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:gap-3 sm:px-6">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>

            <div className="lg:hidden">
              <Logo showText={false} />
            </div>

            <form action="/dashboard/documents" className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                ref={searchRef}
                name="q"
                type="search"
                placeholder="Search your documents…"
                aria-label="Search documents"
                className="h-9 border-border/70 bg-muted/40 pl-9 pr-16 shadow-none focus-visible:bg-background"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground md:inline-flex">
                ⌘K
              </kbd>
            </form>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <UploadButton
                variant="gradient"
                size="sm"
                label="Upload"
                className="h-9 px-3 sm:px-4"
              />
              <ThemeToggle />
              <UserMenu {...user} />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          hideClose
          className="left-0 top-0 h-screen max-h-screen w-[280px] max-w-[85vw] translate-x-0 translate-y-0 rounded-none border-y-0 border-l-0 p-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
        >
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <DialogDescription className="sr-only">
            Navigate between your dashboard sections.
          </DialogDescription>
          <SidebarContent
            usedBytes={usedBytes}
            quotaBytes={quotaBytes}
            documentCount={documentCount}
            trashCount={trashCount}
            onNavigate={() => setMobileOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </UploadProvider>
  );
}
