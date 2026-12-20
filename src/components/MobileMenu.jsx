import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaGithub, FaInstagram } from 'react-icons/fa';
import { ArrowUpRight, Heart, UserRound } from 'lucide-react';
import { NavbarMenu } from './Navbar';
import { useWishlist } from '../context/WishlistContext';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import { EASE_OUT_EXPO } from '../lib/motion';

const MobileMenu = ({ showMenu, setShowMenu }) => {
  const { wishlistCount } = useWishlist();
  const location = useLocation();
  useLockBodyScroll(showMenu);

  const close = () => setShowMenu(false);

  return (
    <AnimatePresence>
      {showMenu && (
        <motion.div
          id="mobile-menu"
          key="mobile-menu"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.5, ease: EASE_OUT_EXPO } }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[45] flex flex-col overflow-y-auto bg-bone pt-[var(--nav-h)] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <nav className="section-container flex-1 py-8">
            <ul className="space-y-1">
              {NavbarMenu.map((item, i) => {
                const active = location.pathname + location.search === item.link || location.pathname === item.link;
                return (
                  <li key={item.id} className="overflow-hidden">
                    <motion.div
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ delay: 0.12 + i * 0.05, duration: 0.8, ease: EASE_OUT_EXPO }}
                    >
                      <Link
                        to={item.link}
                        onClick={close}
                        className={`group flex items-center justify-between py-1 font-display text-[3.4rem] leading-[1] sm:text-7xl ${
                          active ? 'text-ember' : 'text-ink'
                        }`}
                      >
                        {item.title}
                        <ArrowUpRight
                          size={28}
                          className="text-ink/25 transition-transform duration-500 group-hover:rotate-45 group-hover:text-ember"
                        />
                      </Link>
                    </motion.div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="section-container safe-bottom border-t border-ink/10 pt-6"
          >
            <div className="grid grid-cols-2 gap-3">
              <Link to="/wishlist" onClick={close} className="card flex items-center gap-3 p-4">
                <Heart size={18} />
                <span className="text-sm font-semibold">Wishlist</span>
                {wishlistCount > 0 && <span className="ml-auto font-mono text-xs text-ink/50">{wishlistCount}</span>}
              </Link>
              <Link to="/profile" onClick={close} className="card flex items-center gap-3 p-4">
                <UserRound size={18} />
                <span className="text-sm font-semibold">Profile</span>
              </Link>
            </div>
            <div className="mt-6 flex items-center justify-between pb-2 text-xs text-ink/50">
              <span>&copy; {new Date().getFullYear()} SoleFlow</span>
              <div className="flex items-center gap-4">
                <a href="https://github.com/CHAL7777" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <FaGithub size={18} />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <FaInstagram size={18} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
