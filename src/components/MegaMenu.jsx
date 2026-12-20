import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import ProductImage from './ui/ProductImage';
import LifestyleImage from './ui/LifestyleImage';
import Price from './ui/Price';
import products from '../data/products';
import { LIFESTYLE } from '../lib/images';
import { EASE_OUT_EXPO } from '../lib/motion';

const COLUMNS = [
  {
    title: 'Featured',
    links: [
      { label: 'New arrivals', to: '/products?collection=new' },
      { label: 'Best sellers', to: '/products?collection=bestsellers' },
      { label: 'Trending now', to: '/products?collection=trending' },
      { label: 'Limited editions', to: '/products?collection=limited' },
      { label: 'On sale', to: '/products?sale=1' },
    ],
  },
  {
    title: 'Shop by category',
    links: [
      { label: "Men's shoes", to: '/mens' },
      { label: "Women's shoes", to: '/womens' },
      { label: "Kids' shoes", to: '/kids' },
      { label: 'Shop all', to: '/products' },
    ],
  },
  {
    title: 'Shop by activity',
    links: [
      { label: 'Running', to: '/products?q=running' },
      { label: 'Lifestyle', to: '/products?q=lifestyle' },
      { label: 'Basketball', to: '/products?q=basketball' },
      { label: 'Training & gym', to: '/products?q=training' },
      { label: 'Slides', to: '/products?q=slide' },
    ],
  },
];

const spotlight = products.find((p) => p.id === 21) || products[0];

const MegaMenu = ({ open, onEnter, onLeave, onClose }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mega"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          className="absolute inset-x-0 top-full hidden border-b border-ink/[0.06] bg-bone lg:block"
        >
          <div className="section-container grid grid-cols-12 gap-8 py-10">
            {COLUMNS.map((col, ci) => (
              <motion.div
                key={col.title}
                className="col-span-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + ci * 0.05, duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <p className="eyebrow mb-5 text-ink/45">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        onClick={onClose}
                        className="link-underline text-[0.95rem] font-medium text-ink/80 transition-colors hover:text-ink"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}

            <Link
              to={`/products/${spotlight.id}`}
              onClick={onClose}
              className="group col-span-3 col-start-7 flex gap-4 rounded-[1.25rem] bg-white p-3 transition-shadow duration-500 hover:shadow-tile"
            >
              <div className="tile aspect-[4/5] w-32 shrink-0">
                <ProductImage
                  src={spotlight.images[0]}
                  alt={spotlight.name}
                  sizes="128px"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col py-1">
                <span className="chip w-fit bg-ink text-white">Just dropped</span>
                <p className="mt-3 font-semibold leading-snug text-ink">{spotlight.name}</p>
                <p className="mt-1 text-xs text-ink/50">{spotlight.colorway}</p>
                <Price price={spotlight.price} originalPrice={spotlight.originalPrice} size="sm" className="mt-auto" />
              </div>
            </Link>

            <Link
              to="/products/36"
              onClick={onClose}
              className="group relative col-span-3 overflow-hidden rounded-[1.25rem] bg-ink"
            >
              <LifestyleImage
                image={LIFESTYLE.train}
                sizes="320px"
                aspect={4 / 3}
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-1000 ease-out-expo group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
                <div>
                  <p className="eyebrow text-white/60">Campaign</p>
                  <p className="font-display text-3xl">Built to train</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MegaMenu;
