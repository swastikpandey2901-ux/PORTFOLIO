import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, MapPin, X } from 'lucide-react';
import { PORTFOLIO_DATA, type PhotoItem } from '../data/portfolioData';

interface CameraTripodProps {
  selectedPhoto: PhotoItem | null;
  onSelectPhoto: (photo: PhotoItem | null) => void;
}

export const CameraTripod: React.FC<CameraTripodProps> = ({ selectedPhoto, onSelectPhoto }) => {
  const [flash, setFlash] = useState(false);

  const handleCameraClick = () => {
    setFlash(true);
    window.setTimeout(() => {
      setFlash(false);
      onSelectPhoto(PORTFOLIO_DATA.photos[0]);
    }, 180);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCameraClick}
        title="Click camera to open photography gallery"
        className="group relative flex flex-col items-center select-none cursor-pointer transition-transform hover:scale-105"
      >
        {flash && (
          <div className="pointer-events-none absolute -top-6 -left-6 h-24 w-24 rounded-full bg-white/80 blur-md z-30" />
        )}

        <img
          src="/assets/room/camera.png"
          alt="DSLR camera on tripod"
          draggable={false}
          className="relative z-10 w-[136px] h-auto object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.5)]"
        />
        <div className="-mt-2 h-3 w-[85%] rounded-full bg-black/55 blur-[4px]" />
      </button>

      {/* Photography Gallery Modal via Portal */}
      {selectedPhoto &&
        createPortal(
          <div
            onClick={() => onSelectPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-stone-950 p-5 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-amber-400" />
                <h2 className="font-semibold">Photography Gallery</h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectPhoto(null)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[#faf7f2] p-3 pb-5 text-stone-900 shadow-xl">
              <div
                className={`h-52 w-full rounded-sm bg-gradient-to-br ${selectedPhoto.gradient} flex flex-col justify-between p-4 text-white`}
              >
                <span className="w-fit rounded-full bg-black/40 px-2.5 py-0.5 text-[10px] backdrop-blur">
                  {selectedPhoto.camera}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{selectedPhoto.title}</h3>
                  <p className="flex items-center gap-1 text-xs text-white/80">
                    <MapPin className="h-3 w-3" /> {selectedPhoto.location} • {selectedPhoto.date}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-center font-hand text-xl text-stone-700">
                {selectedPhoto.caption}
              </p>
            </div>

            <div className="mt-4 flex justify-center gap-2">
              {PORTFOLIO_DATA.photos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPhoto(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs transition cursor-pointer ${
                    selectedPhoto.id === p.id
                      ? 'bg-amber-500 text-stone-950 font-semibold'
                      : 'bg-white/10 text-stone-300 hover:bg-white/15'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
