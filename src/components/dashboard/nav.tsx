"use client";

import {
  Clock,
  FolderTree,
  LayoutDashboard,
  Settings,
  Shapes,
  Trash2,
  Files,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: "trash" | "documents";
}

export interface DashboardNavSection {
  label: string;
  items: DashboardNavItem[];
}

export const dashboardNav: DashboardNavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
      { label: "All documents", href: "/dashboard/documents", icon: Files, badge: "documents" },
      { label: "My folders", href: "/dashboard/folders", icon: FolderTree },
      { label: "Categories", href: "/dashboard/categories", icon: Shapes },
      { label: "Recently uploaded", href: "/dashboard/recent", icon: Clock },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Trash", href: "/dashboard/trash", icon: Trash2, badge: "trash" },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];
