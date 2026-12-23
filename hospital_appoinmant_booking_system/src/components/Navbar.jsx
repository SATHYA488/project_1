import { Link, NavLink } from "react-router-dom";
import {
  Stethoscope,
  Menu,
  X,
  UserRound,
  Sun,
  Moon,
  Monitor,
  CalendarCheck,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { useId, useState } from "react";
import { useAuth, useBookings, useTheme } from "../hooks/useContexts";

/**
 * Primary navigation bar with responsive menu, appointment badge, user session link,
 * and a progressive-disclosure display preferences popover.
 */
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { appointments } = useBookings();
  const { preference, systemScheme, resolvedScheme, setPreference } = useTheme();
  const mobileMenuId = useId();
  const prefsId = useId();

  const confirmedCount = appointments.filter((a) => a.status === "Confirmed").length;

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors px-2 py-1 rounded-lg ${
      isActive
        ? "text-blue-600 bg-blue-500/10"
        : "mc-text-muted hover:text-blue-600"
    }`;

  const themeOptions = [
    { value: "system", label: `System (${systemScheme})`, icon: <Monitor size={16} aria-hidden="true" /> },
    { value: "light", label: "Light", icon: <Sun size={16} aria-hidden="true" /> },
    { value: "dark", label: "Dark", icon: <Moon size={16} aria-hidden="true" /> },
  ];

  return (
    <header className="mc-card border-x-0 border-t-0 sticky top-0 z-40 backdrop-blur-md">
      <nav aria-label="Main navigation" className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="p-2 rounded-xl bg-blue-600 text-white">
            <Stethoscope size={22} aria-hidden="true" />
          </span>
          <span className="text-xl sm:text-2xl font-bold tracking-tight">
            Medi<span className="text-blue-600">Care</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/doctors" className={linkClass}>
            Doctors
          </NavLink>
          <NavLink to="/dashboard" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              My Appointments
              {confirmedCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-bold rounded-full bg-blue-600 text-white">
                  {confirmedCount}
                </span>
              )}
            </span>
          </NavLink>
          <NavLink to="/doctor-portal" className={linkClass}>
            Doctor Portal
          </NavLink>
          <NavLink to="/admin" className={linkClass}>
            Admin Portals
          </NavLink>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setPrefsOpen((v) => !v)}
              aria-expanded={prefsOpen}
              aria-controls={prefsId}
              aria-label="Display theme preferences"
              className="mc-card p-2.5 rounded-xl hover:border-blue-500 transition inline-flex items-center gap-1.5 text-sm font-medium"
            >
              {resolvedScheme === "dark" ? (
                <Moon size={18} aria-hidden="true" />
              ) : (
                <Sun size={18} aria-hidden="true" />
              )}
              <SlidersHorizontal size={14} className="mc-text-muted" aria-hidden="true" />
            </button>

            {prefsOpen && (
              <div
                id={prefsId}
                role="region"
                aria-label="Theme settings"
                className="mc-card absolute right-0 mt-2 w-56 rounded-2xl shadow-xl p-2 z-50"
              >
                <p className="text-xs font-semibold uppercase tracking-wider mc-text-muted px-3 py-1.5">
                  Appearance
                </p>
                <div className="flex flex-col gap-1" role="radiogroup" aria-label="Color theme">
                  {themeOptions.map(({ value, label, icon }) => {
                    const selected = preference === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setPreference(value);
                          setPrefsOpen(false);
                        }}
                        className={`flex items-center justify-between w-full px-3 py-2 rounded-xl text-sm font-medium transition ${
                          selected
                            ? "bg-blue-600 text-white"
                            : "hover:bg-blue-500/10"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {icon}
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="mc-subtle px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition"
              >
                <UserRound size={16} className="text-blue-600" aria-hidden="true" />
                <span className="max-w-28 truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="mc-card p-2.5 rounded-xl mc-text-muted hover:text-red-600 transition"
              >
                <LogOut size={18} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="mc-card px-4 py-2.5 rounded-xl text-sm font-semibold hover:border-blue-500 transition"
            >
              Sign In
            </Link>
          )}

          <Link
            to="/doctors"
            className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition inline-flex items-center gap-2"
          >
            <CalendarCheck size={17} aria-hidden="true" />
            Book Appointment
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setPreference(resolvedScheme === "dark" ? "light" : "dark")
            }
            aria-label={`Switch to ${resolvedScheme === "dark" ? "light" : "dark"} theme`}
            className="mc-card p-2.5 rounded-xl"
          >
            {resolvedScheme === "dark" ? (
              <Sun size={18} aria-hidden="true" />
            ) : (
              <Moon size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="mc-card p-2.5 rounded-xl"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls={mobileMenuId}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id={mobileMenuId}
          className="lg:hidden mc-card border-x-0 border-b-0 px-5 py-4 flex flex-col gap-3"
        >
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/doctors" className={linkClass} onClick={() => setMenuOpen(false)}>
            Doctors
          </NavLink>
          <NavLink to="/dashboard" className={linkClass} onClick={() => setMenuOpen(false)}>
            My Appointments ({confirmedCount})
          </NavLink>
          <NavLink to="/doctor-portal" className={linkClass} onClick={() => setMenuOpen(false)}>
            Doctor Portal
          </NavLink>
          <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
            Admin Portals
          </NavLink>
          {user ? (
            <button
              type="button"
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
              className="text-left text-sm font-semibold text-red-600 px-2 py-1"
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
              Sign In
            </NavLink>
          )}
          <Link
            to="/doctors"
            onClick={() => setMenuOpen(false)}
            className="mt-1 bg-blue-600 text-white px-4 py-3 rounded-xl text-sm font-semibold text-center hover:bg-blue-700"
          >
            Book Appointment
          </Link>
        </div>
      )}
    </header>
  );
}

export default Navbar;
