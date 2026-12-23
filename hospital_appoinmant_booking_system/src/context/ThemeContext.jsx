import { useCallback, useEffect, useState } from "react";
import { ThemeContext } from "./contextRegistry";

const THEME_STORAGE_KEY = "color-scheme";

function getSystemScheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredPreference() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function syncMetaElement(preference) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = preference === "system" ? "light dark" : preference;
  }
}

/**
 * Synchronizes user color scheme overrides ("system", "light", "dark") with <meta name="color-scheme">.
 */
export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(readStoredPreference);
  const [systemScheme, setSystemScheme] = useState(getSystemScheme);

  const applyPreference = useCallback((next) => {
    setPreferenceState(next);
    syncMetaElement(next);
    try {
      if (next === "system") {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage failures while keeping DOM synced
    }
  }, []);

  const toggleQuickTheme = useCallback(() => {
    const currentRendered = preference === "system" ? systemScheme : preference;
    const target = currentRendered === "dark" ? "light" : "dark";
    applyPreference(target === systemScheme ? "system" : target);
  }, [applyPreference, preference, systemScheme]);

  // Listen to OS preference changes without discarding explicit stored overrides
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => {
      setSystemScheme(event.matches ? "dark" : "light");
    };
    const handleStorage = (event) => {
      if (event.key === THEME_STORAGE_KEY) {
        const next = event.newValue === "light" || event.newValue === "dark" ? event.newValue : "system";
        setPreferenceState(next);
        syncMetaElement(next);
      }
    };
    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const resolvedScheme = preference === "system" ? systemScheme : preference;

  return (
    <ThemeContext.Provider
      value={{
        preference,
        systemScheme,
        resolvedScheme,
        setPreference: applyPreference,
        toggleQuickTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
