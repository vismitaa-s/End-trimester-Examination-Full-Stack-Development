import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Flame, LayoutDashboard, Users, MessageCircleHeart, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFeedbackPageUrl } from '../api/client';

export default function Sidebar({ communities = [], isOpen, onClose }) {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen, onClose]);

  const joinedIds = new Set(
    (user?.joinedCommunities || []).map((c) => (c?._id || c)?.toString())
  );

  const joinedCommunities = communities.filter((c) => joinedIds.has(c._id?.toString()));
  const exploreCommunities = communities.filter((c) => !joinedIds.has(c._id?.toString()));

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
      isActive
        ? 'bg-burgundy text-creme'
        : 'text-ink hover:bg-dusty/60'
    }`;

  const content = (
    <div className="space-y-6">
      <div className="flex items-center justify-between md:hidden pb-2 border-b border-ink/10">
        <span className="font-editorial text-lg font-bold text-burgundy">Navigation</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation drawer"
          className="p-1.5 rounded-full hover:bg-dusty/60 text-ink"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Sidebar feeds" className="space-y-1">
        <NavLink to="/" end className={navLinkClass} onClick={onClose}>
          <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
          Home Feed
        </NavLink>
        <NavLink to="/?sort=top&time=week" className={navLinkClass} onClick={onClose}>
          <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          Popular Threads
        </NavLink>
        {isAuthenticated && (
          <NavLink to="/dashboard" className={navLinkClass} onClick={onClose}>
            <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
            Dashboard
          </NavLink>
        )}
      </nav>

      {isAuthenticated && joinedCommunities.length > 0 && (
        <section aria-label="Joined communities" className="space-y-2">
          <h3 className="px-3 text-[11px] font-bold uppercase tracking-widest text-burgundy">
            Your Communities
          </h3>
          <ul className="space-y-1">
            {joinedCommunities.map((comm) => (
              <li key={comm._id}>
                <NavLink to={`/r/${comm.name}`} className={navLinkClass} onClick={onClose}>
                  <Users className="w-4 h-4 shrink-0 text-burgundy" aria-hidden="true" />
                  <span className="truncate">r/{comm.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="All communities" className="space-y-2">
        <h3 className="px-3 text-[11px] font-bold uppercase tracking-widest text-burgundy">
          {isAuthenticated && joinedCommunities.length > 0 ? 'Discover Communities' : 'Communities'}
        </h3>
        <ul className="space-y-1">
          {(isAuthenticated && joinedCommunities.length > 0
            ? exploreCommunities
            : communities
          ).map((comm) => (
            <li key={comm._id}>
              <NavLink to={`/r/${comm.name}`} className={navLinkClass} onClick={onClose}>
                <Users className="w-4 h-4 shrink-0 text-burgundy" aria-hidden="true" />
                <span className="truncate">r/{comm.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-2 border-t border-ink/10">
        <a
          href={getFeedbackPageUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-burgundy hover:bg-dusty/50 transition-colors"
        >
          <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
          Send Platform Feedback
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside className="hidden md:block bg-sand/75 border border-sand rounded-2xl p-4 shadow-soft h-fit sticky top-20">
        {content}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-ink/45"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-creme border-r border-sand p-5 h-full overflow-y-auto shadow-soft z-50">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
