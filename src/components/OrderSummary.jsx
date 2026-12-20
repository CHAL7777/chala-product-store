import { useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Tag, X } from 'lucide-react';
import { ShopContext } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../lib/pricing';

/** Promo code field shared by the bag and checkout. */
export const PromoField = () => {
  const { appliedPromo, applyPromo, removePromo } = useContext(ShopContext);
  const { addToast } = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (applyPromo(code)) {
      addToast(`Promo ${code.trim().toUpperCase()} applied — 10% off`, 'success');
      setCode('');
      setError('');
    } else {
      setError('That code isn’t valid. Try SOLEFLOW10.');
    }
  };

  if (appliedPromo) {
    return (
      <div className="flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-sm text-white">
        <span className="inline-flex items-center gap-2">
          <Check size={15} className="text-ember" /> <span className="font-mono">{appliedPromo}</span> applied
        </span>
        <button type="button" onClick={removePromo} className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Remove promo code">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="promo" className="field-label">
        Promo code
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            id="promo"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError('');
            }}
            placeholder="SOLEFLOW10"
            className="field-input rounded-full py-3 pl-10 font-mono uppercase"
            aria-invalid={!!error}
            aria-describedby={error ? 'promo-error' : undefined}
          />
        </div>
        <button type="submit" className="btn-secondary px-5 py-3">
          Apply
        </button>
      </div>
      {error && (
        <p id="promo-error" className="field-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
};

/** Totals breakdown. */
export const TotalsTable = ({ totals, shippingLabel = 'Estimated delivery' }) => {
  const { appliedPromo } = useContext(ShopContext);
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-ink/60">Subtotal</dt>
        <dd className="font-mono text-ink">{formatPrice(totals.subtotal)}</dd>
      </div>
      <AnimatePresence initial={false}>
        {totals.discount > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex justify-between overflow-hidden">
            <dt className="text-ink/60">Discount ({appliedPromo})</dt>
            <dd className="font-mono text-ember-600">−{formatPrice(totals.discount)}</dd>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex justify-between">
        <dt className="text-ink/60">{shippingLabel}</dt>
        <dd className="font-mono text-ink">{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
        <dt className="font-semibold text-ink">Total</dt>
        <dd className="font-display text-4xl text-ink">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
};
