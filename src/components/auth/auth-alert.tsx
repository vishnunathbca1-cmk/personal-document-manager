import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AuthAlert({
  type,
  children,
  className,
}: {
  type: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  if (!children) return null;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border p-3 text-[13px] leading-relaxed",
        type === "error" &&
          "border-destructive/25 bg-destructive/5 text-destructive dark:border-destructive/30",
        type === "success" &&
          "border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
        type === "info" &&
          "border-border bg-muted/50 text-muted-foreground",
        className,
      )}
    >
      {type === "success" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
