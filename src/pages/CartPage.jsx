import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, Lock, RotateCcw, ShoppingBag, Truck } from 'lucide-react';
import { ShopContext } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import CartItem from '../components/CartItem';
import EmptyState from '../components/ui/EmptyState';
import RelatedProducts from '../components/RelatedProducts';
import { FreeShippingMeter } from '../components/CartDrawer';
import { PromoField, TotalsTable } from '../components/OrderSummary';
import { RevealLines } from '../components/ui/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';

const CartPage = () => {
  const { cartLines, getTotals, clearCart, getTotalCartItems } = useContext(ShopContext);
  const { addToast } = useToast();
  const navigate = useNavigate();
  useDocumentTitle('Your bag');

  const totals = getTotals('standard');
  const missingSizes = cartLines.some((l) => l.product.sizes?.length && !l.size);

  const handleClearCart = () => {
    clearCart();
    addToast('Your bag has been cleared', 'info');
  };

  const handleCheckout = () => {
    if (missingSizes) {
      addToast('Please choose a size for every item first.', 'error');
      return;
    }
    navigate('/checkout');
  };

  if (cartLines.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={ShoppingBag}
          eyebrow="Your bag"
          title="Nothing here yet"
          description="Looks like you haven’t added any sneakers yet. The latest drops are waiting."
          actionText="Start shopping"
          actionLink="/products"
        />
        <RelatedProducts currentProductId={null} title={['Trending', 'right now']} eyebrow="Popular this week" />
      </div>
    );
  }

  const first = cartLines[0]?.product?.id;

  return (
    <div className="section-container pt-10 md:pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-4 text-ink/50">
            {getTotalCartItems()} item{getTotalCartItems() === 1 ? '' : 's'}
          </p>
          <RevealLines as="h1" lines={['Your bag']} animate="show" className="font-display text-display-lg text-ink" />
        </div>
        <button type="button" onClick={handleClearCart} className="link-underline self-start text-sm font-semibold text-ink/55 hover:text-ember-600 sm:self-auto">
          Clear bag
        </button>
      </div>

      <div className="grid gap-12 pt-2 lg:grid-cols-12">
        <ul className="lg:col-span-7">
          <AnimatePresence initial={false}>
            {cartLines.map((line) => (
              <CartItem key={line.key} line={line} />
            ))}
          </AnimatePresence>
        </ul>

        <aside className="lg:col-span-5 lg:pt-6">
          <div className="card sticky top-[calc(var(--nav-h)+1.5rem)] space-y-6 p-6 md:p-8">
            <h2 className="font-display text-4xl text-ink">Summary</h2>
            <FreeShippingMeter subtotal={totals.subtotal} />
            <PromoField />
            <TotalsTable totals={totals} shippingLabel="Standard delivery" />
            <button type="button" onClick={handleCheckout} className="btn-primary w-full py-5 text-[0.85rem] uppercase tracking-[0.12em]">
              Checkout <ArrowRight size={16} />
            </button>
            <Link to="/products" className="block text-center text-sm font-semibold text-ink/55 hover:text-ink">
              or continue shopping
            </Link>
            <ul className="grid gap-3 border-t border-ink/10 pt-6 text-xs text-ink/60">
              <li className="flex items-center gap-2.5">
                <Lock size={14} className="text-ink" /> Secure checkout
              </li>
              <li className="flex items-center gap-2.5">
                <Truck size={14} className="text-ink" /> Free standard delivery on orders over $100
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw size={14} className="text-ink" /> Free 30-day returns & exchanges
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <RelatedProducts currentProductId={first} title={['Complete', 'the rotation']} eyebrow="You may also like" />
    </div>
  );
};

export default CartPage;
