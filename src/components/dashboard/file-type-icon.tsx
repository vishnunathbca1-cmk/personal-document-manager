import { getFileTypeConfig } from "@/lib/file-types";
import { cn } from "@/lib/utils";

export function FileTypeIcon({
  fileType,
  className,
  iconClassName,
}: {
  fileType: string;
  className?: string;
  iconClassName?: string;
}) {
  const config = getFileTypeConfig(fileType);
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
        config.badge,
        className,
      )}
      title={config.label}
    >
      <Icon className={cn("h-[18px] w-[18px]", iconClassName)} />
    </span>
  );
}
