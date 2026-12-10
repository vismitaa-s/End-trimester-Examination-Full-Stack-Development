import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Plus, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';

export default function Navbar({ onToggleSidebar, sidebarOpen }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-burgundy text-creme shadow-soft">
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle communities sidebar"
            aria-expanded={sidebarOpen}
            className="md:hidden p-2 rounded-full hover:bg-creme/15 text-creme transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            to="/"
            className="font-editorial text-xl sm:text-2xl font-bold tracking-[0.2em] text-creme hover:opacity-90"
          >
            Threadly
          </Link>
        </div>

        <SearchBar />

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-creme text-burgundy text-xs sm:text-sm font-semibold hover:bg-sand transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Create Post</span>
          </Link>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="User account menu"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-creme/15 text-creme text-xs sm:text-sm font-medium hover:bg-creme/25 transition-colors"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[110px] truncate">{user?.username}</span>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-52 bg-creme text-ink border border-sand rounded-2xl shadow-soft py-2 z-40"
                  >
                    <div className="px-4 py-2 border-b border-sand">
                      <p className="text-xs font-semibold text-burgundy truncate">
                        u/{user?.username}
                      </p>
                      <p className="text-[11px] text-ink/75">{user?.karma ?? 0} karma</p>
                    </div>
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-dusty/50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-burgundy" aria-hidden="true" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-burgundy hover:bg-dusty/50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-creme hover:bg-creme/15 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-dusty text-ink text-xs sm:text-sm font-semibold hover:bg-sand transition-colors"
              >
                Join
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
