import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, Minus, Plus, Ruler, ShoppingBag, Truck } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useUI } from '../context/UIContext';
import Price from './ui/Price';
import Stars from './ui/Stars';
import Swatches from './ui/Swatches';
import Description from './Description';
import SizeGuide from './SizeGuide';
import { nikeThumb } from '../lib/images';
import { categoryShoesLabel } from '../lib/labels';
import { formatDeliveryWindow, formatPrice } from '../lib/pricing';
import { EASE_OUT_EXPO } from '../lib/motion';

const ProductInfo = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToast } = useToast();
  const { addToBag } = useUI();

  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | adding | added
  const [guideOpen, setGuideOpen] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const ctaRef = useRef(null);
  const sizeRef = useRef(null);

  const inWishlist = isInWishlist(product.id);
  const soldOut = product.inStock === false;

  // Reset selections when navigating between products
  useEffect(() => {
    setSelectedSize(null);
    setQuantity(1);
    setSizeError(false);
    setStatus('idle');
  }, [product.id]);

  // Sticky mobile purchase bar
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return undefined;
    // Visible whenever the main CTA is off-screen (above or below).
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleAdd = () => {
    if (soldOut) return;
    if (product.sizes?.length && !selectedSize) {
      setSizeError(true);
      setShakeKey((k) => k + 1);
      sizeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('adding');
    setTimeout(() => {
      addToBag(product, { size: selectedSize, quantity });
      setStatus('added');
      setTimeout(() => setStatus('idle'), 1800);
    }, 350);
  };

  const handleWishlist = () => {
    toggleWishlist(product.id);
    addToast(inWishlist ? `Removed ${product.name} from your wishlist` : `Saved ${product.name} to your wishlist`, 'info');
  };

  const label =
    status === 'adding' ? 'Adding…' : status === 'added' ? 'Added to bag' : soldOut ? 'Sold out' : 'Add to bag';

  return (
    <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink/50">{categoryShoesLabel(product.category)}</span>
        {product.isNew && <span className="chip bg-ink text-white">New</span>}
        {product.limited && <span className="chip bg-ember text-white">Limited</span>}
      </div>

      <h1 className="mt-3 font-display text-[2.75rem] leading-[0.9] text-ink sm:text-6xl">{product.name}</h1>

      <button
        type="button"
        onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
        className="mt-4 inline-flex items-center gap-2 text-sm text-ink/60 hover:text-ink"
      >
        <Stars rating={product.rating} />
        <span className="font-semibold text-ink">{product.rating}</span>
        <span>· {product.reviewCount} reviews</span>
      </button>

      <Price price={product.price} originalPrice={product.originalPrice} size="xl" showBadge className="mt-6" />
      <p className="mt-1 text-xs text-ink/45">Tax included. Free delivery on orders over $100.</p>

      {/* Colour */}
      <div className="mt-8">
        <p className="text-sm text-ink/60">
          Colour: <span className="font-semibold text-ink">{product.colorway}</span>
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className="tile block aspect-square w-16 rounded-xl ring-2 ring-ink ring-offset-2 ring-offset-bone" aria-hidden="true">
            <img src={nikeThumb(product.images[0])} alt="" className="product-photo h-full w-full object-cover" width="144" height="144" />
          </span>
          <Swatches colors={product.swatches} size="md" label={product.colorway} />
        </div>
      </div>

      {/* Size */}
      {product.sizes?.length > 0 && (
        <div ref={sizeRef} className="mt-8">
          <div className="flex items-center justify-between">
            <p className={`text-sm font-semibold ${sizeError ? 'text-ember-600' : 'text-ink'}`} id="size-label">
              Select size {selectedSize && <span className="font-normal text-ink/55">— {selectedSize}</span>}
            </p>
            <button type="button" onClick={() => setGuideOpen(true)} className="link-underline text-xs font-semibold text-ink/70 hover:text-ink">
              <Ruler size={13} /> Size guide
            </button>
          </div>
          <motion.div
            key={shakeKey}
            animate={sizeError ? { x: [0, -8, 8, -6, 6, 0] } : {}}
            transition={{ duration: 0.45 }}
            role="radiogroup"
            aria-labelledby="size-label"
            aria-invalid={sizeError}
            className={`mt-3 grid grid-cols-4 gap-2 rounded-2xl sm:grid-cols-5 ${sizeError ? 'ring-2 ring-ember ring-offset-4 ring-offset-bone' : ''}`}
          >
            {product.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError(false);
                  }}
                  className={`rounded-xl border py-3.5 text-sm font-semibold transition-all duration-200 ${
                    active ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink hover:border-ink'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </motion.div>
          <AnimatePresence>
            {sizeError && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sm font-medium text-ember-600" role="alert">
                Please select a size to continue.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Quantity + CTA */}
      <div ref={ctaRef} className="mt-8 flex flex-col gap-3">
        <div className="flex gap-3">
          <div className="flex items-center rounded-full border border-ink/10 bg-white">
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-4 text-ink/60 hover:text-ink" aria-label="Decrease quantity">
              <Minus size={15} />
            </button>
            <span className="w-6 text-center font-mono text-sm" aria-live="polite" aria-label={`Quantity ${quantity}`}>
              {quantity}
            </span>
            <button type="button" onClick={() => setQuantity((q) => Math.min(10, q + 1))} className="p-4 text-ink/60 hover:text-ink" aria-label="Increase quantity">
              <Plus size={15} />
            </button>
          </div>
          <button
            type="button"
            onClick={handleWishlist}
            aria-pressed={inWishlist}
            className={`btn ml-auto border px-5 py-3.5 text-sm ${
              inWishlist ? 'border-ink bg-ink text-ember' : 'border-ink/15 text-ink hover:border-ink'
            }`}
          >
            <Heart size={17} className={inWishlist ? 'fill-current' : ''} />
            <span>{inWishlist ? 'Saved' : 'Favourite'}</span>
          </button>
        </div>

        <motion.button
          type="button"
          onClick={handleAdd}
          disabled={soldOut || status === 'adding'}
          whileTap={{ scale: 0.98 }}
          className={`btn w-full py-5 text-[0.85rem] uppercase tracking-[0.12em] ${
            status === 'added' ? 'bg-ember text-white' : 'bg-ink text-white hover:bg-ember'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={status}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-2"
            >
              {status === 'added' ? <Check size={18} strokeWidth={3} /> : status === 'adding' ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <ShoppingBag size={18} />
              )}
              {label}
              {status === 'idle' && !soldOut && <span className="font-mono normal-case tracking-normal text-white/50">· {formatPrice(product.price * quantity)}</span>}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <p className="flex items-center gap-2 text-sm text-ink/60">
          <Truck size={16} className="text-ink" />
          Order today — arrives <span className="font-semibold text-ink">{formatDeliveryWindow(new Date(), 'standard')}</span>
        </p>
      </div>

      <div className="mt-10" id="reviews">
        <Description product={product} />
      </div>

      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} category={product.category} highlight={selectedSize} />

      {/* Sticky mobile purchase bar */}
      <AnimatePresence>
        {showSticky && (
          <motion.div
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '110%' }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-bone/95 px-4 pt-3 backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                <p className="text-xs text-ink/55">
                  {formatPrice(product.price)} {selectedSize ? `· ${selectedSize}` : '· Select a size'}
                </p>
              </div>
              <button type="button" onClick={handleAdd} disabled={soldOut} className="btn-primary px-6">
                <ShoppingBag size={16} /> Add
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductInfo;
