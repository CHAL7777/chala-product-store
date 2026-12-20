import { Link } from 'react-router-dom';
import { ArrowUpRight, Gem, ShieldCheck, Zap } from 'lucide-react';
import { RevealLines, Reveal } from '../components/ui/Reveal';
import LifestyleImage from '../components/ui/LifestyleImage';
import Magnetic from '../components/ui/Magnetic';
import FounderSection from '../components/FounderSection';
import { LIFESTYLE } from '../lib/images';
import { storeStats } from '../data/collections';
import useDocumentTitle from '../hooks/useDocumentTitle';

const PILLARS = [
  {
    Icon: Gem,
    title: 'Curated, not crowded',
    body: 'Every silhouette earns its place. We hand-pick each pair for cushioning, construction and character — and leave the rest on the shelf.',
  },
  {
    Icon: Zap,
    title: 'Engineered for motion',
    body: 'From visible Air to plush race-day foam, we champion footwear built to move — on the track, the court and the city street.',
  },
  {
    Icon: ShieldCheck,
    title: 'Authentic, always',
    body: 'Guaranteed-genuine pairs, fast delivery and 30-day returns. Confidence in every box we ship.',
  },
];

const STATS = [
  { value: storeStats.silhouettes, label: 'Curated silhouettes' },
  { value: `${storeStats.avgRating}★`, label: 'Average rating' },
  { value: storeStats.totalReviews.toLocaleString('en-US'), label: 'Verified reviews' },
  { value: '30', label: 'Day free returns' },
];

const AboutPage = () => {
  useDocumentTitle('About');
  return (
    <div>
      {/* Brand hero */}
      <header className="section-container pb-16 pt-12 md:pb-24 md:pt-20">
        <Reveal className="eyebrow mb-6 flex items-center gap-3 text-ink/55">
          <span className="text-ink">About SOLEVA</span>
          <span className="h-px w-8 bg-current opacity-40" />
          <span>Est. 2026</span>
        </Reveal>
        <RevealLines
          as="h1"
          animate="show"
          lines={['Step into', <span key="b" className="text-ember">your flow.</span>]}
          className="font-display text-display-xl text-ink"
        />
        <div className="mt-12 grid gap-8 md:grid-cols-12">
          <Reveal delay={0.2} className="text-lg leading-relaxed text-ink/70 md:col-span-6 md:text-xl text-pretty">
            SOLEVA is a premium sneaker house for people who move with intent. We bring together the most
            iconic silhouettes and the boldest new drops — presented with the care of a gallery and the energy of
            the street.
          </Reveal>
          <Reveal delay={0.3} className="flex items-end md:col-span-5 md:col-start-8">
            <Magnetic>
              <Link to="/products" className="btn-primary group px-7 py-4 text-[0.8rem] uppercase tracking-[0.12em]">
                Explore the collection
                <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </header>

      {/* Cinematic image band */}
      <Reveal className="section-container">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-ink md:aspect-[21/9]">
          <LifestyleImage image={LIFESTYLE.street} sizes="100vw" aspect={21 / 9} className="h-full w-full object-cover object-[30%_50%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          <p className="absolute bottom-6 left-6 font-display text-4xl text-white md:bottom-10 md:left-10 md:text-6xl">
            Made to move.
          </p>
        </div>
      </Reveal>

      {/* Pillars */}
      <section className="section-container section-pad" aria-label="What we stand for">
        <Reveal className="eyebrow mb-10 text-ink/55">What we stand for</Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {PILLARS.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 0.08} className="card flex flex-col p-8">
              <span className="font-mono text-xs text-ink/40">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-ember text-white">
                <Icon size={20} />
              </span>
              <h2 className="mt-6 font-display text-4xl text-ink">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">{body}</p>
            </Reveal>
          ))}
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] border border-ink/10 bg-ink/10 md:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06} className="bg-bone p-6 md:p-8">
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink/50">{s.label}</dt>
              <dd className="mt-2 font-display text-5xl text-ink md:text-6xl">{s.value}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Founder identity — secondary to the brand */}
      <FounderSection />
    </div>
  );
};

export default AboutPage;
