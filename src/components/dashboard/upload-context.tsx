"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { UploadDialog, type UploadDefaults } from "@/components/dashboard/upload-dialog";
import type { FlatFolder } from "@/lib/folder-tree";
import type { CategoryValue } from "@/lib/categories";
import { cn } from "@/lib/utils";

interface UploadContextValue {
  openUpload: (defaults?: UploadDefaults) => void;
}

const UploadContext = React.createContext<UploadContextValue | null>(null);

export function UploadProvider({
  folders,
  maxFileSize,
  children,
}: {
  folders: FlatFolder[];
  maxFileSize: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [defaults, setDefaults] = React.useState<UploadDefaults>({});

  const openUpload = React.useCallback((nextDefaults?: UploadDefaults) => {
    setDefaults(nextDefaults ?? {});
    setOpen(true);
  }, []);

  return (
    <UploadContext.Provider value={{ openUpload }}>
      {children}
      <UploadDialog
        open={open}
        onOpenChange={setOpen}
        folders={folders}
        maxFileSize={maxFileSize}
        defaults={defaults}
      />
    </UploadContext.Provider>
  );
}

export function useUpload() {
  const context = React.useContext(UploadContext);
  if (!context) throw new Error("useUpload must be used inside UploadProvider");
  return context;
}

export function UploadButton({
  label = "Upload",
  folderId,
  category,
  className,
  ...props
}: {
  label?: string;
  folderId?: string;
  category?: CategoryValue;
  className?: string;
} & Omit<ButtonProps, "onClick" | "children">) {
  const { openUpload } = useUpload();

  return (
    <Button
      type="button"
      onClick={() => openUpload({ folderId, category })}
      className={cn(className)}
      {...props}
    >
      <Upload />
      {label}
    </Button>
  );
}
