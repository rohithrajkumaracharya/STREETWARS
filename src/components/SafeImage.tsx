import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'ARCHIVE ASSET',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant p-gutter-md text-center ${className}`}
      >
        <span className="font-label text-label-sm uppercase tracking-widest text-accent">
          STREETWARS // 04
        </span>
        <span className="font-title text-title-md text-dark-on-surface mt-gutter-xs">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
