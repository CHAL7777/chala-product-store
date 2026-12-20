import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ChevronDown, Heart, Minus, Plus, Trash2 } from 'lucide-react';
import { ShopContext, makeLineKey } from '../context/ShopContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import ProductImage from './ui/ProductImage';
import { formatPrice } from '../lib/pricing';
import { categoryShoesLabel } from '../lib/labels';
import { EASE_OUT_EXPO } from '../lib/motion';

/**
 * A single bag line. Accepts a `line` from ShopContext.cartLines
 * (or the legacy `product` + `quantity` props).
 */
const CartItem = ({ line, product: legacyProduct, quantity: legacyQty }) => {
  const { updateQuantity, removeFromCartCompletely, changeLineSize } = useContext(ShopContext);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToast } = useToast();

  const product = line?.product || legacyProduct;
  const quantity = line?.quantity ?? legacyQty;
  const size = line?.size ?? null;
  const key = line?.key ?? makeLineKey(product.id, null);
  const needsSize = product.sizes?.length > 0 && !size;

  const remove = () => {
    removeFromCartCompletely(key);
    addToast(`Removed ${product.name} from your bag`, 'info');
  };

  const moveToWishlist = () => {
    if (!isInWishlist(product.id)) toggleWishlist(product.id);
    removeFromCartCompletely(key);
    addToast(`Moved ${product.name} to your wishlist`, 'info');
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
      transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      className="flex gap-4 border-b border-ink/10 py-6 sm:gap-6"
    >
      <Link to={`/products/${product.id}`} className="tile aspect-[4/5] w-28 shrink-0 sm:w-36">
        <ProductImage src={product.images[0]} alt={product.name} sizes="144px" className="h-full w-full object-cover" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link to={`/products/${product.id}`} className="font-semibold leading-snug text-ink hover:text-ember-600 sm:text-lg">
              {product.name}
            </Link>
            <p className="mt-0.5 text-sm text-ink/50">{categoryShoesLabel(product.category)}</p>
            <p className="text-sm text-ink/50">{product.colorway}</p>
          </div>
          <p className="shrink-0 font-mono text-base font-medium text-ink">{formatPrice(product.price * quantity)}</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {product.sizes?.length > 0 && (
            <label className="relative inline-flex items-center">
              <span className="sr-only">Size for {product.name}</span>
              <select
                value={size || ''}
                onChange={(e) => changeLineSize(key, e.target.value)}
                className={`cursor-pointer appearance-none rounded-full border bg-white py-2 pl-4 pr-9 text-sm font-semibold outline-none ${
                  needsSize ? 'border-ember text-ember-600' : 'border-ink/10 text-ink hover:border-ink/30'
                }`}
              >
                {!size && <option value="">Select size</option>}
                {product.sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 text-ink/50" />
            </label>
          )}

          <div className="flex items-center rounded-full border border-ink/10 bg-white">
            <button
              type="button"
              onClick={() => updateQuantity(key, quantity - 1)}
              className="p-2.5 text-ink/60 hover:text-ink"
              aria-label={`Decrease quantity of ${product.name}`}
            >
              <Minus size={14} />
            </button>
            <span className="w-6 text-center font-mono text-sm" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(key, quantity + 1)}
              className="p-2.5 text-ink/60 hover:text-ink"
              aria-label={`Increase quantity of ${product.name}`}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {needsSize && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ember-600">
            <AlertCircle size={13} /> Choose a size before checking out.
          </p>
        )}

        <div className="mt-auto flex items-center gap-4 pt-4 text-sm">
          <button type="button" onClick={moveToWishlist} className="link-underline text-ink/60 hover:text-ink">
            <Heart size={14} /> Move to wishlist
          </button>
          <button type="button" onClick={remove} className="link-underline text-ink/60 hover:text-ember-600">
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </div>
    </motion.li>
  );
};

export default CartItem;
