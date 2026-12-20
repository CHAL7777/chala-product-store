export const CATEGORY_LABELS = {
  men: "Men's",
  women: "Women's",
  kid: "Kids'",
};

export const CATEGORY_ROUTES = {
  men: '/mens',
  women: '/womens',
  kid: '/kids',
};

export const categoryLabel = (category) => CATEGORY_LABELS[category] || 'Unisex';

/** "Men's Shoes", "Kids' Shoes" */
export const categoryShoesLabel = (category) => `${categoryLabel(category)} Shoes`;
