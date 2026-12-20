import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, TrendingUp, X } from 'lucide-react';
import products from '../data/products';
import { getCollection } from '../data/collections';
import { useUI } from '../context/UIContext';
import { matchesQuery, searchScore, POPULAR_SEARCHES } from '../lib/search';
import { categoryShoesLabel } from '../lib/labels';
import { formatPrice } from '../lib/pricing';
import ProductImage from './ui/ProductImage';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useDebounce from '../hooks/useDebounce';
import { EASE_OUT_EXPO } from '../lib/motion';

const trending = getCollection('trending', 4);

const SearchOverlay = () => {
  const { searchOpen, openSearch, closeSearch } = useUI();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 120);
  useLockBodyScroll(searchOpen);

  // ⌘K / Ctrl+K to open, Escape to close
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchOpen ? closeSearch() : openSearch();
      } else if (e.key === 'Escape' && searchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, openSearch, closeSearch]);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
    setQuery('');
    return undefined;
  }, [searchOpen]);

  const results = useMemo(() => {
    if (!debounced.trim()) return [];
    return products
      .filter((p) => matchesQuery(p, debounced))
      .sort((a, b) => searchScore(b, debounced) - searchScore(a, debounced))
      .slice(0, 6);
  }, [debounced]);

  const submit = (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    navigate(`/products?q=${encodeURIComponent(query.trim())}`);
    closeSearch();
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          key="search"
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={closeSearch} aria-hidden="true" />
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%', transition: { duration: 0.35, ease: EASE_OUT_EXPO } }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="relative max-h-[90vh] overflow-y-auto rounded-b-[2rem] bg-bone shadow-lift"
          >
            <div className="section-container py-6 md:py-10">
              <form onSubmit={submit} className="flex items-center gap-3 border-b-2 border-ink pb-3" role="search">
                <Search size={26} className="shrink-0 text-ink/40" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sneakers, colours, activities…"
                  className="w-full bg-transparent font-display-semi text-2xl text-ink outline-none placeholder:text-ink/25 md:text-4xl"
                  aria-label="Search products"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  className="btn-icon bg-ink/5 text-ink hover:bg-ink hover:text-white"
                  aria-label="Close search"
                >
                  <X size={18} />
                </button>
              </form>

              {!debounced.trim() ? (
                <div className="grid gap-10 pt-8 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <p className="eyebrow mb-4 text-ink/45">Popular searches</p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-8">
                    <p className="eyebrow mb-4 flex items-center gap-2 text-ink/45">
                      <TrendingUp size={13} /> Trending now
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {trending.map((p) => (
                        <Link key={p.id} to={`/products/${p.id}`} onClick={closeSearch} className="group">
                          <div className="tile aspect-[4/5]">
                            <ProductImage
                              src={p.images[0]}
                              alt={p.name}
                              sizes="200px"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                            />
                          </div>
                          <p className="mt-2 line-clamp-1 text-sm font-semibold text-ink">{p.name}</p>
                          <p className="text-xs text-ink/50">{formatPrice(p.price)}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="pt-6">
                  <p className="eyebrow mb-3 text-ink/45" aria-live="polite">
                    {results.length} top result{results.length > 1 ? 's' : ''}
                  </p>
                  <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((p, i) => (
                      <motion.li
                        key={p.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.4, ease: EASE_OUT_EXPO }}
                      >
                        <Link
                          to={`/products/${p.id}`}
                          onClick={closeSearch}
                          className="group flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-white"
                        >
                          <div className="tile aspect-square w-16 shrink-0 rounded-xl">
                            <ProductImage src={p.images[0]} alt="" sizes="64px" className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-ink">{p.name}</p>
                            <p className="text-xs text-ink/50">
                              {categoryShoesLabel(p.category)} · {p.colorway}
                            </p>
                          </div>
                          <span className="font-mono text-sm text-ink">{formatPrice(p.price)}</span>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                  <button type="button" onClick={submit} className="btn-primary mt-6">
                    See all results for “{query.trim()}” <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="font-display text-display-sm text-ink">No matches</p>
                  <p className="mt-3 text-sm text-ink/55">Try “Air Max”, “running” or a colour like “black”.</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchOverlay;
