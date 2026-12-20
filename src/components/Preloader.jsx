import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_IN_OUT, EASE_OUT_EXPO } from '../lib/motion';

const SESSION_KEY = 'soleva_intro_seen';
const LETTERS = 'SOLEVA'.split('');
const MIN_DURATION = 1600; // ms — brief, so it never feels like a wait

const shouldShow = () => {
  try {
    return !sessionStorage.getItem(SESSION_KEY);
  } catch {
    return false;
  }
};

/**
 * Branded loading screen, shown once per browser session. The app renders
 * underneath (the 3D hero keeps loading), so this never delays content.
 */
const Preloader = () => {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(() => !reduce && shouldShow());

  useEffect(() => {
    if (!visible) return undefined;
    const start = performance.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, MIN_DURATION - (performance.now() - start));
      setTimeout(() => setVisible(false), wait);
    };
    // Wait for web fonts so the wordmark never flashes a fallback face.
    (document.fonts?.ready || Promise.resolve()).then(finish);
    const safety = setTimeout(finish, 2600);
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* ignore */
    }
    return () => clearTimeout(safety);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink text-white"
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.9, ease: EASE_IN_OUT } }}
          role="status"
          aria-label="Loading SOLEVA"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(45% 40% at 50% 55%, rgba(255,77,36,0.28) 0%, rgba(11,11,12,0) 70%)' }}
          />
          <motion.svg viewBox="0 0 32 32" className="relative mb-6 h-14 w-14" aria-hidden="true">
            <g transform="skewX(-12) translate(3.4 0)">
              <motion.path
                d="M22.6 8.6C20.8 7 18.6 6.2 16 6.2c-4.2 0-6.8 2.2-6.8 5.1 0 3.2 2.9 4.2 6.8 5 3.9.8 6.8 2 6.8 5.2 0 3-2.7 4.8-6.9 4.8-2.9 0-5.4-.9-7.3-2.6"
                fill="none"
                stroke="#FF4D24"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
              />
            </g>
          </motion.svg>

          <h1 className="relative flex font-display text-[clamp(4rem,14vw,11rem)] leading-[0.85] tracking-[0.04em]">
            {LETTERS.map((l, i) => (
              <span key={i} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.06, ease: EASE_OUT_EXPO }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: EASE_OUT_EXPO }}
            className="relative mt-5 font-mono text-[0.72rem] uppercase tracking-[0.32em] text-white/60"
          >
            Step into your flow
          </motion.p>

          <div className="absolute inset-x-0 bottom-10 mx-auto h-px w-40 overflow-hidden bg-white/10">
            <motion.span
              className="block h-full origin-left bg-ember"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: MIN_DURATION / 1000, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
