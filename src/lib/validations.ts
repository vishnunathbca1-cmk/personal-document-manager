import { z } from "zod";
import { ACCEPTED_EXTENSIONS, getFileExtension, getFileType } from "@/lib/file-types";
import { categorySchema } from "@/lib/category-schema";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(254);

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export const folderNameSchema = z
  .string()
  .trim()
  .min(1, "Folder name is required")
  .max(60, "Folder name must be 60 characters or less");

export const documentNameSchema = z
  .string()
  .trim()
  .min(1, "File name is required")
  .max(200, "File name must be 200 characters or less");

export function parseTags(input: string | string[] | null | undefined): string[] {
  const raw = Array.isArray(input) ? input : (input ?? "").split(",");
  const tags = raw
    .map((tag) => tag.trim().replace(/^#/, ""))
    .filter(Boolean)
    .map((tag) => tag.slice(0, 32));

  return Array.from(new Set(tags.map((tag) => tag.toLowerCase()))).slice(0, 8);
}

export const documentMetaSchema = z.object({
  name: documentNameSchema,
  category: categorySchema.default("OTHER"),
  description: z.string().trim().max(1000, "Description must be 1000 characters or less").optional(),
});

export interface FileValidationResult {
  ok: boolean;
  error?: string;
  extension?: string;
  fileType?: string;
  mimeType?: string;
}

export function validateUpload(file: {
  name: string;
  size: number;
  type?: string;
}, maxBytes: number): FileValidationResult {
  if (!file || typeof file.name !== "string") {
    return { ok: false, error: "No file was provided." };
  }

  if (file.size <= 0) {
    return { ok: false, error: "The selected file is empty." };
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return { ok: false, error: `File is too large. Maximum size is ${maxMb} MB.` };
  }

  const extension = getFileExtension(file.name);
  if (!extension || !ACCEPTED_EXTENSIONS.includes(extension)) {
    return {
      ok: false,
      error: "Unsupported file type. Upload a PDF, DOCX, JPG, PNG or TXT file.",
    };
  }

  const config = getFileType(file.name);
  if (!config) {
    return { ok: false, error: "Unsupported file type." };
  }

  const normalizedType = extension === "jpeg" ? "jpg" : extension;
  return { ok: true, extension, fileType: normalizedType, mimeType: config.mimeType };
}
