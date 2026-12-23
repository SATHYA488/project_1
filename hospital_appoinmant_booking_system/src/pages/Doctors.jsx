import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Building2, MapPin, RotateCcw } from "lucide-react";
import { CHENNAI_HOSPITALS } from "../data/doctors";
import { useDoctorsCatalog } from "../hooks/useContexts";
import DoctorCard from "../components/DoctorCard";
import SearchBar from "../components/SearchBar";

/**
 * Doctor directory page supporting live search, hospital tabs, specialization, fee, and availability filtering.
 */
function Doctors() {
  const { doctors, specializations, hospitals, loading } = useDoctorsCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [hospital, setHospital] = useState(
    () => searchParams.get("hospital") || "All"
  );
  const [specialization, setSpecialization] = useState(
    () => searchParams.get("specialization") || "All"
  );
  const [maxFee, setMaxFee] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const searchInputRef = useRef(null);

  useEffect(() => {
    const paramSpec = searchParams.get("specialization");
    const paramHospital = searchParams.get("hospital");
    const paramQ = searchParams.get("q");
    if (paramSpec) setSpecialization(paramSpec);
    if (paramHospital) setHospital(paramHospital);
    if (paramQ !== null) setSearch(paramQ);
  }, [searchParams]);

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const matchesSearch =
        !query ||
        doctor.name.toLowerCase().includes(query) ||
        doctor.specialization.toLowerCase().includes(query) ||
        doctor.department.toLowerCase().includes(query) ||
        (doctor.hospitalName || "").toLowerCase().includes(query) ||
        (doctor.location || "").toLowerCase().includes(query);

      const matchesHospital =
        hospital === "All" || doctor.hospitalName === hospital;

      const matchesSpec =
        specialization === "All" || doctor.specialization === specialization;

      const matchesFee = maxFee === "all" || doctor.fee <= Number(maxFee);

      const matchesAvailability =
        statusFilter === "all" ||
        (statusFilter === "active" && doctor.available) ||
        (statusFilter === "leave" && !doctor.available);

      return (
        matchesSearch &&
        matchesHospital &&
        matchesSpec &&
        matchesFee &&
        matchesAvailability
      );
    });
  }, [doctors, search, hospital, specialization, maxFee, statusFilter]);

  const groupedByHospital = useMemo(() => {
    const groups = new Map();
    for (const doc of filteredDoctors) {
      const key = doc.hospitalName || "Other Chennai Hospital";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(doc);
    }
    return Array.from(groups.entries());
  }, [filteredDoctors]);

  const resetFilters = useCallback(() => {
    setSearch("");
    setHospital("All");
    setSpecialization("All");
    setMaxFee("all");
    setStatusFilter("all");
    setSearchParams({});
    searchInputRef.current?.focus();
  }, [setSearchParams]);

  const hasActiveFilters =
    search.trim() !== "" ||
    hospital !== "All" ||
    specialization !== "All" ||
    maxFee !== "all" ||
    statusFilter !== "all";

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
          Chennai Doctor Directory
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mt-1">
          Find Your Specialist by Hospital
        </h1>
        <p className="mc-text-muted mt-2 max-w-2xl">
          Browse every specialist grouped by their Chennai hospital: SIMS Hospital (Vadapalani), Lifeline Multispeciality Hospital (Perungudi), and CTS Speciality Hospital (Anna Nagar).
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <button
          type="button"
          onClick={() => setHospital("All")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            hospital === "All"
              ? "bg-blue-600 text-white"
              : "mc-card mc-text-muted hover:text-blue-600"
          }`}
        >
          All Hospitals ({doctors.length})
        </button>
        {CHENNAI_HOSPITALS.map((h) => {
          const count = doctors.filter((d) => d.hospitalName === h.name).length;
          const active = hospital === h.name;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => setHospital(h.name)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "mc-card mc-text-muted hover:text-blue-600"
              }`}
            >
              {h.name} ({count})
            </button>
          );
        })}
      </div>

      <SearchBar
        inputRef={searchInputRef}
        search={search}
        onSearchChange={setSearch}
        hospital={hospital}
        onHospitalChange={setHospital}
        hospitals={hospitals}
        specialization={specialization}
        onSpecializationChange={setSpecialization}
        specializations={specializations}
        maxFee={maxFee}
        onMaxFeeChange={setMaxFee}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
        <p className="text-sm mc-text-muted font-medium">
          {loading
            ? "Loading doctors..."
            : `${filteredDoctors.length} ${
                filteredDoctors.length === 1 ? "specialist" : "specialists"
              } found across ${groupedByHospital.length} ${
                groupedByHospital.length === 1 ? "hospital" : "hospitals"
              }`}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>

      {groupedByHospital.length > 0 ? (
        <div className="space-y-12 mt-8">
          {groupedByHospital.map(([hospitalName, hospitalDocs]) => {
            const hospitalMeta = CHENNAI_HOSPITALS.find(
              (h) => h.name === hospitalName
            );
            return (
              <div key={hospitalName}>
                <div className="mc-subtle rounded-2xl p-4 sm:p-5 mb-5 flex flex-wrap items-center justify-between gap-3 border border-slate-500/15">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Building2 size={20} className="text-blue-600" aria-hidden="true" />
                      {hospitalName}
                    </h2>
                    <p className="text-xs sm:text-sm mc-text-muted mt-1 flex items-center gap-1.5">
                      <MapPin size={14} className="text-blue-600 shrink-0" aria-hidden="true" />
                      {hospitalMeta ? hospitalMeta.address : hospitalDocs[0]?.location}
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-blue-600 text-white">
                    {hospitalDocs.length}{" "}
                    {hospitalDocs.length === 1 ? "Specialist" : "Specialists"}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hospitalDocs.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mc-card rounded-2xl text-center py-16 px-6 mt-6">
          <p className="text-lg font-bold">No matching doctors found</p>
          <p className="mc-text-muted text-sm mt-2">
            Try clearing your filters or searching for another Chennai hospital or specialization.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
          >
            Show All Doctors
          </button>
        </div>
      )}
    </section>
  );
}

export default Doctors;
