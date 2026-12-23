import { useCallback, useEffect, useReducer } from "react";
import { BookingContext } from "./contextRegistry";

const STORAGE_KEY = "medicare_appointments_v2";
const SEEDED_KEY = "medicare_appointments_seeded_v2";

function formatOffsetDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toLocaleDateString("en-CA");
}

function createInitialAppointments() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    if (!localStorage.getItem(SEEDED_KEY)) {
      localStorage.setItem(SEEDED_KEY, "true");
      return [
        {
          id: "apt-demo-upcoming",
          doctorId: 1,
          doctorName: "Dr. K. Jai Shankar",
          hospitalName: "SIMS Hospital",
          location: "Vadapalani, Chennai",
          specialization: "Cardiologist",
          fee: 900,
          patientName: "Aarav Patel",
          email: "aarav.patel@medicare.example",
          phone: "9876543210",
          date: formatOffsetDate(2),
          time: "10:00 AM",
          reason: "Routine blood pressure & ECG follow-up",
          status: "Confirmed",
          createdAt: new Date().toISOString(),
        },
        {
          id: "apt-demo-past",
          doctorId: 6,
          doctorName: "Dr. Radha Ashok Kumar",
          hospitalName: "Lifeline Multispeciality Hospital",
          location: "Perungudi (OMR), Chennai",
          specialization: "General Physician",
          fee: 600,
          patientName: "Aarav Patel",
          email: "aarav.patel@medicare.example",
          phone: "9876543210",
          date: formatOffsetDate(-5),
          time: "11:00 AM",
          reason: "Annual wellness & diabetes checkup",
          status: "Completed",
          createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
        },
      ];
    }
    return [];
  } catch {
    return [];
  }
}

function appointmentReducer(state, action) {
  switch (action.type) {
    case "ADD_APPOINTMENT":
      return [action.payload, ...state];
    case "CANCEL_APPOINTMENT":
      return state.map((item) =>
        item.id === action.payload ? { ...item, status: "Cancelled" } : item
      );
    case "COMPLETE_APPOINTMENT":
      return state.map((item) =>
        item.id === action.payload ? { ...item, status: "Completed" } : item
      );
    case "RESCHEDULE_APPOINTMENT":
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              date: action.payload.date,
              time: action.payload.time,
              status: "Confirmed",
            }
          : item
      );
    default:
      return state;
  }
}

/**
 * Provides appointment state and mutation actions backed by useReducer and localStorage.
 */
export function BookingProvider({ children }) {
  const [appointments, dispatch] = useReducer(
    appointmentReducer,
    undefined,
    createInitialAppointments
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [appointments]);

  const isSlotBooked = useCallback(
    (doctorId, date, time) =>
      appointments.some(
        (item) =>
          item.doctorId === Number(doctorId) &&
          item.date === date &&
          item.time === time &&
          item.status !== "Cancelled"
      ),
    [appointments]
  );

  const getBookedSlotsForDoctorDate = useCallback(
    (doctorId, date) =>
      appointments
        .filter(
          (item) =>
            item.doctorId === Number(doctorId) &&
            item.date === date &&
            item.status !== "Cancelled"
        )
        .map((item) => item.time),
    [appointments]
  );

  const addAppointment = useCallback((appointment) => {
    const record = {
      ...appointment,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `apt-${Date.now()}`,
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: "ADD_APPOINTMENT", payload: record });
    return record;
  }, []);

  const cancelAppointment = useCallback((id) => {
    dispatch({ type: "CANCEL_APPOINTMENT", payload: id });
  }, []);

  const completeAppointment = useCallback((id) => {
    dispatch({ type: "COMPLETE_APPOINTMENT", payload: id });
  }, []);

  const rescheduleAppointment = useCallback((id, date, time) => {
    dispatch({ type: "RESCHEDULE_APPOINTMENT", payload: { id, date, time } });
  }, []);

  return (
    <BookingContext.Provider
      value={{
        appointments,
        addAppointment,
        cancelAppointment,
        completeAppointment,
        rescheduleAppointment,
        isSlotBooked,
        getBookedSlotsForDoctorDate,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}
