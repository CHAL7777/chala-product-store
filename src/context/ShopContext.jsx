import { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import products from '../data/products';
import { getDiscountRate, getShippingCost, PROMO_CODES } from '../lib/pricing';

export const ShopContext = createContext(null);

const CART_KEY = 'soleflow_cart';
const PROMO_KEY = 'soleflow_promo';
const ORDERS_KEY = 'soleflow_orders';

/**
 * Cart lines are stored as { [lineKey]: quantity }.
 * A line key is the product id, optionally followed by "__<size>":
 *   "21"          → product 21, no size chosen (legacy carts / quick adds)
 *   "21__UK 9"    → product 21 in UK 9
 * Legacy carts saved as { "1": 0, "2": 3 } therefore keep working unchanged.
 */
export const makeLineKey = (id, size) => (size ? `${id}__${size}` : String(id));
export const parseLineKey = (key) => {
  const [id, size] = String(key).split('__');
  return { id: Number(id), size: size || null };
};

const productById = new Map(products.map((p) => [p.id, p]));

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error(`Failed to read ${key} from localStorage`, e);
    return fallback;
  }
};

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save ${key} to localStorage`, e);
  }
};

const pruneCart = (cart) => {
  const next = {};
  for (const [key, qty] of Object.entries(cart || {})) {
    const q = Number(qty);
    if (q > 0 && productById.has(parseLineKey(key).id)) next[key] = q;
  }
  return next;
};

const generateOrderId = () => {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `SF-${stamp}${rand}`;
};

export const ShopContextProvider = (props) => {
  const [cartItems, setCartItems] = useState(() => pruneCart(readJSON(CART_KEY, {})));
  const [appliedPromo, setAppliedPromo] = useState(() => {
    const code = readJSON(PROMO_KEY, null);
    return code && PROMO_CODES[code] ? code : null;
  });
  const [orders, setOrders] = useState(() => readJSON(ORDERS_KEY, []));

  useEffect(() => writeJSON(CART_KEY, cartItems), [cartItems]);
  useEffect(() => writeJSON(PROMO_KEY, appliedPromo), [appliedPromo]);
  useEffect(() => writeJSON(ORDERS_KEY, orders), [orders]);

  /** Add `count` of a product (optionally in a size). */
  const addToCart = useCallback((itemId, count = 1, size = null) => {
    const key = makeLineKey(itemId, size);
    setCartItems((prev) => ({ ...prev, [key]: (prev[key] || 0) + count }));
  }, []);

  /** Decrease a line by one. Accepts a line key or a bare product id. */
  const removeFromCart = useCallback((lineKey) => {
    setCartItems((prev) => {
      const key = String(lineKey);
      const nextQty = Math.max(0, (prev[key] || 0) - 1);
      const next = { ...prev };
      if (nextQty === 0) delete next[key];
      else next[key] = nextQty;
      return next;
    });
  }, []);

  const updateQuantity = useCallback((lineKey, newQuantity) => {
    setCartItems((prev) => {
      const key = String(lineKey);
      const next = { ...prev };
      const q = Math.max(0, Math.floor(Number(newQuantity) || 0));
      if (q === 0) delete next[key];
      else next[key] = q;
      return next;
    });
  }, []);

  const removeFromCartCompletely = useCallback((lineKey) => {
    setCartItems((prev) => {
      const next = { ...prev };
      delete next[String(lineKey)];
      return next;
    });
  }, []);

  /** Move a line to a different size, merging with an existing line of that size. */
  const changeLineSize = useCallback((lineKey, newSize) => {
    setCartItems((prev) => {
      const key = String(lineKey);
      const qty = prev[key];
      if (!qty) return prev;
      const { id } = parseLineKey(key);
      const newKey = makeLineKey(id, newSize);
      if (newKey === key) return prev;
      const next = { ...prev };
      delete next[key];
      next[newKey] = (next[newKey] || 0) + qty;
      return next;
    });
  }, []);

  const clearCart = useCallback(() => setCartItems({}), []);

  /** Expanded cart lines with product data, in insertion order. */
  const cartLines = useMemo(
    () =>
      Object.entries(cartItems)
        .filter(([, qty]) => qty > 0)
        .map(([key, quantity]) => {
          const { id, size } = parseLineKey(key);
          const product = productById.get(id);
          if (!product) return null;
          return { key, product, size, quantity, lineTotal: product.price * quantity };
        })
        .filter(Boolean),
    [cartItems]
  );

  const getTotalCartAmount = useCallback(
    () => cartLines.reduce((sum, line) => sum + line.lineTotal, 0),
    [cartLines]
  );

  const getTotalCartItems = useCallback(
    () => cartLines.reduce((sum, line) => sum + line.quantity, 0),
    [cartLines]
  );

  /** Returns true when the code is valid and applied. */
  const applyPromo = useCallback((code) => {
    const normalized = String(code || '').trim().toUpperCase();
    if (!PROMO_CODES[normalized]) return false;
    setAppliedPromo(normalized);
    return true;
  }, []);

  const removePromo = useCallback(() => setAppliedPromo(null), []);

  /** Totals for a given shipping method. */
  const getTotals = useCallback(
    (shippingMethod = 'standard') => {
      const subtotal = cartLines.reduce((sum, line) => sum + line.lineTotal, 0);
      const discount = Math.round(subtotal * getDiscountRate(appliedPromo) * 100) / 100;
      const shipping = getShippingCost(subtotal, shippingMethod);
      const total = Math.max(0, subtotal - discount + shipping);
      return { subtotal, discount, shipping, total };
    },
    [cartLines, appliedPromo]
  );

  /**
   * Place an order from the current cart. Orders are stored on this device
   * (the project has no backend); swap this for an API call when one exists.
   */
  const placeOrder = useCallback(
    ({ contact, address, shippingMethod = 'standard', paymentMethod = 'card' }) => {
      if (cartLines.length === 0) return null;
      const totals = getTotals(shippingMethod);
      const order = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        status: 'confirmed',
        items: cartLines.map(({ product, size, quantity }) => ({
          id: product.id,
          name: product.name,
          image: product.images[0],
          colorway: product.colorway,
          category: product.category,
          size,
          quantity,
          price: product.price,
        })),
        contact,
        address,
        shippingMethod,
        paymentMethod,
        promo: appliedPromo,
        ...totals,
      };
      setOrders((prev) => [order, ...prev]);
      setCartItems({});
      setAppliedPromo(null);
      return order;
    },
    [cartLines, getTotals, appliedPromo]
  );

  const getOrder = useCallback((orderId) => orders.find((o) => o.id === orderId) || null, [orders]);

  const contextValue = {
    all_product: products,
    products,
    cartItems,
    cartLines,
    addToCart,
    removeFromCart,
    updateQuantity,
    removeFromCartCompletely,
    changeLineSize,
    clearCart,
    getTotalCartAmount,
    getTotalCartItems,
    appliedPromo,
    applyPromo,
    removePromo,
    getTotals,
    orders,
    placeOrder,
    getOrder,
  };

  return <ShopContext.Provider value={contextValue}>{props.children}</ShopContext.Provider>;
};

export default ShopContextProvider;
