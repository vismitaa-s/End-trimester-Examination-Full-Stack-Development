import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Compass, Sparkles, ShieldCheck } from 'lucide-react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import ServerWakeupBanner from './ServerWakeupBanner';
import { fetchCommunities } from '../api/communities';

export default function Layout() {
  const [communities, setCommunities] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightPanelContent, setRightPanelContent] = useState(null);
  const location = useLocation();

  const loadCommunities = useCallback(async () => {
    try {
      const data = await fetchCommunities();
      setCommunities(data || []);
    } catch {
      // Communities sidebar degrades gracefully if request fails
    }
  }, []);

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  // Reset custom right panel on route change unless the new page sets one
  useEffect(() => {
    setRightPanelContent(null);
  }, [location.pathname]);

  const isWideTwoColumnRoute =
    location.pathname.startsWith('/submit') || location.pathname.startsWith('/dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-creme text-ink">
      <ServerWakeupBanner />
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-[230px_1fr] lg:grid-cols-[235px_1fr_290px] gap-6">
        <Sidebar
          communities={communities}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main
          className={`min-w-0 ${
            isWideTwoColumnRoute ? 'lg:col-span-2' : ''
          }`}
        >
          <Outlet
            context={{
              communities,
              refreshCommunities: loadCommunities,
              setRightPanelContent,
            }}
          />
        </main>

        {!isWideTwoColumnRoute && (
          <aside aria-label="Community highlights" className="hidden lg:block space-y-4">
            {rightPanelContent || (
              <>
                <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-3">
                  <div className="flex items-center gap-2 text-burgundy">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <h2 className="font-editorial text-base font-bold">Threadly UX</h2>
                  </div>
                  <p className="text-xs text-ink/85 leading-relaxed">
                    Every discussion features a deterministic <strong>Thread Overview Panel</strong>{' '}
                    with branch minimaps, plus a <strong>Rule-Aware Composer</strong> that checks
                    community guidelines live while you write.
                  </p>
                  <Link
                    to="/submit"
                    className="inline-flex items-center justify-center w-full px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 transition-colors"
                  >
                    Start a Discussion
                  </Link>
                </section>

                <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-3">
                  <div className="flex items-center gap-2 text-burgundy">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <h2 className="font-editorial text-base font-bold">Active Spaces</h2>
                  </div>
                  <ul className="space-y-2.5">
                    {communities.slice(0, 4).map((c) => (
                      <li key={c._id} className="text-xs border-b border-ink/10 last:border-0 pb-2 last:pb-0">
                        <Link
                          to={`/r/${c.name}`}
                          className="font-semibold text-burgundy hover:underline"
                        >
                          r/{c.name}
                        </Link>
                        <p className="text-ink/75 line-clamp-2 mt-0.5">{c.description}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-ink/70 mt-1">
                          <ShieldCheck className="w-3 h-3 text-burgundy" aria-hidden="true" />
                          {c.rules?.length || 0} rules • {c.memberCount ?? c.members?.length ?? 0} members
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}
          </aside>
        )}
      </div>

      <Footer />
    </div>
  );
}
