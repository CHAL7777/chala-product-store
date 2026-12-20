import { RevealLines, Reveal } from '../ui/Reveal';
import NewsletterForm from '../NewsletterForm';
import { LogoMark } from '../ui/Logo';

const NewsletterSection = () => (
  <section id="newsletter" className="relative overflow-hidden bg-ember text-ink" aria-label="Newsletter sign-up">
    <LogoMark
      className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] opacity-[0.12] md:h-[40rem] md:w-[40rem]"
      accent="#0B0B0C"
    />
    <div className="section-container relative grid items-end gap-10 py-20 md:py-28 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Reveal className="eyebrow mb-5 flex items-center gap-3 text-ink/70">
          <span className="text-ink">08</span>
          <span className="h-px w-8 bg-current opacity-40" />
          <span>Newsletter</span>
        </Reveal>
        <RevealLines lines={['Get the', 'drop first.']} className="font-display text-display-lg" />
      </div>
      <div className="lg:col-span-5">
        <Reveal delay={0.15} className="mb-6 max-w-md text-base leading-relaxed text-ink/80">
          Early access to limited releases, restock alerts and 10% off your first order with code{' '}
          <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-sm text-white">SOLEFLOW10</span>.
        </Reveal>
        <Reveal delay={0.25}>
          <NewsletterForm size="lg" id="home-newsletter" />
          <p className="mt-3 pl-4 text-xs text-ink/60">No spam. Unsubscribe any time.</p>
        </Reveal>
      </div>
    </div>
  </section>
);

export default NewsletterSection;
