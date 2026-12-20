import { formatPrice, getDiscountPercent } from '../../lib/pricing';

const SIZES = {
  sm: { now: 'text-sm', was: 'text-xs' },
  md: { now: 'text-base', was: 'text-sm' },
  lg: { now: 'text-2xl', was: 'text-base' },
  xl: { now: 'text-3xl md:text-4xl', was: 'text-lg' },
};

const Price = ({ price, originalPrice, size = 'md', showBadge = false, tone = 'dark', className = '' }) => {
  const discount = getDiscountPercent(price, originalPrice);
  const s = SIZES[size] || SIZES.md;
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <span className={`${s.now} font-semibold tabular-nums ${tone === 'light' ? 'text-white' : 'text-ink'}`}>
        {formatPrice(price)}
      </span>
      {discount > 0 && (
        <>
          <span className={`${s.was} tabular-nums line-through ${tone === 'light' ? 'text-white/45' : 'text-ink/40'}`}>
            <span className="sr-only">Was </span>
            {formatPrice(originalPrice)}
          </span>
          {showBadge && <span className="chip bg-ember/10 text-ember-600">−{discount}%</span>}
        </>
      )}
    </div>
  );
};

export default Price;
