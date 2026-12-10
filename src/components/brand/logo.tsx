import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-600 shadow-md shadow-indigo-600/25 ring-1 ring-inset ring-white/20",
        className,
      )}
      aria-hidden="true"
    >
      <span className="absolute -right-2 -top-3 h-7 w-7 rounded-full bg-white/20 blur-md" />
      <svg viewBox="0 0 32 32" fill="none" className="relative h-[74%] w-[74%]">
        <path
          d="M10.5 9.25h6.9L21.75 13.6v9.15a1.5 1.5 0 0 1-1.5 1.5h-9.75a1.5 1.5 0 0 1-1.5-1.5V10.75a1.5 1.5 0 0 1 1.5-1.5Z"
          stroke="white"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M17.2 9.5v4.1h4.3" stroke="white" strokeWidth="1.7" strokeLinejoin="round" />
        <circle cx="15.9" cy="17.6" r="1.9" fill="white" />
        <path d="M15.9 19.5v2" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({
  href = "/",
  showText = true,
  className,
  textClassName,
}: {
  href?: string;
  showText?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      aria-label="DocuVault home"
    >
      <LogoMark />
      {showText && (
        <span className={cn("font-display text-[19px] font-bold tracking-tight", textClassName)}>
          Docu<span className="text-primary">Vault</span>
        </span>
      )}
    </Link>
  );
}
