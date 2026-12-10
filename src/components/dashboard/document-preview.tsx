"use client";

import * as React from "react";
import {
  Download,
  ExternalLink,
  FileWarning,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getFileTypeConfig } from "@/lib/file-types";

export function DocumentPreview({
  id,
  name,
  fileType,
}: {
  id: string;
  name: string;
  fileType: string;
}) {
  const [loaded, setLoaded] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [checking, setChecking] = React.useState(true);
  const config = getFileTypeConfig(fileType);
  const src = `/api/documents/${id}/file`;
  const Icon = config.icon;
  const isImage = fileType === "jpg" || fileType === "png";

  React.useEffect(() => {
    if (!config.previewable) return;

    let cancelled = false;
    setChecking(true);
    setLoaded(false);
    setFailed(false);

    fetch(src, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (!cancelled && !response.ok) setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [src, config.previewable]);

  if (!config.previewable) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${config.badge}`}>
          <Icon className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-display text-sm font-semibold">Preview not available</h3>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
          Word documents can&apos;t be displayed in the browser. Download the file to open it in
          your word processor.
        </p>
        <Button asChild size="sm" variant="outline" className="mt-4">
          <a href={`/api/documents/${id}/file?download=1`}>
            <Download /> Download {name.split(".").pop()?.toUpperCase()}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-muted/20">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-background px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> Secure preview · {config.label}
        </span>
        <div className="flex items-center gap-1">
          <Button asChild size="xs" variant="ghost" className="text-muted-foreground">
            <a href={src} target="_blank" rel="noreferrer">
              <ExternalLink /> Open
            </a>
          </Button>
          <Button asChild size="xs" variant="ghost" className="text-muted-foreground">
            <a href={`/api/documents/${id}/file?download=1`}>
              <Download /> Download
            </a>
          </Button>
        </div>
      </div>

      <div className="relative">
        {!failed && (checking || !loaded) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-muted/40">
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {checking ? "Checking secure access…" : "Loading secure preview…"}
            </span>
          </div>
        )}

        {!checking &&
          (failed ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 p-8 text-center">
              <FileWarning className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">We couldn&apos;t load the preview</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                The file may have been moved, storage may not be configured, or your preview link
                expired. Try opening or downloading it directly.
              </p>
              <Button asChild size="sm" variant="outline">
                <a href={src} target="_blank" rel="noreferrer">
                  <ExternalLink /> Open file
                </a>
              </Button>
            </div>
          ) : isImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={src}
              alt={name}
              onLoad={() => setLoaded(true)}
              onError={() => {
                setFailed(true);
                setLoaded(true);
              }}
              className="mx-auto max-h-[560px] min-h-[280px] w-auto max-w-full object-contain p-3"
            />
          ) : (
            <iframe
              src={src}
              title={`Preview of ${name}`}
              onLoad={() => setLoaded(true)}
              className="h-[560px] w-full bg-white dark:bg-slate-900"
            />
          ))}
      </div>
    </div>
  );
}
