import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  UserRound,
  Phone,
  Droplets,
  Calendar,
  LogOut,
} from "lucide-react";
import { useAuth, useToast } from "../hooks/useContexts";
import { syncFormValidationAria } from "../utils/formAria";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

/**
 * Patient sign-in and registration portal collecting name, phone number, age,
 * blood group, email, and password.
 */
function Login() {
  const navigate = useNavigate();
  const { user, login, registerPatient, logout } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const formRef = useRef(null);
  const nameId = useId();
  const phoneId = useId();
  const ageId = useId();
  const bloodId = useId();
  const emailId = useId();
  const passwordId = useId();
  const warningId = useId();
  const rulesId = useId();

  useEffect(() => {
    if (!user) {
      return syncFormValidationAria(formRef.current);
    }
  }, [mode, user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formRef.current && !formRef.current.checkValidity()) {
      formRef.current.querySelector(":invalid")?.focus();
      return;
    }

    if (mode === "register") {
      const result = registerPatient({
        name,
        email,
        phone,
        age,
        bloodGroup,
        password,
      });
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }
      showToast(`Welcome ${result.user.name}! Patient profile created.`, {
        type: "success",
        title: "Account Created",
      });
    } else {
      const result = login(email, password);
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }
      showToast(`Signed in as ${result.user.name}.`, {
        type: "success",
        title: "Welcome Back",
      });
    }

    navigate("/dashboard?tab=profile");
  };

  if (user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="mc-card rounded-3xl p-7 sm:p-8 w-full max-w-md shadow-sm">
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-2xl mc-subtle text-blue-600">
              <UserRound size={28} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-sm mc-text-muted">{user.email}</p>
            </div>
          </div>

          <div className="mc-subtle rounded-2xl p-4 mt-6 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs mc-text-muted flex items-center gap-1">
                <Phone size={12} aria-hidden="true" /> Phone
              </p>
              <p className="font-bold mt-0.5">{user.phone}</p>
            </div>
            <div>
              <p className="text-xs mc-text-muted flex items-center gap-1">
                <Droplets size={12} className="text-red-500" aria-hidden="true" /> Blood Group
              </p>
              <p className="font-bold mt-0.5">{user.bloodGroup || "Not set"}</p>
            </div>
            <div>
              <p className="text-xs mc-text-muted flex items-center gap-1">
                <Calendar size={12} aria-hidden="true" /> Age
              </p>
              <p className="font-bold mt-0.5">
                {user.age ? `${user.age} yrs` : "Not set"}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/dashboard?tab=profile"
              className="w-full text-center bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              Manage Profile &amp; Appointments
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                showToast("Signed out of patient account.", {
                  type: "info",
                  title: "Signed Out",
                });
              }}
              className="w-full mc-card py-3 rounded-xl font-semibold text-red-600 hover:border-red-500 transition inline-flex items-center justify-center gap-2"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="mc-card rounded-3xl p-7 sm:p-8 w-full max-w-md shadow-sm">
        <div className="flex justify-center text-blue-600">
          <span className="p-3 rounded-2xl mc-subtle">
            <Stethoscope size={34} aria-hidden="true" />
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-center mt-4">
          {mode === "login" ? "Patient Portal Sign In" : "Create Patient Account"}
        </h1>
        <p className="text-center mc-text-muted text-sm mt-1.5">
          {mode === "login"
            ? "Sign in to access your profile and hospital appointments."
            : "Register with your name, phone number, age, and blood group."}
        </p>

        <div className="grid grid-cols-2 gap-2 mc-muted p-1 rounded-xl mt-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setAuthError("");
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === "login" ? "mc-card shadow-sm text-blue-600" : "mc-text-muted"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setAuthError("");
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === "register" ? "mc-card shadow-sm text-blue-600" : "mc-text-muted"
            }`}
          >
            Register
          </button>
        </div>

        <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <>
              <div className="mc-field">
                <label htmlFor={nameId} className="block text-sm font-semibold mb-1.5">
                  Full Name
                </label>
                <input
                  id={nameId}
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  enterKeyHint="next"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setAuthError("");
                  }}
                  placeholder="Karthik Subramanian"
                  className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                />
                <p className="mc-error-msg">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter your full name.
                </p>
              </div>

              <div className="mc-field">
                <label htmlFor={phoneId} className="block text-sm font-semibold mb-1.5">
                  Phone Number
                </label>
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  autoComplete="tel-national"
                  enterKeyHint="next"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setAuthError("");
                  }}
                  placeholder="9876543210"
                  className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                />
                <p className="mc-error-msg">
                  <AlertCircle size={14} aria-hidden="true" />
                  Enter a valid 10-digit mobile number.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="mc-field">
                  <label htmlFor={ageId} className="block text-sm font-semibold mb-1.5">
                    Age
                  </label>
                  <input
                    id={ageId}
                    name="age"
                    type="number"
                    required
                    min={1}
                    max={120}
                    enterKeyHint="next"
                    value={age}
                    onChange={(e) => {
                      setAge(e.target.value);
                      setAuthError("");
                    }}
                    placeholder="28"
                    className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
                  />
                  <p className="mc-error-msg">
                    <AlertCircle size={14} aria-hidden="true" />
                    Age (1–120).
                  </p>
                </div>

                <div>
                  <label htmlFor={bloodId} className="block text-sm font-semibold mb-1.5">
                    Blood Group
                  </label>
                  <select
                    id={bloodId}
                    name="bloodGroup"
                    required
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="mc-input w-full rounded-xl px-3.5 py-2.5"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="mc-field">
            <label htmlFor={emailId} className="block text-sm font-semibold mb-1.5">
              Email Address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setAuthError("");
              }}
              placeholder="patient@example.com"
              className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
            />
            <p className="mc-error-msg">
              <AlertCircle size={14} aria-hidden="true" />
              Enter a valid email address.
            </p>
          </div>

          <div className="mc-field">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor={passwordId} className="text-sm font-semibold">
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-describedby={warningId}
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                {showPassword ? (
                  <>
                    <EyeOff size={14} aria-hidden="true" /> Hide
                  </>
                ) : (
                  <>
                    <Eye size={14} aria-hidden="true" /> Show
                  </>
                )}
              </button>
            </div>
            <span id={warningId} className="visually-hidden">
              Warning: showing the password displays characters on screen.
            </span>
            <span id={rulesId} className="block text-xs mc-text-muted mb-1.5">
              Minimum 6 characters.
            </span>
            <input
              id={passwordId}
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              enterKeyHint="done"
              aria-describedby={rulesId}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setAuthError("");
              }}
              placeholder="Enter password"
              className="mc-input mc-validated w-full rounded-xl px-4 py-2.5"
            />
            <p className="mc-error-msg">
              <AlertCircle size={14} aria-hidden="true" />
              Password must be at least 6 characters.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-500/10 text-red-600 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold mt-2 hover:bg-blue-700 transition"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {mode === "login" && (
          <div className="mc-subtle rounded-2xl p-4 mt-5 text-xs space-y-1.5 border border-slate-500/15">
            <p className="font-bold flex items-center gap-1.5 text-blue-600">
              <KeyRound size={14} aria-hidden="true" />
              Demo Patient Login (Frontend Prototype)
            </p>
            <p className="mc-text-muted">
              Email: <code className="font-bold">aarav.patel@medicare.example</code> · Password:{" "}
              <code className="font-bold">patient123</code>
            </p>
            <button
              type="button"
              onClick={() => {
                setEmail("aarav.patel@medicare.example");
                setPassword("patient123");
                setAuthError("");
              }}
              className="text-blue-600 font-semibold hover:underline"
            >
              Fill Demo Patient Credentials
            </button>
          </div>
        )}

        <p className="text-center mc-text-muted mt-6 text-sm">
          Ready to book right away?{" "}
          <Link to="/doctors" className="text-blue-600 font-bold hover:underline">
            Find a Doctor
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
