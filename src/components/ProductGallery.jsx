import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import ProductImage from './ui/ProductImage';
import { nikeThumb } from '../lib/images';
import { useCanHover } from '../hooks/useMediaQuery';
import { EASE_OUT_EXPO } from '../lib/motion';

const ProductGallery = ({ images = [], name = 'Product', badges = null }) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });
  const canHover = useCanHover();
  const reduce = useReducedMotion();
  const frame = useRef(null);

  useEffect(() => {
    setIndex(0);
  }, [images]);

  const go = (next) => {
    const n = (next + images.length) % images.length;
    setDirection(n > index || (index === images.length - 1 && n === 0) ? 1 : -1);
    setIndex(n);
  };

  const onMove = (e) => {
    if (!canHover || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    setZoom({ active: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  };

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
      {/* Thumbnails */}
      <div className="scrollbar-hide flex gap-2 overflow-x-auto lg:max-h-[min(78vh,760px)] lg:flex-col lg:overflow-y-auto" role="tablist" aria-label={`${name} images`}>
        {images.map((img, i) => (
          <button
            key={img}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Show image ${i + 1} of ${images.length}`}
            onClick={() => go(i)}
            className={`tile aspect-[4/5] w-16 shrink-0 rounded-xl transition-all duration-300 lg:w-20 ${
              i === index ? 'ring-2 ring-ink ring-offset-2 ring-offset-bone' : 'opacity-60 hover:opacity-100'
            }`}
          >
            <img src={nikeThumb(img)} alt="" loading="lazy" className="product-photo h-full w-full object-cover" width="144" height="180" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div
        ref={frame}
        className={`tile relative aspect-[4/5] flex-1 select-none ${canHover ? 'cursor-zoom-in' : ''}`}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
        onKeyDown={onKey}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label={`${name} image ${index + 1} of ${images.length}. Use arrow keys to browse.`}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={images[index]}
            custom={direction}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="absolute inset-0"
            drag={!canHover && images.length > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(index + 1);
              else if (info.offset.x > 60) go(index - 1);
            }}
          >
            <ProductImage
              src={images[index]}
              alt={`${name} — view ${index + 1}`}
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full w-full object-cover !duration-300"
              style={{
                transformOrigin: `${zoom.x}% ${zoom.y}%`,
                transform: zoom.active ? 'scale(1.9)' : 'scale(1)',
                transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1), opacity 0.6s',
              }}
              draggable={false}
            />
          </motion.div>
        </AnimatePresence>

        {badges && <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col items-start gap-1.5">{badges}</div>}

        {canHover && !zoom.active && (
          <span className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink/60 backdrop-blur">
            <ZoomIn size={12} /> Hover to zoom
          </span>
        )}

        {images.length > 1 && (
          <>
            <div className="absolute bottom-4 right-4 z-10 flex gap-2">
              <button type="button" onClick={() => go(index - 1)} className="btn-icon bg-white/90 text-ink backdrop-blur hover:bg-ink hover:text-white" aria-label="Previous image">
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => go(index + 1)} className="btn-icon bg-white/90 text-ink backdrop-blur hover:bg-ink hover:text-white" aria-label="Next image">
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="absolute bottom-6 left-5 z-10 font-mono text-xs text-ink/50" aria-hidden="true">
              {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductGallery;
