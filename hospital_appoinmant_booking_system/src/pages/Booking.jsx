import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  useAuth,
  useBookings,
  useDoctorsCatalog,
  useToast,
} from "../hooks/useContexts";
import { DEFAULT_TIME_SLOTS } from "../data/doctors";
import { syncFormValidationAria } from "../utils/formAria";

/**
 * Patient appointment booking page featuring live slot prevention, post-interaction
 * validation, focus management, and booking confirmation receipt.
 */
function Booking() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { getDoctorById } = useDoctorsCatalog();
  const { addAppointment, getBookedSlotsForDoctorDate, isSlotBooked } = useBookings();
  const { user } = useAuth();
  const { showToast } = useToast();

  const doctor = getDoctorById(id);
  const today = new Date().toLocaleDateString("en-CA");

  const [form, setForm] = useState({
    patientName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    age: user?.age || "",
    bloodGroup: user?.bloodGroup || "O+",
    date: searchParams.get("date") || today,
    time: searchParams.get("time") || "",
    reason: "",
  });

  const [submitError, setSubmitError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const formRef = useRef(null);
  const nameInputRef = useRef(null);

  const headingId = useId();
  const nameId = useId();
  const nameErrorId = useId();
  const emailId = useId();
  const emailHintId = useId();
  const emailErrorId = useId();
  const phoneId = useId();
  const phoneHintId = useId();
  const phoneErrorId = useId();
  const dateId = useId();
  const dateErrorId = useId();
  const ageId = useId();
  const bloodId = useId();
  const reasonId = useId();

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  useEffect(() => {
    return syncFormValidationAria(formRef.current);
  }, [confirmedBooking]);

  const slots = useMemo(() => doctor?.slots || DEFAULT_TIME_SLOTS, [doctor]);

  const bookedSlots = useMemo(
    () => (doctor && form.date ? getBookedSlotsForDoctorDate(doctor.id, form.date) : []),
    [doctor, form.date, getBookedSlotsForDoctorDate]
  );

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "date" ? { time: "" } : {}),
    }));
    setSubmitError("");
  }, []);

  const handleSlotSelect = useCallback((slot) => {
    setForm((prev) => ({ ...prev, time: slot }));
    setSubmitError("");
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!doctor) return;

      const formEl = formRef.current;
      if (formEl && !formEl.checkValidity()) {
        const firstInvalid = formEl.querySelector(":invalid");
        firstInvalid?.focus();
        setSubmitError("Please fix the highlighted fields before confirming.");
        return;
      }

      if (!form.time) {
        setSubmitError("Please choose an available time slot.");
        return;
      }

      if (form.date < today) {
        setSubmitError("Please choose today or a future date.");
        return;
      }

      if (isSlotBooked(doctor.id, form.date, form.time)) {
        setSubmitError("That slot was just booked. Please select another time.");
        return;
      }

      const record = addAppointment({
        patientName: form.patientName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        age: form.age,
        bloodGroup: form.bloodGroup,
        date: form.date,
        time: form.time,
        reason: form.reason.trim(),
        doctorId: doctor.id,
        doctorName: doctor.name,
        hospitalName: doctor.hospitalName,
        location: doctor.location,
        specialization: doctor.specialization,
        fee: doctor.fee,
      });

      setConfirmedBooking(record);
      showToast(`Confirmed with ${doctor.name} on ${form.date} at ${form.time}.`, {
        type: "success",
        title: "Appointment Booked",
      });
    },
    [addAppointment, doctor, form, isSlotBooked, showToast, today]
  );

  if (!doctor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Doctor Not Found</h1>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Browse Doctors
        </Link>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="mc-card rounded-3xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 mx-auto flex items-center justify-center">
            <CheckCircle2 size={36} aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold mt-5">Appointment Confirmed</h1>
          <p className="mc-text-muted mt-2">
            Your booking reference has been saved to your dashboard.
          </p>

          <div className="mc-subtle rounded-2xl p-6 mt-7 text-left space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="mc-text-muted">Doctor</span>
              <span className="font-bold">{confirmedBooking.doctorName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="mc-text-muted">Hospital &amp; Location</span>
              <span className="font-semibold text-right">
                {confirmedBooking.hospitalName} · {confirmedBooking.location}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="mc-text-muted">Specialization</span>
              <span className="font-semibold">{confirmedBooking.specialization}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="mc-text-muted">Patient</span>
              <span className="font-semibold">
                {confirmedBooking.patientName}
                {confirmedBooking.age ? ` (${confirmedBooking.age} yrs` : ""}
                {confirmedBooking.bloodGroup ? `, ${confirmedBooking.bloodGroup})` : confirmedBooking.age ? ")" : ""}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="mc-text-muted">Date & Time</span>
              <span className="font-semibold">
                {confirmedBooking.date} · {confirmedBooking.time}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-slate-500/15">
              <span className="mc-text-muted">Consultation Fee</span>
              <span className="font-bold text-blue-600 text-base">
                ₹{confirmedBooking.fee}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard"
              className="bg-blue-600 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-blue-700 transition inline-flex items-center gap-2"
            >
              <CalendarCheck2 size={18} aria-hidden="true" />
              View My Appointments
            </Link>
            <Link
              to="/doctors"
              className="mc-card px-6 py-3.5 rounded-xl font-bold hover:border-blue-500 transition"
            >
              Book Another Visit
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link
        to={`/doctors/${doctor.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold mc-text-muted hover:text-blue-600 mb-6"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to {doctor.name}
      </Link>

      <h1 id={headingId} className="text-3xl font-bold">
        Book Your Appointment
      </h1>
      <p className="mc-text-muted mt-1.5">
        Enter patient details and pick an available slot.
      </p>

      <div className="mc-subtle rounded-2xl p-5 mt-6 flex flex-wrap items-center justify-between gap-4 border border-slate-500/15">
        <div>
          <h2 className="font-bold text-lg">{doctor.name}</h2>
          <p className="text-blue-600 text-sm font-semibold">{doctor.specialization}</p>
          <p className="text-xs mc-text-muted mt-1">
            {doctor.hospitalName} · {doctor.location} ({doctor.hospitalWing})
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs mc-text-muted">Consultation Fee</p>
          <p className="text-2xl font-bold">₹{doctor.fee}</p>
        </div>
      </div>

      {!doctor.available && (
        <div className="mt-5 p-4 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300 text-sm font-medium">
          This doctor is currently marked unavailable. Please select another specialist from the directory.
        </div>
      )}

      <form
        ref={formRef}
        noValidate
        aria-labelledby={headingId}
        onSubmit={handleSubmit}
        className="mc-card rounded-3xl p-6 sm:p-8 mt-6 shadow-sm space-y-6"
      >
        <div className="mc-field">
          <label htmlFor={nameId} className="block text-sm font-semibold mb-1.5">
            Patient Full Name <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <input
            ref={nameInputRef}
            id={nameId}
            name="patientName"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            enterKeyHint="next"
            value={form.patientName}
            onChange={handleChange}
            data-error={nameErrorId}
            placeholder="Enter full name"
            className="mc-input mc-validated w-full rounded-xl px-4 py-3"
          />
          <p id={nameErrorId} className="mc-error-msg">
            <AlertCircle size={15} aria-hidden="true" />
            Please enter the patient&apos;s full name (at least 2 characters).
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="mc-field">
            <label htmlFor={emailId} className="block text-sm font-semibold mb-1">
              Email Address <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <span id={emailHintId} className="block text-xs mc-text-muted mb-1.5">
              Format: you@example.com
            </span>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              aria-describedby={emailHintId}
              data-error={emailErrorId}
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="mc-input mc-validated w-full rounded-xl px-4 py-3"
            />
            <p id={emailErrorId} className="mc-error-msg">
              <AlertCircle size={15} aria-hidden="true" />
              Enter a valid email address in the format you@example.com.
            </p>
          </div>

          <div className="mc-field">
            <label htmlFor={phoneId} className="block text-sm font-semibold mb-1">
              Mobile Number <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <span id={phoneHintId} className="block text-xs mc-text-muted mb-1.5">
              10-digit Indian mobile number (starts with 6–9)
            </span>
            <input
              id={phoneId}
              name="phone"
              type="tel"
              inputMode="numeric"
              required
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              autoComplete="tel-national"
              enterKeyHint="next"
              aria-describedby={phoneHintId}
              data-error={phoneErrorId}
              value={form.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="mc-input mc-validated w-full rounded-xl px-4 py-3"
            />
            <p id={phoneErrorId} className="mc-error-msg">
              <AlertCircle size={15} aria-hidden="true" />
              Enter a valid 10-digit mobile number starting with 6–9.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="mc-field">
            <label htmlFor={ageId} className="block text-sm font-semibold mb-1.5">
              Patient Age <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              id={ageId}
              name="age"
              type="number"
              required
              min={1}
              max={120}
              value={form.age}
              onChange={handleChange}
              placeholder="28"
              className="mc-input mc-validated w-full rounded-xl px-4 py-3"
            />
            <p className="mc-error-msg">
              <AlertCircle size={15} aria-hidden="true" />
              Enter a valid age between 1 and 120.
            </p>
          </div>

          <div>
            <label htmlFor={bloodId} className="block text-sm font-semibold mb-1.5">
              Blood Group <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <select
              id={bloodId}
              name="bloodGroup"
              required
              value={form.bloodGroup}
              onChange={handleChange}
              className="mc-input w-full rounded-xl px-4 py-3"
            >
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mc-field">
          <label htmlFor={dateId} className="block text-sm font-semibold mb-1.5">
            Appointment Date <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id={dateId}
              name="date"
              type="date"
              required
              min={today}
              value={form.date}
              onChange={handleChange}
              data-error={dateErrorId}
              className="mc-input mc-validated w-full rounded-xl px-4 py-3"
            />
            <p id={dateErrorId} className="mc-error-msg">
              <AlertCircle size={15} aria-hidden="true" />
              Select today or a future appointment date.
            </p>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold mb-2.5 flex items-center gap-2">
            <Clock size={16} className="text-blue-600" aria-hidden="true" />
            Select Available Time Slot <span aria-hidden="true" className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {slots.map((slot) => {
              const booked = bookedSlots.includes(slot);
              const selected = form.time === slot;
              const disabled = booked || !doctor.available;
              return (
                <label
                  key={slot}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-sm font-semibold transition ${
                    disabled
                      ? "mc-muted mc-text-muted opacity-50 cursor-not-allowed border-transparent"
                      : selected
                      ? "bg-blue-600 text-white border-blue-600 cursor-pointer shadow-sm"
                      : "mc-card hover:border-blue-500 cursor-pointer"
                  }`}
                >
                  <input
                    type="radio"
                    name="time"
                    value={slot}
                    checked={selected}
                    disabled={disabled}
                    onChange={() => handleSlotSelect(slot)}
                    className="visually-hidden"
                  />
                  <span>{slot}</span>
                  {booked && <span className="text-[11px]">(Booked)</span>}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor={reasonId} className="block text-sm font-semibold mb-1.5">
            Reason for Visit <span className="mc-text-muted font-normal">(Optional)</span>
          </label>
          <textarea
            id={reasonId}
            name="reason"
            rows={3}
            maxLength={250}
            value={form.reason}
            onChange={handleChange}
            placeholder="Briefly describe symptoms or consultation notes..."
            className="mc-input w-full rounded-xl px-4 py-3"
          />
        </div>

        {submitError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-500/10 text-red-600 text-sm font-medium flex items-center gap-2"
          >
            <AlertCircle size={18} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!doctor.available}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition inline-flex items-center justify-center gap-2"
        >
          <CalendarDays size={19} aria-hidden="true" />
          Confirm Appointment (₹{doctor.fee})
        </button>
      </form>
    </div>
  );
}

export default Booking;
