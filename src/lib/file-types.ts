import {
  File,
  FileImage,
  FileText,
  FileType2,
  type LucideIcon,
} from "lucide-react";

export interface FileTypeConfig {
  value: string;
  label: string;
  extensions: string[];
  mimeType: string;
  icon: LucideIcon;
  badge: string;
  previewable: boolean;
}

export const FILE_TYPES: FileTypeConfig[] = [
  {
    value: "pdf",
    label: "PDF",
    extensions: ["pdf"],
    mimeType: "application/pdf",
    icon: FileText,
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    previewable: true,
  },
  {
    value: "docx",
    label: "DOCX",
    extensions: ["docx"],
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    icon: FileType2,
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    previewable: false,
  },
  {
    value: "jpg",
    label: "JPG",
    extensions: ["jpg", "jpeg"],
    mimeType: "image/jpeg",
    icon: FileImage,
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    previewable: true,
  },
  {
    value: "png",
    label: "PNG",
    extensions: ["png"],
    mimeType: "image/png",
    icon: FileImage,
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    previewable: true,
  },
  {
    value: "txt",
    label: "TXT",
    extensions: ["txt"],
    mimeType: "text/plain",
    icon: File,
    badge: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
    previewable: true,
  },
];

export const ACCEPTED_EXTENSIONS = FILE_TYPES.flatMap((type) => type.extensions);

export const ACCEPT_ATTRIBUTE =
  ".pdf,.docx,.jpg,.jpeg,.png,.txt," +
  FILE_TYPES.map((type) => type.mimeType).join(",");

export function getFileExtension(filename: string): string {
  const index = filename.lastIndexOf(".");
  if (index < 0) return "";
  return filename.slice(index + 1).toLowerCase();
}

export function getFileType(filename: string): FileTypeConfig | null {
  const extension = getFileExtension(filename);
  return FILE_TYPES.find((type) => type.extensions.includes(extension)) ?? null;
}

export function getFileTypeConfig(value: string): FileTypeConfig {
  return FILE_TYPES.find((type) => type.value === value) ?? FILE_TYPES[0];
}

export function isPreviewable(fileType: string): boolean {
  return getFileTypeConfig(fileType).previewable;
}
