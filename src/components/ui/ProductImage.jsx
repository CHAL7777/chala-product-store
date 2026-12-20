import { useState } from 'react';
import { nikeImage, nikeSrcSet } from '../../lib/images';

/**
 * Responsive product photo. Serves the right size from the CDN via srcSet,
 * reserves its aspect ratio (no layout shift) and fades in once decoded.
 */
const ProductImage = ({
  src,
  alt = '',
  sizes = '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw',
  className = '',
  priority = false,
  width = 864,
  height = 1080,
  blend = true,
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      src={nikeImage(src, 864)}
      srcSet={nikeSrcSet(src)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchpriority={priority ? 'high' : undefined}
      onLoad={() => setLoaded(true)}
      className={`${blend ? 'product-photo' : ''} transition-[opacity,transform] duration-700 ease-out-expo ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
      {...props}
    />
  );
};

export default ProductImage;
