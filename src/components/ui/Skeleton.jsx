
export const Skeleton = ({ className = '', ...props }) => <div className={`skeleton ${className}`} {...props} />;

export const ProductCardSkeleton = () => (
  <div className="space-y-3">
    <Skeleton className="aspect-[4/5] w-full rounded-[1.25rem]" />
    <div className="space-y-2 px-1">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/4" />
    </div>
  </div>
);

export const Badge = ({ children, variant = 'brand', className = '' }) => {
  const variants = {
    brand: 'bg-ember text-white',
    sale: 'bg-white text-ember-600',
    neutral: 'bg-white text-ink',
    dark: 'bg-ink text-white',
    success: 'bg-emerald-50 text-emerald-700',
    outline: 'border border-ink/15 text-ink',
  };
  return <span className={`chip ${variants[variant] || variants.brand} ${className}`}>{children}</span>;
};

export default Skeleton;
