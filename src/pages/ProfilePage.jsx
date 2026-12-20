import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, MapPin, Package, Pencil, Save, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { ShopContext } from '../context/ShopContext';
import { useUI } from '../context/UIContext';
import ProductImage from '../components/ui/ProductImage';
import { formatPrice } from '../lib/pricing';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { EASE_OUT_EXPO } from '../lib/motion';

const defaultProfile = {
  name: 'Chalex Gobena',
  email: 'chalex@soleva.store',
  phone: '+1 (555) 000-0124',
  city: 'Portland, OR',
  size: 'US 9',
};

const getInitials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const ProfilePage = () => {
  const { addToast } = useToast();
  const { wishlistCount } = useWishlist();
  const { getTotalCartItems, orders } = useContext(ShopContext);
  const { openCart } = useUI();
  useDocumentTitle('Profile');

  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem('soleva_profile');
      if (!savedProfile) return defaultProfile;
      const saved = JSON.parse(savedProfile);
      // Replace earlier placeholder owners (Alex Morgan, Chale Gobena) if they were ever saved.
      if (saved.name === 'Alex Morgan' || saved.name === 'Chale Gobena') {
        saved.name = defaultProfile.name;
        if (/^(alex|chale)@sole(flow|va)\.store$/.test(saved.email || '')) saved.email = defaultProfile.email;
      }
      return { ...defaultProfile, ...saved };
    } catch {
      return defaultProfile;
    }
  });
  const [draftProfile, setDraftProfile] = useState(profile);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    const nextProfile = {
      ...draftProfile,
      name: draftProfile.name.trim() || defaultProfile.name,
      email: draftProfile.email.trim() || defaultProfile.email,
    };
    try {
      localStorage.setItem('soleva_profile', JSON.stringify(nextProfile));
    } catch {
      // The profile remains available for the current session if storage is unavailable.
    }
    setProfile(nextProfile);
    setDraftProfile(nextProfile);
    setIsEditing(false);
    addToast('Profile updated', 'success');
  };

  const handleCancel = () => {
    setDraftProfile(profile);
    setIsEditing(false);
  };

  const updateField = (field, value) => setDraftProfile((current) => ({ ...current, [field]: value }));

  const cartCount = getTotalCartItems();
  const stats = [
    { label: 'Orders', value: orders.length, icon: Package },
    { label: 'Saved pairs', value: wishlistCount, icon: Heart },
    { label: 'In your bag', value: cartCount, icon: ShoppingBag },
  ];

  return (
    <div className="section-container pb-24 pt-10 md:pt-16">
      {/* Header card */}
      <section className="grain relative overflow-hidden rounded-[2rem] bg-ink p-6 text-white sm:p-10">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-ember/30 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-ember font-display text-4xl text-white sm:h-24 sm:w-24 sm:text-5xl">
              {getInitials(profile.name)}
            </div>
            <div>
              <p className="eyebrow text-white/50">Your SOLEVA space</p>
              <h1 className="mt-1 font-display text-5xl leading-none sm:text-6xl">{profile.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/60">
                <span>{profile.email}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} /> {profile.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck size={13} className="text-ember" /> SOLEVA member
                </span>
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[380px]">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="card-dark p-4">
                <Icon size={16} className="mb-3 text-ember" />
                <dd className="font-display text-4xl">{value}</dd>
                <dt className="text-xs text-white/50">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
        {/* Details */}
        <section className="card p-6 sm:p-8 lg:col-span-7" aria-labelledby="details-title">
          <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
            <div>
              <p className="eyebrow text-ink/50">Personal details</p>
              <h2 id="details-title" className="mt-1 font-display text-4xl text-ink">
                Make it yours
              </h2>
            </div>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="btn-secondary px-4 py-2.5" type="button">
                <Pencil size={14} /> Edit
              </button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {isEditing ? (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                onSubmit={handleSave}
                className="grid gap-5 pt-6 sm:grid-cols-2"
              >
                {[
                  ['name', 'Full name', 'text', 'name', true],
                  ['email', 'Email address', 'email', 'email', true],
                  ['phone', 'Phone number', 'tel', 'tel', false],
                  ['city', 'Location', 'text', 'address-level2', false],
                ].map(([field, label, type, ac, required]) => (
                  <label key={field} className="block">
                    <span className="field-label">{label}</span>
                    <input
                      type={type}
                      value={draftProfile[field]}
                      onChange={(e) => updateField(field, e.target.value)}
                      className="field-input"
                      autoComplete={ac}
                      required={required}
                    />
                  </label>
                ))}
                <label className="block sm:col-span-2">
                  <span className="field-label">Preferred shoe size</span>
                  <select value={draftProfile.size} onChange={(e) => updateField('size', e.target.value)} className="field-input">
                    {['US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12'].map((size) => (
                      <option key={size}>{size}</option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap gap-3 pt-1 sm:col-span-2">
                  <button type="submit" className="btn-primary">
                    <Save size={15} /> Save changes
                  </button>
                  <button type="button" onClick={handleCancel} className="btn-secondary">
                    <X size={15} /> Cancel
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.dl
                key="view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid gap-x-6 gap-y-6 pt-6 sm:grid-cols-2"
              >
                {[
                  ['Full name', profile.name],
                  ['Email address', profile.email],
                  ['Phone number', profile.phone],
                  ['Location', profile.city],
                  ['Preferred shoe size', profile.size],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="field-label">{label}</dt>
                    <dd className="text-base font-semibold text-ink">{value || '—'}</dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </AnimatePresence>
          <p className="mt-8 text-xs text-ink/45">Your details stay on this device and pre-fill checkout.</p>
        </section>

        {/* Shortcuts */}
        <section className="space-y-3 lg:col-span-5" aria-label="Shortcuts">
          <Link to="/wishlist" className="card group flex items-center gap-4 p-5 transition-shadow hover:shadow-tile">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white">
              <Heart size={18} />
            </span>
            <span className="flex-1">
              <strong className="block text-ink">Wishlist</strong>
              <small className="text-ink/55">{wishlistCount ? `${wishlistCount} pair${wishlistCount === 1 ? '' : 's'} saved` : 'Save pairs you love'}</small>
            </span>
            <ArrowRight size={18} className="text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
          </Link>
          <button type="button" onClick={openCart} className="card group flex w-full items-center gap-4 p-5 text-left transition-shadow hover:shadow-tile">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ember text-white">
              <ShoppingBag size={18} />
            </span>
            <span className="flex-1">
              <strong className="block text-ink">Your bag</strong>
              <small className="text-ink/55">{cartCount ? `${cartCount} item${cartCount === 1 ? '' : 's'} ready to check out` : 'Your bag is empty'}</small>
            </span>
            <ArrowRight size={18} className="text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
          </button>
        </section>
      </div>

      {/* Orders */}
      <section id="orders" className="mt-14 scroll-mt-28" aria-labelledby="orders-title">
        <div className="flex items-end justify-between border-b border-ink/10 pb-6">
          <h2 id="orders-title" className="font-display text-display-sm text-ink">
            Order history
          </h2>
          <span className="font-mono text-sm text-ink/50">{orders.length} total</span>
        </div>
        {orders.length === 0 ? (
          <div className="flex flex-col items-start gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink/60">You haven’t placed any orders yet.</p>
            <Link to="/products" className="btn-primary">
              Start shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-ink/10">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to={`/order/${o.id}`} className="group flex flex-wrap items-center gap-4 py-5 sm:flex-nowrap">
                  <div className="flex -space-x-3">
                    {o.items.slice(0, 3).map((it) => (
                      <span key={`${it.id}-${it.size}`} className="tile block h-14 w-14 rounded-xl ring-2 ring-bone">
                        <ProductImage src={it.image} alt="" sizes="56px" className="h-full w-full object-cover" />
                      </span>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-semibold text-ink">{o.id}</p>
                    <p className="text-sm text-ink/55">
                      {dateFmt.format(new Date(o.createdAt))} · {o.items.reduce((n, i) => n + i.quantity, 0)} items
                    </p>
                  </div>
                  <span className="chip bg-emerald-50 text-emerald-700">Confirmed</span>
                  <span className="w-24 text-right font-mono text-ink">{formatPrice(o.total)}</span>
                  <ArrowRight size={18} className="text-ink/30 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default ProfilePage;
