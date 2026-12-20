import products from '../data/products';
import ProductRail from './ProductRail';
import SectionHeader from './ui/SectionHeader';
import { getRecommendations } from '../data/collections';

const RelatedProducts = ({ currentProductId, title = ['You might', 'also like'], eyebrow = 'Recommended for you' }) => {
  const current = products.find((p) => p.id === currentProductId);
  const related = getRecommendations(current, 10);
  if (related.length === 0) return null;

  return (
    <section className="section-pad border-t border-ink/10" aria-label="Recommended products">
      <SectionHeader eyebrow={eyebrow} lines={title} />
      <div className="mt-12">
        <ProductRail products={related} label="Recommended products" />
      </div>
    </section>
  );
};

export default RelatedProducts;
