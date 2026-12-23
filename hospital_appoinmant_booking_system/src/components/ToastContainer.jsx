import { useEffect, useRef } from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { useToast } from "../hooks/useContexts";

function ToastItem({ toast, onDismiss, index, total }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof el.showPopover === "function") {
      try {
        if (!el.matches(":popover-open")) {
          el.showPopover();
        }
      } catch {
        // Ignore if element is already promoted or unsupported
      }
    }
  }, []);

  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "error"
      ? AlertCircle
      : Info;

  const iconColor =
    toast.type === "success"
      ? "text-emerald-600"
      : toast.type === "error"
      ? "text-red-600"
      : "text-blue-600";

  const bottomOffset = 1 + (total - 1 - index) * 5.25;

  return (
    <div
      ref={ref}
      id={toast.id}
      popover="manual"
      style={{ bottom: `${bottomOffset}rem`, right: "1rem" }}
      className="mc-toast fixed z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl p-4 shadow-xl flex items-start gap-3"
    >
      <Icon size={20} className={`${iconColor} shrink-0 mt-0.5`} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {toast.title && <p className="font-semibold text-sm">{toast.title}</p>}
        <p className="text-sm mc-text-muted break-words">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Close notification"
        className="p-1 rounded-lg mc-text-muted hover:text-blue-600 shrink-0"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Renders active toast notifications in a labeled region and provides an aria-live fallback.
 */
function ToastContainer() {
  const { toasts, announcement, dismissToast, lastFocusedRef } = useToast();

  const handleDismiss = (id) => {
    const idx = toasts.findIndex((t) => t.id === id);
    const activeEl = document.activeElement;
    const toastEl = document.getElementById(id);
    const focusWasInside = toastEl && activeEl && toastEl.contains(activeEl);

    dismissToast(id);

    if (focusWasInside) {
      const remaining = toasts.filter((t) => t.id !== id);
      if (remaining.length > 0) {
        const nextToast = remaining[Math.min(idx, remaining.length - 1)];
        requestAnimationFrame(() => {
          document.getElementById(nextToast.id)?.querySelector("button")?.focus();
        });
      } else {
        requestAnimationFrame(() => {
          lastFocusedRef.current?.focus?.();
        });
      }
    }
  };

  return (
    <>
      <p className="visually-hidden">Screen reader notifications</p>
      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>

      <div role="region" aria-label="Notifications">
        {toasts.map((toast, idx) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            index={idx}
            total={toasts.length}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    </>
  );
}

export default ToastContainer;
