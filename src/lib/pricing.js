/**
 * Single source of truth for pricing rules used by the cart, checkout and
 * product copy, so the numbers shown to shoppers always agree.
 */

export const CURRENCY = 'USD';
export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;
export const EXPRESS_SHIPPING_FEE = 19.99;

export const SHIPPING_METHODS = {
  standard: {
    id: 'standard',
    label: 'Standard delivery',
    eta: '3–5 business days',
    minDays: 3,
    maxDays: 5,
  },
  express: {
    id: 'express',
    label: 'Express delivery',
    eta: '1–2 business days',
    minDays: 1,
    maxDays: 2,
  },
};

/** Promo codes → discount rate */
export const PROMO_CODES = {
  SOLEFLOW10: 0.1,
  SOLEFLOW: 0.1,
};

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY });

export const formatPrice = (value = 0) => formatter.format(Number(value) || 0);

export const getShippingCost = (subtotal, method = 'standard') => {
  if (subtotal <= 0) return 0;
  if (method === 'express') return EXPRESS_SHIPPING_FEE;
  return subtotal > FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
};

export const getDiscountRate = (code) => (code ? PROMO_CODES[code.toUpperCase()] || 0 : 0);

export const getDiscountPercent = (price, originalPrice) =>
  originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

/** Add business days to a date (skips weekends). */
export const addBusinessDays = (date, days) => {
  const result = new Date(date);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
};

export const formatDeliveryWindow = (fromDate, method = 'standard') => {
  const m = SHIPPING_METHODS[method] || SHIPPING_METHODS.standard;
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${fmt.format(addBusinessDays(fromDate, m.minDays))} – ${fmt.format(addBusinessDays(fromDate, m.maxDays))}`;
};
