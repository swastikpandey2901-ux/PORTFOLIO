import React, { useState } from 'react';
import { Award, ExternalLink, X } from 'lucide-react';
import {
  TROPHY_ACHIEVEMENTS,
  type TrophyAchievement,
} from '../data/roomExtrasConfig';
import { playSwitchClick } from '../utils/roomSound';

interface TrophyShelfProps {
  roomLightsOn: boolean;
  onOpenCertificates: () => void;
}

export const TrophyShelf: React.FC<TrophyShelfProps> = ({
  roomLightsOn,
  onOpenCertificates,
}) => {
  const [selected, setSelected] = useState<TrophyAchievement | null>(null);

  return (
    <div className="relative flex w-[360px] flex-col items-center select-none">
      {/* Awards Row sitting cleanly on the shelf */}
      <div className="relative z-20 flex w-full items-end justify-around px-2">
        {TROPHY_ACHIEVEMENTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              playSwitchClick();
              setSelected((cur) => (cur?.id === item.id ? null : item));
            }}
            title={`${item.title} (${item.position})`}
            aria-label={`${item.title} — ${item.position}`}
            className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
          >
            {/* Soft metallic glint when room lights are off */}
            {!roomLightsOn && (
              <span
                aria-hidden="true"
                style={{ animationDelay: `${idx * 0.4}s` }}
                className="pointer-events-none absolute top-2 left-1/2 z-20 h-3 w-3 -translate-x-1/2 rounded-full bg-amber-200/80 blur-[3px] animate-pulse"
              />
            )}

            <img
              src={item.image}
              alt={item.title}
              draggable={false}
              className="relative z-10 h-[66px] w-auto object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(251,191,36,0.65)]"
            />
            {/* Contact shadow on wooden shelf */}
            <div className="-mt-1 h-[4px] w-8 rounded-full bg-black/65 blur-[1.5px]" />
          </button>
        ))}
      </div>

      {/* Wooden Wall Shelf + Brackets */}
      <div className="relative z-10 -mt-[2px] h-[14px] w-full rounded-[3px] border border-[#2b190d] bg-gradient-to-b from-[#784a2a] via-[#5c361d] to-[#3f2311] shadow-[0_8px_16px_rgba(0,0,0,0.6)]">
        <div className="h-[2px] w-full bg-amber-200/20" />
      </div>
      <div className="flex w-[84%] justify-between">
        <div className="h-[22px] w-[14px] rounded-b bg-gradient-to-b from-[#3f2311] to-[#261409] shadow-md" />
        <div className="h-[22px] w-[14px] rounded-b bg-gradient-to-b from-[#3f2311] to-[#261409] shadow-md" />
      </div>

      {/* Achievement Detail Card */}
      {selected && (
        <div
          role="dialog"
          aria-label={selected.title}
          className="absolute top-[98px] left-1/2 z-40 w-[260px] -translate-x-1/2 rounded-xl border border-amber-300/30 bg-stone-950/95 p-3 text-left text-amber-50 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-amber-300">
              <Award className="h-4 w-4 shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {selected.position}
              </span>
            </div>
            <button
              type="button"
              aria-label="Close achievement card"
              onClick={() => setSelected(null)}
              className="rounded p-0.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <h4 className="mt-1 text-[13px] font-bold leading-snug text-white">
            {selected.title}
          </h4>
          <p className="mt-0.5 text-[11px] text-stone-300">
            {selected.event} • {selected.year}
          </p>

          <button
            type="button"
            onClick={() => {
              setSelected(null);
              onOpenCertificates();
            }}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/30 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/30 cursor-pointer"
          >
            <span>View all certificates</span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
};
