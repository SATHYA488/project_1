import { useId } from "react";
import { Search } from "lucide-react";

/**
 * Semantic search landmark for filtering doctors by name, hospital, specialization, fee, and availability.
 */
function SearchBar({
  search,
  onSearchChange,
  specialization,
  onSpecializationChange,
  specializations = [],
  hospital = "All",
  onHospitalChange,
  hospitals = [],
  maxFee,
  onMaxFeeChange,
  statusFilter = "all",
  onStatusFilterChange,
  onSubmit,
  inputRef,
  compact = false,
}) {
  const searchId = useId();
  const hospId = useId();
  const specId = useId();
  const feeId = useId();
  const availId = useId();

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <search>
      <form
        onSubmit={handleFormSubmit}
        aria-label="Doctor directory search"
        className="mc-card rounded-2xl p-4 sm:p-5 shadow-sm"
      >
        <div
          className={`grid gap-4 ${
            compact ? "md:grid-cols-[1fr_220px_auto]" : "md:grid-cols-12"
          } items-end`}
        >
          <div className={compact ? "" : "md:col-span-4"}>
            <label htmlFor={searchId} className="block text-sm font-semibold mb-1.5">
              Search Doctor, Hospital, or Area
            </label>
            <div className="relative flex items-center">
              <Search
                size={18}
                className="absolute left-3.5 mc-text-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id={searchId}
                name="q"
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="e.g. SIMS, Lifeline, CTS, Vadapalani, Chennai..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                className="mc-input w-full rounded-xl pl-10 pr-4 py-2.5"
              />
            </div>
          </div>

          {!compact && onHospitalChange && (
            <div className="md:col-span-3">
              <label htmlFor={hospId} className="block text-sm font-semibold mb-1.5">
                Hospital (Chennai)
              </label>
              <select
                id={hospId}
                name="hospital"
                value={hospital}
                onChange={(e) => onHospitalChange(e.target.value)}
                className="mc-input w-full rounded-xl px-3.5 py-2.5"
              >
                {hospitals.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Chennai Hospitals" : item}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={compact ? "" : "md:col-span-2"}>
            <label htmlFor={specId} className="block text-sm font-semibold mb-1.5">
              Specialization
            </label>
            <select
              id={specId}
              name="specialization"
              value={specialization}
              onChange={(e) => onSpecializationChange(e.target.value)}
              className="mc-input w-full rounded-xl px-3.5 py-2.5"
            >
              {specializations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {!compact && (
            <>
              <div className="md:col-span-2">
                <label htmlFor={feeId} className="block text-sm font-semibold mb-1.5">
                  Max Fee
                </label>
                <select
                  id={feeId}
                  name="maxFee"
                  value={maxFee}
                  onChange={(e) => onMaxFeeChange(e.target.value)}
                  className="mc-input w-full rounded-xl px-3.5 py-2.5"
                >
                  <option value="all">Any Fee</option>
                  <option value="700">Up to ₹700</option>
                  <option value="900">Up to ₹900</option>
                  <option value="1100">Up to ₹1100</option>
                </select>
              </div>

              <div className="md:col-span-1">
                <label htmlFor={availId} className="block text-sm font-semibold mb-1.5">
                  Status
                </label>
                <select
                  id={availId}
                  name="status"
                  value={statusFilter}
                  onChange={(e) => onStatusFilterChange?.(e.target.value)}
                  className="mc-input w-full rounded-xl px-2.5 py-2.5 text-sm"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="leave">On Leave</option>
                </select>
              </div>
            </>
          )}

          {compact && (
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition min-h-12"
            >
              Find Doctors
            </button>
          )}
        </div>
      </form>
    </search>
  );
}

export default SearchBar;
