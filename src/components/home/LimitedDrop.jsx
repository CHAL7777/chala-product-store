import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import ProductImage from '../ui/ProductImage';
import Price from '../ui/Price';
import Swatches from '../ui/Swatches';
import { Reveal } from '../ui/Reveal';
import { getCollection } from '../../data/collections';
import { EASE_OUT_EXPO } from '../../lib/motion';

const LimitedDrop = () => {
  const reduce = useReducedMotion();
  const limited = getCollection('limited');
  const [hero, ...rest] = limited;

  if (!hero) return null;

  return (
    <section className="grain section-pad relative overflow-hidden bg-ink text-white" aria-label="Limited editions">
      <div className="section-container">
        <SectionHeader
          tone="light"
          index="04"
          eyebrow="Limited editions"
          lines={['Small runs.', <span key="b" className="text-outline-white">Big energy.</span>]}
          description="Premium materials, numbered drops and silhouettes you won’t see on every corner. When they’re gone, they’re gone."
          action={
            <Link to="/products?collection=limited" className="btn-ghost-light group">
              View all limited
              <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          }
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          {/* Feature */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7"
          >
            <Link to={`/products/${hero.id}`} className="group relative block overflow-hidden rounded-[1.75rem] bg-mist">
              <div className="aspect-[4/5] sm:aspect-[5/4]">
                <ProductImage
                  src={hero.images[0]}
                  alt={hero.name}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
                />
              </div>
              <div className="absolute left-5 top-5 flex gap-2">
                <span className="chip bg-ember text-white">
                  <Sparkles size={11} /> Limited
                </span>
                <span className="chip bg-ink text-white">{hero.colorway}</span>
              </div>
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-[1.25rem] bg-white/85 p-4 text-ink backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:p-5">
                <div className="min-w-0">
                  <p className="font-display-semi truncate text-xl sm:text-2xl">{hero.name}</p>
                  <Price price={hero.price} originalPrice={hero.originalPrice} size="md" showBadge className="mt-1" />
                </div>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-all duration-500 group-hover:rotate-45 group-hover:bg-ember">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </Link>
          </motion.div>

          {/* List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {rest.map((p, i) => (
              <Reveal key={p.id} delay={0.1 + i * 0.08}>
                <Link
                  to={`/products/${p.id}`}
                  className="group flex items-center gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-3 transition-colors duration-500 hover:border-white/25 hover:bg-white/[0.07]"
                >
                  <div className="tile aspect-square w-24 shrink-0 rounded-2xl sm:w-28">
                    <ProductImage
                      src={p.images[0]}
                      alt={p.name}
                      sizes="112px"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white/45">
                      Drop {String(i + 2).padStart(2, '0')}
                    </p>
                    <p className="mt-1 truncate font-semibold">{p.name}</p>
                    <div className="mt-1.5 flex items-center gap-3">
                      <Price price={p.price} originalPrice={p.originalPrice} size="sm" tone="light" />
                      <Swatches colors={p.swatches} label={p.colorway} />
                    </div>
                  </div>
                  <ArrowUpRight
                    size={20}
                    className="mr-2 shrink-0 text-white/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-white"
                  />
                </Link>
              </Reveal>
            ))}
            <Reveal delay={0.4} className="mt-auto rounded-[1.5rem] bg-ember p-6 text-white">
              <p className="font-display text-4xl leading-none">Members first</p>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                Subscribe to our newsletter for early access to every limited release.
              </p>
              <a href="#newsletter" className="btn mt-5 bg-ink px-5 py-3 text-sm text-white hover:bg-white hover:text-ink">
                Get early access <ArrowUpRight size={15} />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LimitedDrop;
