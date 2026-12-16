import { type ReactNode, useState } from "react";
import {
    Button,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "./primitives";

export function ConfirmDialog({
    trigger,
    open: openProp,
    onOpenChange,
    title,
    description,
    confirmLabel,
    destructive,
    blocked = null,
    children,
    onConfirm,
}: {
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    blocked?: string | null;
    children?: ReactNode;
    onConfirm: () => Promise<unknown> | unknown;
}) {
    const [innerOpen, setInnerOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const open = openProp ?? innerOpen;
    const setOpen = (next: boolean) => {
        if (openProp === undefined) {
            setInnerOpen(next);
        }
        onOpenChange?.(next);
    };
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {trigger !== undefined && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {children}
                {blocked && (
                    <p
                        role="alert"
                        className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-foreground"
                    >
                        {blocked}
                    </p>
                )}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                        variant={destructive ? "destructive" : "default"}
                        disabled={blocked !== null}
                        loading={busy}
                        onClick={async () => {
                            setBusy(true);
                            try {
                                await onConfirm();
                                setOpen(false);
                            } finally {
                                setBusy(false);
                            }
                        }}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
