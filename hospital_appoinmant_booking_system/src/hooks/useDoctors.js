import { useCallback, useEffect, useMemo, useState } from "react";
import initialDoctors, { DEFAULT_TIME_SLOTS, HOSPITAL_INFO } from "../data/doctors";

const DOCTORS_STORAGE_KEY = "medicare_doctors_catalog_v4";

/**
 * Custom hook managing the doctor directory, filtering, and admin updates.
 */
export function useDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DOCTORS_STORAGE_KEY);
      if (saved) {
        setDoctors(JSON.parse(saved));
      } else {
        setDoctors(initialDoctors);
      }
    } catch {
      setDoctors(initialDoctors);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctors));
      } catch {
        // Ignore storage errors
      }
    }
  }, [doctors, loading]);

  const specializations = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialization)));
    return ["All", ...unique];
  }, [doctors]);

  const hospitals = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.hospitalName)));
    return ["All", ...unique];
  }, [doctors]);

  const getDoctorById = useCallback(
    (id) => doctors.find((doc) => doc.id === Number(id)),
    [doctors]
  );

  const addDoctor = useCallback((doctorInput) => {
    setDoctors((prev) => {
      const nextId = prev.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const newDoc = {
        id: nextId,
        name: doctorInput.name.trim(),
        specialization: doctorInput.specialization,
        department: doctorInput.department || doctorInput.specialization,
        experience: Number(doctorInput.experience) || 5,
        qualification: doctorInput.qualification.trim() || "MBBS, MD",
        fee: Number(doctorInput.fee) || 600,
        rating: 4.8,
        reviewsCount: 12,
        hospitalName: doctorInput.hospitalName?.trim() || HOSPITAL_INFO.name,
        location: doctorInput.location?.trim() || `Greams Road, ${HOSPITAL_INFO.city}`,
        hospitalWing: doctorInput.hospitalWing?.trim() || "Block A — Specialist Clinic",
        consultationHours: "Mon – Sat, 09:00 AM – 05:00 PM",
        languages: ["English", "Hindi"],
        image:
          doctorInput.image?.trim() ||
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500&auto=format&fit=crop&q=80",
        available: doctorInput.available ?? true,
        slots: DEFAULT_TIME_SLOTS,
        about:
          doctorInput.about?.trim() ||
          "Specialist physician committed to patient-centered clinical care.",
      };
      return [...prev, newDoc];
    });
  }, []);

  const toggleAvailability = useCallback((id) => {
    setDoctors((prev) =>
      prev.map((doc) =>
        doc.id === Number(id) ? { ...doc, available: !doc.available } : doc
      )
    );
  }, []);

  const removeDoctor = useCallback((id) => {
    setDoctors((prev) => prev.filter((doc) => doc.id !== Number(id)));
  }, []);

  return {
    doctors,
    loading,
    specializations,
    hospitals,
    getDoctorById,
    addDoctor,
    toggleAvailability,
    removeDoctor,
  };
}
