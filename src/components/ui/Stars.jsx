import { Star } from 'lucide-react';

const Stars = ({ rating = 0, size = 14, className = '' }) => (
  <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Rated ${rating} out of 5`}>
    {Array.from({ length: 5 }).map((_, i) => {
      const fill = Math.max(0, Math.min(1, rating - i));
      return (
        <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
          <Star size={size} className="absolute inset-0 text-ink/15" fill="currentColor" strokeWidth={0} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star size={size} className="text-ink" fill="currentColor" strokeWidth={0} />
          </span>
        </span>
      );
    })}
  </span>
);

export default Stars;
