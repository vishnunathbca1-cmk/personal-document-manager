"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CloudUpload,
  File as FileIcon,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACCEPT_ATTRIBUTE } from "@/lib/file-types";
import { CATEGORIES, type CategoryValue } from "@/lib/categories";
import { getFolderOptions } from "@/lib/folder-tree";
import type { FlatFolder } from "@/lib/folder-tree";
import { cn, formatBytes } from "@/lib/utils";

export interface UploadDefaults {
  folderId?: string;
  category?: CategoryValue;
}

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: FlatFolder[];
  maxFileSize: number;
  defaults: UploadDefaults;
}

const ACCEPTED_EXTENSIONS = ["pdf", "docx", "jpg", "jpeg", "png", "txt"];

export function UploadDialog({
  open,
  onOpenChange,
  folders,
  maxFileSize,
  defaults,
}: UploadDialogProps) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [category, setCategory] = React.useState<CategoryValue>("OTHER");
  const [folderId, setFolderId] = React.useState<string>("none");
  const [description, setDescription] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const folderOptions = React.useMemo(() => getFolderOptions(folders), [folders]);

  React.useEffect(() => {
    if (!open) return;
    setFile(null);
    setDragging(false);
    setError(null);
    setUploading(false);
    setCategory(defaults.category ?? "OTHER");
    setFolderId(defaults.folderId ?? "none");
    setDescription("");
    setTags("");
    if (inputRef.current) inputRef.current.value = "";
  }, [open, defaults.category, defaults.folderId]);

  const validate = (candidate: File): string | null => {
    const extension = candidate.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      return "Unsupported file type. Choose a PDF, DOCX, JPG, PNG or TXT file.";
    }
    if (candidate.size === 0) return "That file is empty.";
    if (candidate.size > maxFileSize) {
      return `That file is too large. The limit is ${formatBytes(maxFileSize)}.`;
    }
    return null;
  };

  const selectFile = (candidate: File | undefined | null) => {
    if (!candidate) return;
    const validationError = validate(candidate);
    setError(validationError);
    if (!validationError) setFile(candidate);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);
      formData.append("description", description);
      formData.append("tags", tags);
      if (folderId !== "none") formData.append("folderId", folderId);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        document?: { id: string; name: string };
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Upload failed. Please try again.");
      }

      toast.success("Document uploaded", { description: payload.document?.name ?? file.name });
      onOpenChange(false);
      router.refresh();
    } catch (uploadError) {
      const message =
        uploadError instanceof Error ? uploadError.message : "Upload failed. Please try again.";
      setError(message);
      toast.error("Upload failed", { description: message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (uploading) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UploadCloud className="h-4 w-4" />
            </span>
            Upload document
          </DialogTitle>
          <DialogDescription>
            PDF, DOCX, JPG, PNG or TXT · up to {formatBytes(maxFileSize)} per file.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            className="sr-only"
            onChange={(event) => selectFile(event.target.files?.[0])}
          />

          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatBytes(file.size)} ·{" "}
                  <span className="text-emerald-600 dark:text-emerald-400">Ready to upload</span>
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                aria-label="Remove selected file"
              >
                <X />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                selectFile(event.dataTransfer.files?.[0]);
              }}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                dragging
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/60",
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border">
                <CloudUpload className="h-5 w-5 text-primary" />
              </span>
              <span className="text-sm font-medium">
                {dragging ? "Drop your file here" : "Click to browse or drag & drop"}
              </span>
              <span className="text-xs text-muted-foreground">
                Your file is stored privately and only visible to you.
              </span>
            </button>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="upload-category">Category</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as CategoryValue)}>
                <SelectTrigger id="upload-category">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="upload-folder">Folder</Label>
              <Select value={folderId} onValueChange={setFolderId}>
                <SelectTrigger id="upload-folder">
                  <SelectValue placeholder="Choose a folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No folder (unfiled)</SelectItem>
                  {folderOptions.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {"— ".repeat(folder.depth)}
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="upload-description">
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="upload-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this document? Add a short note for future you."
              maxLength={1000}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="upload-tags">
              Tags <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="upload-tags"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="e.g. passport, 2026, urgent (comma separated)"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-[13px] text-destructive"
            >
              <X className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          <DialogFooter className="pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={!file || uploading}>
              {uploading ? (
                <>
                  <Loader2 className="animate-spin" /> Uploading…
                </>
              ) : (
                <>
                  <Check /> Upload document
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
