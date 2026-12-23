import { DoctorsContext } from "./contextRegistry";
import { useDoctors as useDoctorsState } from "../hooks/useDoctors";

/**
 * Shares the live doctor catalog across patient, doctor, and admin portals.
 */
export function DoctorsProvider({ children }) {
  const doctorApi = useDoctorsState();
  return <DoctorsContext.Provider value={doctorApi}>{children}</DoctorsContext.Provider>;
}
