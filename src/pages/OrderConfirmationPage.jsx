import { useContext, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, MapPin, Package, Truck } from 'lucide-react';
import { ShopContext } from '../context/ShopContext';
import EmptyState from '../components/ui/EmptyState';
import ProductImage from '../components/ui/ProductImage';
import { SHIPPING_METHODS, formatDeliveryWindow, formatPrice } from '../lib/pricing';
import { EASE_OUT_EXPO } from '../lib/motion';
import useDocumentTitle from '../hooks/useDocumentTitle';

const AnimatedCheck = () => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="flex h-20 w-20 items-center justify-center rounded-full bg-ember text-white shadow-glow"
    >
      <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE_OUT_EXPO }}
        />
      </svg>
    </motion.div>
  );
};

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const { getOrder } = useContext(ShopContext);
  const order = getOrder(orderId);
  const [copied, setCopied] = useState(false);
  useDocumentTitle(order ? `Order ${order.id}` : 'Order not found');

  if (!order) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={Package}
          title="Order not found"
          description="We couldn’t find that order on this device. Orders are saved locally in your browser."
          actionText="View your profile"
          actionLink="/profile"
        />
      </div>
    );
  }

  const firstName = order.address?.name?.split(' ')[0] || 'friend';
  const method = SHIPPING_METHODS[order.shippingMethod] || SHIPPING_METHODS.standard;
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="section-container pb-24 pt-12 md:pt-20">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AnimatedCheck />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="eyebrow mt-8 text-ink/50">
            Order confirmed
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.9, ease: EASE_OUT_EXPO }}
            className="mt-3 font-display text-display-lg text-ink"
          >
            Thanks, {firstName}.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6 max-w-lg text-base leading-relaxed text-ink/65 md:text-lg">
            Your {itemCount} item{itemCount === 1 ? ' is' : 's are'} being prepared. Order details are saved to your profile on this device
            {order.contact?.email ? ` under ${order.contact.email}` : ''}.
          </motion.p>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="card p-5">
              <p className="field-label">Order number</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-semibold text-ink">{order.id}</span>
                <button type="button" onClick={copy} className="btn-icon h-9 w-9 bg-ink/5 text-ink hover:bg-ink hover:text-white" aria-label="Copy order number">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
            </div>
            <div className="card p-5">
              <p className="field-label">Estimated arrival</p>
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Truck size={16} /> {formatDeliveryWindow(new Date(order.createdAt), order.shippingMethod)}
              </p>
              <p className="mt-0.5 text-xs text-ink/50">{method.label}</p>
            </div>
            <div className="card p-5 sm:col-span-2">
              <p className="field-label">Shipping to</p>
              <p className="flex items-start gap-2 text-sm text-ink">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                <span>
                  {order.address.name}, {order.address.line1}
                  {order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city}
                  {order.address.region ? `, ${order.address.region}` : ''} {order.address.postal}, {order.address.country}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/products" className="btn-primary">
              Continue shopping <ArrowRight size={16} />
            </Link>
            <Link to="/profile#orders" className="btn-secondary">
              View order history
            </Link>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="card p-6 md:p-8">
            <h2 className="font-display text-4xl text-ink">Order summary</h2>
            <ul className="mt-6 space-y-4">
              {order.items.map((item) => (
                <li key={`${item.id}-${item.size}`} className="flex gap-4">
                  <Link to={`/products/${item.id}`} className="tile aspect-[4/5] w-16 shrink-0 rounded-xl">
                    <ProductImage src={item.image} alt={item.name} sizes="64px" className="h-full w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink/50">
                      {item.size ? `Size ${item.size} · ` : ''}Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-ink">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2.5 border-t border-ink/10 pt-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/60">Subtotal</dt>
                <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink/60">Discount ({order.promo})</dt>
                  <dd className="font-mono text-ember-600">−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink/60">Delivery</dt>
                <dd className="font-mono">{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/60">Payment</dt>
                <dd>{order.paymentMethod?.type === 'card' ? `Card •••• ${order.paymentMethod.last4}` : 'Pay on delivery'}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-4xl">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
