import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import products from '../data/products';
import ProductGrid from '../components/ProductGrid';
import EmptyState from '../components/ui/EmptyState';
import RelatedProducts from '../components/RelatedProducts';
import { RevealLines } from '../components/ui/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';

const WishlistPage = () => {
  const { wishlist, clearWishlist } = useWishlist();
  const { addToast } = useToast();
  useDocumentTitle('Wishlist');

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleClearWishlist = () => {
    clearWishlist();
    addToast('Wishlist cleared', 'info');
  };

  if (wishlistedProducts.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={Heart}
          eyebrow="Wishlist"
          title="Nothing saved yet"
          description="Tap the heart on any pair to keep it here for later."
          actionText="Explore sneakers"
          actionLink="/products"
        />
        <RelatedProducts currentProductId={null} title={['Start with', 'these']} eyebrow="Trending now" />
      </div>
    );
  }

  return (
    <div className="section-container pb-10 pt-10 md:pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-4 text-ink/50">
            {wishlistedProducts.length} saved pair{wishlistedProducts.length === 1 ? '' : 's'}
          </p>
          <RevealLines as="h1" lines={['Wishlist']} animate="show" className="font-display text-display-lg text-ink" />
        </div>
        <button type="button" onClick={handleClearWishlist} className="link-underline self-start text-sm font-semibold text-ink/55 hover:text-ember-600 sm:self-auto">
          Clear wishlist
        </button>
      </div>
      <div className="pt-10">
        <ProductGrid products={wishlistedProducts} />
      </div>
      <RelatedProducts currentProductId={wishlistedProducts[0]?.id} title={['More you’ll', 'love']} eyebrow="Inspired by your wishlist" />
    </div>
  );
};

export default WishlistPage;
