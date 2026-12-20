import { LogoMark } from '../ui/Logo';

const ITEMS = [
  'Free express delivery over $100',
  '30-day hassle-free returns',
  'Authenticity guaranteed',
  'New drops every week',
  'Members get early access',
];

/** Infinite ticker of store promises. GPU-only transform animation; pauses on hover. */
const Marquee = ({ tone = 'ember' }) => {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <li key={item} className="flex items-center gap-8 pr-8">
          <span className="font-display text-3xl md:text-4xl">{item}</span>
          <LogoMark className="h-6 w-6" accent={tone === 'ember' ? '#0B0B0C' : '#FF4D24'} />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Store benefits"
      className={`relative overflow-hidden py-5 ${tone === 'ember' ? 'bg-ember text-ink' : 'bg-ink text-white'}`}
    >
      <div className="pause-on-hover flex w-max animate-marquee">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
};

export default Marquee;
