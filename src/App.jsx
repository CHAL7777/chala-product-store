import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import HomePage from './pages/Home';
import NotFoundPage from './pages/NotFoundPage';

// Route-level code splitting: the home page ships in the main bundle,
// everything else loads on demand.
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <NotFoundPage standalone />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductsPage defaultCategory="all" /> },
      { path: '/mens', element: <ProductsPage defaultCategory="men" /> },
      { path: '/womens', element: <ProductsPage defaultCategory="women" /> },
      { path: '/kids', element: <ProductsPage defaultCategory="kid" /> },
      { path: '/products/:productId', element: <ProductDetailPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/order/:orderId', element: <OrderConfirmationPage /> },
      { path: '/wishlist', element: <WishlistPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;
