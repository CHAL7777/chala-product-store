import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import products from '../data/products';
import { COLLECTIONS } from '../data/collections';
import { matchesQuery } from '../lib/search';

/**
 * Catalogue filtering. Filter state lives in the URL query string so that
 * every view is shareable and links like /products?collection=limited or
 * /products?q=running work directly.
 *
 * Supported params: q, category, collection, price, rating, stock, sale, size, sort
 */
const PRICE_RANGES = {
  under50: (p) => p < 50,
  '50to100': (p) => p >= 50 && p <= 100,
  '100to150': (p) => p >= 100 && p <= 150,
  over150: (p) => p > 150,
};

const SORTERS = {
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  name: (a, b) => a.name.localeCompare(b.name),
  newest: (a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id,
  featured: (a, b) => Number(b.featured) - Number(a.featured),
};

export const useProducts = (initialCategory = 'all') => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const searchQuery = params.get('q') || '';
  const selectedCategory = params.get('category') || initialCategory;
  const selectedCollection = params.get('collection') || 'all';
  const selectedPriceRange = params.get('price') || 'all';
  const selectedRating = Number(params.get('rating') || 0);
  const inStockOnly = params.get('stock') === '1';
  const onSaleOnly = params.get('sale') === '1';
  const selectedSize = params.get('size') || 'all';
  const sortBy = params.get('sort') || 'featured';

  /** Update one or more params. Category changes on /mens etc. move to /products. */
  const update = useCallback(
    (changes, { replace = true } = {}) => {
      const next = new URLSearchParams(params);
      Object.entries(changes).forEach(([key, value]) => {
        const isDefault =
          value === '' || value === null || value === undefined || value === 'all' || value === 0 || value === false || (key === 'sort' && value === 'featured');
        if (isDefault) next.delete(key);
        else next.set(key, value === true ? '1' : String(value));
      });

      if ('category' in changes && location.pathname !== '/products') {
        // Leaving a category route: carry the category over explicitly.
        if (!next.has('category') && initialCategory !== 'all' && changes.category !== 'all') next.set('category', initialCategory);
        navigate(`/products${next.toString() ? `?${next}` : ''}`);
        return;
      }
      setParams(next, { replace });
    },
    [params, setParams, location.pathname, navigate, initialCategory]
  );

  const filteredProducts = useMemo(() => {
    const collection = COLLECTIONS[selectedCollection];
    const list = products.filter((item) => {
      if (searchQuery && !matchesQuery(item, searchQuery)) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (collection && !collection.filter(item)) return false;
      if (selectedPriceRange !== 'all' && PRICE_RANGES[selectedPriceRange] && !PRICE_RANGES[selectedPriceRange](item.price)) return false;
      if (selectedRating > 0 && item.rating < selectedRating) return false;
      if (inStockOnly && !item.inStock) return false;
      if (onSaleOnly && !(item.originalPrice > item.price)) return false;
      if (selectedSize !== 'all' && !(item.sizes || []).includes(selectedSize)) return false;
      return true;
    });
    const sorter = SORTERS[sortBy] || (collection?.sort ?? SORTERS.featured);
    return [...list].sort(sortBy === 'featured' && collection?.sort ? collection.sort : sorter);
  }, [searchQuery, selectedCategory, selectedCollection, selectedPriceRange, selectedRating, inStockOnly, onSaleOnly, selectedSize, sortBy]);

  /** All sizes available within the current category (for the size filter). */
  const availableSizes = useMemo(() => {
    const set = new Set();
    products
      .filter((p) => selectedCategory === 'all' || p.category === selectedCategory)
      .forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return [...set].sort((a, b) => parseFloat(a.replace(/[^\d.]/g, '')) - parseFloat(b.replace(/[^\d.]/g, '')));
  }, [selectedCategory]);

  // Clears every query param; category routes (/mens…) keep their default category.
  const resetFilters = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const activeFilterCount =
    (selectedCategory !== initialCategory ? 1 : 0) +
    (selectedCollection !== 'all' ? 1 : 0) +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (selectedRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (selectedSize !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return {
    products: filteredProducts,
    totalCount: products.length,
    filteredCount: filteredProducts.length,
    searchQuery,
    setSearchQuery: useCallback((q) => update({ q: q.trim() }), [update]),
    selectedCategory,
    setSelectedCategory: useCallback((c) => update({ category: c }), [update]),
    selectedCollection,
    setSelectedCollection: useCallback((c) => update({ collection: c }), [update]),
    selectedPriceRange,
    setSelectedPriceRange: useCallback((r) => update({ price: r }), [update]),
    selectedRating,
    setSelectedRating: useCallback((r) => update({ rating: r }), [update]),
    sortBy,
    setSortBy: useCallback((s) => update({ sort: s }), [update]),
    inStockOnly,
    setInStockOnly: useCallback((v) => update({ stock: v }), [update]),
    onSaleOnly,
    setOnSaleOnly: useCallback((v) => update({ sale: v }), [update]),
    selectedSize,
    setSelectedSize: useCallback((s) => update({ size: s }), [update]),
    availableSizes,
    resetFilters,
    activeFilterCount,
  };
};

export default useProducts;
