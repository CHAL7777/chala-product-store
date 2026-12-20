import { Check, RotateCcw, Star } from 'lucide-react';

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: "Men's", value: 'men' },
  { label: "Women's", value: 'women' },
  { label: "Kids'", value: 'kid' },
];

const PRICE_RANGES = [
  { label: 'Any price', value: 'all' },
  { label: 'Under $50', value: 'under50' },
  { label: '$50 – $100', value: '50to100' },
  { label: '$100 – $150', value: '100to150' },
  { label: 'Over $150', value: 'over150' },
];

const RATINGS = [
  { label: 'Any rating', value: 0 },
  { label: '4.5 & up', value: 4.5 },
  { label: '4.0 & up', value: 4.0 },
];

const Group = ({ title, children }) => {
  const id = `filter-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div role="group" aria-labelledby={id} className="border-t border-ink/10 py-6 first:border-t-0 first:pt-0">
      <p id={id} className="eyebrow mb-4 text-ink/50">
        {title}
      </p>
      {children}
    </div>
  );
};

const OptionRow = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
      active ? 'bg-ink font-semibold text-white' : 'text-ink/75 hover:bg-ink/5 hover:text-ink'
    }`}
  >
    <span className="flex items-center gap-1.5">{children}</span>
    {active && <Check size={14} />}
  </button>
);

const Toggle = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm text-ink/80">
    <span>{label}</span>
    <span className="relative inline-flex">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="h-6 w-11 rounded-full bg-ink/15 transition-colors peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-ember peer-focus-visible:ring-offset-2" />
      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 peer-checked:translate-x-5" />
    </span>
  </label>
);

const FilterSidebar = ({
  category,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  rating,
  onRatingChange,
  inStockOnly,
  onInStockChange,
  onSaleOnly = false,
  onSaleChange,
  size = 'all',
  sizes = [],
  onSizeChange,
  activeCount,
  onReset,
}) => (
  <aside className="w-full" aria-label="Product filters">
    <div className="mb-6 flex items-center justify-between">
      <p className="font-display text-3xl text-ink">Filters</p>
      {activeCount > 0 && (
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 hover:text-ember-600">
          <RotateCcw size={13} /> Reset ({activeCount})
        </button>
      )}
    </div>

    <Group title="Category">
      <div className="space-y-1">
        {CATEGORIES.map((c) => (
          <OptionRow key={c.value} active={category === c.value} onClick={() => onCategoryChange(c.value)}>
            {c.label}
          </OptionRow>
        ))}
      </div>
    </Group>

    {sizes.length > 0 && onSizeChange && (
      <Group title="Size (UK)">
        <div className="grid grid-cols-4 gap-1.5">
          {sizes.map((s) => {
            const active = size === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => onSizeChange(active ? 'all' : s)}
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  active ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink hover:border-ink/40'
                }`}
              >
                {s.replace('UK ', '')}
              </button>
            );
          })}
        </div>
      </Group>
    )}

    <Group title="Price">
      <div className="space-y-1">
        {PRICE_RANGES.map((r) => (
          <OptionRow key={r.value} active={priceRange === r.value} onClick={() => onPriceRangeChange(r.value)}>
            {r.label}
          </OptionRow>
        ))}
      </div>
    </Group>

    <Group title="Rating">
      <div className="space-y-1">
        {RATINGS.map((r) => (
          <OptionRow key={r.value} active={rating === r.value} onClick={() => onRatingChange(r.value)}>
            {r.value > 0 && <Star size={12} className="fill-current" />}
            {r.label}
          </OptionRow>
        ))}
      </div>
    </Group>

    <Group title="Availability">
      <Toggle checked={inStockOnly} onChange={onInStockChange} label="In stock only" />
      {onSaleChange && <Toggle checked={onSaleOnly} onChange={onSaleChange} label="On sale" />}
    </Group>
  </aside>
);

export default FilterSidebar;
