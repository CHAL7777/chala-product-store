import { Suspense, useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import SearchOverlay from '../components/SearchOverlay';
import Preloader from '../components/Preloader';
import { EASE_OUT_EXPO } from '../lib/motion';

const PageFallback = () => (
  <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-label="Loading page">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-ember" />
  </div>
);

/** Scrolls to `#hash` targets after navigation (e.g. /profile#orders). */
const HashScroller = () => {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
    return () => clearTimeout(t);
  }, [hash, pathname]);
  return null;
};

const RootLayout = () => {
  const location = useLocation();
  const reduce = useReducedMotion();
  const isHome = location.pathname === '/';

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className={isHome ? '' : 'pt-[var(--nav-h)]'}>
        <motion.div
          key={location.pathname}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <Preloader />
      {/* Key by pathname: fresh page loads all share the "default" location key,
          which would otherwise restore the previous page's scroll position. */}
      <ScrollRestoration getKey={(loc) => loc.pathname} />
      <HashScroller />
    </>
  );
};

export default RootLayout;
