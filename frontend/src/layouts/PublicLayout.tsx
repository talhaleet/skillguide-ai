import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowRight, CheckCircle2, Compass, Mail, Menu, ShieldCheck, X } from "lucide-react";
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
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-zinc-900">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-zinc-900">SkillGuide AI</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive ? "bg-teal-50 text-teal-800" : "text-zinc-600 hover:bg-stone-100 hover:text-zinc-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
              >
                Workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-zinc-600 hover:bg-stone-100 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col space-y-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-teal-50 text-teal-800" : "text-zinc-700 hover:bg-stone-100"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-teal-700 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Open Workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-center text-sm font-medium text-zinc-700"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-teal-700 px-3 py-2 text-center text-sm font-medium text-white"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Rich Production Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 text-zinc-300">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          {/* Top Brand + Newsletter Row */}
          <div className="flex flex-col justify-between gap-8 border-b border-zinc-800 pb-12 lg:flex-row lg:items-center">
            <div className="max-w-md">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-lg font-bold tracking-tight text-white">SkillGuide AI</span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Smart onboarding and clean project management built for teams that value speed, clarity, and user
                control.
              </p>
            </div>

            <div className="w-full max-w-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">Product updates</p>
              <p className="mt-1 text-sm text-zinc-400">Get occasional updates on new features and improvements.</p>
              {subscribed ? (
                <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-teal-950/80 px-3.5 py-2 text-xs font-medium text-teal-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  You are subscribed.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-teal-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-500"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Subscribe
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Product</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link to="/features" className="transition-colors hover:text-teal-400">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="transition-colors hover:text-teal-400">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition-colors hover:text-teal-400">
                    Get Started
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="transition-colors hover:text-teal-400">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Workspace</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link to="/dashboard" className="transition-colors hover:text-teal-400">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/projects" className="transition-colors hover:text-teal-400">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link to="/tasks" className="transition-colors hover:text-teal-400">
                    Tasks
                  </Link>
                </li>
                <li>
                  <Link to="/team" className="transition-colors hover:text-teal-400">
                    Team
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Company</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link to="/about" className="transition-colors hover:text-teal-400">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-teal-400">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/analytics" className="transition-colors hover:text-teal-400">
                    Progress Insights
                  </Link>
                </li>
                <li>
                  <Link to="/settings" className="transition-colors hover:text-teal-400">
                    Privacy Settings
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Trust &amp; Privacy</h2>
              <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  User-controlled data
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  Personalization is optional and transparent. Passwords and private text are never stored or tracked.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-800 pt-8 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} SkillGuide AI. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link to="/about" className="hover:text-zinc-300">
                Privacy
              </Link>
              <Link to="/contact" className="hover:text-zinc-300">
                Support
              </Link>
              <span className="inline-flex items-center gap-1.5 text-teal-400">
                <span className="h-2 w-2 rounded-full bg-teal-400" aria-hidden="true" />
                All systems operational
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
