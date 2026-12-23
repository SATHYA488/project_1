import { useId, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Star,
  CalendarDays,
  Clock,
  MapPin,
  Languages,
  ArrowLeft,
  UserRound,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { useBookings, useDoctorsCatalog } from "../hooks/useContexts";
import { DEFAULT_TIME_SLOTS } from "../data/doctors";

/**
 * Displays a specialist's profile, qualifications, and live slot availability by date.
 */
function DoctorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getDoctorById } = useDoctorsCatalog();
  const { getBookedSlotsForDoctorDate } = useBookings();
  const dateInputId = useId();
  const [imgFailed, setImgFailed] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");
  const [selectedDate, setSelectedDate] = useState(today);

  const doctor = getDoctorById(id);

  const slots = useMemo(
    () => doctor?.slots || DEFAULT_TIME_SLOTS,
    [doctor]
  );

  const bookedSlots = useMemo(
    () => (doctor ? getBookedSlotsForDoctorDate(doctor.id, selectedDate) : []),
    [doctor, getBookedSlotsForDoctorDate, selectedDate]
  );

  if (!doctor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Doctor Not Found</h1>
        <p className="mc-text-muted mt-2">
          The requested specialist profile could not be located.
        </p>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 mt-6 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold mc-text-muted hover:text-blue-600 mb-6"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Doctor Directory
      </Link>

      <div className="mc-card rounded-3xl shadow-sm p-6 sm:p-8 grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5">
          <div className="rounded-2xl overflow-hidden mc-muted h-80 md:h-96">
            {!imgFailed && doctor.image ? (
              <img
                src={doctor.image}
                alt={doctor.name}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center mc-text-muted">
                <UserRound size={72} aria-hidden="true" />
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold text-blue-600 bg-blue-500/10 px-3 py-1 rounded-full">
              {doctor.specialization}
            </span>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                doctor.available
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-amber-500/10 text-amber-600"
              }`}
            >
              {doctor.available ? "Active" : "On Leave"}
            </span>
          </div>

          <h1 className="text-3xl font-bold mt-3">{doctor.name}</h1>
          <p className="mc-text-muted mt-1.5 font-medium">{doctor.qualification}</p>

          <div className="flex flex-wrap gap-5 mt-5 text-sm">
            <span className="flex items-center gap-1.5 font-semibold">
              <Star size={17} className="text-amber-500 fill-amber-500" aria-hidden="true" />
              {doctor.rating} ({doctor.reviewsCount || 120} reviews)
            </span>
            <span className="flex items-center gap-1.5 mc-text-muted">
              <Clock size={17} aria-hidden="true" />
              {doctor.experience} Years Experience
            </span>
          </div>

          <div className="mc-subtle rounded-2xl p-4 mt-5 flex items-center justify-between">
            <span className="text-sm font-medium mc-text-muted">Consultation Fee</span>
            <span className="text-2xl font-bold text-blue-600">₹{doctor.fee}</span>
          </div>

          <div className="mt-6 space-y-2.5 text-sm mc-text-muted">
            <p className="flex items-center gap-2 font-semibold text-blue-600">
              <Building2 size={16} className="shrink-0" aria-hidden="true" />
              <span>{doctor.hospitalName}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={16} className="text-blue-600 shrink-0" aria-hidden="true" />
              <span>
                {doctor.location} · {doctor.hospitalWing}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock size={16} className="text-blue-600 shrink-0" aria-hidden="true" />
              <span>{doctor.consultationHours}</span>
            </p>
            {doctor.languages && (
              <p className="flex items-center gap-2">
                <Languages size={16} className="text-blue-600 shrink-0" aria-hidden="true" />
                <span>Languages: {doctor.languages.join(", ")}</span>
              </p>
            )}
          </div>

          <h2 className="font-bold text-base mt-6">About Specialist</h2>
          <p className="mc-text-muted text-sm mt-1.5 leading-relaxed">{doctor.about}</p>
        </div>
      </div>

      <section className="mc-card rounded-3xl p-6 sm:p-8 mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Live Slot Availability</h2>
            <p className="text-sm mc-text-muted mt-1">
              Select a date and click an available time slot to begin booking.
            </p>
          </div>
          <div>
            <label htmlFor={dateInputId} className="block text-xs font-semibold mc-text-muted mb-1">
              Check Date
            </label>
            <input
              id={dateInputId}
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mc-input rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-6">
          {slots.map((slot) => {
            const booked = bookedSlots.includes(slot);
            const disabled = !doctor.available || booked;

            return (
              <button
                key={slot}
                type="button"
                disabled={disabled}
                onClick={() =>
                  navigate(
                    `/booking/${doctor.id}?date=${encodeURIComponent(
                      selectedDate
                    )}&time=${encodeURIComponent(slot)}`
                  )
                }
                className={`py-3 px-3 rounded-xl text-sm font-semibold border transition flex flex-col items-center gap-1 ${
                  disabled
                    ? "mc-muted mc-text-muted opacity-55 cursor-not-allowed border-transparent"
                    : "mc-card hover:border-blue-600 hover:bg-blue-600 hover:text-white cursor-pointer"
                }`}
              >
                <span>{slot}</span>
                <span className="text-[11px] font-medium">
                  {!doctor.available ? "On Leave" : booked ? "Booked" : "Open"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-500/15">
          <p className="text-sm mc-text-muted inline-flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" aria-hidden="true" />
            Booked slots are automatically reserved in real time.
          </p>
          {doctor.available ? (
            <Link
              to={`/booking/${doctor.id}?date=${encodeURIComponent(selectedDate)}`}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              <CalendarDays size={18} aria-hidden="true" />
              Book Appointment
            </Link>
          ) : (
            <span className="bg-amber-500/10 text-amber-600 px-5 py-3 rounded-xl text-sm font-semibold">
              Doctor is currently on leave
            </span>
          )}
        </div>
      </section>
    </div>
  );
}

export default DoctorDetails;
