import { useContext } from "react";
import {
  AuthContext,
  BookingContext,
  DoctorsContext,
  ThemeContext,
  ToastContext,
} from "../context/contextRegistry";

function useRequiredContext(context, name) {
  const ctx = useContext(context);
  if (!ctx) {
    throw new Error(`${name} must be used inside its matching Provider`);
  }
  return ctx;
}

/**
 * Accesses current patient session and profile helpers.
 */
export function useAuth() {
  return useRequiredContext(AuthContext, "useAuth");
}

/**
 * Accesses shared appointment booking state and actions.
 */
export function useBookings() {
  return useRequiredContext(BookingContext, "useBookings");
}

/**
 * Accesses shared doctor catalog state and admin mutations.
 */
export function useDoctorsCatalog() {
  return useRequiredContext(DoctorsContext, "useDoctorsCatalog");
}

/**
 * Accesses current color scheme state and override setters.
 */
export function useTheme() {
  return useRequiredContext(ThemeContext, "useTheme");
}

/**
 * Accesses toast notification triggers and active queue.
 */
export function useToast() {
  return useRequiredContext(ToastContext, "useToast");
}
