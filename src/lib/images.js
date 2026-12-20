/**
 * Image helpers.
 *
 * Product photography comes from Nike's official CDN (static.nike.com), which
 * exposes named size transforms. We use them to serve responsive images
 * instead of always downloading the 1728px original.
 *
 * Lifestyle photography comes from Unsplash's imgix CDN (Unsplash License),
 * which supports on-the-fly resizing and format negotiation.
 */

const NIKE_SIZES = [864, 1280, 1728];
const NIKE_TRANSFORM = /t_PDP_\d+_v1/;

const isNikeCdn = (src = '') => src.includes('static.nike.com') && NIKE_TRANSFORM.test(src);

/** Return a Nike CDN url at a given transform width (144, 864, 1280, 1728). */
export const nikeImage = (src, width = 864) => {
  if (!isNikeCdn(src)) return src;
  return src.replace(NIKE_TRANSFORM, `t_PDP_${width}_v1`);
};

/** Build a `srcSet` string for a Nike CDN product image. */
export const nikeSrcSet = (src) => {
  if (!isNikeCdn(src)) return undefined;
  return NIKE_SIZES.map((w) => `${nikeImage(src, w)} ${w}w`).join(', ');
};

/** Thumbnail helper (144px transform) */
export const nikeThumb = (src) => nikeImage(src, 144);

const UNSPLASH_WIDTHS = [480, 768, 1080, 1440, 1920];

/** Build an Unsplash CDN url. `id` is the photo file id, e.g. "1542291026-7eec264c27ff". */
export const unsplash = (id, { w = 1080, h, q = 72, fit = 'crop' } = {}) => {
  const params = new URLSearchParams({ auto: 'format', fit, w: String(w), q: String(q) });
  if (h) params.set('h', String(h));
  return `https://images.unsplash.com/photo-${id}?${params.toString()}`;
};

export const unsplashSrcSet = (id, { q = 72, aspect } = {}) =>
  UNSPLASH_WIDTHS.map((w) => {
    const h = aspect ? Math.round(w / aspect) : undefined;
    return `${unsplash(id, { w, h, q })} ${w}w`;
  }).join(', ');

/**
 * Curated lifestyle photography (Unsplash License — free for commercial use).
 * Every id below was verified to resolve and visually checked for relevance
 * (Nike/Jordan or unbranded footwear only, to match the catalogue).
 */
export const LIFESTYLE = {
  street: { id: '1460353581641-37baddab0fa2', alt: 'White Nike sneaker mid-step on a city street' },
  men: { id: '1556906781-9a412961c28c', alt: 'Jordan 1 sneakers against city architecture' },
  women: { id: '1600181516264-3ea807ff44b9', alt: 'White and red Jordan 1 sneakers styled with white trousers' },
  kids: { id: '1595950653106-6c9ebd614d3a', alt: 'Pastel sneaker on a colourful pastel backdrop' },
  train: { id: '1517836357463-d25dfeac3438', alt: 'Athlete lifting a barbell in Nike training shoes' },
  craft: { id: '1584735175315-9d5df23860e6', alt: 'Colour-blocked sneaker on crumpled paper' },
  studioRed: { id: '1542291026-7eec264c27ff', alt: 'Red knit running shoe on a red backdrop' },
  studioDark: { id: '1588361861040-ac9b1018f6d5', alt: 'Grey low-top sneakers on a black background' },
  orangeStreet: { id: '1514989940723-e8e51635b782', alt: 'Orange Air Max sneakers on a street curb' },
  trackJordan: { id: '1552346154-21d32810aba3', alt: 'Jordan sneakers on a running track' },
  trackBlue: { id: '1579338559194-a162d19bf842', alt: 'White sneaker on a blue running track' },
  hangingJordan: { id: '1597045566677-8cf032ed6634', alt: 'Sneaker hanging by its laces against a graphic backdrop' },
  yellowJordan: { id: '1597248881519-db089d3744a5', alt: 'Yellow and black Jordan 1 on a mustard backdrop' },
  yellowBox: { id: '1628253747716-0c4f5c90fdda', alt: 'Yellow sneakers on a shoebox in an urban courtyard' },
  tanFabric: { id: '1549298916-b41d501d3772', alt: 'Tan leather sneaker on draped mustard fabric' },
  rainSplash: { id: '1529810313688-44ea1c2d81d3', alt: 'Olive sneaker boots splashing through a puddle' },
  legsJordan: { id: '1586525198428-225f6f12cff5', alt: 'Blue and white Jordan 1 sneakers worn on concrete' },
  floating: { id: '1600185365483-26d7a4cc7519', alt: 'Orange and white sneaker floating on a light backdrop' },
};
