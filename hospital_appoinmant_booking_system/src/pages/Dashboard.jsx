import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock,
  UserRound,
  XCircle,
  AlertCircle,
  MapPin,
  Phone,
  Droplets,
  Calendar,
} from "lucide-react";
import { HOSPITAL_INFO } from "../data/doctors";
import { useAuth, useBookings, useToast } from "../hooks/useContexts";
import ConfirmDialog from "../components/ConfirmDialog";
import { syncFormValidationAria } from "../utils/formAria";

const STATUS_BADGE = {
  Confirmed: "bg-emerald-500/10 text-emerald-600",
  Completed: "bg-blue-500/10 text-blue-600",
  Cancelled: "bg-red-500/10 text-red-600",
};

/**
 * Patient portal displaying appointment reminders, upcoming/previous/cancelled
 * bookings, native confirmation dialogs for cancellations, and profile settings.
 */
function Dashboard() {
  const { appointments, cancelAppointment } = useBookings();
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(
    () => searchParams.get("tab") || "upcoming"
  );
  const [cancelTarget, setCancelTarget] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    age: user?.age || "",
    bloodGroup: user?.bloodGroup || "O+",
  });

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        age: user.age || "",
        bloodGroup: user.bloodGroup || "O+",
      });
    }
  }, [user]);

  const profileFormRef = useRef(null);
  const pNameId = useId();
  const pEmailId = useId();
  const pPhoneId = useId();
  const pAgeId = useId();
  const pBloodId = useId();

  useEffect(() => {
    if (activeTab === "profile") {
      return syncFormValidationAria(profileFormRef.current);
    }
  }, [activeTab]);

  const today = new Date().toLocaleDateString("en-CA");

  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) => a.status === "Confirmed" && a.date >= today
    );
    const previous = appointments.filter(
      (a) => a.status === "Completed" || (a.status === "Confirmed" && a.date < today)
    );
    const cancelled = appointments.filter((a) => a.status === "Cancelled");
    const nextReminder = [...upcoming].sort((a, b) => a.date.localeCompare(b.date))[0];
    return { upcoming, previous, cancelled, nextReminder };
  }, [appointments, today]);

  const visibleAppointments =
    activeTab === "upcoming"
      ? stats.upcoming
      : activeTab === "previous"
      ? stats.previous
      : activeTab === "cancelled"
      ? stats.cancelled
      : [];

  const handleConfirmCancel = useCallback(() => {
    if (!cancelTarget) return;
    cancelAppointment(cancelTarget.id);
    showToast(`Cancelled appointment with ${cancelTarget.doctorName}.`, {
      type: "info",
      title: "Appointment Cancelled",
    });
    setCancelTarget(null);
  }, [cancelAppointment, cancelTarget, showToast]);

  const handleProfileSave = useCallback(
    (e) => {
      e.preventDefault();
      if (profileFormRef.current && !profileFormRef.current.checkValidity()) {
        profileFormRef.current.querySelector(":invalid")?.focus();
        return;
      }
      updateProfile(profileForm);
      showToast("Patient profile details updated.", {
        type: "success",
        title: "Profile Saved",
      });
    },
    [profileForm, showToast, updateProfile]
  );

  const tabs = [
    { key: "upcoming", label: `Upcoming (${stats.upcoming.length})` },
    { key: "previous", label: `Previous (${stats.previous.length})` },
    { key: "cancelled", label: `Cancelled (${stats.cancelled.length})` },
    { key: "profile", label: "Profile Settings" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
            Patient Portal
          </p>
          <h1 className="text-3xl font-bold mt-1">My Appointments</h1>
          <p className="mc-text-muted mt-1">
            Track upcoming consultations, review history, and manage your patient profile.
          </p>
        </div>

        <Link
          to="/doctors"
          className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          + Book New Appointment
        </Link>
      </div>

      {user ? (
        <section className="mc-card rounded-2xl p-5 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="p-3 rounded-2xl mc-subtle text-blue-600 shrink-0">
              <UserRound size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold text-lg">{user.name}</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm mc-text-muted mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Phone size={13} className="text-blue-600" aria-hidden="true" />
                  {user.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} className="text-blue-600" aria-hidden="true" />
                  Age: {user.age || "Not set"}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                  <Droplets size={13} aria-hidden="true" />
                  Blood Group: {user.bloodGroup || "Not set"}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className="mc-subtle text-blue-600 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:opacity-90 transition"
          >
            Edit Profile
          </button>
        </section>
      ) : (
        <section className="mc-subtle border border-blue-500/20 rounded-2xl p-5 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold text-sm">Patient Sign In</p>
            <p className="text-xs sm:text-sm mc-text-muted mt-0.5">
              Sign in or register to save your Name, Phone Number, Age, and Blood Group for instant bookings.
            </p>
          </div>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
          >
            Sign In / Register
          </Link>
        </section>
      )}

      {stats.nextReminder && (
        <div
          role="status"
          className="mc-subtle border border-blue-500/30 rounded-2xl p-5 mt-6 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <span className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0">
              <BellRing size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="font-bold text-sm">Upcoming Appointment Reminder</p>
              <p className="text-sm mc-text-muted mt-0.5">
                You have a confirmed visit with{" "}
                <strong className="text-blue-600">{stats.nextReminder.doctorName}</strong> on{" "}
                <strong>{stats.nextReminder.date}</strong> at{" "}
                <strong>{stats.nextReminder.time}</strong>.
              </p>
            </div>
          </div>
          <Link
            to={`/doctors/${stats.nextReminder.doctorId}`}
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View Doctor Details →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <StatCard label="Total Bookings" value={appointments.length} accent="text-blue-600" />
        <StatCard label="Upcoming" value={stats.upcoming.length} accent="text-emerald-600" />
        <StatCard label="Previous Visits" value={stats.previous.length} accent="text-indigo-600" />
        <StatCard label="Cancelled" value={stats.cancelled.length} accent="text-red-600" />
      </div>

      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex flex-wrap gap-2 mt-8 border-b border-slate-500/15 pb-3"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                selected
                  ? "bg-blue-600 text-white"
                  : "mc-card mc-text-muted hover:text-blue-600"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "profile" ? (
        <section className="mc-card rounded-3xl p-6 sm:p-8 mt-6 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="p-3 rounded-2xl mc-subtle text-blue-600">
              <UserRound size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-bold">Patient Profile Management</h2>
              <p className="text-sm mc-text-muted">
                Saved details pre-fill your future appointment booking forms.
              </p>
            </div>
          </div>

          <form
            ref={profileFormRef}
            noValidate
            onSubmit={handleProfileSave}
            className="space-y-5"
          >
            <div className="mc-field">
              <label htmlFor={pNameId} className="block text-sm font-semibold mb-1.5">
                Full Name
              </label>
              <input
                id={pNameId}
                type="text"
                required
                minLength={2}
                autoComplete="name"
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
              />
              <p className="mc-error-msg">
                <AlertCircle size={14} aria-hidden="true" />
                Enter at least 2 characters.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="mc-field">
                <label htmlFor={pEmailId} className="block text-sm font-semibold mb-1.5">
                  Email
                </label>
                <input
                  id={pEmailId}
                  type="email"
                  required
                  autoComplete="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                />
                <p className="mc-error-msg">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter a valid email address.
                </p>
              </div>

              <div className="mc-field">
                <label htmlFor={pPhoneId} className="block text-sm font-semibold mb-1.5">
                  Mobile Number
                </label>
                <input
                  id={pPhoneId}
                  type="tel"
                  inputMode="numeric"
                  required
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                />
                <p className="mc-error-msg">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter a valid 10-digit mobile number.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="mc-field">
                <label htmlFor={pAgeId} className="block text-sm font-semibold mb-1.5">
                  Age <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id={pAgeId}
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={profileForm.age}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, age: e.target.value }))
                  }
                  placeholder="Enter age"
                  className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                />
                <p className="mc-error-msg">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter age between 1 and 120.
                </p>
              </div>

              <div>
                <label htmlFor={pBloodId} className="block text-sm font-semibold mb-1.5">
                  Blood Group <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <select
                  id={pBloodId}
                  required
                  value={profileForm.bloodGroup}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bloodGroup: e.target.value }))
                  }
                  className="mc-input w-full rounded-xl px-4 py-2.5"
                >
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition inline-flex items-center gap-2"
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              Save Profile
            </button>
          </form>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleAppointments.map((appointment) => (
            <article
              key={appointment.id}
              className="mc-card rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold">{appointment.doctorName}</h2>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-500/10 px-3 py-1 rounded-full">
                    {appointment.specialization}
                  </span>
                </div>

                <p className="mc-text-muted text-sm mt-2">
                  Patient: <strong className="font-semibold">{appointment.patientName}</strong>
                  {appointment.reason ? ` · ${appointment.reason}` : ""}
                </p>

                <div className="flex flex-wrap gap-5 mt-3 text-sm mc-text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={16} className="text-blue-600" aria-hidden="true" />
                    {appointment.hospitalName || HOSPITAL_INFO.name} ·{" "}
                    {appointment.location || HOSPITAL_INFO.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={16} className="text-blue-600" aria-hidden="true" />
                    {appointment.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={16} className="text-blue-600" aria-hidden="true" />
                    {appointment.time}
                  </span>
                  <span className="font-bold text-base">₹{appointment.fee}</span>
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    STATUS_BADGE[appointment.status] || "mc-muted"
                  }`}
                >
                  {appointment.status}
                </span>

                {appointment.status === "Confirmed" && appointment.date >= today && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(appointment)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:underline"
                  >
                    <XCircle size={16} aria-hidden="true" />
                    Cancel Appointment
                  </button>
                )}
              </div>
            </article>
          ))}

          {visibleAppointments.length === 0 && (
            <div className="mc-card rounded-2xl text-center p-12">
              <CalendarDays size={42} className="mx-auto text-blue-500" aria-hidden="true" />
              <h2 className="text-lg font-bold mt-4">No {activeTab} appointments</h2>
              <p className="mc-text-muted text-sm mt-1.5">
                Find a specialist and book an appointment slot anytime.
              </p>
              <Link
                to="/doctors"
                className="inline-block mt-5 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700"
              >
                Explore Doctors
              </Link>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your visit with ${cancelTarget.doctorName} on ${cancelTarget.date} at ${cancelTarget.time}?`
            : ""
        }
        confirmLabel="Yes, Cancel Appointment"
        cancelLabel="Keep Appointment"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="mc-card rounded-2xl p-5">
      <p className="text-xs font-semibold uppercase tracking-wider mc-text-muted">{label}</p>
      <p className={`text-3xl font-bold mt-2 ${accent}`}>{value}</p>
    </div>
  );
}

export default Dashboard;
