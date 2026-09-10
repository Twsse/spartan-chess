type ConfirmDialogProps = {
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Centered modal for confirming a destructive action, e.g. resigning a game in progress. */
export function ConfirmDialog({
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-lg border border-panel-border bg-panel p-5 text-center shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-4 text-base font-medium text-foreground">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-full border border-panel-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-full bg-danger px-4 py-2 text-sm font-semibold text-danger-contrast transition-colors hover:bg-danger-dark"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
