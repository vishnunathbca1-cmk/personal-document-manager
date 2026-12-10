import {
  Folder,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Search,
  Settings,
  Clock,
  HardDrive,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

/** Purely decorative product preview used on the marketing page. */
export function DashboardPreview() {
  const rows = [
    { name: "Passport & travel documents", meta: "Identity · PDF · 2.4 MB", icon: FileText, tint: "bg-rose-500/10 text-rose-500" },
    { name: "University transcript", meta: "Education · PDF · 840 KB", icon: FileText, tint: "bg-violet-500/10 text-violet-500" },
    { name: "2026 tax return", meta: "Financial · PDF · 1.1 MB", icon: FileText, tint: "bg-emerald-500/10 text-emerald-500" },
    { name: "Health insurance card", meta: "Medical · JPG · 420 KB", icon: ImageIcon, tint: "bg-amber-500/10 text-amber-500" },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[62rem]">
      <div className="absolute -inset-x-10 -bottom-10 top-10 -z-10 rounded-[3rem] bg-gradient-to-tr from-indigo-500/20 via-blue-500/10 to-cyan-400/20 blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_40px_100px_-30px_rgb(30_41_59_/_0.35)] ring-1 ring-black/5 dark:ring-white/5">
        {/* browser bar */}
        <div className="flex items-center gap-2 border-b border-border/70 bg-muted/50 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <div className="mx-auto flex items-center gap-1.5 rounded-md border border-border/60 bg-background/70 px-3 py-1 text-[10px] text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            app.docuvault.com/dashboard
          </div>
        </div>

        <div className="flex min-h-[360px]">
          {/* sidebar */}
          <aside className="hidden w-[172px] shrink-0 border-r border-border/70 bg-sidebar p-3 sm:block">
            <div className="mb-4 flex items-center gap-2 px-1.5 py-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 to-blue-600 text-[10px] font-bold text-white">
                D
              </span>
              <span className="font-display text-[12px] font-bold">DocuVault</span>
            </div>
            <div className="space-y-0.5">
              {[
                { label: "Dashboard", icon: LayoutDashboard, active: true },
                { label: "All documents", icon: FileText },
                { label: "My folders", icon: Folder },
                { label: "Recently added", icon: Clock },
                { label: "Search", icon: Search },
                { label: "Settings", icon: Settings },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[10.5px] ${
                    item.active
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-lg border border-border/70 bg-background p-2.5">
              <div className="flex items-center gap-1 text-[9.5px] font-medium text-muted-foreground">
                <HardDrive className="h-3 w-3" /> Storage
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-indigo-500 to-blue-500" />
              </div>
              <p className="mt-1.5 text-[9px] text-muted-foreground">380 MB of 1 GB</p>
            </div>
          </aside>

          {/* main */}
          <div className="min-w-0 flex-1 bg-background p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Overview
                </p>
                <h3 className="mt-0.5 font-display text-base font-bold">Good morning, Alex</h3>
              </div>
              <div className="rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-sm">
                + Upload
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {[
                { label: "Documents", value: "128", delta: "+12 this month", icon: FileText, tint: "text-indigo-500 bg-indigo-500/10" },
                { label: "Folders", value: "14", delta: "3 new", icon: Folder, tint: "text-blue-500 bg-blue-500/10" },
                { label: "Storage", value: "380 MB", delta: "38% of 1 GB", icon: HardDrive, tint: "text-cyan-500 bg-cyan-500/10" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-border/70 bg-card p-2.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-muted-foreground">{stat.label}</span>
                    <span className={`rounded p-1 ${stat.tint}`}>
                      <stat.icon className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold">{stat.value}</p>
                  <p className="text-[8px] text-emerald-600">{stat.delta}</p>
                </div>
              ))}
            </div>

            <div className="mt-3.5 rounded-lg border border-border/70 bg-card p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold">Recently uploaded</p>
                <span className="flex items-center gap-0.5 text-[8.5px] text-primary">
                  View all <ArrowUpRight className="h-2.5 w-2.5" />
                </span>
              </div>
              <div className="mt-2 divide-y divide-border/60">
                {rows.map((row) => (
                  <div key={row.name} className="flex items-center gap-2.5 py-2">
                    <span className={`flex h-6 w-6 items-center justify-center rounded ${row.tint}`}>
                      <row.icon className="h-3 w-3" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] font-medium">{row.name}</p>
                      <p className="text-[8px] text-muted-foreground">{row.meta}</p>
                    </div>
                    <span className="hidden rounded-full border border-border/70 px-1.5 py-0.5 text-[7.5px] text-muted-foreground sm:inline">
                      Private
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating cards */}
      <div className="absolute -left-3 top-1/3 hidden animate-float rounded-xl border border-border/70 bg-card p-3 shadow-lift md:block">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold">End-to-end private</p>
            <p className="text-[9px] text-muted-foreground">Only you can access files</p>
          </div>
        </div>
      </div>
      <div className="absolute -right-4 bottom-14 hidden animate-float rounded-xl border border-border/70 bg-card p-3 shadow-lift animation-delay-500 lg:block">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
            <Search className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold">Found in a second</p>
            <p className="text-[9px] text-muted-foreground">Search across every file</p>
          </div>
        </div>
      </div>
    </div>
  );
}
