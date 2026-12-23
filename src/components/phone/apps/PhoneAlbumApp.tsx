import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, FolderOpen, Images } from 'lucide-react';
import { PHONE_ALBUMS, type PhoneAlbumFolder } from '../../../data/phoneConfig';

export const PhoneAlbumApp: React.FC = () => {
  const [activeFolder, setActiveFolder] = useState<PhoneAlbumFolder | null>(null);
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  // 3. Fullscreen photo viewer inside folder
  if (activeFolder && viewerIdx !== null) {
    const photo = activeFolder.photos[viewerIdx];
    const total = activeFolder.photos.length;
    return (
      <div className="flex h-full flex-col bg-black text-white select-none">
        <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-2">
          <button
            type="button"
            onClick={() => setViewerIdx(null)}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> {activeFolder.name}
          </button>
          <span className="text-[10px] text-slate-400 tabular-nums">
            {viewerIdx + 1} / {total}
          </span>
        </div>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden p-2">
          <img
            src={photo.src}
            alt={photo.title}
            className="max-h-full max-w-full rounded-lg object-contain"
          />

          {total > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setViewerIdx((viewerIdx - 1 + total) % total)}
                className="absolute left-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setViewerIdx((viewerIdx + 1) % total)}
                className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <p className="truncate px-3 pb-2 text-center text-[10.5px] capitalize text-slate-300">
          {photo.title}
        </p>
      </div>
    );
  }

  // 2. Inside selected album folder
  if (activeFolder) {
    return (
      <div className="flex h-full flex-col overflow-y-auto bg-white text-slate-900 select-none">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-2.5 py-2 backdrop-blur">
          <button
            type="button"
            onClick={() => setActiveFolder(null)}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Albums
          </button>
          <span className="truncate text-[12px] font-bold">
            {activeFolder.name}
          </span>
          <span className="text-[10px] text-slate-400">
            {activeFolder.photos.length}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-[2px] bg-slate-100 p-[2px]">
          {activeFolder.photos.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setViewerIdx(idx)}
              className="aspect-square overflow-hidden bg-slate-200 cursor-pointer"
            >
              <img
                src={photo.src}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 1. Albums Home Grid
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-slate-50 text-slate-900 select-none">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <Images className="h-4 w-4 text-rose-500" />
          <span className="text-[14px] font-bold tracking-tight">Album</span>
        </div>
        <span className="text-[10px] text-slate-500">
          {PHONE_ALBUMS.length} folders
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 p-2.5">
        {PHONE_ALBUMS.map((folder) => {
          const cover = folder.photos[0];
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => setActiveFolder(folder)}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition hover:border-rose-300 hover:shadow cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                {cover ? (
                  <img
                    src={cover.src}
                    alt={folder.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <FolderOpen className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="px-2 py-1.5">
                <p className="truncate text-[11px] font-bold text-slate-900">
                  {folder.name}
                </p>
                <p className="text-[9.5px] text-slate-500">
                  {folder.photos.length} photos
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
