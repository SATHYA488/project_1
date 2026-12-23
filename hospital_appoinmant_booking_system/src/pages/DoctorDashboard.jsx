import { useId, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, MapPin, Stethoscope, XCircle } from "lucide-react";
import { HOSPITAL_INFO } from "../data/doctors";
import { useBookings, useDoctorsCatalog, useToast } from "../hooks/useContexts";

/**
 * Doctor schedule portal allowing clinicians to review patient appointments
 * and mark consultations completed or cancelled.
 */
function DoctorDashboard() {
  const { doctors } = useDoctorsCatalog();
  const { appointments, completeAppointment, cancelAppointment } = useBookings();
  const { showToast } = useToast();

  const [selectedDoctorId, setSelectedDoctorId] = useState("all");
  const selectId = useId();

  const filteredAppointments = useMemo(() => {
    if (selectedDoctorId === "all") return appointments;
    return appointments.filter((a) => a.doctorId === Number(selectedDoctorId));
  }, [appointments, selectedDoctorId]);

  const counts = useMemo(
    () => ({
      confirmed: filteredAppointments.filter((a) => a.status === "Confirmed").length,
      completed: filteredAppointments.filter((a) => a.status === "Completed").length,
      cancelled: filteredAppointments.filter((a) => a.status === "Cancelled").length,
    }),
    [filteredAppointments]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
            Clinician View
          </p>
          <h1 className="text-3xl font-bold mt-1">Doctor Appointment Queue</h1>
          <p className="mc-text-muted mt-1">
            Review patient visits and update consultation statuses in real time.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor={selectId} className="block text-xs font-semibold mc-text-muted mb-1">
            Filter by Doctor
          </label>
          <select
            id={selectId}
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="mc-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          >
            <option value="all">All Specialists ({doctors.length})</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name} — {doc.specialization}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        <div className="mc-card rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase mc-text-muted">Pending Consultations</p>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{counts.confirmed}</p>
        </div>
        <div className="mc-card rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase mc-text-muted">Completed Visits</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{counts.completed}</p>
        </div>
        <div className="mc-card rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase mc-text-muted">Cancelled</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{counts.cancelled}</p>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {filteredAppointments.map((apt) => (
          <article
            key={apt.id}
            className="mc-card rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{apt.patientName}</h2>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full mc-subtle text-blue-600">
                  {apt.doctorName}
                </span>
              </div>
              <p className="text-sm mc-text-muted mt-1">
                {apt.email} · +91 {apt.phone}
              </p>
              {apt.reason && (
                <p className="text-sm mt-2">
                  <span className="font-semibold">Reason:</span> {apt.reason}
                </p>
              )}
              <div className="flex flex-wrap gap-4 mt-3 text-sm mc-text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-blue-600" aria-hidden="true" />
                  {apt.hospitalName || HOSPITAL_INFO.name} ·{" "}
                  {apt.location || HOSPITAL_INFO.city}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={15} className="text-blue-600" aria-hidden="true" />
                  {apt.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} className="text-blue-600" aria-hidden="true" />
                  {apt.time}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {apt.status === "Confirmed" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      completeAppointment(apt.id);
                      showToast(`Marked ${apt.patientName}'s visit completed.`, {
                        type: "success",
                        title: "Consultation Completed",
                      });
                    }}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Mark Completed
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelAppointment(apt.id);
                      showToast(`Cancelled ${apt.patientName}'s slot.`, {
                        type: "info",
                        title: "Slot Released",
                      });
                    }}
                    className="inline-flex items-center gap-1.5 mc-card text-red-600 px-4 py-2 rounded-xl text-sm font-semibold hover:border-red-500 transition"
                  >
                    <XCircle size={16} aria-hidden="true" />
                    Cancel
                  </button>
                </>
              ) : (
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    apt.status === "Completed"
                      ? "bg-blue-500/10 text-blue-600"
                      : "bg-red-500/10 text-red-600"
                  }`}
                >
                  {apt.status}
                </span>
              )}
            </div>
          </article>
        ))}

        {filteredAppointments.length === 0 && (
          <div className="mc-card rounded-2xl p-12 text-center">
            <Stethoscope size={40} className="mx-auto text-blue-500" aria-hidden="true" />
            <p className="font-bold mt-3">No appointments in this queue</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DoctorDashboard;
