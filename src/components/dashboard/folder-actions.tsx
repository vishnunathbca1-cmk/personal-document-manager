"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { deleteFolderAction, renameFolderAction } from "@/server/actions/documents";

export function FolderActions({
  id,
  name,
  redirectOnDelete,
}: {
  id: string;
  name: string;
  redirectOnDelete?: string;
}) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [newName, setNewName] = React.useState(name);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => setNewName(name), [name]);

  const rename = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newName.trim() || newName.trim() === name) return;

    setPending(true);
    const result = await renameFolderAction(id, newName.trim());
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Folder renamed");
    setRenameOpen(false);
    router.refresh();
  };

  const remove = async () => {
    setPending(true);
    const result = await deleteFolderAction(id);
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(result.message ?? "Folder deleted");
    setConfirmOpen(false);
    if (redirectOnDelete) {
      router.push(redirectOnDelete);
    }
    router.refresh();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for folder ${name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setRenameOpen(true);
            }}
          >
            <Pencil /> Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
            onSelect={(event) => {
              event.preventDefault();
              setConfirmOpen(true);
            }}
          >
            <Trash2 className="!text-destructive" /> Delete folder
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Rename folder</DialogTitle>
            <DialogDescription>Give this folder a clearer name.</DialogDescription>
          </DialogHeader>
          <form onSubmit={rename} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`folder-rename-${id}`}>Folder name</Label>
              <Input
                id={`folder-rename-${id}`}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                maxLength={60}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={pending}
                disabled={!newName.trim() || newName.trim() === name}
              >
                Save name
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this folder?"
        description={
          <>
            <strong>{name}</strong> and all nested folders will be deleted. Any documents inside
            will be moved to Trash, where you can restore them.
          </>
        }
        confirmLabel="Delete folder"
        destructive
        loading={pending}
        onConfirm={remove}
      />
    </>
  );
}
