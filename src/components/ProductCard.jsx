import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Plus, Star, X } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useUI } from '../context/UIContext';
import ProductImage from './ui/ProductImage';
import Price from './ui/Price';
import Swatches from './ui/Swatches';
import { Badge } from './ui/Skeleton';
import { categoryShoesLabel } from '../lib/labels';
import { getDiscountPercent } from '../lib/pricing';
import { isBestseller } from '../data/collections';
import { useCanHover } from '../hooks/useMediaQuery';
import { EASE_OUT_EXPO } from '../lib/motion';

const HeartButton = ({ active, onClick, label }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileTap={{ scale: 0.85 }}
    className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors duration-300 ${
      active ? 'bg-ink text-ember' : 'bg-white/80 text-ink hover:bg-white'
    }`}
    aria-label={label}
    aria-pressed={active}
  >
    <motion.span
      key={active ? 'on' : 'off'}
      initial={{ scale: 0.6 }}
      animate={{ scale: [0.6, 1.25, 1] }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      className="flex"
    >
      <Heart size={17} className={active ? 'fill-current' : ''} />
    </motion.span>
  </motion.button>
);

const ProductCard = ({ product, priority = false, sizes }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToast } = useToast();
  const { addToBag } = useUI();
  const canHover = useCanHover();
  const [sizePanel, setSizePanel] = useState(false);
  const cardRef = useRef(null);

  const { id, name, category, images = [], price, originalPrice, rating = 4.7, reviewCount = 0 } = product;
  const inWishlist = isInWishlist(id);
  const discount = getDiscountPercent(price, originalPrice);
  const secondImage = images[1];

  // Close the touch size panel when tapping elsewhere
  useEffect(() => {
    if (!sizePanel || canHover) return undefined;
    const onDown = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) setSizePanel(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [sizePanel, canHover]);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
    addToast(inWishlist ? `Removed ${name} from your wishlist` : `Saved ${name} to your wishlist`, 'info');
  };

  const quickAdd = (size) => {
    addToBag(product, { size });
    setSizePanel(false);
  };

  const panelVisible = canHover ? undefined : sizePanel;

  return (
    <article ref={cardRef} className="group relative flex h-full flex-col">
      <div className="tile aspect-[4/5] w-full">
        <Link to={`/products/${id}`} aria-label={`${name} — view details`} className="absolute inset-0 block">
          <ProductImage
            src={images[0]}
            alt={name}
            priority={priority}
            sizes={sizes}
            className="absolute inset-0 h-full w-full object-cover duration-700 group-hover:scale-[1.045]"
          />
          {secondImage && canHover && (
            <ProductImage
              src={secondImage}
              alt=""
              aria-hidden="true"
              sizes={sizes}
              className="absolute inset-0 h-full w-full scale-[1.02] object-cover !opacity-0 duration-700 group-hover:scale-100 group-hover:!opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {product.isNew && <Badge variant="dark">New</Badge>}
          {product.limited && <Badge variant="brand">Limited</Badge>}
          {!product.isNew && !product.limited && isBestseller(product) && <Badge variant="neutral">Best seller</Badge>}
          {discount > 0 && <Badge variant="sale">−{discount}%</Badge>}
        </div>

        <HeartButton
          active={inWishlist}
          onClick={handleWishlist}
          label={inWishlist ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
        />

        {/* Quick add — hover on desktop, tap on touch */}
        {product.sizes?.length > 0 && product.inStock !== false && (
          <>
            {!canHover && (
              <button
                type="button"
                onClick={() => setSizePanel((s) => !s)}
                className="absolute bottom-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white shadow-lift"
                aria-label={sizePanel ? 'Close quick add' : `Quick add ${name}`}
                aria-expanded={sizePanel}
              >
                {sizePanel ? <X size={17} /> : <Plus size={18} />}
              </button>
            )}
            <div
              className={`absolute inset-x-2 bottom-2 z-10 rounded-[1rem] bg-white/90 p-3 backdrop-blur-xl transition-all duration-500 ease-out-expo ${
                panelVisible === undefined
                  ? 'pointer-events-none translate-y-[calc(100%+0.5rem)] opacity-0 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100'
                  : panelVisible
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-[calc(100%+0.5rem)] opacity-0'
              } ${!canHover ? 'bottom-[3.75rem]' : ''}`}
            >
              <p className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink/50">
                <span className="hidden sm:inline">Quick add · </span>Select size
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => quickAdd(s)}
                    tabIndex={panelVisible === false ? -1 : 0}
                    className="rounded-full border border-ink/10 bg-white px-2.5 py-1.5 text-[0.72rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                    aria-label={`Add ${name} in ${s} to bag`}
                  >
                    {s.replace('UK ', '')}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">{categoryShoesLabel(category)}</span>
          <Swatches colors={product.swatches} label={product.colorway} />
        </div>
        <h3 className="mt-1.5 text-[0.98rem] font-semibold leading-snug text-ink">
          <Link to={`/products/${id}`} className="line-clamp-1 transition-colors hover:text-ember-600">
            {name}
          </Link>
        </h3>
        {/* Additional details revealed on hover */}
        <div className="relative h-5 overflow-hidden text-xs text-ink/50">
          <p className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">{product.colorway}</p>
          <p className="absolute inset-0 flex translate-y-full items-center gap-1 transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
            <Star size={11} className="fill-ink text-ink" />
            <span className="font-semibold text-ink">{rating}</span>
            <span>({reviewCount} reviews)</span>
          </p>
        </div>
        <Price price={price} originalPrice={originalPrice} size="md" className="mt-2" />
      </div>
    </article>
  );
};

export default ProductCard;
