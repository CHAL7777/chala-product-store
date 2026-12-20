# SOLEVA 👟

**Step into your flow.** — Founded by **Chalex Gobena**, Founder & Creative Director.

A premium sneaker storefront built with **React**, **Tailwind CSS**, **Framer Motion** and **React Three Fiber** — featuring a real-time, interactive 3D shoe in the hero, editorial product storytelling and a complete shopping flow from discovery to order confirmation.

---

## Highlights

- **Interactive 3D hero** — a real glTF sneaker rendered with Three.js: floating idle motion, drag-to-rotate with inertia, mouse-follow tilt, scroll-linked rotation, hover lift and three live colourways (`KHR_materials_variants`) with an animated spin transition. Studio lighting is procedural (no HDR download); the render loop pauses when the hero is off-screen.
- **SOLEVA identity** — forward-leaning S monogram, branded loading screen, About page with a founder section.
- **Editorial design system** — ink / bone / ember palette, Archivo variable type (extra-condensed display + text), Geist Mono spec labels, grain textures and line-mask headline reveals.
- **Shopping flow** — mega menu, ⌘K live search, URL-driven catalogue filters (category, collection, size, price, rating, availability, sale), product cards with hover image swap + quick add by size, product gallery with zoom/swipe, size guide, size-aware bag drawer, promo codes, free-delivery meter, multi-step checkout with validation and an order confirmation page.
- **Collections** — New arrivals, Best sellers, Trending and Limited editions, all derived from catalogue data.
- **Accessible & responsive** — keyboard support, focus management for overlays, ARIA roles, `prefers-reduced-motion` support, and layouts tuned for phone, tablet and desktop.
- **Fast** — route-level code splitting, the 3D engine in its own lazy chunk, a 0.56 MB compressed model (meshopt + WebP), responsive `srcset` images from CDN size transforms, and vendor chunks for long-term caching.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 18, React Router 7 (data router) |
| Styling | Tailwind CSS 3 |
| Motion | Framer Motion 11 |
| 3D | three.js 0.170, @react-three/fiber 8, @react-three/drei 9 |
| Build | Vite 6 |
| Deploy | Vercel (SPA rewrite in `vercel.json`) |

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build
npm run lint
```

> If you change `tailwind.config.js` while the dev server is running and see
> "class does not exist" errors, restart `npm run dev` — Tailwind doesn't always
> hot-reload an ES-module config.

## Project structure

```
src/
├── components/
│   ├── home/          # Hero (3D), marquee, collections, campaign, story, gallery…
│   ├── three/         # ShoeStage — lazy-loaded React Three Fiber scene
│   ├── ui/            # Design-system primitives (Reveal, Magnetic, Price, ProductImage…)
│   └── *.jsx          # Navbar, MegaMenu, SearchOverlay, CartDrawer, Preloader, FounderSection…
├── context/           # Shop (cart, promo, orders), Wishlist, Toast, UI (drawer/search)
├── data/              # products.js catalogue + collections.js selectors
├── hooks/             # useProducts (URL-driven filters), useMediaQuery, …
├── lib/               # pricing rules, image helpers, search, motion presets
├── layouts/           # RootLayout (nav, page transitions, overlays)
└── pages/             # Home, About, Products, Product detail, Cart, Checkout, Order, …
public/models/         # flow-shoe.glb (compressed 3D model)
```

## Data & persistence

This is a **frontend-only** project — there is no backend, authentication or database.
Product data lives in `src/data/products.js`; the cart, wishlist, profile, newsletter
sign-ups and placed orders are stored in `localStorage` on the shopper's device.

The checkout is a **demo**: card details are validated in the browser only and are
never sent or stored (orders keep just the last four digits). `placeOrder` in
`src/context/ShopContext.jsx` and `subscribe` in `src/components/NewsletterForm.jsx`
are the integration points for a real API and payment provider.

Testimonials in `src/components/home/Testimonials.jsx` are **sample content** — replace
them with real, verified reviews before going live.

Promo code for testing: `SOLEVA10` (10% off).

The founder's name, title and message live in `FOUNDER` in `src/components/FounderSection.jsx`
(add a portrait by setting `photo`).

## Credits

See [CREDITS.md](./CREDITS.md) for the 3D model licence and photography sources.

## License

© SOLEVA. This project is for educational purposes and portfolio showcase.
