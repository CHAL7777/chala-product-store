import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { ShopContext } from '../context/ShopContext';
import { useUI } from '../context/UIContext';
import ProductImage from './ui/ProductImage';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../lib/pricing';
import { EASE_OUT_EXPO } from '../lib/motion';

export const FreeShippingMeter = ({ subtotal, className = '' }) => {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal + 0.01);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const unlocked = subtotal > FREE_SHIPPING_THRESHOLD;
  return (
    <div className={className}>
      <p className="text-sm text-ink/70">
        {unlocked ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Check size={15} className="text-ember" /> You’ve unlocked free standard delivery
          </span>
        ) : (
          <>
            You’re <span className="font-semibold text-ink">{formatPrice(remaining)}</span> away from free delivery
          </>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <motion.div
          className="h-full rounded-full bg-ember"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        />
      </div>
    </div>
  );
};

const CartDrawer = () => {
  const { cartOpen, closeCart, lastAdded } = useUI();
  const { cartLines, getTotals, updateQuantity, removeFromCartCompletely, getTotalCartItems } = useContext(ShopContext);
  const location = useLocation();
  const closeRef = useRef(null);
  useLockBodyScroll(cartOpen);

  const { subtotal } = getTotals();
  const count = getTotalCartItems();
  const [justAdded, setJustAdded] = useState(false);

  // Highlight the most recently added line for a moment after each add.
  useEffect(() => {
    if (!lastAdded) return undefined;
    setJustAdded(true);
    const t = setTimeout(() => setJustAdded(false), 2800);
    return () => clearTimeout(t);
  }, [lastAdded]);

  // Close on navigation and Escape; focus the close button on open.
  useEffect(() => {
    closeCart();
  }, [location.pathname, closeCart]);

  useEffect(() => {
    if (!cartOpen) return undefined;
    const t = setTimeout(() => closeRef.current?.focus(), 80);
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [cartOpen, closeCart]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div key="drawer" className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Your bag">
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 0.4, ease: EASE_OUT_EXPO } }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-bone shadow-lift sm:inset-y-2 sm:right-2 sm:rounded-[1.75rem]"
          >
            <header className="flex items-center justify-between px-6 pb-4 pt-6">
              <div>
                <p className="eyebrow text-ink/45">Your bag</p>
                <h2 className="font-display text-4xl text-ink">
                  {count} item{count === 1 ? '' : 's'}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeCart}
                className="btn-icon bg-ink/5 text-ink hover:bg-ink hover:text-white"
                aria-label="Close bag"
              >
                <X size={18} />
              </button>
            </header>

            <AnimatePresence>
              {justAdded && cartLines.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mx-6 overflow-hidden"
                >
                  <div className="mb-3 flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ember">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    Added to your bag
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {cartLines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white">
                  <ShoppingBag size={24} />
                </div>
                <p className="mt-6 font-display text-4xl text-ink">Your bag is empty</p>
                <p className="mt-2 text-sm text-ink/55">Find your next pair in the latest drops.</p>
                <Link to="/products" className="btn-primary mt-8">
                  Shop new arrivals
                </Link>
              </div>
            ) : (
              <>
                <div className="px-6 pb-4">
                  <FreeShippingMeter subtotal={subtotal} />
                </div>
                <ul className="flex-1 space-y-3 overflow-y-auto px-6 pb-6">
                  <AnimatePresence initial={false}>
                    {cartLines.map((line) => {
                      const highlight = justAdded && lastAdded.id === line.product.id && (lastAdded.size || null) === line.size;
                      return (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 24, transition: { duration: 0.25 } }}
                          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                          className={`flex gap-4 rounded-[1.25rem] bg-white p-3 transition-shadow duration-700 ${
                            highlight ? 'ring-2 ring-ember' : ''
                          }`}
                        >
                          <Link to={`/products/${line.product.id}`} className="tile aspect-[4/5] w-20 shrink-0 rounded-xl">
                            <ProductImage src={line.product.images[0]} alt={line.product.name} sizes="80px" className="h-full w-full object-cover" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <Link to={`/products/${line.product.id}`} className="line-clamp-2 text-sm font-semibold leading-snug text-ink">
                                {line.product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCartCompletely(line.key)}
                                className="-mr-1 -mt-1 rounded-full p-1.5 text-ink/35 transition-colors hover:bg-ink/5 hover:text-ember-600"
                                aria-label={`Remove ${line.product.name}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-ink/50">
                              {line.size ? `Size ${line.size}` : 'Size not selected'} · {line.product.colorway}
                            </p>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="flex items-center rounded-full border border-ink/10">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(line.key, line.quantity - 1)}
                                  className="p-2 text-ink/60 hover:text-ink"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={13} />
                                </button>
                                <span className="w-6 text-center font-mono text-xs" aria-live="polite">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(line.key, line.quantity + 1)}
                                  className="p-2 text-ink/60 hover:text-ink"
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>
                              <span className="font-mono text-sm font-medium text-ink">{formatPrice(line.lineTotal)}</span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <footer className="safe-bottom border-t border-ink/10 px-6 pt-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-ink/60">Subtotal</span>
                    <span className="font-mono text-lg font-semibold text-ink">{formatPrice(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/45">Shipping and promo codes are applied at checkout.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 pb-2">
                    <Link to="/cart" className="btn-secondary">
                      View bag
                    </Link>
                    <Link to="/checkout" className="btn-primary">
                      Checkout
                    </Link>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
