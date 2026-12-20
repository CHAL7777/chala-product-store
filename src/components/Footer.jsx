import { Link } from 'react-router-dom';
import { FaGithub, FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa';
import { ArrowUp } from 'lucide-react';
import Logo from './ui/Logo';
import NewsletterForm from './NewsletterForm';

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'New arrivals', to: '/products?collection=new' },
      { label: 'Best sellers', to: '/products?collection=bestsellers' },
      { label: 'Men', to: '/mens' },
      { label: 'Women', to: '/womens' },
      { label: 'Kids', to: '/kids' },
      { label: 'Limited editions', to: '/products?collection=limited' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact us', to: '/contact' },
      { label: 'Order history', to: '/profile#orders' },
      { label: 'Your bag', to: '/cart' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About SOLEVA', to: '/about' },
      { label: 'Our founder', to: '/about#founder' },
      { label: 'Profile', to: '/profile' },
      { label: 'Source code', href: 'https://github.com/CHAL7777/chala-product-store' },
    ],
  },
];

const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/CHAL7777', Icon: FaGithub },
  { label: 'Instagram', href: 'https://instagram.com', Icon: FaInstagram },
  { label: 'TikTok', href: 'https://tiktok.com', Icon: FaTiktok },
  { label: 'YouTube', href: 'https://youtube.com', Icon: FaYoutube },
];

const Footer = () => (
  <footer className="relative overflow-hidden bg-ink text-white">
    <div className="section-container pt-20 md:pt-28">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">
            Premium sneakers, curated for the way you move. Free express delivery over $100, 30-day returns and
            authenticity on every pair.
          </p>
          <div className="mt-8 max-w-md">
            <p className="eyebrow mb-3 text-white/45">Get early drop access</p>
            <NewsletterForm tone="light" id="footer-newsletter" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="eyebrow mb-5 text-white/40">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.href ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-underline text-sm text-white/75 hover:text-white">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to} className="link-underline text-sm text-white/75 hover:text-white">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 flex flex-col-reverse items-start justify-between gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center">
        <p className="text-xs leading-relaxed text-white/40">
          &copy; {new Date().getFullYear()} SOLEVA. Developed by{' '}
          <a href="https://github.com/CHAL7777" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white">
            CHAL7777
          </a>
          .
          <br className="sm:hidden" /> <span className="hidden sm:inline">·</span> 3D model “Materials Variants Shoe” © Shopify,{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 hover:text-white">
            CC BY 4.0
          </a>{' '}
          · Lifestyle photography via Unsplash · Product imagery © Nike, Inc.
        </p>
        <div className="flex items-center gap-2">
          {SOCIALS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              <Icon size={15} />
            </a>
          ))}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-ember text-white transition-transform hover:-translate-y-0.5"
            aria-label="Back to top"
          >
            <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </div>

    {/* Giant wordmark */}
    <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
      <p className="font-display translate-y-[18%] text-center text-[25vw] leading-[0.8] text-white/[0.05]">Soleva</p>
    </div>
  </footer>
);

export default Footer;
