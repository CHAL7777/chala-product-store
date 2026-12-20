import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RevealLines } from '../components/ui/Reveal';
import Logo from '../components/ui/Logo';
import useDocumentTitle from '../hooks/useDocumentTitle';

/** 404 page. `standalone` is used by the router error boundary (rendered without the layout). */
const NotFoundPage = ({ standalone = false }) => {
  useDocumentTitle('Page not found');
  return (
    <div className={`grain relative overflow-hidden bg-ink text-white ${standalone ? 'min-h-screen' : 'min-h-[80vh]'}`}>
      {standalone && (
        <div className="section-container pt-6">
          <Link to="/" aria-label="SoleFlow home">
            <Logo tone="light" />
          </Link>
        </div>
      )}
      <div className="section-container flex min-h-[inherit] flex-col justify-center py-24">
        <p className="eyebrow text-white/50">Error 404</p>
        <RevealLines
          as="h1"
          animate="show"
          lines={['Lost your', <span key="s" className="text-outline-white">stride?</span>]}
          className="mt-4 font-display text-display-xl"
        />
        <p className="mt-8 max-w-md text-base leading-relaxed text-white/60">
          The page you’re looking for has moved or never existed. Let’s get you back on track.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/" className="btn-ember">
            Back to home <ArrowRight size={16} />
          </Link>
          <Link to="/products" className="btn-ghost-light">
            Shop all sneakers
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
