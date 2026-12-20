import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, X } from 'lucide-react';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import { EASE_OUT_EXPO } from '../lib/motion';

// Approximate conversions — a general guide; fit varies by silhouette.
const CHARTS = {
  men: [
    ['UK 6', 'US 7', 'EU 40', '25 cm'],
    ['UK 7', 'US 8', 'EU 41', '26 cm'],
    ['UK 8', 'US 9', 'EU 42.5', '27 cm'],
    ['UK 9', 'US 10', 'EU 44', '28 cm'],
    ['UK 10', 'US 11', 'EU 45', '29 cm'],
    ['UK 11', 'US 12', 'EU 46', '30 cm'],
  ],
  women: [
    ['UK 4', 'US 6.5', 'EU 37.5', '23.5 cm'],
    ['UK 5', 'US 7.5', 'EU 38.5', '24.5 cm'],
    ['UK 6', 'US 8.5', 'EU 40', '25.5 cm'],
    ['UK 7', 'US 9.5', 'EU 41', '26.5 cm'],
    ['UK 8', 'US 10.5', 'EU 42.5', '27.5 cm'],
  ],
  kid: [
    ['UK 1', 'US 1.5Y', 'EU 33', '20.5 cm'],
    ['UK 2', 'US 2.5Y', 'EU 34', '21.5 cm'],
    ['UK 3', 'US 3.5Y', 'EU 35.5', '22.5 cm'],
  ],
};

const SizeGuide = ({ open, onClose, category = 'men', highlight }) => {
  useLockBodyScroll(open);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const rows = CHARTS[category] || CHARTS.men;

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="sg" className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="size-guide-title">
          <motion.div className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="relative w-full max-w-lg rounded-t-[2rem] bg-bone p-6 sm:rounded-[2rem] sm:p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="eyebrow flex items-center gap-2 text-ink/50">
                  <Ruler size={13} /> Size guide
                </p>
                <h2 id="size-guide-title" className="mt-2 font-display text-4xl text-ink">
                  Find your size
                </h2>
              </div>
              <button type="button" onClick={onClose} className="btn-icon bg-ink/5 text-ink hover:bg-ink hover:text-white" aria-label="Close size guide">
                <X size={18} />
              </button>
            </div>
            <table className="mt-6 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/15 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink/50">
                  <th className="py-2 font-medium">UK</th>
                  <th className="py-2 font-medium">US</th>
                  <th className="py-2 font-medium">EU</th>
                  <th className="py-2 font-medium">Foot length</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]} className={`border-b border-ink/[0.07] ${r[0] === highlight ? 'bg-ember/10 font-semibold' : ''}`}>
                    {r.map((c, i) => (
                      <td key={i} className="py-2.5 tabular-nums text-ink">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 text-xs leading-relaxed text-ink/55">
              Measure your foot from heel to longest toe and pick the closest length. Between sizes? We recommend sizing up.
              Exchanges are free within 30 days.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SizeGuide;
