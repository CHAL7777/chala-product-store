import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ProductCard from './ProductCard';
import { ProductCardSkeleton } from './ui/Skeleton';
import EmptyState from './ui/EmptyState';
import { EASE_OUT_EXPO } from '../lib/motion';

const COLS = {
  3: 'grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
};

const SIZES = {
  3: '(min-width: 1024px) 28vw, 50vw',
  4: '(min-width: 1280px) 24vw, (min-width: 768px) 33vw, 50vw',
};

const ProductGrid = ({
  products = [],
  loading = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
  columns = 4,
}) => {
  const reduce = useReducedMotion();
  const cols = COLS[columns] || COLS[4];

  if (loading) {
    return (
      <div className={`grid gap-x-4 gap-y-10 md:gap-x-6 ${cols}`}>
        {Array.from({ length: 8 }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No matches'}
        description={emptyDescription || 'Try adjusting your search, price range or category filters.'}
        {...(emptyAction || {})}
      />
    );
  }

  return (
    <motion.div layout={!reduce} className={`grid gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 ${cols}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            layout={!reduce}
            initial={reduce ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: (i % columns) * 0.06 }}
          >
            <ProductCard product={product} priority={i < columns} sizes={SIZES[columns]} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProductGrid;
