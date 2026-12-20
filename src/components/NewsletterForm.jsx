import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const KEY = 'soleflow_newsletter';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up. The project has no backend, so subscriptions are kept
 * on this device; replace `subscribe` with an API call (e.g. your ESP) later.
 */
const subscribe = (email) => {
  const list = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (!list.includes(email)) list.push(email);
  localStorage.setItem(KEY, JSON.stringify(list));
};

const NewsletterForm = ({ tone = 'dark', size = 'md', id = 'newsletter-email' }) => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError('Please enter a valid email address.');
      return;
    }
    try {
      subscribe(value);
    } catch {
      // storage unavailable — still confirm for this session
    }
    setError('');
    setDone(true);
    setEmail('');
    addToast("You're on the list — watch your inbox for early drop access.", 'success');
  };

  const light = tone === 'light';
  const big = size === 'lg';

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div
        className={`flex items-center gap-2 rounded-full border p-1.5 transition-colors ${
          light ? 'border-white/20 bg-white/5 focus-within:border-white' : 'border-ink/15 bg-white focus-within:border-ink'
        } ${error ? (light ? '!border-ember-400' : '!border-ember') : ''}`}
      >
        <input
          id={id}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
            if (done) setDone(false);
          }}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`min-w-0 flex-1 bg-transparent px-4 outline-none ${big ? 'py-3 text-base' : 'py-2 text-sm'} ${
            light ? 'text-white placeholder:text-white/40' : 'text-ink placeholder:text-ink/35'
          }`}
        />
        <button
          type="submit"
          className={`btn shrink-0 ${big ? 'px-6 py-3.5' : 'px-4 py-2.5'} text-sm ${
            light ? 'bg-white text-ink hover:bg-ember hover:text-white' : 'bg-ink text-white hover:bg-ember'
          }`}
        >
          {done ? <Check size={16} /> : <>Subscribe <ArrowRight size={15} /></>}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className={`mt-2 pl-4 text-xs font-medium ${light ? 'text-ember-300' : 'text-ember-600'}`} role="alert">
          {error}
        </p>
      )}
    </form>
  );
};

export default NewsletterForm;
