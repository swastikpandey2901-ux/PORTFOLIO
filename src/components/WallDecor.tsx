import React, { useId, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { type PhotoItem } from '../data/portfolioData';
import { PhotoLightbox, type LightboxPhoto } from './PhotoLightbox';

// Easy-to-edit list of wall photos and captions
const MAIN_FRAME_PHOTO: LightboxPhoto = {
  id: 'main-frame',
  src: '/photos/main.jpg',
  alt: 'Framed portrait',
};

const POLAROID_PHOTOS: Array<
  LightboxPhoto & {
    widthPx: number;
    tiltDeg: number;
    topPx: number;
    leftPx: number;
  }
> = [
  {
    id: 'polaroid-1',
    src: '/photos/photo1.jpeg',
    alt: 'Polaroid memory 1',
    caption: 'Add caption 1',
    widthPx: 118,
    tiltDeg: -5.5,
    topPx: 16,
    leftPx: 16,
  },
  {
    id: 'polaroid-2',
    src: '/photos/photo2.jpeg',
    alt: 'Polaroid memory 2',
    caption: 'Add caption 2',
    widthPx: 126,
    tiltDeg: 3.2,
    topPx: 24,
    leftPx: 147,
  },
  {
    id: 'polaroid-3',
    src: '/photos/photo3.jpeg',
    alt: 'Polaroid memory 3',
    caption: 'Add caption 3',
    widthPx: 114,
    tiltDeg: -4.2,
    topPx: 16,
    leftPx: 287,
  },
];

interface WallDecorProps {
  onSelectPhoto?: (photo: PhotoItem) => void;
  onSelectPortrait?: () => void;
}

export const WallDecor: React.FC<WallDecorProps> = () => {
  const grainId = useId();
  const [lightboxState, setLightboxState] = useState<{
    photos: LightboxPhoto[];
    initialIndex: number;
  } | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const markBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <>
      {/* Hidden SVG filter for subtle film grain & paper texture */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Top-Left Polaroids Hanging on Sagging Twine String (1920x1080 stage coords) */}
      <div
        aria-label="Polaroid photo gallery on string"
        className="absolute left-[54px] top-[34px] z-20 h-[225px] w-[420px] select-none"
      >
        {/* Real Twine String with natural overall sag + sag between clothespins */}
        <svg
          viewBox="0 0 420 56"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[56px] w-[420px] drop-shadow-[0_4px_4px_rgba(0,0,0,0.48)]"
        >
          {/* Twine shadow/core */}
          <path
            d="M 4 8 Q 40 19 75 20 Q 143 34 210 28 Q 277 34 344 20 Q 380 19 416 8"
            stroke="#5d4426"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {/* Twine warm highlight */}
          <path
            d="M 4 7.3 Q 40 18.3 75 19.3 Q 143 33.3 210 27.3 Q 277 33.3 344 19.3 Q 380 18.3 416 7.3"
            stroke="#b89562"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Three Realistic Photo Print Polaroids */}
        {POLAROID_PHOTOS.map((photo, index) => (
          <div
            key={photo.id}
            style={{
              left: photo.leftPx,
              top: photo.topPx,
              width: photo.widthPx,
            }}
            className="absolute"
          >
            <button
              type="button"
              onClick={() =>
                setLightboxState({
                  photos: POLAROID_PHOTOS,
                  initialIndex: index,
                })
              }
              title={`View ${photo.caption || photo.alt}`}
              style={{ '--base-rot': `${photo.tiltDeg}deg` } as React.CSSProperties}
              className="polaroid-hang group relative flex w-full flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
            >
              {/* Wooden Clothespin */}
              <span
                aria-hidden="true"
                className="relative z-20 -mb-[9px] flex h-[22px] w-[12px] flex-col items-center justify-center rounded-[2px] border border-[#6e4a22]/75 bg-gradient-to-b from-[#e2be89] via-[#c7975c] to-[#9f6e39] shadow-[0_3px_5px_rgba(0,0,0,0.52)]"
              >
                <span className="h-[2px] w-full bg-stone-600/80" />
              </span>

              {/* Polaroid Paper Card (thicker bottom border, subtle texture, lifted shadow) */}
              <div className="relative w-full overflow-hidden rounded-[2px] border border-[#e6decb] bg-[#f6f1e6] p-[7px] pb-[23px] shadow-[0_14px_22px_-4px_rgba(0,0,0,0.54),0_4px_8px_rgba(0,0,0,0.34)] transition-shadow duration-300 group-hover:shadow-[0_18px_28px_-4px_rgba(0,0,0,0.62),0_6px_12px_rgba(0,0,0,0.38)]">
                {/* Slight paper texture overlay */}
                <div
                  aria-hidden="true"
                  style={{ filter: `url(#${grainId})` }}
                  className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
                />

                {/* Photo Area with mild warm film tone, faded blacks, light grain & glossy reflection */}
                <div className="relative aspect-square w-full overflow-hidden border border-stone-400/50 bg-[#211b17]">
                  {brokenImages[photo.id] ? (
                    <div className="flex h-full w-full items-center justify-center bg-stone-200 text-stone-400">
                      <ImageOff className="h-5 w-5" />
                    </div>
                  ) : (
                    <>
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        draggable={false}
                        onError={() => markBroken(photo.id)}
                        className="h-full w-full object-cover object-[50%_18%] sepia-[0.14] contrast-[0.94] brightness-[1.02] saturate-[0.92]"
                      />
                      {/* Warm print tone & faded blacks */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-amber-900/[0.06] mix-blend-multiply"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[#1e1712]/[0.09] mix-blend-screen"
                      />
                      {/* Light film grain */}
                      <div
                        aria-hidden="true"
                        style={{ filter: `url(#${grainId})` }}
                        className="pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay"
                      />
                      {/* Faint glossy print reflection */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 26%, transparent 48%)',
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Handwritten Caption in thicker bottom border */}
                <span className="relative z-10 mt-[6px] block truncate text-center font-hand text-[15px] leading-none text-stone-700">
                  {photo.caption}
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* Top-Right Level Framed Portrait (1920x1080 stage coords) */}
      <div className="absolute right-[76px] top-[34px] z-20 w-[196px] select-none">
        {/* Straight Nail & Hanging Wire */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto flex h-[20px] w-[76px] flex-col items-center"
        >
          <span className="relative z-10 h-[9px] w-[9px] rounded-full border border-stone-900/75 bg-gradient-to-br from-amber-200 via-stone-400 to-stone-700 shadow-[0_1px_3px_rgba(0,0,0,0.85)]" />
          <svg viewBox="0 0 76 16" fill="none" className="-mt-[4px] h-[16px] w-[76px]">
            <path
              d="M 38 1 L 8 16 M 38 1 L 68 16"
              stroke="#8c7a66"
              strokeWidth="1.4"
              strokeOpacity="0.82"
            />
          </svg>
        </div>

        {/* Level Wooden Frame */}
        <button
          type="button"
          onClick={() =>
            setLightboxState({
              photos: [MAIN_FRAME_PHOTO],
              initialIndex: 0,
            })
          }
          title="Click to view photo"
          className="group relative block w-full cursor-pointer rounded-[4px] border border-[#5a3b25]/85 bg-gradient-to-br from-[#472c1a] via-[#2c1a0f] to-[#1a0f08] p-[9px] shadow-[0_16px_28px_-4px_rgba(0,0,0,0.6),0_5px_12px_rgba(0,0,0,0.38)] transition-all duration-300 ease-out hover:scale-[1.04] hover:shadow-[0_18px_32px_-4px_rgba(0,0,0,0.6),0_0_26px_rgba(255,196,110,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
        >
          {/* Cream Mat Border */}
          <div className="bg-[#efe6d5] p-[12px] shadow-[inset_0_1px_4px_rgba(0,0,0,0.28)]">
            {/* Photo Aperture */}
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-900 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)]">
              {brokenImages[MAIN_FRAME_PHOTO.id] ? (
                <div className="flex h-full w-full items-center justify-center bg-stone-200 text-stone-500">
                  <ImageOff className="h-6 w-6" />
                </div>
              ) : (
                <img
                  src={MAIN_FRAME_PHOTO.src}
                  alt={MAIN_FRAME_PHOTO.alt}
                  draggable={false}
                  onError={() => markBroken(MAIN_FRAME_PHOTO.id)}
                  className="h-full w-full object-cover object-[50%_18%] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              )}

              {/* Thin Glass Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 22%, transparent 44%, rgba(255,255,255,0.04) 76%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </button>
      </div>

      {/* Shared Lightbox */}
      {lightboxState && (
        <PhotoLightbox
          photos={lightboxState.photos}
          initialIndex={lightboxState.initialIndex}
          onClose={() => setLightboxState(null)}
        />
      )}
    </>
  );
};
