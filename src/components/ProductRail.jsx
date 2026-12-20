import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';
import { EASE_OUT_EXPO } from '../lib/motion';

/** Horizontal, scroll-snapping product rail with arrow controls and progress. */
const ProductRail = ({ products = [], label = 'Products', tone = 'dark' }) => {
  const scroller = useRef(null);
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return undefined;
    el.scrollTo({ left: 0 });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [products, update]);

  const scrollBy = (dir) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
  };

  const light = tone === 'light';
  const btn = `btn-icon border transition-colors ${
    light
      ? 'border-white/20 text-white hover:bg-white hover:text-ink disabled:hover:bg-transparent disabled:hover:text-white'
      : 'border-ink/15 text-ink hover:bg-ink hover:text-white disabled:hover:bg-transparent disabled:hover:text-ink'
  }`;

  return (
    <div>
      <div
        ref={scroller}
        onScroll={update}
        className="scrollbar-hide -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:gap-6 lg:-mx-12 lg:scroll-px-12 lg:px-12"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[31%] xl:w-[23.5%]"
            initial={reduce ? false : { opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: Math.min(i, 5) * 0.06 }}
          >
            <ProductCard product={product} sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 68vw" />
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-6">
        <div className={`relative h-[2px] flex-1 overflow-hidden rounded-full ${light ? 'bg-white/15' : 'bg-ink/10'}`}>
          <div
            className={`absolute inset-y-0 left-0 rounded-full ${light ? 'bg-white' : 'bg-ink'}`}
            style={{ width: `${Math.max(12, progress * 100)}%`, transition: 'width 0.2s linear' }}
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scrollBy(-1)} disabled={edges.start} className={btn} aria-label="Scroll left">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => scrollBy(1)} disabled={edges.end} className={btn} aria-label="Scroll right">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductRail;
