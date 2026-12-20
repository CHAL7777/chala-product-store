import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import LifestyleImage from '../ui/LifestyleImage';
import ProductImage from '../ui/ProductImage';
import Price from '../ui/Price';
import Magnetic from '../ui/Magnetic';
import { RevealLines, Reveal } from '../ui/Reveal';
import { LIFESTYLE } from '../../lib/images';
import products from '../../data/products';

const featured = products.find((p) => p.id === 11) || products[0]; // Nike Air Max 90

const CampaignFeature = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-12%', '12%']);
  const scale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : [1.18, 1.04]);

  return (
    <section ref={ref} className="grain relative isolate overflow-hidden bg-ink text-white" aria-label="Campaign: Made for the city">
      <motion.div style={{ y, scale }} className="absolute inset-0 -z-10">
        <LifestyleImage image={LIFESTYLE.street} sizes="100vw" className="h-full w-full object-cover object-[30%_50%]" quality={70} />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/10 lg:bg-gradient-to-l lg:from-ink/95 lg:via-ink/75 lg:to-ink/5" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/70 via-transparent to-ink/40" />

      <div className="section-container flex min-h-[92vh] flex-col justify-between py-16 md:py-24">
        <Reveal className="eyebrow flex items-center gap-3 text-white/60 lg:justify-end">
          <span className="text-white">03</span>
          <span className="h-px w-8 bg-current opacity-40" />
          <span>Campaign — City Miles</span>
        </Reveal>

        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:col-start-7">
            <RevealLines
              lines={['Made for', <span key="b" className="text-outline-white">the city.</span>]}
              className="font-display text-display-lg"
            />
            <Reveal delay={0.2} className="mt-8 max-w-lg text-base leading-relaxed text-white/70 md:text-lg">
              Commutes, late nights, long weekends. Our everyday icons pair visible Air cushioning with uppers built
              to take a beating — so the city never slows you down.
            </Reveal>
            <Reveal delay={0.3} className="mt-10 flex flex-wrap gap-3">
              <Magnetic>
                <Link to="/products?collection=bestsellers" className="btn-light group px-7 py-4 text-[0.8rem] uppercase tracking-[0.12em]">
                  Shop everyday icons
                  <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
                </Link>
              </Magnetic>
            </Reveal>
          </div>

          <Reveal delay={0.25} className="lg:col-span-6 lg:col-start-7">
            <Link
              to={`/products/${featured.id}`}
              className="group flex items-center gap-4 rounded-[1.5rem] border border-white/10 bg-white/10 p-3 backdrop-blur-xl transition-colors duration-500 hover:bg-white/15"
            >
              <div className="tile aspect-square w-24 shrink-0 rounded-2xl">
                <ProductImage
                  src={featured.images[0]}
                  alt={featured.name}
                  sizes="96px"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white/55">Featured in campaign</p>
                <p className="mt-1 truncate font-semibold">{featured.name}</p>
                <Price price={featured.price} originalPrice={featured.originalPrice} size="sm" tone="light" className="mt-1" />
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default CampaignFeature;
