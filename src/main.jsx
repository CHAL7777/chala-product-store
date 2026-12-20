import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import ShopContextProvider from './context/ShopContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { UIProvider } from './context/UIContext.jsx';

// One-time migration: carry saved data over from the previous brand's
// storage keys (soleflow_*) so nobody loses their bag, wishlist or orders.
try {
  ['cart', 'promo', 'orders', 'wishlist', 'profile', 'newsletter'].forEach((key) => {
    const legacy = localStorage.getItem(`soleflow_${key}`);
    if (legacy !== null) {
      if (localStorage.getItem(`soleva_${key}`) === null) localStorage.setItem(`soleva_${key}`, legacy);
      localStorage.removeItem(`soleflow_${key}`);
    }
  });
} catch {
  // storage unavailable — nothing to migrate
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider>
      <WishlistProvider>
        <ShopContextProvider>
          <UIProvider>
            <App />
          </UIProvider>
        </ShopContextProvider>
      </WishlistProvider>
    </ToastProvider>
  </React.StrictMode>
);
