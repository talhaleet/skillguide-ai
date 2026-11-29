import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowRight, Compass, Menu, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const navLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/features", label: "Features", end: false },
  { to: "/how-it-works", label: "How It Works", end: false },
  { to: "/about", label: "About", end: false },
  { to: "/contact", label: "Contact", end: false },
];

export function PublicLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-900 text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-slate-900">SkillGuide AI</span>
              <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">
                for TaskFlow
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive ? "bg-blue-50 text-blue-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Open Workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-blue-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col space-y-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-blue-50 text-blue-900" : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md bg-blue-900 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Open Workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md bg-blue-900 px-3 py-2 text-center text-sm font-medium text-white"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-900 text-white">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="text-sm font-semibold text-slate-900">SkillGuide AI</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                An adaptive onboarding assistant for TaskFlow that learns your skill level and tailors guidance without
                getting in your way.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Product</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/features" className="hover:text-blue-900">Features</Link></li>
                <li><Link to="/how-it-works" className="hover:text-blue-900">How It Works</Link></li>
                <li><Link to="/register" className="hover:text-blue-900">Try TaskFlow</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">HCI Project</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/about" className="hover:text-blue-900">About &amp; Principles</Link></li>
                <li><Link to="/contact" className="hover:text-blue-900">Contact &amp; Study Sign-up</Link></li>
                <li><Link to="/login" className="hover:text-blue-900">Participant Login</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Privacy &amp; Standards</h2>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                Built to WCAG 2.2 AA standards. Interaction tracking is transparent, user-controlled, and never stores
                passwords or private form content.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} SkillGuide AI — HCI Semester Project (Reference #23).</p>
            <p>React + TypeScript · FastAPI · Neon PostgreSQL</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
