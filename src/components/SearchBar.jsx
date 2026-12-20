import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

const SearchBar = ({ onSearch, value = '', placeholder = 'Search shoes, colours, activities…' }) => {
  const [term, setTerm] = useState(value);
  const debouncedTerm = useDebounce(term, 300);
  const lastSent = useRef(value);

  // Sync when the value changes externally (e.g. navigating from the search overlay)
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setTerm(value);
    }
  }, [value]);

  useEffect(() => {
    if (debouncedTerm.trim() === lastSent.current.trim()) return;
    lastSent.current = debouncedTerm;
    onSearch(debouncedTerm);
  }, [debouncedTerm, onSearch]);

  const handleClear = () => {
    setTerm('');
    lastSent.current = '';
    onSearch('');
  };

  return (
    <div className="relative w-full">
      <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden="true" />
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-ink/10 bg-white py-3 pl-11 pr-10 text-sm text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 focus:border-ink focus:ring-4 focus:ring-ink/5"
        aria-label="Search products"
      />
      {term && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
