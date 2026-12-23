import React, { useEffect, useRef, useState } from 'react';
import { ROBOT_CONFIG } from '../data/roomExtrasConfig';
import { playRobotBeep } from '../utils/roomSound';

interface DeskRobotProps {
  roomLightsOn: boolean;
}

export const DeskRobot: React.FC<DeskRobotProps> = ({ roomLightsOn }) => {
  const [waving, setWaving] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [lookOffset, setLookOffset] = useState({ x: 0, y: 0 });

  const rootRef = useRef<HTMLButtonElement | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // Occasional natural eye blink
  useEffect(() => {
    const id = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 140);
    }, 3800);
    return () => window.clearInterval(id);
  }, []);

  // Subtle cursor tracking within a small range (paused on touch/reduced motion)
  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (isTouch || prefersReduced) return;

    const onMove = (e: MouseEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.3;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
      setLookOffset({ x: dx * 3.5, y: dy * 2.2 });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    playRobotBeep();
    setWaving(true);
    setShowBubble(true);
    window.setTimeout(() => setWaving(false), 950);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setShowBubble(false);
    }, 4500);
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Speech Bubble on Click */}
      {showBubble && (
        <div
          role="status"
          className="absolute -top-20 left-1/2 z-40 w-[210px] -translate-x-1/2 rounded-xl border border-amber-200/35 bg-stone-950/92 px-3 py-2 text-center text-[11px] leading-snug text-amber-50 shadow-2xl backdrop-blur"
        >
          {ROBOT_CONFIG.greeting}
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-amber-200/35 bg-stone-950/92" />
        </div>
      )}

      <button
        ref={rootRef}
        type="button"
        onClick={handleClick}
        aria-label="Desk Robot"
        title="Click Swastik's Desk Robot"
        style={{
          transform: waving
            ? 'rotate(-4deg) translateY(-4px)'
            : `rotate(${(lookOffset.x * 0.55).toFixed(2)}deg)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
      >
        {/* Robot Body PNG */}
        <img
          src="/assets/room/desk-robot.png"
          alt="Friendly Desk Robot"
          draggable={false}
          className="relative z-10 block h-auto w-[105px] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.48)]"
        />

        {/* Two Glowing Eyes Inside Visor */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${lookOffset.x.toFixed(1)}px, ${lookOffset.y.toFixed(1)}px, 0)`,
            transition: 'transform 120ms ease-out',
          }}
          className="pointer-events-none absolute left-[52%] top-[23%] z-20 flex -translate-x-1/2 items-center gap-[10px]"
        >
          {[0, 1].map((eye) => (
            <span
              key={eye}
              style={{
                height: blinking ? '2px' : '9px',
                boxShadow: roomLightsOn
                  ? waving
                    ? '0 0 12px 3px rgba(56, 189, 248, 0.95)'
                    : '0 0 7px 1px rgba(56, 189, 248, 0.78)'
                  : '0 0 14px 4px rgba(56, 189, 248, 1)',
                transition: 'height 80ms ease, box-shadow 200ms ease',
                animation: 'robot-eye-breathe 2.8s ease-in-out infinite',
              }}
              className="w-[7px] rounded-full bg-sky-300"
            />
          ))}
        </div>

        {/* Tiny Antenna Tip Wobble */}
        <span
          aria-hidden="true"
          style={{
            animation: 'robot-antenna-wobble 3.4s ease-in-out infinite',
            boxShadow: roomLightsOn
              ? '0 0 5px rgba(251, 191, 36, 0.75)'
              : '0 0 10px 2px rgba(251, 191, 36, 1)',
          }}
          className="pointer-events-none absolute left-[49%] top-[1.5%] z-20 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-amber-300"
        />

        {/* Contact Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none -mt-2 h-[10px] w-[72px] rounded-full bg-black/65 blur-[3px]"
        />
      </button>

      <style>{`
        @keyframes robot-eye-breathe {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }
        @keyframes robot-antenna-wobble {
          0%, 100% { transform: translate(-50%, 0px); }
          50% { transform: translate(calc(-50% + 1.5px), -1px); }
        }
      `}</style>
    </div>
  );
};
