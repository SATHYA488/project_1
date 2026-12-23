import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Clock,
  HeartPulse,
  CalendarCheck2,
  ArrowRight,
  PhoneCall,
  MapPin,
  Activity,
  Brain,
  Sparkles,
  Stethoscope,
  Bone,
  Building2,
  ExternalLink,
} from "lucide-react";
import { CHENNAI_HOSPITALS, DEPARTMENTS, HOSPITAL_INFO } from "../data/doctors";
import { useDoctorsCatalog } from "../hooks/useContexts";
import DoctorCard from "../components/DoctorCard";
import SearchBar from "../components/SearchBar";

const DEPT_ICONS = {
  Cardiology: Activity,
  Neurology: Brain,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
  "Obstetrics & Gynecology": Sparkles,
  "Pulmonology & Nephrology": HeartPulse,
};

/**
 * Hospital landing page featuring quick doctor search, Chennai partner hospitals,
 * departments, featured specialists, and contact information.
 */
function Home() {
  const navigate = useNavigate();
  const { doctors, specializations } = useDoctorsCatalog();
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("All");

  const handleQuickSearch = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (specialization && specialization !== "All") {
      params.set("specialization", specialization);
    }
    const qs = params.toString();
    navigate(qs ? `/doctors?${qs}` : "/doctors");
  };

  const featuredDoctors = doctors.slice(0, 4);

  return (
    <div>
      <section className="mc-subtle border-b border-slate-500/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 px-3.5 py-1.5 rounded-full">
              {HOSPITAL_INFO.name} · {HOSPITAL_INFO.city}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mt-5 leading-tight tracking-tight">
              Quality Healthcare in <span className="text-blue-600">Chennai</span>
            </h1>
            <p className="mc-text-muted mt-5 text-lg max-w-xl leading-relaxed">
              Book online consultations with top specialists across SIMS Hospital (Vadapalani), Lifeline Multispeciality Hospital (Perungudi), and CTS Speciality Hospital (Anna Nagar).
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/doctors"
                className="inline-flex gap-2 items-center bg-blue-600 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-blue-700 transition"
              >
                Book an Appointment
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard"
                className="mc-card px-6 py-3.5 rounded-xl font-bold hover:border-blue-500 transition"
              >
                Manage Bookings
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-slate-500/15 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-blue-600">{doctors.length}+</p>
                <p className="text-xs sm:text-sm mc-text-muted">Chennai Doctors</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{CHENNAI_HOSPITALS.length}</p>
                <p className="text-xs sm:text-sm mc-text-muted">Chennai Hospitals</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">24/7</p>
                <p className="text-xs sm:text-sm mc-text-muted">Care Support</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&auto=format&fit=crop&q=80"
              alt="Doctor reviewing patient digital medical records"
              className="rounded-3xl w-full h-80 sm:h-96 object-cover shadow-xl"
            />
            <div className="mc-card rounded-2xl p-4 shadow-lg absolute -bottom-5 left-5 right-5 sm:left-6 sm:right-auto sm:w-80 flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600">
                <CalendarCheck2 size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-sm">Instant Slot Confirmation</p>
                <p className="text-xs mc-text-muted">Vadapalani · Perungudi · Anna Nagar</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <SearchBar
          compact
          search={search}
          onSearchChange={setSearch}
          specialization={specialization}
          onSpecializationChange={setSpecialization}
          specializations={specializations}
          onSubmit={handleQuickSearch}
        />
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ServiceCard
            icon={<ShieldCheck size={24} aria-hidden="true" />}
            title="Verified Specialists"
            description="Consult senior doctors from SIMS, Lifeline, and CTS Hospitals in Chennai."
          />
          <ServiceCard
            icon={<Clock size={24} aria-hidden="true" />}
            title="Live Time Slots"
            description="View open appointment slots by date and prevent scheduling conflicts."
          />
          <ServiceCard
            icon={<HeartPulse size={24} aria-hidden="true" />}
            title="Patient Dashboard"
            description="Track upcoming visits, view history, or cancel bookings in one place."
          />
          <ServiceCard
            icon={<PhoneCall size={24} aria-hidden="true" />}
            title="24/7 Help Desk"
            description="Dedicated clinical coordination across Chennai hospital locations."
          />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
          <div>
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
              Medical Departments
            </p>
            <h2 className="text-3xl font-bold mt-1">Explore Care Specialties</h2>
          </div>
          <Link to="/doctors" className="text-blue-600 font-semibold text-sm hover:underline">
            Browse all specialists →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEPARTMENTS.map((dept) => {
            const Icon = DEPT_ICONS[dept.name] || Stethoscope;
            return (
              <Link
                key={dept.name}
                to={`/doctors?specialization=${encodeURIComponent(dept.specialization)}`}
                className="mc-card rounded-2xl p-6 hover:border-blue-500 hover:shadow-md transition group"
              >
                <span className={`inline-flex p-3 rounded-xl ${dept.accent}`}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="font-bold text-lg mt-4 group-hover:text-blue-600 transition">
                  {dept.name}
                </h3>
                <p className="text-sm mc-text-muted mt-1.5 leading-relaxed">
                  {dept.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
          <div>
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
              Our Specialists
            </p>
            <h2 className="text-3xl font-bold mt-1">Meet Our Chennai Doctors</h2>
          </div>
          <Link to="/doctors" className="text-blue-600 font-semibold text-sm hover:underline">
            View all {doctors.length} doctors →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="mb-8">
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
            Chennai Hospital Locations
          </p>
          <h2 className="text-3xl font-bold mt-1">
            Partner Hospitals &amp; Doctors in Chennai
          </h2>
          <p className="mc-text-muted mt-1.5 max-w-2xl text-sm sm:text-base">
            Every specialist is listed under their Chennai hospital below. Click any doctor to view available slots or open the full hospital roster.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {CHENNAI_HOSPITALS.map((hospital) => {
            const hospitalDoctors = doctors.filter(
              (doc) => doc.hospitalName === hospital.name
            );
            return (
              <article
                key={hospital.id}
                className="mc-card rounded-3xl p-6 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="p-2.5 rounded-xl mc-subtle text-blue-600">
                      <Building2 size={20} aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <Link
                        to={`/admin/${hospital.id}`}
                        className="mc-text-muted hover:text-blue-600"
                      >
                        Admin Portal
                      </Link>
                      <a
                        href={hospital.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        Official Site
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mt-4">{hospital.name}</h3>
                  <p className="text-sm font-semibold text-blue-600 mt-0.5">
                    {hospital.area}
                  </p>

                  <p className="text-sm mc-text-muted mt-3 flex items-start gap-2">
                    <MapPin size={16} className="text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{hospital.address}</span>
                  </p>
                  <p className="text-sm mc-text-muted mt-2 flex items-center gap-2">
                    <PhoneCall size={15} className="text-blue-600 shrink-0" aria-hidden="true" />
                    <span>{hospital.phone}</span>
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-500/15">
                    <p className="text-xs font-semibold uppercase tracking-wider mc-text-muted mb-2.5">
                      Specialists ({hospitalDoctors.length})
                    </p>
                    <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {hospitalDoctors.map((doc) => (
                        <li key={doc.id} className="text-sm">
                          <Link
                            to={`/doctors/${doc.id}`}
                            className="font-semibold hover:text-blue-600 transition flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{doc.name}</span>
                            <span className="text-xs mc-text-muted font-normal shrink-0">
                              {doc.specialization}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  to={`/doctors?hospital=${encodeURIComponent(hospital.name)}`}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition"
                >
                  View All {hospitalDoctors.length} Specialists
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ServiceCard({ icon, title, description }) {
  return (
    <div className="mc-card rounded-2xl p-6 shadow-sm">
      <div className="inline-flex p-2.5 rounded-xl mc-subtle text-blue-600 mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-sm mc-text-muted mt-1.5 leading-relaxed">{description}</p>
    </div>
  );
}

export default Home;
