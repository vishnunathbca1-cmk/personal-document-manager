import {
  Folder,
  GraduationCap,
  HeartPulse,
  IdCard,
  Landmark,
  type LucideIcon,
  User,
} from "lucide-react";

export type CategoryValue =
  | "PERSONAL"
  | "EDUCATION"
  | "FINANCIAL"
  | "IDENTITY"
  | "MEDICAL"
  | "OTHER";

export interface CategoryConfig {
  value: CategoryValue;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Badge classes */
  badge: string;
  /** Solid icon bubble classes */
  bubble: string;
  /** Subtle tile background */
  tint: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    value: "PERSONAL",
    label: "Personal",
    description: "Everyday records, letters and notes",
    icon: User,
    badge:
      "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20",
    bubble: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
    tint: "from-sky-500/10 to-cyan-500/5",
  },
  {
    value: "EDUCATION",
    label: "Education",
    description: "Certificates, transcripts and coursework",
    icon: GraduationCap,
    badge:
      "bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
    bubble: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    tint: "from-violet-500/10 to-fuchsia-500/5",
  },
  {
    value: "FINANCIAL",
    label: "Financial",
    description: "Invoices, statements and tax documents",
    icon: Landmark,
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    bubble: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    tint: "from-emerald-500/10 to-teal-500/5",
  },
  {
    value: "IDENTITY",
    label: "Identity",
    description: "Passports, licences and ID cards",
    icon: IdCard,
    badge:
      "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    bubble: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    tint: "from-amber-500/10 to-orange-500/5",
  },
  {
    value: "MEDICAL",
    label: "Medical",
    description: "Reports, prescriptions and health records",
    icon: HeartPulse,
    badge:
      "bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20",
    bubble: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
    tint: "from-rose-500/10 to-pink-500/5",
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Anything that doesn't fit elsewhere",
    icon: Folder,
    badge:
      "bg-slate-100 text-slate-700 border-slate-200/70 dark:bg-slate-500/10 dark:text-slate-300 dark:border-slate-500/20",
    bubble: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
    tint: "from-slate-500/10 to-slate-400/5",
  },
];

export const CATEGORY_VALUES = CATEGORIES.map((category) => category.value);

export function getCategory(value: string): CategoryConfig {
  return CATEGORIES.find((category) => category.value === value) ?? CATEGORIES[CATEGORIES.length - 1];
}
