import { useCallback, useEffect, useRef, useState } from "react";
import { ToastContext } from "./contextRegistry";

/**
 * Provides non-intrusive toast notifications with accessible screen-reader announcements.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [history, setHistory] = useState([]);
  const [announcement, setAnnouncement] = useState("");
  const lastFocusedRef = useRef(null);

  useEffect(() => {
    if (typeof HTMLElement !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
      // Progressive enhancement note: native Popover API is supported in Baseline 2025 browsers.
      // Visual fallback styles in index.css keep notifications visible when popover is unavailable.
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, { type = "info", title = "", duration = 5000 } = {}) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (typeof document !== "undefined") {
      lastFocusedRef.current = document.activeElement;
    }

    const entry = { id, message, type, title, createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setToasts((prev) => [...prev, entry]);
    setHistory((prev) => [entry, ...prev].slice(0, 12));

    const spoken = title ? `${title}. ${message}` : message;
    if (typeof document !== "undefined" && typeof document.ariaNotify === "function") {
      document.ariaNotify(spoken);
    } else {
      setAnnouncement("");
      setTimeout(() => setAnnouncement(spoken), 20);
    }

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => {
          const target = prev.find((t) => t.id === id);
          if (!target) return prev;
          const active = document.activeElement;
          const toastEl = document.getElementById(id);
          if (toastEl && active && toastEl.contains(active)) {
            return prev;
          }
          return prev.filter((t) => t.id !== id);
        });
      }, duration);
    }

    return id;
  }, []);

  return (
    <ToastContext.Provider
      value={{
        toasts,
        history,
        announcement,
        lastFocusedRef,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </ToastContext.Provider>
  );
}
