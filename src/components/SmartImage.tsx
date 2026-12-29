import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'medical_services',
  loading = 'lazy',
  fetchPriority = 'auto',
  srcSet,
  sizes,
  width = 800,
  height = 800,
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const loaded = loadedSrc === src;

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-light-surface-container-low to-light-secondary-container/40 text-light-primary p-3 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      referrerPolicy="no-referrer"
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onLoad={() => setLoadedSrc(src)}
      onError={() => {
        setFailedSrc(src);
      }}
      className={`smart-image ${loaded ? 'smart-image--loaded' : 'smart-image--loading'} ${className}`}
    />
  );
}
