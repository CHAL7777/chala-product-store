import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import useProducts from '../hooks/useProducts';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import SortDropdown from '../components/SortDropdown';
import ProductGrid from '../components/ProductGrid';
import { RevealLines, Reveal } from '../components/ui/Reveal';
import { COLLECTIONS } from '../data/collections';
import { CATEGORY_LABELS } from '../lib/labels';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { EASE_OUT_EXPO } from '../lib/motion';

const COLLECTION_PILLS = [
  { id: 'all', label: 'Everything' },
  { id: 'new', label: 'New arrivals' },
  { id: 'bestsellers', label: 'Best sellers' },
  { id: 'trending', label: 'Trending' },
  { id: 'limited', label: 'Limited' },
];

const PRICE_LABELS = { under50: 'Under $50', '50to100': '$50–$100', '100to150': '$100–$150', over150: 'Over $150' };

const pageCopy = ({ category, collection, query }) => {
  if (query) return { eyebrow: 'Search', title: [`“${query}”`], blurb: 'Matching names, colours and activities.' };
  if (collection !== 'all' && COLLECTIONS[collection])
    return { eyebrow: 'Collection', title: COLLECTIONS[collection].label.split(' '), blurb: COLLECTIONS[collection].blurb };
  if (category !== 'all')
    return {
      eyebrow: 'Category',
      title: [CATEGORY_LABELS[category], 'Shoes'],
      blurb:
        category === 'kid'
          ? 'Durable, easy-on pairs built for playgrounds and growth spurts.'
          : category === 'women'
            ? 'From cloud-soft runners to statement lifestyle icons.'
            : 'Performance cushioning and street-ready silhouettes.',
    };
  return { eyebrow: 'The SoleFlow edit', title: ['Shop', 'all'], blurb: 'Premium footwear engineered for performance, comfort and street-ready style.' };
};

const ProductsPage = ({ defaultCategory = 'all' }) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  useLockBodyScroll(mobileFilterOpen);

  const f = useProducts(defaultCategory);
  const copy = pageCopy({ category: f.selectedCategory, collection: f.selectedCollection, query: f.searchQuery });
  useDocumentTitle(copy.title.join(' ').replace(/[“”]/g, ''));

  const chips = [
    f.searchQuery && { key: 'q', label: `“${f.searchQuery}”`, clear: () => f.setSearchQuery('') },
    f.selectedCategory !== defaultCategory && {
      key: 'cat',
      label: f.selectedCategory === 'all' ? 'All categories' : CATEGORY_LABELS[f.selectedCategory],
      clear: () => f.setSelectedCategory(defaultCategory),
    },
    f.selectedCollection !== 'all' && { key: 'col', label: COLLECTIONS[f.selectedCollection]?.label, clear: () => f.setSelectedCollection('all') },
    f.selectedSize !== 'all' && { key: 'size', label: f.selectedSize, clear: () => f.setSelectedSize('all') },
    f.selectedPriceRange !== 'all' && { key: 'price', label: PRICE_LABELS[f.selectedPriceRange], clear: () => f.setSelectedPriceRange('all') },
    f.selectedRating > 0 && { key: 'rating', label: `${f.selectedRating}★ & up`, clear: () => f.setSelectedRating(0) },
    f.inStockOnly && { key: 'stock', label: 'In stock', clear: () => f.setInStockOnly(false) },
    f.onSaleOnly && { key: 'sale', label: 'On sale', clear: () => f.setOnSaleOnly(false) },
  ].filter(Boolean);

  const sidebarProps = {
    category: f.selectedCategory,
    onCategoryChange: f.setSelectedCategory,
    priceRange: f.selectedPriceRange,
    onPriceRangeChange: f.setSelectedPriceRange,
    rating: f.selectedRating,
    onRatingChange: f.setSelectedRating,
    inStockOnly: f.inStockOnly,
    onInStockChange: f.setInStockOnly,
    onSaleOnly: f.onSaleOnly,
    onSaleChange: f.setOnSaleOnly,
    size: f.selectedSize,
    sizes: f.availableSizes,
    onSizeChange: f.setSelectedSize,
    activeCount: f.activeFilterCount,
    onReset: f.resetFilters,
  };

  return (
    <div className="pb-24">
      {/* Editorial header */}
      <header className="section-container pb-10 pt-12 md:pb-14 md:pt-20">
        <Reveal className="eyebrow mb-5 flex items-center gap-3 text-ink/55">
          <span className="text-ink">{copy.eyebrow}</span>
          <span className="h-px w-8 bg-current opacity-40" />
          <span>
            {f.filteredCount} of {f.totalCount} styles
          </span>
        </Reveal>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <RevealLines key={copy.title.join('-')} as="h1" lines={copy.title} className="font-display text-display-lg text-ink" />
          <Reveal delay={0.15} className="max-w-sm text-base leading-relaxed text-ink/60 lg:pb-3">
            {copy.blurb}
          </Reveal>
        </div>

        {/* Collection pills */}
        <LayoutGroup id="collection-pills">
          <div className="scrollbar-hide -mx-5 mt-10 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Collections">
            {COLLECTION_PILLS.map((c) => {
              const active = f.selectedCollection === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => f.setSelectedCollection(c.id)}
                  className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    active ? 'text-white' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span layoutId="col-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                  )}
                  <span className="relative">{c.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </header>

      {/* Sticky toolbar */}
      <div className="sticky top-[var(--nav-h)] z-30 border-y border-ink/[0.07] bg-bone/90 backdrop-blur-xl">
        <div className="section-container flex items-center gap-3 py-3">
          <button
            type="button"
            onClick={() => (window.matchMedia('(min-width: 1024px)').matches ? setSidebar((s) => !s) : setMobileFilterOpen(true))}
            className="btn shrink-0 border border-ink/10 bg-white px-4 py-3 text-sm text-ink hover:border-ink"
            aria-expanded={sidebar}
          >
            <SlidersHorizontal size={16} />
            <span className="hidden sm:inline">{sidebar ? 'Hide filters' : 'Show filters'}</span>
            <span className="sm:hidden">Filters</span>
            {f.activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 font-mono text-[10px] text-white">
                {f.activeFilterCount}
              </span>
            )}
          </button>
          <div className="min-w-0 flex-1 md:max-w-md">
            <SearchBar onSearch={f.setSearchQuery} value={f.searchQuery} />
          </div>
          <div className="ml-auto hidden md:block">
            <SortDropdown value={f.sortBy} onChange={f.setSortBy} />
          </div>
        </div>
      </div>

      <div className="section-container pt-8">
        {/* Active filter chips */}
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 pb-8">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.clear}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ember"
                    aria-label={`Remove filter ${c.label}`}
                  >
                    {c.label} <X size={12} />
                  </button>
                ))}
                <button type="button" onClick={f.resetFilters} className="px-2 text-xs font-semibold text-ink/60 underline-offset-4 hover:underline">
                  Clear all
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="md:hidden mb-6">
          <SortDropdown value={f.sortBy} onChange={f.setSortBy} />
        </div>

        <div className="flex items-start gap-10">
          <AnimatePresence initial={false}>
            {sidebar && (
              <motion.div
                key="sidebar"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 260 }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="sticky top-[calc(var(--nav-h)+5.5rem)] hidden max-h-[calc(100vh-var(--nav-h)-7rem)] shrink-0 overflow-y-auto overflow-x-hidden pr-2 lg:block"
              >
                <div className="w-[248px]">
                  <FilterSidebar {...sidebarProps} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="min-w-0 flex-1">
            <ProductGrid
              products={f.products}
              columns={sidebar ? 3 : 4}
              emptyTitle="No matches"
              emptyDescription="Nothing fits those filters right now. Try widening the price range or clearing a filter."
              emptyAction={{ actionText: 'Clear all filters', onAction: f.resetFilters }}
            />
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div key="sheet" className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
            <motion.div
              className="absolute inset-0 bg-ink/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[2rem] bg-bone"
            >
              <div className="flex items-center justify-between px-6 pb-2 pt-5">
                <span className="mx-auto h-1 w-10 rounded-full bg-ink/15" aria-hidden="true" />
              </div>
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                <FilterSidebar {...sidebarProps} />
              </div>
              <div className="safe-bottom flex gap-2 border-t border-ink/10 px-6 pt-4">
                <button type="button" onClick={() => setMobileFilterOpen(false)} className="btn-secondary flex-1" aria-label="Close filters">
                  Close
                </button>
                <button type="button" onClick={() => setMobileFilterOpen(false)} className="btn-primary flex-[2]">
                  Show {f.filteredCount} results
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductsPage;
