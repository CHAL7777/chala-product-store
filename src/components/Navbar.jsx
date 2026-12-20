import { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react';
import Logo from './ui/Logo';
import MobileMenu from './MobileMenu';
import MegaMenu from './MegaMenu';
import { ShopContext } from '../context/ShopContext';
import { useWishlist } from '../context/WishlistContext';
import { useUI } from '../context/UIContext';
import { EASE_OUT_EXPO } from '../lib/motion';

export const NavbarMenu = [
  { id: 1, title: 'Home', link: '/', mobileOnly: true },
  { id: 2, title: 'Shop', link: '/products', mega: true },
  { id: 3, title: 'Men', link: '/mens' },
  { id: 4, title: 'Women', link: '/womens' },
  { id: 5, title: 'Kids', link: '/kids' },
  { id: 6, title: 'Limited', link: '/products?collection=limited' },
  { id: 7, title: 'About', link: '/about' },
  { id: 8, title: 'Contact', link: '/contact' },
];

const Badge = ({ count, tone }) => (
  <AnimatePresence>
    {count > 0 && (
      <motion.span
        key={count}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.4, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 18 }}
        className={`absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-semibold ${
          tone === 'light' ? 'bg-white text-ink' : 'bg-ember text-white'
        }`}
      >
        {count > 99 ? '99+' : count}
      </motion.span>
    )}
  </AnimatePresence>
);

const Navbar = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { getTotalCartItems } = useContext(ShopContext);
  const { wishlistCount } = useWishlist();
  const { openCart, openSearch } = useUI();

  const [showMenu, setShowMenu] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaTimer = useRef(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    // Over the home hero the nav stays transparent until most of it is scrolled.
    const threshold = isHome ? window.innerHeight * 0.85 : 8;
    setScrolled(y > threshold);
    if (!megaOpen && !showMenu) setHidden(y > prev && y > 240);
    else setHidden(false);
  });

  useEffect(() => {
    setScrolled(isHome ? window.scrollY > window.innerHeight * 0.85 : window.scrollY > 8);
  }, [isHome]);

  // Close menus on navigation
  useEffect(() => {
    setShowMenu(false);
    setMegaOpen(false);
    setHidden(false);
  }, [location.pathname, location.search]);

  const transparent = isHome && !scrolled && !megaOpen && !showMenu;
  const tone = transparent ? 'light' : 'dark';
  const cartCount = getTotalCartItems();

  const openMega = () => {
    clearTimeout(megaTimer.current);
    megaTimer.current = setTimeout(() => setMegaOpen(true), 80);
  };
  const closeMega = () => {
    clearTimeout(megaTimer.current);
    megaTimer.current = setTimeout(() => setMegaOpen(false), 160);
  };

  const isActive = (link) => {
    const [path, query] = link.split('?');
    if (query) return location.pathname === path && location.search.includes(query);
    if (path === '/products') return location.pathname === '/products' && !location.search.includes('collection=limited');
    return location.pathname === path;
  };

  const iconBtn = `relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 ${
    tone === 'light' ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-ink/5'
  }`;

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="fixed inset-x-0 top-0 z-50"
        onMouseLeave={closeMega}
      >
        <div
          className={`relative transition-[background-color,border-color,backdrop-filter] duration-500 ${
            transparent
              ? 'border-b border-transparent bg-transparent'
              : 'border-b border-ink/[0.06] bg-bone/85 backdrop-blur-xl backdrop-saturate-150'
          }`}
        >
          <nav
            className="section-container flex h-[var(--nav-h)] items-center justify-between gap-6"
            aria-label="Main navigation"
          >
            <Link to="/" aria-label="SOLEVA home" className="shrink-0">
              <Logo tone={tone} />
            </Link>

            {/* Desktop links */}
            <ul className="hidden items-center gap-1 lg:flex">
              {NavbarMenu.filter((i) => !i.mobileOnly).map((item) => {
                const active = isActive(item.link);
                return (
                  <li key={item.id} onMouseEnter={item.mega ? openMega : closeMega}>
                    <NavLink
                      to={item.link}
                      onFocus={item.mega ? () => setMegaOpen(true) : undefined}
                      aria-haspopup={item.mega ? 'true' : undefined}
                      aria-expanded={item.mega ? megaOpen : undefined}
                      className={`group relative inline-flex items-center px-3.5 py-2 text-[0.82rem] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${
                        tone === 'light' ? 'text-white/85 hover:text-white' : 'text-ink/75 hover:text-ink'
                      } ${active ? (tone === 'light' ? '!text-white' : '!text-ink') : ''}`}
                    >
                      {item.title}
                      <span
                        className={`absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full bg-ember transition-transform duration-500 ease-out-expo ${
                          active || (item.mega && megaOpen) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            {/* Actions */}
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={openSearch}
                className={`hidden items-center gap-2 rounded-full py-2 pl-3.5 pr-2 text-sm transition-colors duration-300 xl:inline-flex ${
                  tone === 'light'
                    ? 'bg-white/10 text-white/80 hover:bg-white/15'
                    : 'bg-ink/[0.05] text-ink/60 hover:bg-ink/[0.08]'
                }`}
                aria-label="Search products"
              >
                <Search size={16} />
                <span className="pr-6">Search</span>
                <kbd
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    tone === 'light' ? 'bg-white/10 text-white/60' : 'bg-white text-ink/50'
                  }`}
                >
                  ⌘K
                </kbd>
              </button>
              <button type="button" onClick={openSearch} className={`${iconBtn} xl:hidden`} aria-label="Search products">
                <Search size={19} />
              </button>
              <Link to="/wishlist" className={`${iconBtn} hidden sm:inline-flex`} aria-label={`Wishlist, ${wishlistCount} items`}>
                <Heart size={19} />
                <Badge count={wishlistCount} tone={tone} />
              </Link>
              <Link to="/profile" className={`${iconBtn} hidden sm:inline-flex`} aria-label="Your profile">
                <UserRound size={19} />
              </Link>
              <button type="button" onClick={openCart} className={iconBtn} aria-label={`Open bag, ${cartCount} items`}>
                <ShoppingBag size={19} />
                <Badge count={cartCount} tone={tone} />
              </button>

              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setShowMenu((s) => !s)}
                className={`${iconBtn} lg:hidden`}
                aria-label={showMenu ? 'Close menu' : 'Open menu'}
                aria-expanded={showMenu}
                aria-controls="mobile-menu"
              >
                <span className="relative block h-3 w-5">
                  <span
                    className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-500 ease-out-expo ${
                      showMenu ? 'top-[5px] rotate-45' : 'top-0'
                    }`}
                  />
                  <span
                    className={`absolute left-0 h-[2px] rounded-full bg-current transition-all duration-500 ease-out-expo ${
                      showMenu ? 'top-[5px] w-5 -rotate-45' : 'top-[10px] w-3.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          </nav>

          <MegaMenu open={megaOpen} onEnter={openMega} onLeave={closeMega} onClose={() => setMegaOpen(false)} />
        </div>
      </motion.header>

      {/* Dim page behind the mega menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            key="mega-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 hidden bg-ink/30 backdrop-blur-[2px] lg:block"
            onMouseEnter={closeMega}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <MobileMenu showMenu={showMenu} setShowMenu={setShowMenu} />
    </>
  );
};

export default Navbar;
