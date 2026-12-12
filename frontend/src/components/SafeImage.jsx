import React, { useState } from 'react';
import { resolveMediaUrl } from '../services/api';

export default function SafeImage({
  src,
  alt = 'NEW AURA Fashion',
  className = '',
  fallbackLabel = 'NEW AURA',
  ...props
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (!resolved || failed) {
    return (
      <div
        className={`bg-neutral-100 flex flex-col items-center justify-center text-neutral-400 select-none ${className}`}
        aria-label={alt}
      >
        <span className="text-[10px] font-bold tracking-[0.25em] uppercase">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}
