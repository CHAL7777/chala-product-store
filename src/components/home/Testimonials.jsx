import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Stars from '../ui/Stars';
import ProductImage from '../ui/ProductImage';
import { Reveal } from '../ui/Reveal';
import products from '../../data/products';
import { EASE_OUT_EXPO } from '../../lib/motion';

/**
 * SAMPLE CONTENT — placeholder testimonials for the storefront design.
 * Replace with real, verified customer reviews before going live.
 */
const TESTIMONIALS = [
  {
    quote: 'The Vomero 17 turned my Sunday long run into the best part of my week. Ridiculously soft, still feels fast.',
    name: 'Maya R.',
    detail: 'Marathon runner',
    productId: 32,
    rating: 5,
  },
  {
    quote: 'Ordered on Monday, wore them Wednesday. Packaging felt premium and the sizing guide was spot on.',
    name: 'Daniel K.',
    detail: 'Verified buyer',
    productId: 11,
    rating: 5,
  },
  {
    quote: 'I’ve tried every Air Max Plus colourway out there — the gradient on these is unreal in person.',
    name: 'Sofia L.',
    detail: 'Sneaker collector',
    productId: 13,
    rating: 4.5,
  },
  {
    quote: 'Returned a size for free, no questions asked. The new pair arrived two days later. That’s how it should be.',
    name: 'James O.',
    detail: 'Verified buyer',
    productId: 21,
    rating: 5,
  },
];

const byId = new Map(products.map((p) => [p.id, p]));

const Testimonials = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const t = TESTIMONIALS[index];
  const product = byId.get(t.productId);

  useEffect(() => {
    if (paused || reduce) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 6500);
    return () => clearInterval(id);
  }, [paused, reduce]);

  const go = (dir) => setIndex((i) => (i + dir + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <section
      className="section-pad bg-bone-200"
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="section-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal className="eyebrow mb-5 flex items-center gap-3 text-ink/55">
            <span className="text-ink">06</span>
            <span className="h-px w-8 bg-current opacity-40" />
            <span>Community</span>
          </Reveal>
          <Reveal as="h2" className="font-display text-display-md text-ink">
            Heard on the street
          </Reveal>
          <div className="mt-10 flex items-center gap-3">
            <button type="button" onClick={() => go(-1)} className="btn-icon border border-ink/15 text-ink hover:bg-ink hover:text-white" aria-label="Previous testimonial">
              <ArrowLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} className="btn-icon border border-ink/15 text-ink hover:bg-ink hover:text-white" aria-label="Next testimonial">
              <ArrowRight size={18} />
            </button>
            <span className="ml-3 font-mono text-sm text-ink/50">
              {String(index + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="relative min-h-[360px] lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.figure
              key={index}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
              className="relative"
              aria-live="polite"
            >
              <blockquote className="font-display-semi text-3xl leading-[1.08] text-ink text-balance md:text-5xl">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-ink/10 pt-6">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink font-display text-xl text-white">
                    {t.name[0]}
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{t.name}</p>
                    <p className="text-sm text-ink/50">{t.detail}</p>
                  </div>
                  <Stars rating={t.rating} className="ml-2" />
                </div>
                {product && (
                  <Link to={`/products/${product.id}`} className="group flex items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-4">
                    <span className="tile h-10 w-10 rounded-full">
                      <ProductImage src={product.images[0]} alt="" sizes="40px" className="h-full w-full object-cover" />
                    </span>
                    <span className="text-sm font-medium text-ink group-hover:text-ember-600">{product.name}</span>
                  </Link>
                )}
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          <div className="mt-10 flex gap-2" role="tablist" aria-label="Choose testimonial">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Testimonial ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-ink' : 'w-4 bg-ink/20 hover:bg-ink/40'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
