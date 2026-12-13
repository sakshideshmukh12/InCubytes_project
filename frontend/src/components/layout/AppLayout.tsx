import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

export function AppLayout() {
  const { user, signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navClassName = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? "nav-link-active" : ""}`;

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-950 text-white shadow-xl">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link className="flex items-center gap-3" to={user ? "/" : "/login"}>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-coral-400 font-black text-ink-950">
              G
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight">
                Gather
              </span>
              <span className="block text-[10px] uppercase tracking-[0.25em] text-slate-400">
                Moments, together
              </span>
            </span>
          </Link>
          {user && (
            <>
              <button
                aria-controls="app-navigation"
                aria-expanded={isMenuOpen}
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="button-secondary border-white/20 bg-transparent text-white hover:border-coral-300 hover:bg-white/10 hover:text-coral-200 md:hidden"
                onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                type="button"
              >
                {isMenuOpen ? "Close" : "Menu"}
              </button>
              <nav
                className={`app-nav text-sm font-medium ${isMenuOpen ? "app-nav-open" : ""}`}
                id="app-navigation"
                aria-label="Main navigation"
              >
              <NavLink className={navClassName} onClick={closeMenu} to="/" end>
                Discover
              </NavLink>
              <NavLink className={navClassName} onClick={closeMenu} to="/bookings">
                My bookings
              </NavLink>
              {user.role === "ADMIN" && (
                <NavLink className={navClassName} onClick={closeMenu} to="/admin/events">
                  Manage events
                </NavLink>
              )}
              <button
                className="rounded-xl border border-white/20 px-4 py-2 font-semibold transition hover:border-coral-300 hover:text-coral-200"
                onClick={() => {
                  closeMenu();
                  signOut();
                }}
                type="button"
              >
                Sign out
              </button>
              </nav>
            </>
          )}
        </div>
      </header>
      <main className="min-h-[calc(100vh-160px)]">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500">
        Find your next favorite moment.
      </footer>
    </div>
  );
}
