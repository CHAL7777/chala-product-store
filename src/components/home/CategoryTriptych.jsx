import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import LifestyleImage from '../ui/LifestyleImage';
import { LIFESTYLE } from '../../lib/images';
import products from '../../data/products';
import { EASE_OUT_EXPO } from '../../lib/motion';

const count = (cat) => products.filter((p) => p.category === cat).length;

const CATEGORIES = [
  { to: '/mens', label: 'Men', tag: 'Performance & street', image: LIFESTYLE.men, count: count('men') },
  { to: '/womens', label: 'Women', tag: 'Style meets comfort', image: LIFESTYLE.women, count: count('women') },
  { to: '/kids', label: 'Kids', tag: 'Built for play', image: LIFESTYLE.kids, count: count('kid') },
];

const CategoryTriptych = () => {
  const reduce = useReducedMotion();
  return (
    <section className="section-pad bg-bone pt-0 md:pt-0 lg:pt-0" aria-label="Shop by category">
      <div className="section-container">
        <SectionHeader
          index="02"
          eyebrow="Shop by category"
          lines={['Find your', 'fit']}
          description="Every silhouette in the line-up, sorted for the way you move."
        />

        <div className="mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
          {CATEGORIES.map((c, i) => (
            <motion.div
              key={c.to}
              initial={reduce ? false : { opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: i * 0.1 }}
              className={i === 1 ? 'md:mt-16' : ''}
            >
              <Link
                to={c.to}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-ink md:aspect-[3/4]"
              >
                <LifestyleImage
                  image={c.image}
                  aspect={3 / 4}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className="absolute left-5 top-5 flex items-center gap-2">
                  <span className="chip bg-white/90 text-ink backdrop-blur">{String(i + 1).padStart(2, '0')}</span>
                  <span className="chip bg-ink/40 text-white backdrop-blur">{c.count} styles</span>
                </div>
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/70">{c.tag}</p>
                    <p className="font-display text-[4.5rem] leading-[0.85] md:text-[5.5rem]">{c.label}</p>
                  </div>
                  <span className="mb-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:bg-ember group-hover:text-white">
                    <ArrowUpRight size={20} />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryTriptych;
