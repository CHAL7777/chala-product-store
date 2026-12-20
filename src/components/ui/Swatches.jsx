
/** Visual colour chips for a product's colourway. */
const Swatches = ({ colors = [], size = 'sm', className = '', label }) => {
  if (!colors.length) return null;
  const dim = size === 'lg' ? 'h-9 w-9' : size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <span className={`inline-flex items-center ${className}`} role="img" aria-label={label ? `Colourway: ${label}` : 'Colourway'}>
      {colors.map((c, i) => (
        <span
          key={`${c}-${i}`}
          className={`${dim} rounded-full ring-2 ring-white ${i > 0 ? '-ml-1.5' : ''}`}
          style={{ backgroundColor: c, boxShadow: 'inset 0 0 0 1px rgba(11,11,12,0.12)' }}
        />
      ))}
    </span>
  );
};

export default Swatches;
