import { RevealLines, Reveal } from './Reveal';

/** Consistent editorial section header: index + eyebrow, big condensed title, optional copy & action. */
const SectionHeader = ({ index, eyebrow, title, lines, description, action, tone = 'dark', className = '' }) => {
  const muted = tone === 'light' ? 'text-white/55' : 'text-ink/55';
  const strong = tone === 'light' ? 'text-white' : 'text-ink';
  return (
    <div className={`flex flex-col gap-8 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-3xl">
        {(index || eyebrow) && (
          <Reveal className={`eyebrow mb-5 flex items-center gap-3 ${muted}`}>
            {index && <span className={strong}>{index}</span>}
            {index && eyebrow && <span className="h-px w-8 bg-current opacity-40" />}
            {eyebrow && <span>{eyebrow}</span>}
          </Reveal>
        )}
        <RevealLines lines={lines || [title]} className={`font-display text-display-md ${strong}`} />
        {description && (
          <Reveal delay={0.15} className={`mt-6 max-w-xl text-base leading-relaxed md:text-lg text-pretty ${muted}`}>
            {description}
          </Reveal>
        )}
      </div>
      {action && (
        <Reveal delay={0.2} className="shrink-0">
          {action}
        </Reveal>
      )}
    </div>
  );
};

export default SectionHeader;
