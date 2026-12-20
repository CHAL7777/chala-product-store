import { ChevronDown } from 'lucide-react';

export const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: low to high', value: 'price-low' },
  { label: 'Price: high to low', value: 'price-high' },
  { label: 'Top rated', value: 'rating' },
  { label: 'Name: A–Z', value: 'name' },
];

const SortDropdown = ({ value, onChange }) => (
  <label className="relative inline-flex items-center">
    <span className="sr-only">Sort products by</span>
    <span className="pointer-events-none absolute left-4 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/45">Sort</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="cursor-pointer appearance-none rounded-full border border-ink/10 bg-white py-3 pl-14 pr-10 text-sm font-semibold text-ink outline-none transition-colors hover:border-ink/30 focus:border-ink"
    >
      {SORT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown size={15} className="pointer-events-none absolute right-4 text-ink/50" aria-hidden="true" />
  </label>
);

export default SortDropdown;
