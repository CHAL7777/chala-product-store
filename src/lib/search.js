import { categoryLabel } from './labels';

const normalize = (s = '') =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Builds a searchable haystack for a product (name, category, tags, colourway). */
const haystack = (p) =>
  normalize([p.name, p.category, categoryLabel(p.category), p.colorway, ...(p.tags || [])].join(' '));

/** Every word of the query must appear somewhere in the product's haystack. */
export const matchesQuery = (product, query) => {
  const q = normalize(query);
  if (!q) return true;
  const hay = haystack(product);
  return q.split(' ').every((word) => hay.includes(word));
};

/** Score for ordering live search results (name matches rank first). */
export const searchScore = (product, query) => {
  const q = normalize(query);
  const name = normalize(product.name);
  if (name.startsWith(q)) return 3;
  if (name.includes(q)) return 2;
  return 1;
};

export const POPULAR_SEARCHES = ['Air Max', 'Jordan', 'Running', 'Flyknit', 'Slides', 'Basketball'];
