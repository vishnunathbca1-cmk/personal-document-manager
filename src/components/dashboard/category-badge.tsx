import { getCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function CategoryBadge({
  category,
  withIcon = true,
  className,
}: {
  category: string;
  withIcon?: boolean;
  className?: string;
}) {
  const config = getCategory(category);
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
        config.badge,
        className,
      )}
    >
      {withIcon && <Icon className="h-2.5 w-2.5" />}
      {config.label}
    </span>
  );
}
