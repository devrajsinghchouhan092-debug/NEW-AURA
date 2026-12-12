import React from 'react';
import { resolveMediaUrl } from '../services/api';

export default function BrandLogo({ settings, light = false, size = 'md' }) {
  if (settings?.logoImage) {
    return (
      <img
        src={resolveMediaUrl(settings.logoImage)}
        alt={settings.brandName || 'NEW AURA'}
        className={size === 'sm' ? 'h-7 w-auto object-contain' : 'h-9 w-auto object-contain'}
      />
    );
  }

  const textColor = light ? 'text-white' : 'text-neutral-950';
  const subColor = light ? 'text-neutral-400' : 'text-neutral-500';
  const boxBorder = light ? 'border-white' : 'border-neutral-950';

  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`w-7 h-7 border-[1.75px] ${boxBorder} flex items-center justify-center text-[11px] font-extrabold tracking-tighter transition-transform duration-300 group-hover:scale-105`}
      >
        NA
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-[0.22em] ${textColor} ${
            size === 'sm' ? 'text-sm' : 'text-base sm:text-lg'
          }`}
        >
          {settings?.brandName || 'NEW AURA'}
        </span>
        <span className={`text-[9px] uppercase tracking-[0.28em] font-medium mt-0.5 ${subColor}`}>
          MENSWEAR STUDIO
        </span>
      </span>
    </span>
  );
}
