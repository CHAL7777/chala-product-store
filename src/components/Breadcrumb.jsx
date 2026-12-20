import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CATEGORY_ROUTES, categoryShoesLabel } from '../lib/labels';

const Breadcrumb = ({ product }) => {
  if (!product) return null;
  return (
    <nav aria-label="Breadcrumb" className="scrollbar-hide overflow-x-auto">
      <ol className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink/45">
        <li>
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
        </li>
        <ChevronRight size={12} aria-hidden="true" />
        <li>
          <Link to="/products" className="hover:text-ink">
            Shop
          </Link>
        </li>
        <ChevronRight size={12} aria-hidden="true" />
        <li>
          <Link to={CATEGORY_ROUTES[product.category] || '/products'} className="hover:text-ink">
            {categoryShoesLabel(product.category)}
          </Link>
        </li>
        <ChevronRight size={12} aria-hidden="true" />
        <li aria-current="page" className="truncate text-ink">
          {product.name}
        </li>
      </ol>
    </nav>
  );
};

export default Breadcrumb;
