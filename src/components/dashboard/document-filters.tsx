"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/lib/categories";
import { FILE_TYPES } from "@/lib/file-types";

interface DocumentFiltersProps {
  pathname: string;
  q?: string;
  category?: string;
  fileType?: string;
  total: number;
}

export function DocumentFilters({ pathname, q, category, fileType, total }: DocumentFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState(q ?? "");
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => setSearch(q ?? ""), [q]);

  const apply = (changes: { q?: string; category?: string; fileType?: string }) => {
    const params = new URLSearchParams();
    const next = {
      q: changes.q !== undefined ? changes.q : q,
      category: changes.category !== undefined ? changes.category : category,
      fileType: changes.fileType !== undefined ? changes.fileType : fileType,
    };

    if (next.q?.trim()) params.set("q", next.q.trim());
    if (next.category && next.category !== "all") params.set("category", next.category);
    if (next.fileType && next.fileType !== "all") params.set("fileType", next.fileType);

    const queryString = params.toString();
    startTransition(() => {
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    });
  };

  const hasFilters = Boolean(q || category || fileType);

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply({ q: search });
        }}
        className="relative w-full lg:max-w-sm"
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search by file name, description or tag…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-10 bg-background pl-10 pr-20"
          aria-label="Search documents"
        />
        <Button
          type="submit"
          size="xs"
          variant="subtle"
          className="absolute right-1.5 top-1/2 -translate-y-1/2"
          loading={isPending}
        >
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden items-center gap-1.5 pr-1 text-xs text-muted-foreground sm:flex">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {total} {total === 1 ? "document" : "documents"}
        </div>

        <Select
          value={category ?? "all"}
          onValueChange={(value) => apply({ category: value })}
        >
          <SelectTrigger className="h-9 w-[150px] bg-background text-[13px]">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={fileType ?? "all"}
          onValueChange={(value) => apply({ fileType: value })}
        >
          <SelectTrigger className="h-9 w-[140px] bg-background text-[13px]">
            <SelectValue placeholder="All file types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All file types</SelectItem>
            {FILE_TYPES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9 text-muted-foreground"
            onClick={() => {
              setSearch("");
              startTransition(() => router.push(pathname));
            }}
          >
            <X /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
