"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { CATEGORIES } from "@/lib/categories";
import { getFolderOptions, type FlatFolder } from "@/lib/folder-tree";
import { updateDocumentAction } from "@/server/actions/documents";

interface DocumentDetailsFormProps {
  document: {
    id: string;
    name: string;
    category: string;
    description: string | null;
    tags: string[];
    folderId: string | null;
  };
  folders: FlatFolder[];
}

export function DocumentDetailsForm({ document, folders }: DocumentDetailsFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(document.name);
  const [category, setCategory] = React.useState(document.category);
  const [description, setDescription] = React.useState(document.description ?? "");
  const [tags, setTags] = React.useState(document.tags.join(", "));
  const [folderId, setFolderId] = React.useState(document.folderId ?? "none");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const folderOptions = React.useMemo(() => getFolderOptions(folders), [folders]);

  React.useEffect(() => {
    setName(document.name);
    setCategory(document.category);
    setDescription(document.description ?? "");
    setTags(document.tags.join(", "));
    setFolderId(document.folderId ?? "none");
  }, [document.name, document.category, document.description, document.tags, document.folderId]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);

    const result = await updateDocumentAction(document.id, {
      name,
      category,
      description,
      tags,
      folderId: folderId === "none" ? null : folderId,
    });

    setPending(false);

    if (!result.success) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success("Document details saved");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="doc-name">File name</Label>
        <Input
          id="doc-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={200}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="doc-category">Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger id="doc-category">
            <SelectValue />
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
        <Label htmlFor="doc-folder">Folder</Label>
        <Select value={folderId} onValueChange={setFolderId}>
          <SelectTrigger id="doc-folder">
            <SelectValue />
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

      <div className="space-y-2">
        <Label htmlFor="doc-description">Description</Label>
        <Textarea
          id="doc-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add a note about this document…"
          maxLength={1000}
          rows={3}
        />
        <p className="text-right text-[10.5px] text-muted-foreground">
          {description.length}/1000
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="doc-tags">Tags</Label>
        <Input
          id="doc-tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="financial, 2026, important"
        />
        <p className="text-[10.5px] text-muted-foreground">
          Separate tags with commas. Up to 8 tags.
        </p>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Check /> Save changes
          </>
        )}
      </Button>
    </form>
  );
}
