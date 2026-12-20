import { useContext, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CreditCard, Info, Lock, Package, Truck, Wallet } from 'lucide-react';
import { ShopContext } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/ui/EmptyState';
import ProductImage from '../components/ui/ProductImage';
import { PromoField, TotalsTable } from '../components/OrderSummary';
import {
  EXPRESS_SHIPPING_FEE,
  SHIPPING_METHODS,
  formatDeliveryWindow,
  formatPrice,
  getShippingCost,
} from '../lib/pricing';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { EASE_OUT_EXPO } from '../lib/motion';

const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia', 'Ethiopia', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const loadProfile = () => {
  try {
    return JSON.parse(localStorage.getItem('soleflow_profile') || 'null');
  } catch {
    return null;
  }
};

const digits = (s) => s.replace(/\D/g, '');

/** Luhn checksum for card number format validation (demo only). */
const luhn = (num) => {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i -= 1) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return num.length >= 13 && sum % 10 === 0;
};

const Field = ({ label, name, error, className = '', optional, children, ...props }) => (
  <div className={className}>
    <label htmlFor={name} className="field-label">
      {label} {optional && <span className="normal-case tracking-normal text-ink/35">(optional)</span>}
    </label>
    {children || (
      <input
        id={name}
        name={name}
        className="field-input"
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
    )}
    {error && (
      <p id={`${name}-error`} className="field-error" role="alert">
        {error}
      </p>
    )}
  </div>
);

const Step = ({ index, title, children }) => (
  <section className="card p-6 md:p-8" aria-labelledby={`step-${index}`}>
    <h2 id={`step-${index}`} className="mb-6 flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-mono text-xs text-white">{index}</span>
      <span className="font-display text-3xl text-ink">{title}</span>
    </h2>
    {children}
  </section>
);

const CheckoutPage = () => {
  const { cartLines, getTotals, placeOrder } = useContext(ShopContext);
  const { addToast } = useToast();
  const navigate = useNavigate();
  useDocumentTitle('Checkout');

  const profile = useMemo(loadProfile, []);
  const [firstName = '', ...rest] = (profile?.name || '').split(' ');
  const [form, setForm] = useState({
    email: profile?.email || '',
    phone: profile?.phone || '',
    firstName,
    lastName: rest.join(' '),
    address1: '',
    address2: '',
    city: profile?.city?.split(',')[0] || '',
    region: profile?.city?.split(',')[1]?.trim() || '',
    postal: '',
    country: 'United States',
    shippingMethod: 'standard',
    paymentMethod: 'card',
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const totals = getTotals(form.shippingMethod);
  const missingSizes = cartLines.some((l) => l.product.sizes?.length && !l.size);

  const set = (key) => (e) => {
    let value = e.target.value;
    if (key === 'cardNumber') value = digits(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
    if (key === 'cardExpiry') {
      const d = digits(value).slice(0, 4);
      value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    }
    if (key === 'cardCvc') value = digits(value).slice(0, 4);
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (!form.firstName.trim()) e.firstName = 'Required.';
    if (!form.lastName.trim()) e.lastName = 'Required.';
    if (!form.address1.trim()) e.address1 = 'Enter your street address.';
    if (!form.city.trim()) e.city = 'Required.';
    if (!form.postal.trim()) e.postal = 'Required.';
    if (form.phone && digits(form.phone).length < 7) e.phone = 'Enter a valid phone number.';
    if (form.paymentMethod === 'card') {
      if (!form.cardName.trim()) e.cardName = 'Enter the name on the card.';
      if (!luhn(digits(form.cardNumber))) e.cardNumber = 'Enter a valid card number.';
      const [mm, yy] = form.cardExpiry.split('/').map(Number);
      const now = new Date();
      const exp = mm && yy ? new Date(2000 + yy, mm) : null;
      if (!exp || mm < 1 || mm > 12 || exp <= now) e.cardExpiry = 'Enter a valid expiry date.';
      if (!/^\d{3,4}$/.test(form.cardCvc)) e.cardCvc = 'Enter the 3–4 digit code.';
    }
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (missingSizes) {
      addToast('Please choose a size for every item in your bag.', 'error');
      return;
    }
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(first)?.focus();
      addToast('Please check the highlighted fields.', 'error');
      return;
    }
    setPlacing(true);
    // Simulated processing delay — there is no payment backend in this project.
    setTimeout(() => {
      const order = placeOrder({
        contact: { email: form.email.trim(), phone: form.phone.trim() },
        address: {
          name: `${form.firstName.trim()} ${form.lastName.trim()}`,
          line1: form.address1.trim(),
          line2: form.address2.trim(),
          city: form.city.trim(),
          region: form.region.trim(),
          postal: form.postal.trim(),
          country: form.country,
        },
        shippingMethod: form.shippingMethod,
        // Card details are never stored — only the method and last four digits.
        paymentMethod:
          form.paymentMethod === 'card'
            ? { type: 'card', last4: digits(form.cardNumber).slice(-4) }
            : { type: 'cod' },
      });
      setPlacing(false);
      if (order) navigate(`/order/${order.id}`, { replace: true });
    }, 1200);
  };

  if (cartLines.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={Package}
          eyebrow="Checkout"
          title="Your bag is empty"
          description="Add a pair or two before checking out."
          actionText="Shop the collection"
          actionLink="/products"
        />
      </div>
    );
  }

  const now = new Date();

  return (
    <div className="section-container pb-24 pt-8 md:pt-12">
      <Link to="/cart" className="link-underline text-sm font-semibold text-ink/60 hover:text-ink">
        <ArrowLeft size={15} /> Back to bag
      </Link>
      <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-display text-display-lg text-ink">Checkout</h1>
        <p className="flex items-center gap-2 pb-3 text-sm text-ink/55">
          <Lock size={14} /> Secure, encrypted checkout
        </p>
      </div>

      <form onSubmit={submit} noValidate className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Step index="1" title="Contact">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" />
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" optional value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="For delivery updates" />
            </div>
          </Step>

          <Step index="2" title="Delivery address">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
              <Field label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
              <Field label="Street address" name="address1" autoComplete="address-line1" className="sm:col-span-2" value={form.address1} onChange={set('address1')} error={errors.address1} />
              <Field label="Apartment, suite" name="address2" autoComplete="address-line2" optional className="sm:col-span-2" value={form.address2} onChange={set('address2')} />
              <Field label="City" name="city" autoComplete="address-level2" value={form.city} onChange={set('city')} error={errors.city} />
              <Field label="State / region" name="region" autoComplete="address-level1" optional value={form.region} onChange={set('region')} />
              <Field label="Postal code" name="postal" autoComplete="postal-code" value={form.postal} onChange={set('postal')} error={errors.postal} />
              <Field label="Country" name="country">
                <select id="country" className="field-input" value={form.country} onChange={set('country')} autoComplete="country-name">
                  {COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
          </Step>

          <Step index="3" title="Delivery method">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
              {Object.values(SHIPPING_METHODS).map((m) => {
                const active = form.shippingMethod === m.id;
                const cost = m.id === 'express' ? EXPRESS_SHIPPING_FEE : getShippingCost(totals.subtotal, 'standard');
                return (
                  <label
                    key={m.id}
                    className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-5 transition-colors ${
                      active ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink hover:border-ink/40'
                    }`}
                  >
                    <input type="radio" name="shippingMethod" value={m.id} checked={active} onChange={set('shippingMethod')} className="sr-only" />
                    <span className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold">
                        <Truck size={16} /> {m.label}
                      </span>
                      <span className="font-mono text-sm">{cost === 0 ? 'Free' : formatPrice(cost)}</span>
                    </span>
                    <span className={`text-sm ${active ? 'text-white/60' : 'text-ink/55'}`}>Arrives {formatDeliveryWindow(now, m.id)}</span>
                  </label>
                );
              })}
            </div>
          </Step>

          <Step index="4" title="Payment">
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-ember/10 p-4 text-sm text-ink/80">
              <Info size={17} className="mt-0.5 shrink-0 text-ember-600" />
              <p>
                <strong className="text-ink">Demo store — no payment is processed.</strong> Card details are only validated in
                your browser and are never sent or stored. Use test card <span className="font-mono">4242 4242 4242 4242</span>.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {[
                { id: 'card', label: 'Card', Icon: CreditCard },
                { id: 'cod', label: 'Pay on delivery', Icon: Wallet },
              ].map(({ id, label, Icon }) => {
                const active = form.paymentMethod === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 font-semibold transition-colors ${
                      active ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink hover:border-ink/40'
                    }`}
                  >
                    <input type="radio" name="paymentMethod" value={id} checked={active} onChange={set('paymentMethod')} className="sr-only" />
                    <Icon size={18} /> {label}
                  </label>
                );
              })}
            </div>

            <AnimatePresence initial={false}>
              {form.paymentMethod === 'card' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-5 pt-6 sm:grid-cols-6">
                    <Field label="Name on card" name="cardName" autoComplete="cc-name" className="sm:col-span-6" value={form.cardName} onChange={set('cardName')} error={errors.cardName} />
                    <Field label="Card number" name="cardNumber" inputMode="numeric" autoComplete="cc-number" className="sm:col-span-6" placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={set('cardNumber')} error={errors.cardNumber} />
                    <Field label="Expiry" name="cardExpiry" inputMode="numeric" autoComplete="cc-exp" className="sm:col-span-3" placeholder="MM/YY" value={form.cardExpiry} onChange={set('cardExpiry')} error={errors.cardExpiry} />
                    <Field label="CVC" name="cardCvc" inputMode="numeric" autoComplete="cc-csc" className="sm:col-span-3" placeholder="123" value={form.cardCvc} onChange={set('cardCvc')} error={errors.cardCvc} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Step>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="card sticky top-[calc(var(--nav-h)+1.5rem)] space-y-6 p-6 md:p-8">
            <h2 className="font-display text-4xl text-ink">In your bag</h2>
            <ul className="max-h-[320px] space-y-4 overflow-y-auto pr-1">
              {cartLines.map((l) => (
                <li key={l.key} className="flex gap-4">
                  <div className="relative w-16 shrink-0">
                    <div className="tile aspect-[4/5] rounded-xl">
                      <ProductImage src={l.product.images[0]} alt="" sizes="64px" className="h-full w-full object-cover" />
                    </div>
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink font-mono text-[10px] text-white ring-2 ring-white">
                      {l.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{l.product.name}</p>
                    <p className={`text-xs ${l.size || !l.product.sizes?.length ? 'text-ink/50' : 'font-semibold text-ember-600'}`}>
                      {l.size ? `Size ${l.size}` : 'Size required'} · {l.product.colorway}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-ink">{formatPrice(l.lineTotal)}</span>
                </li>
              ))}
            </ul>
            {missingSizes && (
              <p className="rounded-2xl bg-ember/10 p-3 text-sm text-ink">
                Some items need a size. <Link to="/cart" className="font-semibold underline">Choose sizes in your bag</Link>.
              </p>
            )}
            <PromoField />
            <TotalsTable totals={totals} shippingLabel={SHIPPING_METHODS[form.shippingMethod].label} />
            <button type="submit" disabled={placing} className="btn-primary w-full py-5 text-[0.85rem] uppercase tracking-[0.12em]">
              {placing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Placing order…
                </>
              ) : (
                <>
                  <Lock size={15} /> Place order · {formatPrice(totals.total)}
                </>
              )}
            </button>
            <p className="text-center text-xs text-ink/45">By placing your order you agree to our terms and 30-day return policy.</p>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
