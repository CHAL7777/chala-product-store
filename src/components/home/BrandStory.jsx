import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import LifestyleImage from '../ui/LifestyleImage';
import { RevealLines, Reveal } from '../ui/Reveal';
import { LIFESTYLE } from '../../lib/images';
import { LogoMark } from '../ui/Logo';
import { FounderSignature } from '../FounderSection';
import { storeStats } from '../../data/collections';

/** Animated number that counts up once in view. */
const CountUp = ({ to, decimals = 0, suffix = '', duration = 1.8 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
};

// All figures are derived from the live product catalogue.
const STATS = [
  { value: storeStats.silhouettes, label: 'Curated silhouettes', suffix: '' },
  { value: storeStats.avgRating, label: 'Average rating', suffix: '★', decimals: 1 },
  { value: storeStats.totalReviews, label: 'Verified reviews', suffix: '+' },
  { value: 30, label: 'Day free returns', suffix: '' },
];

const BrandStory = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%']);
  const badgeRotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 60]);

  return (
    <section id="story" ref={ref} className="section-pad overflow-hidden bg-bone" aria-label="Our story">
      <div className="section-container grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-ink">
            <motion.div style={{ y: imgY }} className="absolute -inset-y-[10%] inset-x-0">
              <LifestyleImage
                image={LIFESTYLE.craft}
                sizes="(min-width: 1024px) 40vw, 100vw"
                aspect={4 / 5}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </div>
          {/* Rotating seal */}
          <motion.div
            style={{ rotate: badgeRotate }}
            className="absolute -bottom-10 -right-4 flex h-36 w-36 items-center justify-center rounded-full bg-ember text-white shadow-glow md:-right-10 md:h-44 md:w-44"
            aria-hidden="true"
          >
            <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
              <defs>
                <path id="circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
              </defs>
              <text className="font-mono" fontSize="13.5" letterSpacing="4.6" fill="currentColor">
                <textPath href="#circle">AUTHENTIC · CURATED · ENGINEERED · </textPath>
              </text>
            </svg>
            <LogoMark className="h-16 w-16 md:h-20 md:w-20" accent="#FFFFFF" />
          </motion.div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal className="eyebrow mb-5 flex items-center gap-3 text-ink/55">
            <span className="text-ink">05</span>
            <span className="h-px w-8 bg-current opacity-40" />
            <span>Our story</span>
          </Reveal>
          <RevealLines lines={['Built in motion.', 'Worn for life.']} className="font-display text-display-md text-ink" />
          <div className="mt-8 space-y-5 text-base leading-relaxed text-ink/65 md:text-lg text-pretty">
            <Reveal delay={0.1}>
              SOLEVA started with a simple idea: the right pair changes how you move through the day. We hand-pick
              every silhouette for its cushioning, construction and character — from heritage Air Max icons to
              next-generation runners.
            </Reveal>
            <Reveal delay={0.18}>
              No noise, no filler. Just the shoes we’d wear ourselves, delivered fast and backed by a 30-day,
              no-questions-asked return policy.
            </Reveal>
          </div>
          <Reveal delay={0.24} className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
            <FounderSignature />
            <Link to="/about" className="link-underline text-sm font-semibold text-ink/70 hover:text-ink">
              Read our story
            </Link>
          </Reveal>

          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] border border-ink/10 bg-ink/10">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={0.1 + i * 0.06} className="bg-bone p-6">
                <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink/50">{s.label}</dt>
                <dd className="mt-2 font-display text-5xl text-ink md:text-6xl">
                  <CountUp to={s.value} decimals={s.decimals || 0} suffix={s.suffix} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default BrandStory;
