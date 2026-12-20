import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import LifestyleImage from '../ui/LifestyleImage';
import SectionHeader from '../ui/SectionHeader';
import { LIFESTYLE } from '../../lib/images';
import { EASE_OUT_EXPO } from '../../lib/motion';

const TILES = [
  { image: LIFESTYLE.orangeStreet, tag: '#streetstyle', to: '/products?q=air%20max', span: 'row-span-2', aspect: 3 / 4 },
  { image: LIFESTYLE.yellowJordan, tag: '#studio', to: '/products?q=jordan', span: '', aspect: 1 },
  { image: LIFESTYLE.trackBlue, tag: '#onfeet', to: '/products?q=running', span: '', aspect: 1 },
  { image: LIFESTYLE.legsJordan, tag: '#onfeet', to: '/products?q=jordan', span: 'row-span-2', aspect: 3 / 4 },
  { image: LIFESTYLE.tanFabric, tag: '#detail', to: '/products?q=af1', span: '', aspect: 1 },
  { image: LIFESTYLE.rainSplash, tag: '#allweather', to: '/products?q=trail', span: '', aspect: 1 },
];

const LifestyleGallery = () => {
  const reduce = useReducedMotion();
  return (
    <section className="section-pad bg-bone" aria-label="Lifestyle gallery">
      <div className="section-container">
        <SectionHeader
          index="07"
          eyebrow="#StepIntoYourFlow"
          lines={['Worn, not', 'stored']}
          description="How the community styles their pairs. Tap a shot to shop the look."
        />

        <div className="mt-14 grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[220px] md:grid-cols-4 md:gap-4 lg:auto-rows-[260px]">
          {TILES.map((t, i) => (
            <motion.div
              key={t.image.id}
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: (i % 4) * 0.08 }}
              className={t.span}
            >
              <Link to={t.to} className="group relative block h-full overflow-hidden rounded-[1.25rem] bg-ink">
                <LifestyleImage
                  image={t.image}
                  aspect={t.aspect}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  quality={68}
                  className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/35" />
                <div className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-between opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <span className="chip bg-white text-ink">{t.tag}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ember text-white">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <span className="sr-only">Shop the look: {t.image.alt}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LifestyleGallery;
