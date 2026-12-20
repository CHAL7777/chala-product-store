import { PackageSearch, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

const EmptyState = ({
  title = 'No products found',
  description = "Try adjusting your search or filters to find what you're looking for.",
  icon: Icon = PackageSearch,
  actionText = 'Browse all products',
  actionLink = '/products',
  onAction,
  eyebrow,
}) => (
  <Reveal className="flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-ink/15 bg-white/50 px-6 py-20 text-center">
    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white">
      <Icon size={26} strokeWidth={1.6} />
    </div>
    {eyebrow && <p className="eyebrow mb-3 text-ink/50">{eyebrow}</p>}
    <h3 className="font-display text-display-sm text-ink">{title}</h3>
    <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60 text-pretty">{description}</p>
    {onAction ? (
      <button onClick={onAction} className="btn-primary mt-8">
        {actionText} <ArrowRight size={16} />
      </button>
    ) : actionLink ? (
      <Link to={actionLink} className="btn-primary mt-8">
        {actionText} <ArrowRight size={16} />
      </Link>
    ) : null}
  </Reveal>
);

export default EmptyState;
