import { Link } from "react-router-dom";
import { Stethoscope, Phone, MapPin, Clock, ExternalLink } from "lucide-react";
import { CHENNAI_HOSPITALS, HOSPITAL_INFO } from "../data/doctors";

/**
 * Hospital portal footer with navigation links and Chennai partner hospital locations.
 */
function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-100 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-5 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 text-2xl font-bold">
            <Stethoscope className="text-blue-400" size={26} aria-hidden="true" />
            <span>
              Medi<span className="text-blue-400">Care</span>
            </span>
          </div>
          <p className="text-slate-400 mt-4 leading-7 text-sm">
            Online appointment booking portal connecting patients with verified specialists at leading hospitals across Chennai.
          </p>
          <p className="text-slate-400 mt-3 text-xs flex items-center gap-2">
            <Clock size={14} className="text-blue-400 shrink-0" aria-hidden="true" />
            <span>{HOSPITAL_INFO.hours}</span>
          </p>
        </div>

        <div>
          <h2 className="font-bold text-base">Quick Links</h2>
          <ul className="flex flex-col gap-3 mt-4 text-sm text-slate-400">
            <li>
              <Link to="/" className="hover:text-white transition">
                Home
              </Link>
            </li>
            <li>
              <Link to="/doctors" className="hover:text-white transition">
                Find Chennai Doctors
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-white transition">
                My Appointments
              </Link>
            </li>
            <li>
              <Link to="/doctor-portal" className="hover:text-white transition">
                Doctor Portal
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white transition">
                Admin Console
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-base">Departments</h2>
          <ul className="flex flex-col gap-3 mt-4 text-sm text-slate-400">
            <li>
              <Link to="/doctors?specialization=Cardiologist" className="hover:text-white transition">
                Cardiology
              </Link>
            </li>
            <li>
              <Link to="/doctors?specialization=Neurologist" className="hover:text-white transition">
                Neurology
              </Link>
            </li>
            <li>
              <Link to="/doctors?specialization=Orthopedic%20Surgeon" className="hover:text-white transition">
                Orthopedics
              </Link>
            </li>
            <li>
              <Link to="/doctors?specialization=Gynecologist" className="hover:text-white transition">
                Obstetrics &amp; Gynecology
              </Link>
            </li>
            <li>
              <Link to="/doctors?specialization=General%20Physician" className="hover:text-white transition">
                General Medicine
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-base">Chennai Hospital Locations</h2>
          <ul className="flex flex-col gap-4 mt-4 text-xs text-slate-400">
            {CHENNAI_HOSPITALS.map((hospital) => (
              <li key={hospital.id} className="space-y-1">
                <a
                  href={hospital.website}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-white hover:text-blue-400 inline-flex items-center gap-1"
                >
                  {hospital.name}
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
                <p className="flex items-start gap-1.5">
                  <MapPin size={13} className="text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{hospital.area}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone size={13} className="text-blue-400 shrink-0" aria-hidden="true" />
                  <span>{hospital.phone}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 text-center py-5 px-4 text-slate-400 text-xs sm:text-sm">
        © {new Date().getFullYear()} {HOSPITAL_INFO.name} — {HOSPITAL_INFO.city}. Frontend React demonstration project.
      </div>
    </footer>
  );
}

export default Footer;
