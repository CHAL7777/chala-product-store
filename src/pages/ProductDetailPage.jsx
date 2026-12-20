import { useParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import products from '../data/products';
import ProductGallery from '../components/ProductGallery';
import ProductInfo from '../components/ProductInfo';
import RelatedProducts from '../components/RelatedProducts';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Skeleton';
import { getDiscountPercent } from '../lib/pricing';
import useDocumentTitle from '../hooks/useDocumentTitle';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const product = products.find((p) => p.id === Number(productId));
  useDocumentTitle(product ? product.name : 'Product not found');

  if (!product) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={AlertCircle}
          title="Product not found"
          description={`We couldn't find a product matching #${productId}. It may have sold out or the link is invalid.`}
          actionText="Back to the shop"
          actionLink="/products"
        />
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <div className="section-container pt-6 md:pt-10">
      <Breadcrumb product={product} />

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery
            images={product.images}
            name={product.name}
            badges={discount > 0 ? <Badge variant="sale">−{discount}% off</Badge> : null}
          />
        </div>
        <div className="lg:col-span-5">
          <ProductInfo key={product.id} product={product} />
        </div>
      </div>

      <RelatedProducts currentProductId={product.id} />
    </div>
  );
};

export default ProductDetailPage;
