import { useState } from 'react';
import { unsplash, unsplashSrcSet } from '../../lib/images';

/** Responsive editorial photograph from the curated Unsplash set. */
const LifestyleImage = ({
  image,
  sizes = '100vw',
  aspect,
  className = '',
  priority = false,
  quality = 72,
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);
  if (!image) return null;

  return (
    <img
      src={unsplash(image.id, { w: 1080, h: aspect ? Math.round(1080 / aspect) : undefined, q: quality })}
      srcSet={unsplashSrcSet(image.id, { q: quality, aspect })}
      sizes={sizes}
      alt={image.alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchpriority={priority ? 'high' : undefined}
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-1000 ease-out-expo ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      {...props}
    />
  );
};

export default LifestyleImage;
