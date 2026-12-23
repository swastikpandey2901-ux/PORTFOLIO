import React from 'react';
import { DesktopOS } from './os/DesktopOS';

interface MonitorOSProps {
  weather?: unknown;
  onOpenBooks?: () => void;
  onPetCat?: () => void;
  onOpenPhone?: () => void;
  onZoomIn?: () => void;
  screenRef?: React.RefObject<HTMLDivElement | null>;
}

const CRT_WIDTH_PX = 430;
const OS_DESIGN_WIDTH = 960;
const OS_DESIGN_HEIGHT = 720;
// CRT aperture width is 78.2% of CRT_WIDTH_PX (~336.26px) so 4:3 fits cleanly above bottom bezel
const PREVIEW_SCALE = (CRT_WIDTH_PX * 0.782) / OS_DESIGN_WIDTH;

export const MonitorOS: React.FC<MonitorOSProps> = ({
  onZoomIn,
  screenRef,
}) => {
  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ width: `${CRT_WIDTH_PX + 150}px` }}
    >
      {/* Soft ambient screen glow onto the desk surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[290px] h-[110px] w-[390px] -translate-x-1/2 rounded-full opacity-55 blur-xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 148, 148, 0.34) 0%, rgba(18, 60, 62, 0.14) 55%, transparent 78%)',
        }}
      />

      {/* Separate thin curved cables & desk shadows behind keyboard and mouse */}
      <svg
        aria-hidden="true"
        viewBox="0 0 580 260"
        className="pointer-events-none absolute bottom-[-8px] left-1/2 z-10 h-[260px] w-[580px] -translate-x-1/2 overflow-visible"
      >
        {/* Keyboard cable shadow on desk */}
        <path
          d="M 272 154 C 258 124, 240 108, 250 72 C 256 48, 266 36, 268 18"
          fill="none"
          stroke="rgba(12, 8, 4, 0.42)"
          strokeWidth="6"
          strokeLinecap="round"
          transform="translate(3, 5)"
        />
        {/* Keyboard beige coiled/curved cable */}
        <path
          d="M 272 154 C 258 124, 240 108, 250 72 C 256 48, 266 36, 268 18"
          fill="none"
          stroke="#9e9582"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M 272 154 C 258 124, 240 108, 250 72 C 256 48, 266 36, 268 18"
          fill="none"
          stroke="#cfc7b4"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Mouse cable shadow on desk */}
        <path
          d="M 484 152 C 492 114, 466 86, 424 68 C 384 51, 344 42, 326 18"
          fill="none"
          stroke="rgba(12, 8, 4, 0.4)"
          strokeWidth="5.5"
          strokeLinecap="round"
          transform="translate(3, 5)"
        />
        {/* Mouse rubbery beige cable */}
        <path
          d="M 484 152 C 492 114, 466 86, 424 68 C 384 51, 344 42, 326 18"
          fill="none"
          stroke="#98907e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 484 152 C 492 114, 466 86, 424 68 C 384 51, 344 42, 326 18"
          fill="none"
          stroke="#c9c0ad"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>

      {/* 1990s Beige CRT Monitor */}
      <div
        className="relative z-20"
        style={{ width: `${CRT_WIDTH_PX}px` }}
      >
        {/* Contact shadow under swivel base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6px] left-1/2 h-[26px] w-[68%] -translate-x-1/2 rounded-full bg-black/55 blur-md"
        />

        <img
          src="/assets/room/crt-monitor.png"
          alt="1990s Beige CRT Monitor"
          draggable={false}
          className="pointer-events-none relative z-10 block h-auto w-full drop-shadow-[0_14px_22px_rgba(0,0,0,0.52)]"
        />

        {/* 4:3 Curved Glass Screen Aperture inside CRT bezel */}
        <div
          ref={screenRef}
          role="button"
          tabIndex={0}
          aria-label="Open SP OS Monitor"
          onClick={onZoomIn}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onZoomIn?.();
            }
          }}
          style={{
            left: '10.9%',
            top: '12.4%',
            width: '78.2%',
            aspectRatio: '4 / 3',
          }}
          className="group absolute z-20 cursor-pointer overflow-hidden rounded-[12px] bg-black shadow-[inset_0_0_16px_rgba(0,0,0,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {/* Single source of truth: live SP OS desktop scaled to fit 4:3 */}
          <div
            style={{
              width: `${OS_DESIGN_WIDTH}px`,
              height: `${OS_DESIGN_HEIGHT}px`,
              transform: `scale(${PREVIEW_SCALE})`,
              transformOrigin: 'top left',
            }}
            className="pointer-events-none"
          >
            <DesktopOS isPreview />
          </div>

          {/* Faint curved CRT glass reflection & hover prompt */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 rounded-[12px]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, transparent 66%, rgba(0,0,0,0.34) 100%), linear-gradient(125deg, rgba(255,255,255,0.09) 0%, transparent 32%, transparent 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/0 opacity-0 transition-opacity duration-200 group-hover:bg-black/20 group-hover:opacity-100">
            <span className="border border-white/40 bg-stone-950/80 px-2.5 py-1 text-[11px] font-medium tracking-wide text-amber-100 shadow-lg">
              Click to open SP OS
            </span>
          </div>
        </div>

        {/* Glowing green CRT power LED on lower bezel */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[16.4%] right-[14.2%] z-30 h-[6px] w-[6px] rounded-full bg-[#4ade80] shadow-[0_0_8px_2px_rgba(74,222,128,0.9)]"
        />
      </div>

      {/* Desk Peripherals Row: Keyboard (wider than swivel base) + Mouse on Mousepad */}
      <div className="relative z-30 -mt-[34px] flex w-full items-end justify-center gap-6 px-2">
        {/* Beige Mechanical Keyboard (purely visual) */}
        <div className="relative w-[330px] shrink-0">
          {/* Desk cast & contact shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 left-[4%] h-[16px] w-[92%] rounded-full bg-black/55 blur-[5px]"
          />
          <img
            src="/assets/room/retro-keyboard.png"
            alt="1990s Beige Mechanical Keyboard"
            draggable={false}
            className="pointer-events-none relative z-10 block h-auto w-full drop-shadow-[0_8px_12px_rgba(0,0,0,0.48)]"
          />
          {/* Subtle warm wood reflection tint along lower plastic edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[4px] left-[4%] right-[4%] z-20 h-[6px] rounded-full bg-amber-800/20 blur-[2px]"
          />
        </div>

        {/* Plain Dark Mousepad + Two-Button Beige Ball Mouse */}
        <div className="relative mb-[4px] flex h-[86px] w-[116px] shrink-0 items-center justify-center">
          {/* Plain dark cloth mousepad */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[8px] border border-stone-700/70 bg-gradient-to-b from-[#2c2a29] to-[#1e1d1c] shadow-[0_6px_12px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.08)]"
          />
          {/* Mouse contact shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[12px] left-1/2 h-[14px] w-[58px] -translate-x-1/2 rounded-full bg-black/70 blur-[4px]"
          />
          <img
            src="/assets/room/retro-mouse.png"
            alt="1990s Beige Ball Mouse"
            draggable={false}
            className="pointer-events-none relative z-10 -mt-1 block h-auto w-[72px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]"
          />
        </div>
      </div>
    </div>
  );
};
