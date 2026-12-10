"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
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
import {
  deleteDocumentAction,
  renameDocumentAction,
  restoreDocumentAction,
  trashDocumentAction,
} from "@/server/actions/documents";

interface DocumentActionsProps {
  id: string;
  name: string;
  isTrashed?: boolean;
  redirectOnDelete?: string;
  align?: "start" | "end";
}

export function DocumentActions({
  id,
  name,
  isTrashed = false,
  redirectOnDelete,
  align = "end",
}: DocumentActionsProps) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [newName, setNewName] = React.useState(name);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => setNewName(name), [name]);

  const run = (
    action: () => Promise<{ success: boolean; error?: string; message?: string }>,
    options?: { onSuccess?: () => void },
  ) => {
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        toast.success(result.message ?? "Done");
        setConfirmOpen(false);
        setRenameOpen(false);
        options?.onSuccess?.();
        router.refresh();
      } else {
        toast.error(result.error ?? "Something went wrong.");
      }
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-48">
          {isTrashed ? (
            <>
              <DropdownMenuItem
                onSelect={() => run(() => restoreDocumentAction(id))}
                disabled={pending}
              >
                <RotateCcw /> Restore
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onSelect={(event) => {
                  event.preventDefault();
                  setConfirmOpen(true);
                }}
              >
                <Trash2 className="!text-destructive" /> Delete permanently
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/documents/${id}`}>
                  <Eye /> View details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href={`/api/documents/${id}/file?download=1`}>
                  <Download /> Download
                </a>
              </DropdownMenuItem>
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
                <Trash2 className="!text-destructive" /> Move to trash
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Rename document</DialogTitle>
            <DialogDescription>
              Choose a new file name. The file type extension is preserved automatically.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!newName.trim() || newName.trim() === name) return;
              run(() => renameDocumentAction(id, newName.trim()));
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor={`rename-${id}`}>File name</Label>
              <Input
                id={`rename-${id}`}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                maxLength={200}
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
                disabled={pending || !newName.trim() || newName.trim() === name}
              >
                {pending ? "Saving…" : "Save name"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isTrashed ? "Delete permanently?" : "Move to trash?"}
        description={
          isTrashed ? (
            <>
              <strong>{name}</strong> will be permanently deleted from storage. This can&apos;t be
              undone.
            </>
          ) : (
            <>
              <strong>{name}</strong> will be moved to Trash. You can restore it later or delete it
              permanently.
            </>
          )
        }
        confirmLabel={isTrashed ? "Delete permanently" : "Move to trash"}
        destructive
        loading={pending}
        onConfirm={() =>
          run(
            () => (isTrashed ? deleteDocumentAction(id) : trashDocumentAction(id)),
            {
              onSuccess: () => {
                if (isTrashed && redirectOnDelete) router.push(redirectOnDelete);
              },
            },
          )
        }
      />
    </>
  );
}
