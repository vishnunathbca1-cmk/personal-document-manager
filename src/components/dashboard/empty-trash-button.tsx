"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { emptyTrashAction } from "@/server/actions/documents";

export function EmptyTrashButton({ count }: { count: number }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const empty = async () => {
    setPending(true);
    const result = await emptyTrashAction();
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(result.message ?? "Trash emptied");
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setOpen(true)}
        disabled={count === 0}
      >
        <Trash2 /> Empty trash
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Permanently empty trash?"
        description={
          <>
            All {count} {count === 1 ? "document" : "documents"} in Trash will be deleted from
            storage forever. This action cannot be undone.
          </>
        }
        confirmLabel="Empty trash"
        destructive
        loading={pending}
        onConfirm={empty}
      />
    </>
  );
}
