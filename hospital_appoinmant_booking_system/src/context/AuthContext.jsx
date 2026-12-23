import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./contextRegistry";
import { CHENNAI_HOSPITALS } from "../data/doctors";

const AUTH_STORAGE_KEY = "medicare_patient_profile";
const USERS_STORAGE_KEY = "medicare_registered_users_v1";
const ADMIN_SESSIONS_STORAGE_KEY = "medicare_hospital_admin_sessions_v1";

const DEFAULT_PATIENT_ACCOUNTS = [
  {
    name: "Aarav Patel",
    email: "aarav.patel@medicare.example",
    phone: "9876543210",
    age: "29",
    bloodGroup: "O+",
    password: "patient123",
    role: "patient",
  },
];

function loadStoredJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadUsers() {
  const stored = loadStoredJson(USERS_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return DEFAULT_PATIENT_ACCOUNTS;
}

function toPublicPatient(account) {
  return {
    name: account.name,
    email: account.email,
    phone: account.phone,
    age: account.age || "",
    bloodGroup: account.bloodGroup || "O+",
    role: "patient",
  };
}

/**
 * Manages frontend demonstration patient authentication, profile updates,
 * and per-hospital administrator sessions.
 */
export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(loadUsers);
  const [user, setUser] = useState(() => loadStoredJson(AUTH_STORAGE_KEY));
  const [adminSessions, setAdminSessions] = useState(
    () => loadStoredJson(ADMIN_SESSIONS_STORAGE_KEY, {}) || {}
  );

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ADMIN_SESSIONS_STORAGE_KEY,
        JSON.stringify(adminSessions)
      );
    } catch {
      // Ignore storage errors
    }
  }, [adminSessions]);

  const login = useCallback(
    (email, password) => {
      const normalizedEmail = email.trim().toLowerCase();
      const match = accounts.find(
        (acc) =>
          acc.email.toLowerCase() === normalizedEmail &&
          acc.password === password
      );
      if (!match) {
        return {
          ok: false,
          error:
            "Invalid email or password. Try the demo patient account or register first.",
        };
      }
      const profile = toPublicPatient(match);
      setUser(profile);
      return { ok: true, user: profile };
    },
    [accounts]
  );

  const registerPatient = useCallback(
    ({ name, email, phone, age, bloodGroup, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const exists = accounts.some(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (exists) {
        return {
          ok: false,
          error:
            "An account with this email already exists. Please sign in instead.",
        };
      }

      const newAccount = {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        age: String(age).trim(),
        bloodGroup,
        password,
        role: "patient",
      };

      setAccounts((prev) => [...prev, newAccount]);
      const profile = toPublicPatient(newAccount);
      setUser(profile);
      return { ok: true, user: profile };
    },
    [accounts]
  );

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      const next = {
        ...(prev || { role: "patient" }),
        ...updates,
      };
      if (next.email) {
        const targetEmail = next.email.trim().toLowerCase();
        setAccounts((prevAccounts) =>
          prevAccounts.map((acc) =>
            acc.email.toLowerCase() === targetEmail
              ? { ...acc, ...updates }
              : acc
          )
        );
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const adminLogin = useCallback((hospitalId, username, password) => {
    const hospital = CHENNAI_HOSPITALS.find((h) => h.id === hospitalId);
    if (!hospital) {
      return { ok: false, error: "Unknown hospital portal." };
    }
    const normalized = username.trim().toLowerCase();
    if (
      normalized === hospital.adminUsername &&
      password === hospital.adminPassword
    ) {
      setAdminSessions((prev) => ({
        ...prev,
        [hospital.id]: {
          hospitalId: hospital.id,
          hospitalName: hospital.name,
          username: hospital.adminUsername,
          role: "admin",
          signedInAt: new Date().toISOString(),
        },
      }));
      return { ok: true };
    }
    return {
      ok: false,
      error: `Invalid credentials for ${hospital.name}. Check username and password.`,
    };
  }, []);

  const adminLogout = useCallback((hospitalId) => {
    setAdminSessions((prev) => {
      const next = { ...prev };
      delete next[hospitalId];
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        registerPatient,
        updateProfile,
        logout,
        adminSessions,
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
