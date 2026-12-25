import { useState } from 'react';
import { sanitizeImageSrc } from '../utils/sanitize';
import { cn } from '../utils/cn';

interface BrandLogoProps {
  logoUrl?: string | null;
  brandName?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  logoUrl,
  brandName = 'SHANO NEXORA AI',
  compact = false,
  className,
}: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);
  const safeSrc = sanitizeImageSrc(logoUrl);
  const showCustomLogo = Boolean(safeSrc) && !imgError;

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      {showCustomLogo ? (
        <img
          src={safeSrc!}
          alt={`${brandName} logo`}
          onError={() => setImgError(true)}
          className="h-9 w-auto max-w-[44px] object-contain shrink-0"
        />
      ) : (
        <svg
          width="36"
          height="36"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0 drop-shadow-sm"
        >
          <defs>
            <linearGradient id="brand-mark-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B1F3A" />
              <stop offset="55%" stopColor="#173B63" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="16" fill="url(#brand-mark-grad)" />
          <rect x="2" y="2" width="60" height="60" rx="14" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.5" />
          <path d="M18 43L27 21H32L23 43H18Z" fill="#F8FAFC" />
          <path d="M31 43L40 21H45L36 43H31Z" fill="#22D3EE" />
          <circle cx="45" cy="21" r="3.2" fill="#D6A85A" />
          <circle cx="19" cy="43" r="2.4" fill="#A78BFA" />
        </svg>
      )}
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-sm sm:text-[15px] font-bold tracking-tight text-navy dark:text-cloud whitespace-nowrap">
            {brandName.replace(/\s*AI$/i, '')}{' '}
            {/\bAI$/i.test(brandName) && <span className="text-cyan-glow dark:text-cyan-brand">AI</span>}
          </span>
          <span className="text-[10px] font-medium text-royal/70 dark:text-cloud/55 tracking-wide mt-0.5 whitespace-nowrap">
            Build Smarter. Automate Better.
          </span>
        </div>
      )}
    </div>
  );
}
