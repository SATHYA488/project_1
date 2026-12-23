import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Clock, ArrowRight, UserRound, CheckCircle2, PauseCircle, MapPin, Building2 } from "lucide-react";

/**
 * Reusable card displaying a doctor's summary, consultation fee, availability, and profile actions.
 */
function DoctorCard({ doctor }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="mc-card rounded-2xl overflow-hidden hover:shadow-xl transition flex flex-col">
      <div className="relative h-52 mc-muted overflow-hidden">
        {!imgFailed && doctor.image ? (
          <img
            src={doctor.image}
            alt={doctor.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center mc-text-muted">
            <UserRound size={56} aria-hidden="true" />
          </div>
        )}
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm ${
            doctor.available
              ? "bg-emerald-600/90 text-white"
              : "bg-amber-600/90 text-white"
          }`}
        >
          {doctor.available ? (
            <>
              <CheckCircle2 size={13} aria-hidden="true" />
              Active
            </>
          ) : (
            <>
              <PauseCircle size={13} aria-hidden="true" />
              On Leave
            </>
          )}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-center gap-2">
          <span className="text-xs font-semibold text-blue-600 bg-blue-500/10 px-3 py-1 rounded-full">
            {doctor.specialization}
          </span>
          <span className="flex items-center gap-1 text-sm font-medium">
            <Star size={15} className="text-amber-500 fill-amber-500" aria-hidden="true" />
            <span>{doctor.rating}</span>
          </span>
        </div>

        <h3 className="text-lg font-bold mt-3.5">{doctor.name}</h3>
        <p className="text-sm mc-text-muted mt-1">{doctor.qualification}</p>

        <div className="mt-3 space-y-1 text-xs mc-text-muted">
          <p className="flex items-center gap-1.5 font-medium">
            <Building2 size={13} className="text-blue-600 shrink-0" aria-hidden="true" />
            <span className="truncate">{doctor.hospitalName}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin size={13} className="text-blue-600 shrink-0" aria-hidden="true" />
            <span className="truncate">{doctor.location}</span>
          </p>
        </div>

        <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-500/15 text-sm">
          <span className="flex gap-1.5 items-center mc-text-muted">
            <Clock size={15} aria-hidden="true" />
            {doctor.experience} Yrs Exp.
          </span>
          <span className="font-bold text-base">₹{doctor.fee}</span>
        </div>

        <div className="mt-5 pt-1 flex gap-2">
          <Link
            to={`/doctors/${doctor.id}`}
            className="flex-1 flex justify-center items-center gap-1.5 mc-subtle text-blue-600 py-2.5 px-3 rounded-xl font-semibold text-sm hover:opacity-90 transition"
          >
            Profile
          </Link>
          <Link
            to={doctor.available ? `/booking/${doctor.id}` : `/doctors/${doctor.id}`}
            className={`flex-1 flex justify-center items-center gap-1.5 py-2.5 px-3 rounded-xl font-semibold text-sm transition ${
              doctor.available
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "mc-muted mc-text-muted hover:opacity-90"
            }`}
          >
            {doctor.available ? "Book" : "On Leave"}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default DoctorCard;
