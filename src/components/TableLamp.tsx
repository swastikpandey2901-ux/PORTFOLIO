import React from 'react';
import { playSwitchClick } from '../utils/roomSound';

interface TableLampProps {
  lampOn: boolean;
  onToggle: () => void;
}

const DUST_SPECKS = [
  { left: '24%', top: '34%', delay: '0s', dur: '5.5s', size: 2.5 },
  { left: '48%', top: '48%', delay: '1.2s', dur: '6.2s', size: 2 },
  { left: '66%', top: '38%', delay: '2.1s', dur: '5.1s', size: 2.5 },
  { left: '36%', top: '62%', delay: '0.7s', dur: '6.8s', size: 2 },
  { left: '58%', top: '68%', delay: '1.8s', dur: '5.9s', size: 2.5 },
];

export const TableLamp: React.FC<TableLampProps> = ({ lampOn, onToggle }) => {
  return (
    <button
      type="button"
      onClick={() => {
        playSwitchClick();
        onToggle();
      }}
      aria-label={lampOn ? 'Turn table lamp off' : 'Turn table lamp on'}
      title={lampOn ? 'Table Lamp: ON (click to turn off)' : 'Table Lamp: OFF (click to turn on)'}
      className="group relative flex flex-col items-center select-none cursor-pointer focus:outline-none"
    >
      {/* Gentle Wall & Shade Halo (fades over 0.3s) */}
      <div
        aria-hidden="true"
        style={{
          opacity: lampOn ? 1 : 0,
          transition: 'opacity 300ms ease',
        }}
        className="pointer-events-none absolute -top-14 left-1/2 h-[240px] w-[260px] -translate-x-1/2 rounded-full blur-2xl"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(255, 212, 128, 0.56) 0%, rgba(255, 178, 72, 0.22) 48%, transparent 74%)',
          }}
        />
      </div>

      {/* Warm Light Pool on Desk Surface */}
      <div
        aria-hidden="true"
        style={{
          opacity: lampOn ? 1 : 0,
          transition: 'opacity 300ms ease',
        }}
        className="pointer-events-none absolute -bottom-2 left-1/2 h-[54px] w-[250px] -translate-x-1/2 rounded-full blur-xl"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255, 206, 118, 0.45) 0%, rgba(255, 168, 64, 0.14) 60%, transparent 80%)',
          }}
        />
      </div>

      {/* Dust Particles in Lamp Beam */}
      {lampOn && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-20px] top-[56px] bottom-[10px] z-20 overflow-hidden"
        >
          {DUST_SPECKS.map((d, i) => (
            <span
              key={i}
              style={{
                left: d.left,
                top: d.top,
                width: `${d.size}px`,
                height: `${d.size}px`,
                animation: `lamp-dust-float ${d.dur} ease-in-out ${d.delay} infinite`,
              }}
              className="absolute rounded-full bg-amber-100/70 shadow-[0_0_4px_rgba(255,224,150,0.9)]"
            />
          ))}
        </div>
      )}

      {/* Lamp PNG (dims slightly when off, glows warmly when on) */}
      <div className="relative z-10">
        <img
          src="/assets/room/table-lamp.png"
          alt="Classic Brass Table Lamp"
          draggable={false}
          style={{
            filter: lampOn
              ? 'brightness(1.06) drop-shadow(0 10px 14px rgba(0,0,0,0.42))'
              : 'brightness(0.68) saturate(0.85) drop-shadow(0 10px 14px rgba(0,0,0,0.5))',
            transition: 'filter 300ms ease',
          }}
          className="relative z-10 block h-auto w-[150px] object-contain"
        />

        {/* Warm Inner Shade Glow */}
        <div
          aria-hidden="true"
          style={{
            opacity: lampOn ? 0.72 : 0,
            transition: 'opacity 300ms ease',
          }}
          className="pointer-events-none absolute left-1/2 top-[12%] z-20 h-[34%] w-[64%] -translate-x-1/2 rounded-t-[26px] rounded-b-[12px] bg-amber-300/35 mix-blend-screen blur-[6px]"
        />
      </div>

      {/* Contact Shadow Under Brass Base */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-2 h-[12px] w-[78px] rounded-full bg-black/65 blur-[3px]"
      />

      <style>{`
        @keyframes lamp-dust-float {
          0%, 100% { transform: translate3d(0px, 0px, 0); opacity: 0.25; }
          50% { transform: translate3d(6px, -12px, 0); opacity: 0.8; }
        }
      `}</style>
    </button>
  );
};
