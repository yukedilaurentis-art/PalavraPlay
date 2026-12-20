import React, { useState } from 'react';
import { Music } from 'lucide-react';

interface TrackArtworkProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export const TrackArtwork: React.FC<TrackArtworkProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-video',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} ${className} flex items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-black text-zinc-500`}
        aria-label={alt}
      >
        <Music className="w-6 h-6 opacity-70" />
      </div>
    );
  }

  return (
    <div className={`${aspectClass} ${className} relative overflow-hidden bg-zinc-900`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
};
