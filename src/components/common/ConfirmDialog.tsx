import Modal from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  confirmVariant?: "red" | "danger" | "indigo";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Delete",
  confirmVariant = "red",
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const confirmClass =
    confirmVariant === "indigo"
      ? "bg-primary text-primary-text shadow-sm active:shadow-none hover:bg-primary-hover"
      : "bg-danger text-white shadow-sm active:shadow-none hover:brightness-105";
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-sm bg-surface text-heading border border-border px-4 py-2 text-sm shadow-sm active:shadow-none hover:bg-black/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-sm px-4 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed ${confirmClass}`}
          >
            {loading ? "Deleting..." : confirmText}
          </button>
        </>
      }
    >
      <p className="text-sm text-muted">{message || "Are you sure? This action cannot be undone."}</p>
    </Modal>
  );
}
