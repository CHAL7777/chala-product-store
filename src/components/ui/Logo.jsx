
/** SoleFlow's original mark: a single flowing stride line. */
export const LogoMark = ({ className = 'h-6 w-6', accent = '#FF4D24' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path
      d="M4 20.5c3.6 0 4.8-9 12-9s8.4 9 12 9"
      fill="none"
      stroke={accent}
      strokeWidth="4.2"
      strokeLinecap="round"
    />
  </svg>
);

const Logo = ({ className = '', tone = 'dark' }) => (
  <span className={`inline-flex items-center gap-1.5 ${className}`}>
    <LogoMark className="h-7 w-7" />
    <span
      className={`font-display text-[1.6rem] leading-none tracking-[0.01em] ${
        tone === 'light' ? 'text-white' : 'text-ink'
      }`}
    >
      SoleFlow
    </span>
  </span>
);

export default Logo;
