/**
 * SQLite has no native array column, so document tags are stored as a
 * comma-separated string. These helpers keep the rest of the app working with
 * plain `string[]` values.
 */
export function serializeTags(tags: string[] | null | undefined): string {
  return (tags ?? []).filter(Boolean).join(",");
}

export function deserializeTags(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
