import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthCompanionIllustration from "../components/illustrations/AuthCompanionIllustration";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/workspace";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  function validate(values = { email, password }) {
    const errs = {};
    const trimmed = values.email.trim();
    if (!trimmed) errs.email = "Email address is required.";
    else if (!EMAIL_RE.test(trimmed)) errs.email = "Enter a valid email address.";

    if (!values.password) errs.password = "Password is required.";
    return errs;
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors(validate());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const errs = validate();
    setFieldErrors(errs);
    setFormError(null);

    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.fields) setFieldErrors((prev) => ({ ...prev, ...err.fields }));
      setFormError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-fade-up">
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 hidden lg:block space-y-4">
          <AuthCompanionIllustration />
          <p className="text-xs text-graphite font-medium leading-relaxed px-2">
            Your problem history, hint escalations, and AI-dependency telemetry are kept private inside
            your personal research profile.
          </p>
        </div>

        <div className="lg:col-span-7 max-w-md w-full mx-auto lg:max-w-none">
          <div className="surface-panel p-6 sm:p-9">
            <div className="mb-6">
              <div className="section-eyebrow mb-3">Welcome Back</div>
              <h1 className="font-display text-3xl font-bold text-ink">
                Sign in to your workspace
              </h1>
              <p className="text-sm text-muted mt-1.5 font-medium">
                Resume coding sessions and check your progress.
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
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched.email) setFieldErrors(validate({ email: e.target.value, password }));
                  }}
                  onBlur={() => handleBlur("email")}
                  placeholder="you@university.edu"
                  className={`input-field ${touched.email && fieldErrors.email ? "input-field-error" : ""}`}
                />
                {touched.email && fieldErrors.email && (
                  <p className="text-xs font-semibold text-terracotta mt-1.5">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (touched.password) setFieldErrors(validate({ email, password: e.target.value }));
                    }}
                    onBlur={() => handleBlur("password")}
                    placeholder="Enter your password"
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
                {touched.password && fieldErrors.password && (
                  <p className="text-xs font-semibold text-terracotta mt-1.5">{fieldErrors.password}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="inline-flex items-center gap-2 text-ink font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-2 border-ink text-ink focus:ring-butter"
                  />
                  Keep me signed in for 30 days
                </label>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t-2 border-ink text-sm text-graphite font-medium">
              New to AACM?{" "}
              <Link to="/register" className="link-underline">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
