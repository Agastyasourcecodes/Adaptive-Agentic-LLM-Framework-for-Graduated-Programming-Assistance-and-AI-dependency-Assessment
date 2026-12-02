import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { ArrowDownToLine, LogOut, Menu, X } from "lucide-react";
import { DOCUMENTATION_PATH } from "../api/client";
import { useAuth } from "../context/AuthContext";
import BrandMark from "./illustrations/BrandMark";

const navLinkClass = ({ isActive }) =>
  `font-display text-sm font-semibold px-3.5 py-1.5 rounded-xl border transition-all duration-150 ${
    isActive
      ? "bg-butter border-ink text-ink shadow-brutal-sm"
      : "border-transparent text-graphite hover:text-ink hover:bg-butterSoft/70"
  }`;

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-ivory/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-4">
          {/* Brand & Research Identity */}
          <Link to="/" className="flex items-center gap-3 min-w-0 group">
            <BrandMark className="w-9 h-9 shrink-0 transition-transform duration-150 group-hover:-rotate-3" />
            <div className="min-w-0">
              <div className="font-display text-base sm:text-[17px] font-semibold text-ink truncate leading-snug">
                Adaptive Agentic LLM Framework
              </div>
              <div className="text-[11px] text-muted truncate hidden sm:block font-medium">
                Graduated Programming Assistance &amp; AI-Dependency Assessment · Research Purpose Only
              </div>
            </div>
          </Link>

          {/* Desktop Navigation + Utilities */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <nav className="flex items-center gap-1 mr-2" aria-label="Primary">
              <NavLink to="/" end className={navLinkClass}>
                Overview
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/workspace" className={navLinkClass}>
                Workspace
              </NavLink>
              <NavLink to="/coding-lab" className={navLinkClass}>Coding Lab</NavLink>
            </nav>

            <a
              href={DOCUMENTATION_PATH}
              download
              className="btn-secondary py-1.5 px-3 text-xs whitespace-nowrap"
              title={`Configured to fetch: ${DOCUMENTATION_PATH}`}
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              Docs
            </a>

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 pl-2 ml-1 border-l border-ink/20">
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-mintSoft border border-ink/70">
                  <span className="w-6 h-6 rounded-lg bg-mint border border-ink text-ink text-[11px] font-mono font-semibold flex items-center justify-center">
                    {initials}
                  </span>
                  <div className="leading-tight max-w-[115px]">
                    <div className="text-xs font-semibold text-ink truncate">{user.name}</div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-graphite">{user.role}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-ghost px-2 py-1.5 text-xs hover:bg-peachSoft"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pl-2 ml-1 border-l border-ink/20">
                <Link to="/login" className="btn-ghost py-1.5 px-3 text-xs">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary py-1.5 px-3.5 text-xs">
                  Join Free
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="lg:hidden btn-secondary p-2 rounded-xl"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-ink/20 space-y-3 animate-fade-up">
            <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Overview
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Dashboard
              </NavLink>
              <NavLink to="/workspace" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Workspace
              </NavLink>
              <NavLink to="/coding-lab" className={navLinkClass} onClick={() => setMobileOpen(false)}>Coding Lab</NavLink>
            </nav>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ink/20">
              <a
                href={DOCUMENTATION_PATH}
                download
                className="btn-secondary py-2 px-3 text-xs flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                Docs
              </a>

              {isAuthenticated ? (
                <button onClick={handleLogout} className="btn-secondary bg-peachSoft py-2 px-3 text-xs flex-1">
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out ({user.name.split(" ")[0]})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-secondary py-2 px-3 text-xs flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary py-2 px-3 text-xs flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Join Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
