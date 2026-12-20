import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Stars from './ui/Stars';
import { formatPrice, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE, EXPRESS_SHIPPING_FEE } from '../lib/pricing';
import { EASE_OUT_EXPO } from '../lib/motion';

const Item = ({ id, title, open, onToggle, children }) => (
  <div className="border-b border-ink/10">
    <h3>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`acc-${id}`}
        className="flex w-full items-center justify-between py-5 text-left text-base font-semibold text-ink"
      >
        {title}
        <Plus size={18} className={`transition-transform duration-500 ease-out-expo ${open ? 'rotate-45' : ''}`} />
      </button>
    </h3>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={`acc-${id}`}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="overflow-hidden"
        >
          <div className="pb-6 text-sm leading-relaxed text-ink/65">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

/** Product details accordion: description & specs, delivery & returns, reviews summary. */
const Description = ({ product }) => {
  const [open, setOpen] = useState('details');
  const toggle = (id) => setOpen((o) => (o === id ? null : id));

  return (
    <div className="border-t border-ink/10">
      <Item id="details" title="Details & specs" open={open === 'details'} onToggle={() => toggle('details')}>
        <p>{product?.description}</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
          <div>
            <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">Colourway</dt>
            <dd className="mt-0.5 font-medium text-ink">{product?.colorway}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">Style</dt>
            <dd className="mt-0.5 font-medium text-ink">SV-{String(product?.id).padStart(4, '0')}</dd>
          </div>
          <div className="col-span-2">
            <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">Best for</dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {(product?.tags || []).map((t) => (
                <span key={t} className="rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium capitalize text-ink">
                  {t}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </Item>
      <Item id="delivery" title="Free delivery & returns" open={open === 'delivery'} onToggle={() => toggle('delivery')}>
        <ul className="space-y-2">
          <li>
            Standard delivery (3–5 business days): free on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}, otherwise{' '}
            {formatPrice(STANDARD_SHIPPING_FEE)}.
          </li>
          <li>Express delivery (1–2 business days): {formatPrice(EXPRESS_SHIPPING_FEE)}.</li>
          <li>Free 30-day returns and exchanges on unworn items in original packaging.</li>
        </ul>
      </Item>
      <Item id="reviews" title={`Reviews (${product?.reviewCount ?? 0})`} open={open === 'reviews'} onToggle={() => toggle('reviews')}>
        <div className="flex items-center gap-3">
          <span className="font-display text-5xl text-ink">{product?.rating}</span>
          <div>
            <Stars rating={product?.rating} />
            <p className="mt-1 text-xs text-ink/55">Based on {product?.reviewCount} customer ratings</p>
          </div>
        </div>
      </Item>
    </div>
  );
};

export default Description;
