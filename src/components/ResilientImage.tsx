import React, {useState} from 'react';
import {BrandMark} from './BrandMark';

interface ResilientImageProps {
  src: string;
  mobileSrc?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  mobileSrc,
  alt,
  className = '',
  fallbackLabel = 'OPERA FORMAÇÃO',
  priority = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-neutral-900 to-black border border-zinc-800 text-center p-6 ${className}`}
      >
        <BrandMark className="mb-2.5 opacity-90" />
        <span className="font-display text-base font-bold tracking-wide text-[#D4AF37]">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-zinc-950 ${className}`}>
      {/* Subtle dark metallic placeholder while image decodes */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black"
        />
      )}
      <picture className="block w-full h-full">
        {mobileSrc && (
          <source media="(max-width: 767px)" srcSet={mobileSrc} type="image/webp" />
        )}
        <source srcSet={src} type="image/webp" />
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-200 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </picture>
    </div>
  );
}
