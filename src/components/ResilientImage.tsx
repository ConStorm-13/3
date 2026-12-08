import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackLabel,
  className = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#ECEFF1] to-[#E2E8E5] text-[#354641] p-6 text-center ${className}`}
      >
        <Layers className="w-7 h-7 text-[#1B4332]" aria-hidden="true" />
        <span className="font-display text-base font-semibold text-[#131B1A]">
          {fallbackLabel}
        </span>
        <span className="text-xs text-[#5E6C69]">3D-Druck · Klasse 9c</span>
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
