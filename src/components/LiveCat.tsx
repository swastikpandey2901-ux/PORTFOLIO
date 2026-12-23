import React, { useEffect, useState } from 'react';

interface LiveCatProps {
  externalTrigger?: number;
}

const CAT_MOODS = ['purr~ ♥', 'meow!', '*tail swish*', 'pet me again!'];

export const LiveCat: React.FC<LiveCatProps> = ({ externalTrigger = 0 }) => {
  const [blinking, setBlinking] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [purring, setPurring] = useState(false);

  // Natural periodic eye blink using cat-head-open.png <-> cat-head-closed.png
  useEffect(() => {
    const blinkLoop = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 180);
    }, 4200);
    return () => window.clearInterval(blinkLoop);
  }, []);

  const playSoftPurr = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(52, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(68, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch {
      // Ignore if audio context blocked
    }
  };

  const handlePet = () => {
    const msg = CAT_MOODS[Math.floor(Math.random() * CAT_MOODS.length)];
    setBubble(msg);
    setPurring(true);
    setBlinking(true);
    playSoftPurr();
    window.setTimeout(() => setBlinking(false), 350);
    window.setTimeout(() => setPurring(false), 1200);
    window.setTimeout(() => setBubble(null), 2200);
  };

  useEffect(() => {
    if (externalTrigger > 0) {
      handlePet();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTrigger]);

  return (
    <div className="relative select-none">
      {bubble && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-stone-900 shadow-lg animate-bounce z-30">
          {bubble}
        </div>
      )}

      <button
        type="button"
        onClick={handlePet}
        title="Pet the cat"
        className={`group relative flex flex-col items-center cursor-pointer transition-transform ${
          purring ? 'scale-105' : 'hover:scale-[1.03]'
        }`}
      >
        <div className="relative w-[136px] h-[166px]">
          {/* Tail Layer (swaying) */}
          <img
            src="/assets/room/cat-tail.png"
            alt=""
            draggable={false}
            style={{ willChange: 'transform' }}
            className="animate-cat-tail pointer-events-none absolute -right-4 bottom-0 z-0 w-[76px] h-auto object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          />

          {/* Body Layer (breathing) */}
          <img
            src="/assets/room/cat-body.png"
            alt="Sitting black cat"
            draggable={false}
            style={{ willChange: 'transform' }}
            className="animate-cat-breathe pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-10 w-[116px] h-auto object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
          />

          {/* Head Layers stacked (instant opacity swap = zero network abort or flicker) */}
          <div
            style={{
              transform:
                'translate3d(calc(-50% + var(--px, 0) * 3.5px), calc(var(--py, 0) * 2.5px), 0) rotate(calc(var(--px, 0) * 5deg))',
              willChange: 'transform',
            }}
            className="pointer-events-none absolute top-0 left-1/2 z-20 w-[84px]"
          >
            <img
              src="/assets/room/cat-head-open.png"
              alt="Cat head"
              draggable={false}
              className={`w-full h-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.4)] ${
                blinking ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <img
              src="/assets/room/cat-head-closed.png"
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.4)] ${
                blinking ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Soft contact shadow on the desk */}
        <div className="-mt-2 h-3 w-[82%] rounded-full bg-black/60 blur-[4px]" />
      </button>
    </div>
  );
};
