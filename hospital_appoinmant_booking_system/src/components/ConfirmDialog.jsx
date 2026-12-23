import { useEffect, useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";

/**
 * Accessible native modal confirmation dialog using showModal() and form[method="dialog"].
 */
function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Keep Appointment",
  destructive = true,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      const action = dialog.returnValue;
      dialog.returnValue = "";
      if (action === "confirm") {
        onConfirm?.();
      } else {
        onCancel?.();
      }
    };

    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without closedby="any"
    let cleanupOutside = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close("cancel");
        }
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupOutside();
    };
  }, [onCancel, onConfirm]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="rounded-2xl p-6 max-w-md w-[calc(100%-2rem)] shadow-2xl"
    >
      <div className="flex items-start gap-3.5">
        <span
          className={`p-2.5 rounded-xl shrink-0 ${
            destructive
              ? "bg-red-500/10 text-red-600"
              : "bg-blue-500/10 text-blue-600"
          }`}
        >
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <div>
          <h1 id={titleId} className="text-lg font-bold">
            {title}
          </h1>
          <p id={descId} className="text-sm mc-text-muted mt-1.5 leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      <form method="dialog" className="mt-6 flex justify-end gap-3">
        <button
          type="submit"
          value="cancel"
          autoFocus
          className="mc-card px-4 py-2.5 rounded-xl text-sm font-semibold hover:border-blue-500 transition"
        >
          {cancelLabel}
        </button>
        <button
          type="submit"
          value="confirm"
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition ${
            destructive
              ? "bg-red-600 hover:bg-red-700"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {confirmLabel}
        </button>
      </form>
    </dialog>
  );
}

export default ConfirmDialog;
