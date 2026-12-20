import { useState } from 'react';
import { ArrowUpRight, Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { RevealLines, Reveal } from '../components/ui/Reveal';
import LifestyleImage from '../components/ui/LifestyleImage';
import { LIFESTYLE } from '../lib/images';
import useDocumentTitle from '../hooks/useDocumentTitle';

const CHANNELS = [
  { Icon: Mail, title: 'Email', value: 'support@soleflow.store', note: 'Replies within 24 hours', href: 'mailto:support@soleflow.store' },
  { Icon: Phone, title: 'Phone', value: '+1 (800) 555-7653', note: 'Mon–Fri, 9am–6pm EST', href: 'tel:+18005557653' },
  { Icon: MapPin, title: 'Studio', value: '100 Innovation Way, Suite 400', note: 'Portland, OR 97201' },
];

const TOPICS = ['Order status', 'Sizing help', 'Returns & exchanges', 'Product question', 'Something else'];

const ContactPage = () => {
  const { addToast } = useToast();
  useDocumentTitle('Contact');
  const [formData, setFormData] = useState({ name: '', email: '', subject: TOPICS[0], message: '' });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setFormData({ ...formData, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!formData.name.trim()) next.name = 'Please tell us your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim())) next.email = 'Enter a valid email address.';
    if (formData.message.trim().length < 10) next.message = 'Please write at least a sentence (10+ characters).';
    setErrors(next);
    if (Object.keys(next).length) {
      addToast('Please fill out the required fields.', 'error');
      return;
    }
    addToast(`Thanks ${formData.name.split(' ')[0]}! Your message has been sent.`, 'success');
    setFormData({ name: '', email: '', subject: TOPICS[0], message: '' });
  };

  return (
    <div className="pb-24">
      <header className="section-container pb-12 pt-12 md:pt-20">
        <Reveal className="eyebrow mb-5 text-ink/55">Contact</Reveal>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <RevealLines as="h1" lines={['We’re here', 'to help.']} animate="show" className="font-display text-display-lg text-ink" />
          <Reveal delay={0.15} className="max-w-sm text-base leading-relaxed text-ink/60 lg:pb-3">
            Questions about an order, sizing, or a drop? Our team answers every message personally.
          </Reveal>
        </div>
      </header>

      <div className="section-container grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {CHANNELS.map(({ Icon, title, value, note, href }, i) => {
            const Inner = (
              <>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="eyebrow block text-ink/45">{title}</span>
                  <span className="mt-1 block font-semibold text-ink">{value}</span>
                  <span className="block text-sm text-ink/50">{note}</span>
                </span>
                {href && <ArrowUpRight size={18} className="text-ink/30 transition-transform group-hover:rotate-45 group-hover:text-ink" />}
              </>
            );
            return (
              <Reveal key={title} delay={i * 0.06}>
                {href ? (
                  <a href={href} className="card group flex items-center gap-4 p-5 transition-shadow hover:shadow-tile">
                    {Inner}
                  </a>
                ) : (
                  <div className="card flex items-center gap-4 p-5">{Inner}</div>
                )}
              </Reveal>
            );
          })}
          <Reveal delay={0.2} className="relative hidden aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-ink lg:block">
            <LifestyleImage image={LIFESTYLE.studioDark} aspect={16 / 10} sizes="40vw" className="h-full w-full object-cover opacity-90" />
            <div className="absolute inset-x-5 bottom-5 flex items-center gap-2 text-sm text-white">
              <Clock size={15} /> Average response time: under 4 hours
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="card p-6 md:p-10 lg:col-span-7">
          <h2 className="flex items-center gap-3 font-display text-4xl text-ink">
            <MessageSquare size={24} /> Send a message
          </h2>
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="field-label">Your name *</label>
                <input id="c-name" type="text" autoComplete="name" value={formData.name} onChange={set('name')} placeholder="Jordan Lee" className="field-input" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'c-name-err' : undefined} />
                {errors.name && <p id="c-name-err" className="field-error">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="c-email" className="field-label">Email *</label>
                <input id="c-email" type="email" autoComplete="email" value={formData.email} onChange={set('email')} placeholder="you@example.com" className="field-input" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'c-email-err' : undefined} />
                {errors.email && <p id="c-email-err" className="field-error">{errors.email}</p>}
              </div>
            </div>

            <fieldset>
              <legend className="field-label">Topic</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <label
                    key={t}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      formData.subject === t ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink hover:border-ink/40'
                    }`}
                  >
                    <input type="radio" name="topic" value={t} checked={formData.subject === t} onChange={set('subject')} className="sr-only" />
                    {t}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="c-message" className="field-label">Message *</label>
              <textarea id="c-message" rows={6} value={formData.message} onChange={set('message')} placeholder="How can we help?" className="field-input resize-none" aria-invalid={!!errors.message} aria-describedby={errors.message ? 'c-msg-err' : undefined} />
              {errors.message && <p id="c-msg-err" className="field-error">{errors.message}</p>}
            </div>

            <button type="submit" className="btn-primary px-8 py-4">
              <Send size={16} /> Send message
            </button>
          </form>
        </Reveal>
      </div>
    </div>
  );
};

export default ContactPage;
