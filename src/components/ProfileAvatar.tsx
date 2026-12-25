import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { sanitizeImageSrc } from '../utils/sanitize';
import { cn } from '../utils/cn';

interface ProfileAvatarProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Displays the user's real uploaded profile photo (default: /shayan-profile.png).
 * Never substitutes a generated face or fake person if the image file is absent.
 */
export function ProfileAvatar({ src, alt, className }: ProfileAvatarProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageSrc(src) ?? '/shayan-profile.png';

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (failed) {
    return (
      <div
        className={cn(
          'relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-cyan-brand/30 bg-gradient-to-br from-navy via-royal to-navy-deep text-center p-6',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <div className="absolute inset-0 ai-grid-bg opacity-40" />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-cyan-brand/50 bg-navy-deep/80 shadow-cyan-soft">
            <UserRound className="h-11 w-11 text-cyan-brand/85" strokeWidth={1.6} />
          </div>
          <div>
            <p className="text-lg font-bold text-cloud tracking-wide">SB</p>
            <p className="text-xs font-medium text-cyan-brand/90 mt-1">Shayan Baig</p>
            <p className="text-[11px] text-cloud/60 mt-2 max-w-[200px] leading-relaxed">
              Add your real photo at <code className="text-cyan-brand">public/shayan-profile.png</code> or upload in Admin Dashboard.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl border border-navy/10 bg-navy-deep shadow-2xl dark:border-cyan-brand/30',
        className
      )}
    >
      <img
        src={safeSrc}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
        loading="eager"
      />
    </div>
  );
}
