import { motion, useReducedMotion } from 'framer-motion';
import { RevealLines, Reveal } from './ui/Reveal';
import { LogoMark } from './ui/Logo';
import { EASE_OUT_EXPO } from '../lib/motion';

/**
 * Founder identity. Edit FOUNDER to update the name, title or message.
 * A typographic monogram is used instead of a portrait; to add a photo,
 * place it in /public and set `photo` (e.g. '/founder.jpg').
 */
export const FOUNDER = {
  name: 'Chalex Gobena',
  title: 'Founder & Creative Director',
  initials: 'CG',
  photo: null,
  message:
    'I started SOLEVA to make every pair feel like a statement — engineered for motion, designed to be remembered, and curated for the way you actually move.',
};

/** Typographic monogram: initials inside an ember ring. */
export const FounderMonogram = ({ size = 'lg' }) => {
  const dims = size === 'sm' ? 'h-12 w-12 text-xl' : 'h-56 w-56 text-[6.5rem] md:h-72 md:w-72 md:text-[8.5rem]';
  if (FOUNDER.photo) {
    return <img src={FOUNDER.photo} alt={FOUNDER.name} className={`${dims} rounded-full object-cover`} />;
  }
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full font-display leading-none ${dims} ${
        size === 'sm' ? 'bg-ink text-white' : 'text-white'
      }`}
      aria-hidden="true"
    >
      {size !== 'sm' && (
        <>
          <span className="absolute inset-0 rounded-full border border-white/15" />
          <span className="absolute inset-3 rounded-full border border-ember/60" />
        </>
      )}
      <span className={size === 'sm' ? '' : 'text-outline-white'}>{FOUNDER.initials}</span>
    </span>
  );
};

/** Small, secondary sign-off (used in the home page brand story). */
export const FounderSignature = ({ className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <FounderMonogram size="sm" />
    <div>
      <p className="text-sm font-semibold text-ink">{FOUNDER.name}</p>
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-ink/50">{FOUNDER.title}</p>
    </div>
  </div>
);

/** Full founder identity section (About page). */
const FounderSection = () => {
  const reduce = useReducedMotion();
  return (
    <section id="founder" className="grain relative scroll-mt-20 overflow-hidden bg-ink text-white" aria-labelledby="founder-name">
      <LogoMark className="pointer-events-none absolute -bottom-24 -right-20 h-[26rem] w-[26rem] opacity-[0.06]" accent="#FFFFFF" />
      <div className="section-container section-pad relative grid items-center gap-14 lg:grid-cols-12">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92, rotate: -6 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
          className="flex justify-center lg:col-span-5 lg:justify-start"
        >
          <FounderMonogram />
        </motion.div>

        <div className="lg:col-span-7">
          <Reveal className="eyebrow mb-6 flex items-center gap-3 text-white/50">
            <span className="text-white">The founder</span>
            <span className="h-px w-8 bg-current opacity-40" />
            <span>SOLEVA</span>
          </Reveal>
          <RevealLines
            as="h2"
            lines={[<span key="n" id="founder-name">{FOUNDER.name}</span>]}
            className="font-display text-display-md"
          />
          <Reveal delay={0.1} className="mt-4 font-mono text-[0.75rem] uppercase tracking-[0.22em] text-ember">
            {FOUNDER.title}
          </Reveal>
          <Reveal delay={0.2}>
            <blockquote className="mt-10 max-w-2xl border-l-2 border-ember pl-6 font-display-semi text-2xl leading-snug text-white/85 text-balance md:text-[2rem]">
              “{FOUNDER.message}”
            </blockquote>
          </Reveal>
          <Reveal delay={0.3} className="mt-8 flex items-center gap-3 text-sm text-white/50">
            <span className="h-px w-10 bg-white/30" />
            {FOUNDER.name}, {FOUNDER.title}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default FounderSection;
