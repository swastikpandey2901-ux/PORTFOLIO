import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';

export interface LightboxPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  initialIndex: number;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  initialIndex,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [brokenMap, setBrokenMap] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const hasMultiple = photos.length > 1;
  const current = photos[index] ?? photos[0];

  const goPrev = () => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev + 1) % photos.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        setIndex((prev) => (prev - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        setIndex((prev) => (prev + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasMultiple, onClose, photos.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasMultiple || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!hasMultiple || touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) goPrev();
      else goNext();
    }
  };

  if (!current) return null;

  const isBroken = brokenMap[current.id];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.caption || current.alt}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-6 backdrop-blur-md touch-pan-y"
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-stone-900/80 text-stone-200 shadow-lg transition hover:bg-stone-800 hover:text-white cursor-pointer"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Previous Arrow */}
      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label="Previous photo"
          className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/15 bg-stone-900/80 text-stone-200 shadow-lg transition hover:bg-stone-800 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {/* Next Arrow */}
      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label="Next photo"
          className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/15 bg-stone-900/80 text-stone-200 shadow-lg transition hover:bg-stone-800 hover:text-white cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Photo Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[88vh] max-w-[90vw] sm:max-w-[78vw] flex-col items-center rounded-lg bg-[#faf7f0] p-2.5 sm:p-3.5 pb-4 sm:pb-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <div className="relative flex items-center justify-center overflow-hidden rounded-sm bg-stone-200">
          {isBroken ? (
            <div className="flex h-64 w-64 sm:h-80 sm:w-80 flex-col items-center justify-center gap-2 bg-stone-200 text-stone-500">
              <ImageOff className="h-8 w-8 opacity-60" />
              <span className="text-xs font-medium">Photo unavailable</span>
            </div>
          ) : (
            <img
              src={current.src}
              alt={current.alt}
              draggable={false}
              onError={() =>
                setBrokenMap((prev) => ({ ...prev, [current.id]: true }))
              }
              className="max-h-[70vh] max-w-[82vw] sm:max-w-[70vw] w-auto h-auto object-contain select-none"
            />
          )}
        </div>

        {current.caption && (
          <p className="mt-3 text-center font-hand text-2xl sm:text-3xl leading-none text-stone-800">
            {current.caption}
          </p>
        )}

        {hasMultiple && (
          <div className="mt-2.5 flex items-center gap-1.5">
            {photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`View photo ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === index
                    ? 'w-5 bg-stone-800'
                    : 'w-1.5 bg-stone-400/70 hover:bg-stone-600'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
