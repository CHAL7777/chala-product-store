import { createContext, useState, useContext, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: { Icon: Check, cls: 'bg-ember text-white' },
  error: { Icon: AlertCircle, cls: 'bg-white text-ember-600' },
  info: { Icon: Info, cls: 'bg-white/15 text-white' },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]); // keep at most 3
      timers.current.set(
        id,
        setTimeout(() => removeToast(id), 3500)
      );
    },
    [removeToast]
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const { Icon, cls } = ICONS[toast.type] || ICONS.info;
            return (
              <motion.div
                layout
                key={toast.id}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full bg-ink py-2 pl-2 pr-3 text-white shadow-lift"
                role={toast.type === 'error' ? 'alert' : 'status'}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cls}`}>
                  <Icon size={15} strokeWidth={2.5} />
                </span>
                <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
