import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, History, LayoutGrid, Library, LogOut, Menu, Shield, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import Logo from './Logo.jsx';
import Button from './Button.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `inline-flex h-9 items-center gap-2 rounded-control px-3 text-[13px] font-medium transition-colors ${
      isActive ? 'bg-ink/[0.06] text-ink' : 'text-ink-soft hover:bg-ink/[0.04] hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo to={isAuthenticated ? (user?.role === 'ADMIN' ? '/admin' : '/host/quizzes') : '/'} />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {!isAuthenticated && (
            <>
              <a
                href="/#how-it-works"
                className="inline-flex h-9 items-center rounded-control px-3 text-[13px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.04] hover:text-ink"
              >
                How it works
              </a>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExploreOpen(prev => !prev)}
                  aria-expanded={exploreOpen}
                  className="inline-flex h-9 items-center gap-1 rounded-control px-3 text-[13px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  Explore <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
                {exploreOpen && (
                  <div
                    className="absolute left-0 top-full z-50 mt-2 w-56 rounded-card border border-ink-line bg-cream p-1.5 shadow-sheet"
                    onMouseLeave={() => setExploreOpen(false)}
                  >
                    <Link
                      to="/login"
                      onClick={() => setExploreOpen(false)}
                      className="block rounded-control px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
                    >
                      Host studio and AI builder
                    </Link>
                    <Link
                      to="/library"
                      onClick={() => setExploreOpen(false)}
                      className="block rounded-control px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
                    >
                      Public quiz library
                    </Link>
                    <a
                      href="/#join-card"
                      onClick={() => setExploreOpen(false)}
                      className="block rounded-control px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
                    >
                      Join with a game PIN
                    </a>
                  </div>
                )}
              </div>
            </>
          )}

          {isAuthenticated && user?.role === 'HOST' && (
            <>
              <NavLink to="/host/quizzes" className={navClass}>
                <LayoutGrid className="h-4 w-4" strokeWidth={1.5} /> My quizzes
              </NavLink>
              <NavLink to="/library" className={navClass}>
                <Library className="h-4 w-4" strokeWidth={1.5} /> Public library
              </NavLink>
              <NavLink to="/host/games" className={navClass}>
                <History className="h-4 w-4" strokeWidth={1.5} /> Game history
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navClass}>
              <Shield className="h-4 w-4" strokeWidth={1.5} /> Admin console
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden items-center gap-3 md:flex">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  Log in
                </Link>
                <Link to="/register">
                  <Button size="sm">Create account</Button>
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="text-right leading-tight">
                  <p className="text-[13px] font-medium text-ink">{user?.name}</p>
                  <p className="font-mono text-[11px] text-ink-muted">{user?.role}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" strokeWidth={1.5} /> Log out
                </Button>
              </div>
            )}
          </div>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMenuOpen(prev => !prev)}
            className="rounded-control p-2 text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-ink-line bg-cream px-4 py-3 md:hidden">
          {!isAuthenticated ? (
            <div className="space-y-1">
              <a
                href="/#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
              >
                How it works
              </a>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="mt-2 block rounded-control bg-accent px-3 py-2 text-center text-sm font-medium text-onaccent"
              >
                Create account
              </Link>
            </div>
          ) : (
            <div className="space-y-1">
              {user?.role === 'HOST' && (
                <>
                  <Link
                    to="/host/quizzes"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
                  >
                    My quizzes
                  </Link>
                  <Link
                    to="/library"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
                  >
                    Public library
                  </Link>
                  <Link
                    to="/host/games"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
                  >
                    Game history
                  </Link>
                </>
              )}
              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-control px-3 py-2 text-sm text-ink-soft hover:bg-ink/5"
                >
                  Admin console
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleLogout();
                }}
                className="mt-2 w-full rounded-control border border-ink-line px-3 py-2 text-left text-sm text-signal-red hover:bg-signal-red/5"
              >
                Log out ({user?.name})
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
