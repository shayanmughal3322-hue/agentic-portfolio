import { AlertCircle } from 'lucide-react';

interface ConfigBannerProps {
  message: string;
}

export function ConfigBanner({ message }: ConfigBannerProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs sm:text-sm text-navy dark:text-gold leading-relaxed"
    >
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-gold" />
      <span>{message}</span>
    </div>
  );
}
