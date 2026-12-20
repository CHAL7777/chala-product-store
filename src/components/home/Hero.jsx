import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight, MoveHorizontal, Sparkles } from 'lucide-react';
import Magnetic from '../ui/Magnetic';
import { RevealLines } from '../ui/Reveal';
import TransparentImage from '../ui/TransparentImage';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { useCanHover, useMediaQuery } from '../../hooks/useMediaQuery';
import { storeStats } from '../../data/collections';
import products from '../../data/products';

const ShoeStage = lazy(() => import('../three/ShoeStage'));

/** The three colourways baked into the 3D model (KHR_materials_variants). */
const VARIANTS = [
  {
    id: 'midnight',
    name: 'Midnight',
    accent: '#2F7BFF',
    glow: 'rgba(47,123,255,0.42)',
    swatches: ['#1F86B8', '#1B1B1D', '#ECECEC'],
  },
  {
    id: 'beach',
    name: 'Beach',
    accent: '#FF9E8A',
    glow: 'rgba(255,150,128,0.38)',
    swatches: ['#D9A7A2', '#1B1B1D', '#ECECEC'],
  },
  {
    id: 'street',
    name: 'Street',
    accent: '#FF3B30',
    glow: 'rgba(255,59,48,0.40)',
    swatches: ['#1B1B1D', '#E5384A', '#ECECEC'],
  },
];

const supportsWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
};

const prefersDataSaving = () =>
  typeof navigator !== 'undefined' && (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || ''));

const fallbackProduct = products.find((p) => p.id === 21) || products[0];

const Hero = () => {
  const heroRef = useRef(null);
  const reduced = useReducedMotion();
  const canHover = useCanHover();
  const isSmall = useMediaQuery('(max-width: 767px)');

  const [variantIndex, setVariantIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [inView, setInView] = useState(true);
  const [webgl] = useState(supportsWebGL);
  const [load3D, setLoad3D] = useState(() => !prefersDataSaving());

  const variant = VARIANTS[variantIndex];
  const show3D = webgl && load3D;

  // Scroll-linked motion
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const headlineY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-28%']);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const uiOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);

  // Start downloading the model while the three.js chunk is still loading.
  useEffect(() => {
    if (!show3D || document.querySelector('link[data-model-preload]')) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'fetch';
    link.href = '/models/flow-shoe.glb';
    link.crossOrigin = 'anonymous';
    link.dataset.modelPreload = '';
    document.head.appendChild(link);
  }, [show3D]);

  // Pause the WebGL render loop when the hero is off-screen.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gently cycle colourways until the visitor picks one.
  useEffect(() => {
    if (!autoCycle || reduced || !inView || !ready) return undefined;
    const id = setInterval(() => setVariantIndex((i) => (i + 1) % VARIANTS.length), 7000);
    return () => clearInterval(id);
  }, [autoCycle, reduced, inView, ready]);

  const selectVariant = (i) => {
    setAutoCycle(false);
    setVariantIndex(i);
  };

  const onReady = useCallback(() => setReady(true), []);
  const onInteract = useCallback(() => {
    setInteracted(true);
    setAutoCycle(false);
  }, []);
  const onProgress = useCallback((p) => setProgress(p), []);

  const scrollToDiscover = () => {
    document.getElementById('discover')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      ref={heroRef}
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white"
      aria-label="SoleFlow featured sneaker"
    >
      {/* Colourway glows (cross-faded) */}
      {VARIANTS.map((v, i) => (
        <motion.div
          key={v.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          initial={false}
          animate={{ opacity: i === variantIndex ? 1 : 0 }}
          transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
          style={{
            background: `radial-gradient(55% 50% at 50% 56%, ${v.glow} 0%, rgba(11,11,12,0) 70%), radial-gradient(30% 30% at 82% 18%, ${v.glow.replace(/[\d.]+\)$/, '0.16)')} 0%, rgba(11,11,12,0) 70%)`,
          }}
        />
      ))}

      {/* Editorial grid lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="section-container grid h-full grid-cols-4 md:grid-cols-12">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className={`border-l border-white/[0.04] ${i >= 4 ? 'hidden md:block' : ''}`} />
          ))}
        </div>
      </div>

      {/* Giant headline — sits behind the shoe */}
      <motion.div
        style={{ y: headlineY, opacity: headlineOpacity }}
        className="pointer-events-none absolute inset-0 z-0 flex items-start pt-[calc(var(--nav-h)+6.5rem)] landscape:items-center landscape:pt-0"
      >
        <div className="section-container">
          <h1 className="sr-only">SoleFlow — premium sneakers. Step into the flow.</h1>
          <RevealLines
            as="div"
            animate="show"
            delay={0.25}
            stagger={0.12}
            className="font-display select-none text-[clamp(4.25rem,12.5vw,12.5rem)] leading-[0.82]"
            lines={[
              <span key="a" className="block">Step into</span>,
              <span key="gap" className="block h-[clamp(5rem,20vh,15rem)]" aria-hidden="true" />,
              <span key="b" className="block text-right text-outline-white">the flow</span>,
            ]}
          />
        </div>
      </motion.div>

      {/* 3D stage */}
      <div className="absolute inset-0 z-10">
        {show3D ? (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.96 }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
          >
            <Suspense fallback={null}>
              <ShoeStage
                variant={variant.id}
                accent={variant.accent}
                active={inView}
                scrollProgress={scrollYProgress}
                reduced={!!reduced}
                quality={isSmall ? 'low' : 'high'}
                onReady={onReady}
                onInteract={onInteract}
                onProgress={onProgress}
              />
            </Suspense>
          </motion.div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-10">
            <TransparentImage
              src={fallbackProduct.images[0]}
              alt={fallbackProduct.name}
              loading="eager"
              className="w-full max-w-2xl -rotate-12 object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.6)]"
            />
          </div>
        )}

        {/* Loader */}
        <AnimatePresence>
          {show3D && !ready && (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">
                <svg viewBox="0 0 36 36" className="h-6 w-6 -rotate-90" aria-hidden="true">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke={variant.accent}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={94.2}
                    strokeDashoffset={94.2 - (94.2 * Math.max(progress, 6)) / 100}
                    style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                  />
                </svg>
                <span className="font-mono text-xs tracking-wider text-white/70">
                  Loading 3D · {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Foreground UI */}
      <motion.div
        style={{ opacity: uiOpacity }}
        className="pointer-events-none relative z-20 flex flex-1 flex-col pt-[calc(var(--nav-h)+1.25rem)]"
      >
        <div className="section-container flex items-start justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1.5 pl-1.5 pr-3.5 backdrop-blur-md"
          >
            <span className="chip bg-ember text-white">
              <Sparkles size={11} /> SS26
            </span>
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-white/80">
              {show3D ? (
                <>
                  Flow 01<span className="hidden sm:inline"> · Signature concept</span>
                </>
              ) : (
                <>
                  Featured<span className="hidden sm:inline"> · {fallbackProduct.name}</span>
                </>
              )}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="hidden text-right font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.16em] text-white/45 md:block"
          >
            {show3D ? (
              <>
                Real-time 3D
                <br />
                Colourway {String(variantIndex + 1).padStart(2, '0')} / {String(VARIANTS.length).padStart(2, '0')}
              </>
            ) : (
              <>
                Product photo
                <br />
                {webgl ? '3D view paused to save data' : '3D view not supported'}
              </>
            )}
          </motion.p>
        </div>

        {/* Drag hint */}
        <AnimatePresence>
          {show3D && ready && !interacted && (
            <motion.div
              key="hint"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="pointer-events-none absolute left-1/2 top-[54%] hidden -translate-x-1/2 md:top-[70%] md:block"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/40 px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/75 backdrop-blur-md">
                <MoveHorizontal size={13} /> {canHover ? 'Drag to rotate' : 'Swipe to rotate'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1" />

        {/* Bottom row */}
        <div className="section-container grid items-end gap-8 pb-8 md:grid-cols-12 md:pb-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7, ease: EASE_OUT_EXPO }}
            className="md:col-span-6 lg:col-span-5"
          >
            <p className="hidden max-w-md text-[0.95rem] leading-relaxed text-white/70 text-pretty sm:block md:text-base [@media(orientation:landscape)_and_(max-height:820px)]:!hidden">
              Sculpted lines, responsive cushioning and a fit that moves with you. Explore{' '}
              {storeStats.silhouettes} curated silhouettes rated {storeStats.avgRating}★ by our community.
            </p>
            {show3D && ready && !interacted && (
              <p className="mb-4 inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/60 md:hidden">
                <MoveHorizontal size={13} /> Swipe the shoe to rotate
              </p>
            )}
            <div className="pointer-events-auto flex flex-wrap items-center gap-3 sm:mt-6">
              <Magnetic>
                <Link to="/products" className="btn-ember group px-7 py-4 text-[0.8rem] uppercase tracking-[0.12em]">
                  Explore collection
                  <ArrowUpRight size={16} className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                </Link>
              </Magnetic>
              <Magnetic>
                <button
                  type="button"
                  onClick={scrollToDiscover}
                  className="btn-ghost-light group px-7 py-4 text-[0.8rem] uppercase tracking-[0.12em]"
                >
                  Discover more
                  <ArrowDown size={16} className="transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5" />
                </button>
              </Magnetic>
              {webgl && !load3D && (
                <button type="button" onClick={() => setLoad3D(true)} className="btn-ghost-light px-5 py-4 text-[0.8rem]">
                  Load 3D view
                </button>
              )}
            </div>
          </motion.div>

          {/* Colourway switcher */}
          {show3D && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.85, ease: EASE_OUT_EXPO }}
              className="pointer-events-auto md:col-span-6 md:col-start-7 lg:col-span-4 lg:col-start-9"
            >
              <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-2 backdrop-blur-xl">
                <div className="flex items-center justify-between px-3 pb-2 pt-1.5">
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white/45">Colourway</span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={variant.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.35 }}
                      className="font-mono text-[0.65rem] uppercase tracking-[0.16em]"
                      style={{ color: variant.accent }}
                    >
                      {variant.name}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Choose a colourway">
                  {VARIANTS.map((v, i) => {
                    const active = i === variantIndex;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => selectVariant(i)}
                        className={`group relative flex items-center gap-2.5 overflow-hidden rounded-2xl px-3 py-2.5 text-left transition-colors duration-300 ${
                          active ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10'
                        }`}
                      >
                        <span className="flex shrink-0">
                          {v.swatches.map((c, j) => (
                            <span
                              key={c}
                              className={`h-3.5 w-3.5 rounded-full ring-2 ${active ? 'ring-white' : 'ring-ink'} ${j ? '-ml-1' : ''}`}
                              style={{ background: c }}
                            />
                          ))}
                        </span>
                        <span className="truncate text-xs font-semibold">{v.name}</span>
                        {active && autoCycle && !reduced && ready && (
                          <motion.span
                            key={`bar-${variantIndex}`}
                            className="absolute inset-x-3 bottom-1 h-[2px] origin-left rounded-full"
                            style={{ background: v.accent }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 7, ease: 'linear' }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Scroll cue */}
        <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block" aria-hidden="true">
          <span className="relative block h-10 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-white" />
          </span>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
