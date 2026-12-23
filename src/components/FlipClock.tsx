import React, { useEffect, useRef, useState } from 'react';
import { playFlipTick } from '../utils/roomSound';

interface FlipUnitProps {
  value: string;
}

const FlipUnit: React.FC<FlipUnitProps> = ({ value }) => {
  const [prevValue, setPrevValue] = useState(value);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (value === prevValue) return;
    setFlipping(true);
    const id = window.setTimeout(() => {
      setPrevValue(value);
      setFlipping(false);
    }, 360);
    return () => window.clearTimeout(id);
  }, [prevValue, value]);

  return (
    <div
      style={{ perspective: '240px' }}
      className="relative h-[46px] w-[42px] rounded-[4px] border border-[#121212] bg-[#1a1a1a] font-mono text-[25px] font-bold text-[#f3efe4] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)]"
    >
      {/* Static Top & Bottom */}
      <div className="flex h-full w-full items-center justify-center tabular-nums">
        {value}
      </div>

      {/* Animated 3D Flip Flap */}
      {flipping && (
        <div
          style={{
            transformOrigin: 'bottom center',
            animation: 'flip-card-down 360ms ease-in forwards',
          }}
          className="absolute inset-x-0 top-0 flex h-1/2 items-end justify-center overflow-hidden rounded-t-[4px] border-b border-black/80 bg-[#242424] tabular-nums"
        >
          <span className="translate-y-1/2">{prevValue}</span>
        </div>
      )}

      {/* Center Mechanical Hinge Line */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-black/80" />
    </div>
  );
};

export const FlipClock: React.FC = () => {
  const [use24Hour, setUse24Hour] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const lastMinuteRef = useRef(now.getMinutes());

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = new Date();
      setNow(next);
      if (next.getMinutes() !== lastMinuteRef.current) {
        lastMinuteRef.current = next.getMinutes();
        playFlipTick();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const rawHours = now.getHours();
  const displayHours = use24Hour ? rawHours : rawHours % 12 || 12;
  const hh = String(displayHours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ampm = rawHours >= 12 ? 'PM' : 'AM';

  return (
    <button
      type="button"
      onClick={() => {
        playFlipTick();
        setUse24Hour((v) => !v);
      }}
      title={`Flip Clock (${use24Hour ? '24h' : '12h'} — click to toggle)`}
      aria-label="Retro Flip Clock (click to toggle 12/24 hour)"
      className="group relative flex flex-col items-center select-none cursor-pointer focus:outline-none"
    >
      {/* Retro Plastic Clock Body */}
      <div className="relative flex items-center gap-1.5 rounded-[10px] border-2 border-[#3f382e] bg-gradient-to-b from-[#2f2b25] to-[#1b1815] px-2.5 py-2 shadow-[0_8px_16px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.16)]">
        <FlipUnit value={hh} />
        <span className="text-[20px] font-bold text-amber-300/80 animate-pulse">
          :
        </span>
        <FlipUnit value={mm} />
        {!use24Hour && (
          <span className="ml-0.5 self-end pb-0.5 text-[9px] font-bold tracking-wider text-amber-200/80">
            {ampm}
          </span>
        )}
      </div>

      {/* Contact Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-1 h-[9px] w-[112px] rounded-full bg-black/65 blur-[3px]"
      />

      <style>{`
        @keyframes flip-card-down {
          0% { transform: rotateX(0deg); }
          100% { transform: rotateX(-90deg); }
        }
      `}</style>
    </button>
  );
};
