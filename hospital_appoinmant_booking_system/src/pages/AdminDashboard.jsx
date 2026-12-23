import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  PlusCircle,
  Users,
  Building2,
  CalendarCheck,
  AlertCircle,
  Trash2,
  CheckCircle2,
  PauseCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  LogOut,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Lock,
  Unlock,
  MapPin,
} from "lucide-react";
import { CHENNAI_HOSPITALS, DEPARTMENTS } from "../data/doctors";
import { useAuth, useBookings, useDoctorsCatalog, useToast } from "../hooks/useContexts";
import ConfirmDialog from "../components/ConfirmDialog";
import { syncFormValidationAria } from "../utils/formAria";

function AdminPortalSelector({ doctors, adminSessions }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div>
        <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
          Hospital Administration · Chennai
        </p>
        <h1 className="text-3xl font-bold mt-1">Select Hospital Admin Portal</h1>
        <p className="mc-text-muted mt-1.5 max-w-2xl">
          Each Chennai hospital has its own dedicated Admin Portal with separate credentials to manage its doctors, Active / On Leave statuses, and bookings.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        {CHENNAI_HOSPITALS.map((hospital) => {
          const hospitalDocs = doctors.filter(
            (d) => d.hospitalName === hospital.name
          );
          const activeCount = hospitalDocs.filter((d) => d.available).length;
          const isSignedIn = Boolean(adminSessions?.[hospital.id]);

          return (
            <article
              key={hospital.id}
              className="mc-card rounded-3xl p-6 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="p-3 rounded-2xl mc-subtle text-blue-600">
                    <Building2 size={22} aria-hidden="true" />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                      isSignedIn
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "mc-muted mc-text-muted"
                    }`}
                  >
                    {isSignedIn ? (
                      <>
                        <Unlock size={12} aria-hidden="true" /> Signed In
                      </>
                    ) : (
                      <>
                        <Lock size={12} aria-hidden="true" /> Login Required
                      </>
                    )}
                  </span>
                </div>

                <h2 className="text-xl font-bold mt-4">{hospital.name}</h2>
                <p className="text-sm font-semibold text-blue-600 flex items-center gap-1.5 mt-1">
                  <MapPin size={14} aria-hidden="true" />
                  {hospital.area}
                </p>
                <p className="text-xs mc-text-muted mt-2">{hospital.address}</p>

                <div className="grid grid-cols-2 gap-3 mt-5">
                  <div className="mc-subtle rounded-xl p-3">
                    <p className="text-[11px] mc-text-muted font-semibold uppercase">
                      Specialists
                    </p>
                    <p className="text-lg font-bold mt-0.5">{hospitalDocs.length}</p>
                  </div>
                  <div className="mc-subtle rounded-xl p-3">
                    <p className="text-[11px] mc-text-muted font-semibold uppercase">
                      Active
                    </p>
                    <p className="text-lg font-bold text-emerald-600 mt-0.5">
                      {activeCount}
                    </p>
                  </div>
                </div>

                <div className="mc-subtle rounded-xl p-3 mt-4 text-xs border border-slate-500/15">
                  <p className="font-semibold text-blue-600">Demo Admin Login</p>
                  <p className="mc-text-muted mt-0.5">
                    Username: <code>{hospital.adminUsername}</code> · Password:{" "}
                    <code>{hospital.adminPassword}</code>
                  </p>
                </div>
              </div>

              <Link
                to={`/admin/${hospital.id}`}
                className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition inline-flex items-center justify-center gap-2"
              >
                {isSignedIn ? `Open ${hospital.name}` : `Sign In to ${hospital.name}`}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function AdminLoginGate({ hospital, onLoginSuccess }) {
  const { adminLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const loginFormRef = useRef(null);
  const usernameInputRef = useRef(null);

  useEffect(() => {
    setUsername("");
    setPassword("");
    setAuthError("");
    usernameInputRef.current?.focus();
    return syncFormValidationAria(loginFormRef.current);
  }, [hospital.id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loginFormRef.current && !loginFormRef.current.checkValidity()) {
      loginFormRef.current.querySelector(":invalid")?.focus();
      return;
    }
    const result = adminLogin(hospital.id, username, password);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }
    setAuthError("");
    onLoginSuccess?.();
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold mc-text-muted hover:text-blue-600 mb-4"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All Chennai Hospital Admin Portals
        </Link>

        <div className="mc-card rounded-3xl p-7 sm:p-8 shadow-sm">
          <div className="flex justify-center text-blue-600">
            <span className="p-3.5 rounded-2xl mc-subtle">
              <ShieldCheck size={34} aria-hidden="true" />
            </span>
          </div>

          <p className="text-center text-xs font-bold uppercase tracking-wider text-blue-600 mt-4">
            {hospital.area}
          </p>
          <h1 className="text-2xl font-bold text-center mt-1">
            {hospital.name} Admin
          </h1>
          <p className="text-center mc-text-muted text-sm mt-1.5">
            Sign in to manage {hospital.name} doctors and schedules.
          </p>

          <form
            ref={loginFormRef}
            noValidate
            onSubmit={handleSubmit}
            className="mt-6 space-y-4"
          >
            <div className="mc-field">
              <label htmlFor={`admin-username-${hospital.id}`} className="block text-sm font-semibold mb-1.5">
                Admin Username
              </label>
              <input
                ref={usernameInputRef}
                id={`admin-username-${hospital.id}`}
                name="username"
                type="text"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                data-error={`admin-username-error-${hospital.id}`}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setAuthError("");
                }}
                placeholder={hospital.adminUsername}
                className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
              />
              <p id={`admin-username-error-${hospital.id}`} className="mc-error-msg">
                <AlertCircle size={14} aria-hidden="true" />
                Please enter the admin username for {hospital.name}.
              </p>
            </div>

            <div className="mc-field">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor={`admin-password-${hospital.id}`} className="text-sm font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-describedby={`admin-pw-warning-${hospital.id}`}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  {showPassword ? (
                    <>
                      <EyeOff size={14} aria-hidden="true" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye size={14} aria-hidden="true" /> Show
                    </>
                  )}
                </button>
              </div>
              <span id={`admin-pw-warning-${hospital.id}`} className="visually-hidden">
                Warning: showing the password displays characters on screen.
              </span>
              <input
                id={`admin-password-${hospital.id}`}
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                data-error={`admin-password-error-${hospital.id}`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAuthError("");
                }}
                placeholder="Enter admin password"
                className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
              />
              <p id={`admin-password-error-${hospital.id}`} className="mc-error-msg">
                <AlertCircle size={14} aria-hidden="true" />
                Please enter the admin password.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-500/10 text-red-600 text-xs font-semibold flex items-center gap-2"
              >
                <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              Sign In to {hospital.name}
            </button>
          </form>

          <div className="mc-subtle rounded-2xl p-4 mt-6 text-xs space-y-2 border border-slate-500/15">
            <p className="font-bold flex items-center gap-1.5 text-blue-600">
              <KeyRound size={14} aria-hidden="true" />
              Demo Credentials ({hospital.name})
            </p>
            <p className="mc-text-muted">
              Username: <code className="font-bold">{hospital.adminUsername}</code> · Password:{" "}
              <code className="font-bold">{hospital.adminPassword}</code>
            </p>
            <button
              type="button"
              onClick={() => {
                setUsername(hospital.adminUsername);
                setPassword(hospital.adminPassword);
                setAuthError("");
              }}
              className="text-blue-600 font-semibold hover:underline"
            >
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Per-hospital administration console managing doctor status (Active / On Leave),
 * doctor removal, and onboarding specialists for the selected Chennai hospital.
 */
function AdminDashboard() {
  const { hospitalId } = useParams();
  const { adminSessions, adminLogout } = useAuth();
  const { doctors, addDoctor, toggleAvailability, removeDoctor } = useDoctorsCatalog();
  const { appointments } = useBookings();
  const { showToast } = useToast();

  const hospital = useMemo(
    () => CHENNAI_HOSPITALS.find((h) => h.id === hospitalId) || null,
    [hospitalId]
  );

  const [statusFilter, setStatusFilter] = useState("all");
  const [removeTarget, setRemoveTarget] = useState(null);

  const [form, setForm] = useState({
    name: "",
    specialization: "Cardiologist",
    qualification: "",
    experience: "6",
    fee: "700",
    hospitalWing: "Block A — Specialist Clinic",
    available: true,
    about: "",
  });

  const formRef = useRef(null);
  const nameId = useId();
  const specId = useId();
  const qualId = useId();
  const wingId = useId();
  const expId = useId();
  const feeId = useId();
  const initStatusId = useId();
  const filterStatusId = useId();

  const activeSession = hospital ? adminSessions?.[hospital.id] : null;

  useEffect(() => {
    if (activeSession) {
      return syncFormValidationAria(formRef.current);
    }
  }, [activeSession]);

  const hospitalDoctors = useMemo(() => {
    if (!hospital) return [];
    return doctors.filter((doc) => doc.hospitalName === hospital.name);
  }, [doctors, hospital]);

  const hospitalBookingsCount = useMemo(() => {
    if (!hospital) return 0;
    const doctorIds = new Set(hospitalDoctors.map((d) => d.id));
    return appointments.filter(
      (apt) =>
        apt.hospitalName === hospital.name || doctorIds.has(apt.doctorId)
    ).length;
  }, [appointments, hospital, hospitalDoctors]);

  const visibleDoctors = useMemo(() => {
    return hospitalDoctors.filter((doc) => {
      return (
        statusFilter === "all" ||
        (statusFilter === "active" && doc.available) ||
        (statusFilter === "leave" && !doc.available)
      );
    });
  }, [hospitalDoctors, statusFilter]);

  const handleAddDoctor = (e) => {
    e.preventDefault();
    if (!hospital) return;
    if (formRef.current && !formRef.current.checkValidity()) {
      formRef.current.querySelector(":invalid")?.focus();
      return;
    }

    const matchedDept = DEPARTMENTS.find(
      (d) => d.specialization === form.specialization
    );
    addDoctor({
      ...form,
      hospitalName: hospital.name,
      location: hospital.area,
      department: matchedDept?.name || form.specialization,
    });
    showToast(`${form.name.trim()} added to ${hospital.name}.`, {
      type: "success",
      title: "Doctor Onboarded",
    });
    setForm({
      name: "",
      specialization: "Cardiologist",
      qualification: "",
      experience: "6",
      fee: "700",
      hospitalWing: "Block A — Specialist Clinic",
      available: true,
      about: "",
    });
  };

  const handleConfirmRemove = useCallback(() => {
    if (!removeTarget) return;
    removeDoctor(removeTarget.id);
    showToast(
      `Removed ${removeTarget.name} from ${removeTarget.hospitalName}.`,
      { type: "info", title: "Doctor Removed" }
    );
    setRemoveTarget(null);
  }, [removeDoctor, removeTarget, showToast]);

  if (!hospitalId) {
    return <AdminPortalSelector doctors={doctors} adminSessions={adminSessions} />;
  }

  if (!hospital) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Hospital Admin Portal Not Found</h1>
        <p className="mc-text-muted mt-2">
          Select one of the Chennai partner hospitals to access its admin console.
        </p>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 mt-6 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          View Hospital Admin Portals
        </Link>
      </div>
    );
  }

  if (!activeSession) {
    return (
      <AdminLoginGate
        hospital={hospital}
        onLoginSuccess={() =>
          showToast(`Signed in to ${hospital.name} Admin Console.`, {
            type: "success",
            title: "Admin Access Granted",
          })
        }
      />
    );
  }

  const activeDoctorsCount = hospitalDoctors.filter((d) => d.available).length;
  const leaveDoctorsCount = hospitalDoctors.length - activeDoctorsCount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold mc-text-muted hover:text-blue-600 mb-5"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Switch Hospital Admin Portal
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
            {hospital.area} · Hospital Administration
          </p>
          <h1 className="text-3xl font-bold mt-1">{hospital.name} Admin Console</h1>
          <p className="mc-text-muted mt-1 text-sm">{hospital.address}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="mc-subtle px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-600">
            Admin: {activeSession.username}
          </span>
          <button
            type="button"
            onClick={() => {
              adminLogout(hospital.id);
              showToast(`Signed out of ${hospital.name} Admin Portal.`, {
                type: "info",
                title: "Signed Out",
              });
            }}
            className="mc-card px-4 py-2 rounded-xl text-sm font-semibold text-red-600 hover:border-red-500 transition inline-flex items-center gap-1.5"
          >
            <LogOut size={16} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <div className="mc-card rounded-2xl p-5 flex items-center gap-4">
          <span className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
            <Users size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase mc-text-muted">Active Doctors</p>
            <p className="text-2xl font-bold text-emerald-600">{activeDoctorsCount}</p>
          </div>
        </div>
        <div className="mc-card rounded-2xl p-5 flex items-center gap-4">
          <span className="p-3 rounded-xl bg-amber-500/10 text-amber-600">
            <PauseCircle size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase mc-text-muted">On Leave</p>
            <p className="text-2xl font-bold text-amber-600">{leaveDoctorsCount}</p>
          </div>
        </div>
        <div className="mc-card rounded-2xl p-5 flex items-center gap-4">
          <span className="p-3 rounded-xl mc-subtle text-indigo-600">
            <Building2 size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase mc-text-muted">Total Doctors</p>
            <p className="text-2xl font-bold">{hospitalDoctors.length}</p>
          </div>
        </div>
        <div className="mc-card rounded-2xl p-5 flex items-center gap-4">
          <span className="p-3 rounded-xl mc-subtle text-blue-600">
            <CalendarCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase mc-text-muted">Hospital Bookings</p>
            <p className="text-2xl font-bold">{hospitalBookingsCount}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 mt-8 items-start">
        <section className="lg:col-span-5 mc-card rounded-3xl p-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <PlusCircle size={20} className="text-blue-600" aria-hidden="true" />
            Add Specialist to {hospital.name}
          </h2>
          <form
            ref={formRef}
            noValidate
            onSubmit={handleAddDoctor}
            className="mt-5 space-y-4"
          >
            <div className="mc-field">
              <label htmlFor={nameId} className="block text-sm font-semibold mb-1">
                Doctor Name
              </label>
              <input
                id={nameId}
                type="text"
                required
                minLength={3}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Dr. Neha Kulkarni"
                className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
              />
              <p className="mc-error-msg">
                <AlertCircle size={14} aria-hidden="true" />
                Enter the doctor&apos;s full name.
              </p>
            </div>

            <div>
              <label htmlFor={specId} className="block text-sm font-semibold mb-1">
                Specialization
              </label>
              <select
                id={specId}
                value={form.specialization}
                onChange={(e) =>
                  setForm((p) => ({ ...p, specialization: e.target.value }))
                }
                className="mc-input w-full rounded-xl px-4 py-2.5"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.specialization} value={dept.specialization}>
                    {dept.specialization} ({dept.name})
                  </option>
                ))}
              </select>
            </div>

            <div className="mc-field">
              <label htmlFor={qualId} className="block text-sm font-semibold mb-1">
                Qualification
              </label>
              <input
                id={qualId}
                type="text"
                required
                value={form.qualification}
                onChange={(e) =>
                  setForm((p) => ({ ...p, qualification: e.target.value }))
                }
                placeholder="MBBS, MD"
                className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
              />
              <p className="mc-error-msg">
                <AlertCircle size={14} aria-hidden="true" />
                Qualification is required.
              </p>
            </div>

            <div>
              <label htmlFor={wingId} className="block text-sm font-semibold mb-1">
                Department / Wing ({hospital.area})
              </label>
              <input
                id={wingId}
                type="text"
                required
                value={form.hospitalWing}
                onChange={(e) =>
                  setForm((p) => ({ ...p, hospitalWing: e.target.value }))
                }
                placeholder="Block A — Specialist Clinic"
                className="mc-input w-full rounded-xl px-4 py-2.5"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor={expId} className="block text-sm font-semibold mb-1">
                  Exp. (Yrs)
                </label>
                <input
                  id={expId}
                  type="number"
                  min={1}
                  max={60}
                  required
                  value={form.experience}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, experience: e.target.value }))
                  }
                  className="mc-input w-full rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor={feeId} className="block text-sm font-semibold mb-1">
                  Fee (₹)
                </label>
                <input
                  id={feeId}
                  type="number"
                  min={100}
                  max={10000}
                  required
                  value={form.fee}
                  onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))}
                  className="mc-input w-full rounded-xl px-3.5 py-2.5"
                />
              </div>
              <div>
                <label htmlFor={initStatusId} className="block text-sm font-semibold mb-1">
                  Status
                </label>
                <select
                  id={initStatusId}
                  value={form.available ? "active" : "leave"}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      available: e.target.value === "active",
                    }))
                  }
                  className="mc-input w-full rounded-xl px-3 py-2.5 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="leave">On Leave</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              Add Specialist to {hospital.name}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 mc-card rounded-3xl p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <h2 className="text-xl font-bold">
              {hospital.name} Specialists ({visibleDoctors.length})
            </h2>

            <div>
              <label htmlFor={filterStatusId} className="visually-hidden">
                Filter by Status
              </label>
              <select
                id={filterStatusId}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mc-input rounded-xl px-3 py-2 text-xs font-semibold min-h-10"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="leave">On Leave</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {visibleDoctors.map((doc) => (
              <div
                key={doc.id}
                className="mc-subtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{doc.name}</p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        doc.available
                          ? "bg-emerald-500/15 text-emerald-600"
                          : "bg-amber-500/15 text-amber-600"
                      }`}
                    >
                      {doc.available ? (
                        <>
                          <CheckCircle2 size={11} aria-hidden="true" /> Active
                        </>
                      ) : (
                        <>
                          <PauseCircle size={11} aria-hidden="true" /> On Leave
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs mc-text-muted mt-0.5">
                    {doc.specialization} · {doc.experience} yrs · ₹{doc.fee}
                  </p>
                  <p className="text-xs text-blue-600 font-medium mt-0.5">
                    {doc.hospitalWing}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleAvailability(doc.id);
                      showToast(
                        `${doc.name} is now ${doc.available ? "On Leave" : "Active"}.`,
                        { type: "info", title: "Doctor Status Updated" }
                      );
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                      doc.available
                        ? "bg-amber-600 text-white hover:bg-amber-700"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {doc.available ? "Mark On Leave" : "Set Active"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setRemoveTarget(doc)}
                    aria-label={`Remove ${doc.name}`}
                    title="Remove doctor if no longer at hospital"
                    className="mc-card px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:border-red-500 transition inline-flex items-center gap-1"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ))}

            {visibleDoctors.length === 0 && (
              <p className="text-center text-sm mc-text-muted py-10">
                No doctors match the selected status filter in {hospital.name}.
              </p>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove doctor from hospital?"
        message={
          removeTarget
            ? `Remove ${removeTarget.name} from ${removeTarget.hospitalName} (${removeTarget.location})? Use this when the doctor no longer works at this hospital.`
            : ""
        }
        confirmLabel="Yes, Remove Doctor"
        cancelLabel="Keep Doctor"
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}

export default AdminDashboard;
