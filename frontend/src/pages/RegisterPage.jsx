import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, Check, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthCompanionIllustration from "../components/illustrations/AuthCompanionIllustration";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PASSWORD_RULES = [
  { id: "len", label: "8+ chars", test: (p) => p.length >= 8 },
  { id: "upper", label: "Uppercase", test: (p) => /[A-Z]/.test(p) },
  { id: "lower", label: "Lowercase", test: (p) => /[a-z]/.test(p) },
  { id: "num", label: "Number", test: (p) => /[0-9]/.test(p) },
  { id: "spec", label: "Symbol", test: (p) => /[^A-Za-z0-9]/.test(p) }
];

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/workspace", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const ruleStatus = useMemo(
    () => PASSWORD_RULES.map((r) => ({ ...r, met: r.test(password) })),
    [password]
  );
  const metCount = ruleStatus.filter((r) => r.met).length;

  const strengthLabel =
    metCount <= 1 ? "Weak" : metCount <= 3 ? "Fair" : metCount === 4 ? "Good" : "Strong";
  const strengthColor =
    metCount <= 1
      ? "bg-peach"
      : metCount <= 3
      ? "bg-butter"
      : metCount === 4
      ? "bg-sky"
      : "bg-mint";

  function validate(values = { name, email, password, confirmPassword }) {
    const errs = {};
    const trimmedName = values.name.trim();
    if (!trimmedName) errs.name = "Full name is required.";
    else if (trimmedName.length < 2 || trimmedName.length > 60) {
      errs.name = "Name must be between 2 and 60 characters.";
    }

    const trimmedEmail = values.email.trim();
    if (!trimmedEmail) errs.email = "Email address is required.";
    else if (!EMAIL_RE.test(trimmedEmail)) errs.email = "Enter a valid email address.";

    const failedRules = PASSWORD_RULES.filter((r) => !r.test(values.password));
    if (!values.password) {
      errs.password = "Password is required.";
    } else if (failedRules.length > 0) {
      errs.password = "Password must meet all security criteria below.";
    }

    if (!values.confirmPassword) {
      errs.confirmPassword = "Confirm your password.";
    } else if (values.confirmPassword !== values.password) {
      errs.confirmPassword = "Passwords do not match.";
    }

    return errs;
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors(validate());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    const errs = validate();
    setFieldErrors(errs);
    setFormError(null);

    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        role
      });
      navigate("/workspace", { replace: true });
    } catch (err) {
      if (err.fields) setFieldErrors((prev) => ({ ...prev, ...err.fields }));
      setFormError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-fade-up">
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 hidden lg:block space-y-4">
          <AuthCompanionIllustration />
          <p className="text-xs text-graphite font-medium leading-relaxed px-2">
            Your code is never persisted to MongoDB — only problem statements and deterministic scoring
            parameters (<code className="font-mono font-bold text-ink">H, I, R, T</code>) are stored.
          </p>
        </div>

        <div className="lg:col-span-7 max-w-lg w-full mx-auto lg:max-w-none">
          <div className="surface-panel p-6 sm:p-8">
            <div className="mb-6">
              <div className="section-eyebrow mb-3">Create Profile</div>
              <h1 className="font-display text-3xl font-bold text-ink">
                Join the AACM platform
              </h1>
              <p className="text-sm text-muted mt-1.5 font-medium">
                Start practicing with graduated hints and track your independent coding growth.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-terracottaSoft px-3.5 py-3 text-sm font-semibold text-ink"
              >
                <AlertCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (touched.name) setFieldErrors(validate({ name: e.target.value, email, password, confirmPassword }));
                    }}
                    onBlur={() => handleBlur("name")}
                    placeholder="Ada Lovelace"
                    className={`input-field ${touched.name && fieldErrors.name ? "input-field-error" : ""}`}
                  />
                  {touched.name && fieldErrors.name && (
                    <p className="text-xs font-semibold text-terracotta mt-1">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                    Email address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (touched.email) setFieldErrors(validate({ name, email: e.target.value, password, confirmPassword }));
                    }}
                    onBlur={() => handleBlur("email")}
                    placeholder="ada@research.edu"
                    className={`input-field ${touched.email && fieldErrors.email ? "input-field-error" : ""}`}
                  />
                  {touched.email && fieldErrors.email && (
                    <p className="text-xs font-semibold text-terracotta mt-1">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">Profile role</span>
                <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Account role">
                  {[
                    { id: "student", label: "Student", sub: "Practice & telemetry", bg: "bg-mintSoft" },
                    { id: "researcher", label: "Researcher", sub: "Study & evaluation", bg: "bg-lavenderSoft" }
                  ].map((opt) => {
                    const active = role === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setRole(opt.id)}
                        className={`text-left px-3.5 py-2.5 rounded-2xl border-2 border-ink transition-all duration-150 ${
                          active
                            ? `${opt.bg} shadow-brutal-sm`
                            : "bg-ivory hover:bg-butterSoft/50"
                        }`}
                      >
                        <div className="font-display text-sm font-bold text-ink">{opt.label}</div>
                        <div className="text-[11px] font-medium text-graphite">{opt.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (touched.password || touched.confirmPassword) {
                        setFieldErrors(validate({ name, email, password: e.target.value, confirmPassword }));
                      }
                    }}
                    onBlur={() => handleBlur("password")}
                    placeholder="Create a strong password"
                    className={`input-field pr-10 ${touched.password && fieldErrors.password ? "input-field-error" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite hover:text-ink transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-graphite font-semibold">Strength</span>
                      <span className="font-mono text-ink font-bold">{strengthLabel}</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {PASSWORD_RULES.map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-2 rounded-full border border-ink transition-colors duration-200 ${
                            idx < metCount ? strengthColor : "bg-ivory"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {ruleStatus.map((r) => (
                    <span
                      key={r.id}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border transition-colors ${
                        r.met
                          ? "bg-mintSoft border-ink text-ink"
                          : "bg-ivory border-ink/25 text-muted"
                      }`}
                    >
                      <Check className={`w-3 h-3 ${r.met ? "opacity-100" : "opacity-30"}`} />
                      {r.label}
                    </span>
                  ))}
                </div>

                {touched.password && fieldErrors.password && (
                  <p className="text-xs font-semibold text-terracotta mt-1.5">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (touched.confirmPassword) {
                        setFieldErrors(validate({ name, email, password, confirmPassword: e.target.value }));
                      }
                    }}
                    onBlur={() => handleBlur("confirmPassword")}
                    placeholder="Re-enter password"
                    className={`input-field pr-10 ${touched.confirmPassword && fieldErrors.confirmPassword ? "input-field-error" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite hover:text-ink transition-colors p-1"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {touched.confirmPassword && fieldErrors.confirmPassword && (
                  <p className="text-xs font-semibold text-terracotta mt-1">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t-2 border-ink text-sm text-graphite font-medium">
              Already have an account?{" "}
              <Link to="/login" className="link-underline">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
