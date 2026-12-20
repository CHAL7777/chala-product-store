/**
 * SOLEVA identity.
 * Mark: a forward-leaning "S" drawn as a single continuous stride — motion
 * and flow in one stroke. Wordmark: Archivo extra-condensed black.
 */
export const LogoMark = ({ className = 'h-6 w-6', accent = '#FF4D24' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <g transform="skewX(-12) translate(3.4 0)">
      <path
        d="M22.6 8.6C20.8 7 18.6 6.2 16 6.2c-4.2 0-6.8 2.2-6.8 5.1 0 3.2 2.9 4.2 6.8 5 3.9.8 6.8 2 6.8 5.2 0 3-2.7 4.8-6.9 4.8-2.9 0-5.4-.9-7.3-2.6"
        fill="none"
        stroke={accent}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

const Logo = ({ className = '', tone = 'dark' }) => (
  <span className={`inline-flex items-center gap-1 ${className}`}>
    <LogoMark className="h-7 w-7" />
    <span
      className={`font-display text-[1.7rem] leading-none tracking-[0.04em] ${tone === 'light' ? 'text-white' : 'text-ink'}`}
    >
      Soleva
    </span>
  </span>
);

export default Logo;
