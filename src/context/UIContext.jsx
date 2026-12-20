import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ShopContext } from './ShopContext';

/**
 * UI state shared across the app: the slide-out bag, the search overlay and
 * the "just added" item that the bag highlights.
 */
const UIContext = createContext(null);

export const UIProvider = ({ children }) => {
  const { addToCart } = useContext(ShopContext);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  /** Add to bag and show feedback in the slide-out bag. */
  const addToBag = useCallback(
    (product, { size = null, quantity = 1, open = true } = {}) => {
      addToCart(product.id, quantity, size);
      setLastAdded({ id: product.id, size, quantity, at: Date.now() });
      if (open) setCartOpen(true);
    },
    [addToCart]
  );

  const value = useMemo(
    () => ({
      cartOpen,
      openCart,
      closeCart,
      searchOpen,
      openSearch,
      closeSearch,
      lastAdded,
      addToBag,
    }),
    [cartOpen, openCart, closeCart, searchOpen, openSearch, closeSearch, lastAdded, addToBag]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export const useUI = () => {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within a UIProvider');
  return ctx;
};
