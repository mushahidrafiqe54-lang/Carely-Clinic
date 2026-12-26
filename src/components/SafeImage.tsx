import { useState } from 'react';
import { HeartPulse } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E3ECE5] via-[#EDF2EE] to-[#D4E2D7] text-[#1D3729] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-2xl bg-white/75 flex items-center justify-center mb-3 shadow-sm">
          <HeartPulse className="w-5 h-5 text-[#1D3729]" />
        </div>
        {fallbackTitle && (
          <p className="text-sm font-semibold text-[#1D3729] max-w-[200px]">
            {fallbackTitle}
          </p>
        )}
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
