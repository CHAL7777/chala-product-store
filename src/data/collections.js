import products from './products';

/**
 * Curated collections derived from the product catalogue.
 * Everything is computed from real product data (flags, ratings, review counts)
 * so collections stay correct when products are added or edited.
 */

const byReviews = (a, b) => b.reviewCount - a.reviewCount;

/** Popularity score: rating weighted by review volume */
const trendScore = (p) => p.rating * Math.log10(p.reviewCount + 10) + (p.isNew ? 0.6 : 0);

export const COLLECTIONS = {
  new: {
    id: 'new',
    label: 'New arrivals',
    blurb: 'Fresh silhouettes, just landed.',
    filter: (p) => p.isNew,
  },
  bestsellers: {
    id: 'bestsellers',
    label: 'Best sellers',
    blurb: 'The pairs our community keeps coming back for.',
    // Top quartile by review volume
    filter: (p) => p.reviewCount >= [...products].sort(byReviews)[8].reviewCount,
    sort: byReviews,
  },
  trending: {
    id: 'trending',
    label: 'Trending',
    blurb: 'Climbing fast this week.',
    filter: (p) => trendScore(p) >= [...products].map(trendScore).sort((a, b) => b - a)[11],
    sort: (a, b) => trendScore(b) - trendScore(a),
  },
  limited: {
    id: 'limited',
    label: 'Limited editions',
    blurb: 'Small runs. Premium materials. Gone when they’re gone.',
    filter: (p) => p.limited,
  },
  featured: {
    id: 'featured',
    label: 'Featured',
    blurb: 'Hand-picked by the SoleFlow team.',
    filter: (p) => p.featured,
  },
};

export const getCollection = (id, limit) => {
  const c = COLLECTIONS[id];
  if (!c) return products;
  const list = products.filter(c.filter);
  if (c.sort) list.sort(c.sort);
  return typeof limit === 'number' ? list.slice(0, limit) : list;
};

export const isBestseller = (product) => COLLECTIONS.bestsellers.filter(product);

/** Related products: same category first, then shared tags, excluding the product itself. */
export const getRecommendations = (product, limit = 8) => {
  if (!product) return getCollection('trending', limit);
  const tags = new Set(product.tags || []);
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score:
        (p.category === product.category ? 3 : 0) +
        (p.tags || []).filter((t) => tags.has(t)).length * 2 +
        (p.featured ? 0.5 : 0) +
        p.rating / 10,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);
};

/** Store-wide stats derived from the catalogue (used in the brand section). */
export const storeStats = (() => {
  const totalReviews = products.reduce((sum, p) => sum + p.reviewCount, 0);
  const avgRating =
    products.reduce((sum, p) => sum + p.rating * p.reviewCount, 0) / Math.max(1, totalReviews);
  return {
    silhouettes: products.length,
    totalReviews,
    avgRating: Math.round(avgRating * 10) / 10,
  };
})();
