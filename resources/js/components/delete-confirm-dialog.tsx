import { AlertTriangle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    itemName?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    loading?: boolean;
    warningNote?: string;
};

export function DeleteConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    itemName,
    confirmText = 'Delete',
    cancelText = 'Cancel',
    onConfirm,
    loading = false,
    warningNote,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader className="gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                        <Trash2 className="h-5 w-5" />
                    </div>
                    <DialogTitle className="text-lg font-bold">
                        {title}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                {itemName && (
                    <div className="rounded-lg border bg-muted/40 p-3 text-xs sm:text-sm">
                        <span className="mb-0.5 block text-xs font-medium text-muted-foreground">
                            Selected Item:
                        </span>
                        <span className="font-semibold break-words text-foreground">
                            {itemName}
                        </span>
                    </div>
                )}

                {warningNote && (
                    <div className="flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive dark:text-red-400">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span className="leading-snug">{warningNote}</span>
                    </div>
                )}

                <DialogFooter className="gap-2 pt-3 sm:gap-3">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading}
                        >
                            {cancelText}
                        </Button>
                    </DialogClose>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={loading}
                        className="gap-1.5"
                    >
                        {loading ? <Spinner /> : <Trash2 className="h-4 w-4" />}
                        {loading ? 'Deleting...' : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
