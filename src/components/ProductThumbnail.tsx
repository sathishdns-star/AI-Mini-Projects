import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface ProductThumbnailProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductThumbnail({ src, alt, className = 'w-14 h-14 rounded-xl' }: ProductThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-[#FEF3E6] border border-[#EAE0D2] flex items-center justify-center shrink-0 text-[#F28C28]`}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed className="w-5 h-5" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0 bg-[#F6ECDC] border border-[#EAE0D2]`}
    />
  );
}
