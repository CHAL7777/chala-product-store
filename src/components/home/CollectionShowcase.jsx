import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import ProductRail from '../ProductRail';
import { COLLECTIONS, getCollection } from '../../data/collections';
import { EASE_OUT_EXPO } from '../../lib/motion';

const TABS = ['new', 'bestsellers', 'trending', 'limited'];

const CollectionShowcase = () => {
  const [active, setActive] = useState('new');
  const items = useMemo(() => getCollection(active, 10), [active]);
  const collection = COLLECTIONS[active];

  return (
    <section id="discover" className="section-pad bg-bone" aria-label="Featured collections">
      <div className="section-container">
        <SectionHeader
          index="01"
          eyebrow="The rotation"
          lines={['This week’s', 'heat']}
          action={
            <Link to={`/products?collection=${active}`} className="btn-secondary group">
              Shop {collection.label.toLowerCase()}
              <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          }
        />

        <div className="mt-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <LayoutGroup id="collection-tabs">
            <div
              role="tablist"
              aria-label="Collections"
              className="scrollbar-hide -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0"
            >
              {TABS.map((id) => {
                const isActive = id === active;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="collection-panel"
                    onClick={() => setActive(id)}
                    className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-ink/60 hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tab-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      />
                    )}
                    <span className="relative">{COLLECTIONS[id].label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
          <AnimatePresence mode="wait">
            <motion.p
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="text-sm text-ink/55"
            >
              {collection.blurb} <span className="font-mono text-ink">({getCollection(active).length})</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div id="collection-panel" role="tabpanel" className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            >
              <ProductRail products={items} label={collection.label} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default CollectionShowcase;
