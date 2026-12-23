import React, { useEffect, useRef, useState } from 'react';
import { SkipBack, Play, Pause, SkipForward } from 'lucide-react';

interface Track {
  title: string;
  src: string;
  dialPct: number;
}

const TRACKS: Track[] = [
  { title: 'Track 01', src: '/music/track1.mp3', dialPct: 22 },
  { title: 'Track 02', src: '/music/track2.mp3', dialPct: 52 },
  { title: 'Track 03', src: '/music/track3.mp3', dialPct: 82 },
];

export const VintageRadioShelf: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const knobDragRef = useRef<{ startY: number; startVol: number } | null>(null);
  const suppressBodyClickRef = useRef(false);
  const shouldPlayOnLoadRef = useRef(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [noSignal, setNoSignal] = useState(false);
  const [pressedBtn, setPressedBtn] = useState<'prev' | 'play' | 'next' | null>(null);

  const currentTrack = TRACKS[trackIndex];
  const knobAngle = -135 + volume * 270; // -135deg to +135deg

  // Sync volume to single <audio> element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Load new track source when trackIndex changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setNoSignal(false);
    audio.src = currentTrack.src;
    audio.load();

    if (shouldPlayOnLoadRef.current) {
      shouldPlayOnLoadRef.current = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setNoSignal(true);
          setIsPlaying(false);
        });
    }
  }, [currentTrack.src]);

  // Pointer drag listeners for rotating volume knob
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!knobDragRef.current) return;
      const dy = knobDragRef.current.startY - e.clientY;
      const nextVol = Math.min(1, Math.max(0, knobDragRef.current.startVol + dy / 90));
      setVolume(Number(nextVol.toFixed(2)));
    };
    const onPointerUp = () => {
      knobDragRef.current = null;
      window.setTimeout(() => {
        suppressBodyClickRef.current = false;
      }, 0);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const togglePlayPause = () => {
    if (suppressBodyClickRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setNoSignal(false);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setNoSignal(true);
          setIsPlaying(false);
        });
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPressedBtn('prev');
    window.setTimeout(() => setPressedBtn(null), 140);
    shouldPlayOnLoadRef.current = true;
    setTrackIndex((idx) => (idx - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPressedBtn('next');
    window.setTimeout(() => setPressedBtn(null), 140);
    shouldPlayOnLoadRef.current = true;
    setTrackIndex((idx) => (idx + 1) % TRACKS.length);
  };

  const handlePlayButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPressedBtn('play');
    window.setTimeout(() => setPressedBtn(null), 140);
    togglePlayPause();
  };

  const handleEnded = () => {
    shouldPlayOnLoadRef.current = true;
    setTrackIndex((idx) => (idx + 1) % TRACKS.length);
  };

  const handleAudioError = () => {
    setNoSignal(true);
    setIsPlaying(false);
  };

  const handleKnobPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    suppressBodyClickRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unavailable
    }
    knobDragRef.current = { startY: e.clientY, startVol: volume };
  };

  const handleKnobKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      setVolume((v) => Math.min(1, Number((v + 0.08).toFixed(2))));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      setVolume((v) => Math.max(0, Number((v - 0.08).toFixed(2))));
    }
  };

  const activelyPlaying = isPlaying && !noSignal;

  return (
    <div className="relative select-none w-[230px] sm:w-[258px] md:w-[274px]">
      {/* Single HTML Audio Element */}
      <audio
        ref={audioRef}
        preload="metadata"
        onEnded={handleEnded}
        onError={handleAudioError}
      />

      {/* Floating Music Notes (only while playing) */}
      {activelyPlaying && (
        <div className="pointer-events-none absolute -top-11 right-12 z-30 flex gap-2.5">
          <span className="animate-note text-sm font-bold text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            ♪
          </span>
          <span
            className="animate-note text-base font-bold text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
            style={{ animationDelay: '0.85s' }}
          >
            ♫
          </span>
        </div>
      )}

      {/* Unified Radio + Shelf Container: Radio centered with >=30px shelf on both sides */}
      <div className="relative flex flex-col items-center">
        {/* Realistic Vintage Wooden Radio resting on the shelf's top surface */}
        <div
          role="button"
          tabIndex={0}
          onClick={togglePlayPause}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              togglePlayPause();
            }
          }}
          aria-label={activelyPlaying ? 'Pause vintage radio' : 'Play vintage radio'}
          className="group relative z-20 mx-auto w-[228px] cursor-pointer focus:outline-none"
        >
          {/* Soft shadow on the wall behind, cast down-left from right-side lamp */}
          <div
            className="pointer-events-none absolute top-1.5 -left-3 right-1 bottom-1 -z-10 rounded-lg bg-black/45 blur-[7px]"
          />

          {/* Telescopic Metal Antenna */}
          <div className="pointer-events-none absolute -top-4 left-6 h-5 w-[2px] rotate-[74deg] origin-bottom-left rounded-full bg-gradient-to-r from-stone-400 via-stone-200 to-stone-400 shadow-sm" />

          {/* Wooden Radio Cabinet with visible wood grain & warm right-side highlight */}
          <div
            className="relative rounded-lg p-2 border border-[#2a150a]"
            style={{
              background:
                'linear-gradient(125deg, #4b2816 0%, #6d3c21 48%, #854b2a 85%, #9a5a34 100%)',
              backgroundImage: `
                repeating-linear-gradient(
                  92deg,
                  rgba(25, 10, 4, 0.14) 0px,
                  rgba(25, 10, 4, 0.14) 2px,
                  transparent 2px,
                  transparent 11px
                ),
                linear-gradient(125deg, #4b2816 0%, #6d3c21 48%, #854b2a 85%, #9a5a34 100%)
              `,
            }}
          >
            {/* Brass Outer Trim Bezel */}
            <div className="rounded-[5px] border border-[#c89d54]/75 bg-gradient-to-b from-[#2f1a0f] to-[#1e1009] p-1.5 shadow-inner">
              {/* Upper Row: Fabric Speaker Grille (Left) + Backlit Tuning Dial (Right) */}
              <div className="flex items-stretch gap-1.5">
                {/* Woven Fabric Speaker Grille */}
                <div
                  className={`relative w-[44%] rounded-xs border border-[#b88b43]/60 overflow-hidden transition-transform duration-300 ${
                    activelyPlaying ? 'animate-pulse scale-[1.015]' : ''
                  }`}
                  style={{
                    backgroundColor: '#b9a68a',
                    backgroundImage: `
                      repeating-linear-gradient(0deg, rgba(65,45,25,0.22) 0px, rgba(65,45,25,0.22) 1px, transparent 1px, transparent 3px),
                      repeating-linear-gradient(90deg, rgba(65,45,25,0.22) 0px, rgba(65,45,25,0.22) 1px, transparent 1px, transparent 3px)
                    `,
                  }}
                >
                  {/* Subtle inner speaker cone shadow */}
                  <div
                    className={`absolute inset-1.5 rounded-full bg-radial from-stone-900/45 to-transparent transition-transform duration-500 ${
                      activelyPlaying ? 'scale-105' : 'scale-95'
                    }`}
                  />
                </div>

                {/* Warm Backlit Tuning Dial */}
                <div
                  className={`relative flex-1 h-10 sm:h-11 rounded-xs border border-[#c99e52]/80 px-1.5 py-1 flex flex-col justify-between overflow-hidden transition-all duration-500 ${
                    noSignal
                      ? 'bg-gradient-to-b from-[#3d1614] to-[#230b0a] shadow-[inset_0_0_12px_rgba(239,68,68,0.45)]'
                      : activelyPlaying
                      ? 'bg-gradient-to-b from-[#f6cf78] via-[#e6aa48] to-[#b87724] shadow-[inset_0_0_14px_rgba(255,240,180,0.85),0_0_10px_rgba(251,191,36,0.35)]'
                      : 'bg-gradient-to-b from-[#453524] to-[#2c2116] shadow-inner'
                  }`}
                >
                  {/* Frequency Scale & Ticks */}
                  <div className="flex items-center justify-between px-0.5">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-[1px] ${
                          i % 2 === 0 ? 'h-2' : 'h-1'
                        } ${activelyPlaying ? 'bg-amber-950/75' : 'bg-amber-200/35'}`}
                      />
                    ))}
                  </div>

                  {/* Track Name or NO SIGNAL */}
                  <div className="relative z-10 text-center">
                    {noSignal ? (
                      <span className="font-mono-code text-[8px] sm:text-[9px] font-bold tracking-wider text-rose-300 animate-pulse">
                        NO SIGNAL
                      </span>
                    ) : (
                      <span
                        className={`font-mono-code text-[8px] sm:text-[9px] font-bold tracking-tight transition-colors ${
                          activelyPlaying ? 'text-amber-950' : 'text-amber-200/50'
                        }`}
                      >
                        {activelyPlaying ? currentTrack.title : 'STANDBY'}
                      </span>
                    )}
                  </div>

                  {/* Sliding Tuning Needle */}
                  <div
                    style={{ left: `${currentTrack.dialPct}%` }}
                    className="pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 bg-red-600 shadow-[0_0_5px_rgba(220,38,38,0.8)] transition-all duration-500 ease-out"
                  />
                </div>
              </div>

              {/* Lower Control Strip: Brass Trim + 3 Physical Push Buttons + Rotating Volume Knob */}
              <div className="mt-1.5 flex items-center justify-between gap-1.5 rounded-xs border-t border-[#c89d54]/45 pt-1.5 px-0.5">
                {/* Three Physical Push Buttons (Prev, Play/Pause, Next) */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous track"
                    title="Previous track"
                    className={`flex h-6 w-7 sm:h-7 sm:w-8 items-center justify-center rounded-xs border border-[#8e6a2e] bg-gradient-to-b from-[#f0e5cf] to-[#c4b18e] text-stone-900 shadow-[0_2px_0_#593f17] transition-transform cursor-pointer hover:brightness-105 active:translate-y-[2px] active:shadow-none ${
                      pressedBtn === 'prev' ? 'translate-y-[2px] shadow-none' : ''
                    }`}
                  >
                    <SkipBack className="h-3 w-3 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={handlePlayButton}
                    aria-label={activelyPlaying ? 'Pause' : 'Play'}
                    title={activelyPlaying ? 'Pause' : 'Play'}
                    className={`flex h-6 w-7 sm:h-7 sm:w-8 items-center justify-center rounded-xs border border-[#8e6a2e] bg-gradient-to-b from-[#f7d894] to-[#c99540] text-stone-950 shadow-[0_2px_0_#593f17] transition-transform cursor-pointer hover:brightness-105 active:translate-y-[2px] active:shadow-none ${
                      pressedBtn === 'play' ? 'translate-y-[2px] shadow-none' : ''
                    }`}
                  >
                    {activelyPlaying ? (
                      <Pause className="h-3 w-3 fill-current" />
                    ) : (
                      <Play className="h-3 w-3 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next track"
                    title="Next track"
                    className={`flex h-6 w-7 sm:h-7 sm:w-8 items-center justify-center rounded-xs border border-[#8e6a2e] bg-gradient-to-b from-[#f0e5cf] to-[#c4b18e] text-stone-900 shadow-[0_2px_0_#593f17] transition-transform cursor-pointer hover:brightness-105 active:translate-y-[2px] active:shadow-none ${
                      pressedBtn === 'next' ? 'translate-y-[2px] shadow-none' : ''
                    }`}
                  >
                    <SkipForward className="h-3 w-3 fill-current" />
                  </button>
                </div>

                {/* Rotating Volume Knob (Drag & Arrow Keys) */}
                <div className="flex flex-col items-center">
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Radio volume"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(volume * 100)}
                    title={`Volume: ${Math.round(volume * 100)}% (Drag or use Arrow keys)`}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={handleKnobPointerDown}
                    onKeyDown={handleKnobKeyDown}
                    style={{ transform: `rotate(${knobAngle}deg)` }}
                    className="relative h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 border-[#c99e52] bg-gradient-to-br from-[#52463a] via-[#342c24] to-[#1d1712] shadow-[0_3px_6px_rgba(0,0,0,0.6)] cursor-ns-resize focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {/* Brass Pointer Notch */}
                    <span className="absolute left-1/2 top-1 h-2 w-[2px] -translate-x-1/2 rounded-full bg-amber-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two Small Brass/Wooden Feet under the Radio */}
          <div className="relative z-20 flex justify-between px-4">
            <div className="h-1.5 w-4 rounded-b-sm border-x border-b border-[#5b3d17] bg-gradient-to-b from-[#cfa255] to-[#7c5620] shadow-xs" />
            <div className="h-1.5 w-4 rounded-b-sm border-x border-b border-[#5b3d17] bg-gradient-to-b from-[#cfa255] to-[#7c5620] shadow-xs" />
          </div>

          {/* Thin Dark Contact Shadow where the feet touch the shelf */}
          <div className="pointer-events-none relative z-10 -mt-[2px] flex justify-between px-3">
            <div className="h-[3px] w-7 rounded-full bg-black/85 blur-[1.5px]" />
            <div className="h-[3px] w-7 rounded-full bg-black/85 blur-[1.5px]" />
          </div>
          <div className="pointer-events-none relative z-10 mx-auto -mt-[2px] h-[3px] w-[88%] rounded-full bg-black/45 blur-[2px]" />
        </div>

        {/* Single Floating Wooden Shelf with Visible Top Surface + Front Edge + Two Brackets */}
        <div className="relative z-10 -mt-[5px] w-full">
          {/* Shelf Top Surface (slight perspective, warm right-side lamp highlight) */}
          <div
            className="h-3.5 w-full border-t border-[#d8b083]/60"
            style={{
              clipPath: 'polygon(3.5% 0%, 96.5% 0%, 100% 100%, 0% 100%)',
              background:
                'linear-gradient(95deg, #6e4427 0%, #8d5834 55%, #ab6d42 100%)',
            }}
          />

          {/* Shelf Front Edge */}
          <div
            className="relative h-3 w-full rounded-b-[2px] border-t border-[#c49263]/40 border-b border-[#2b160a] shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            style={{
              background:
                'linear-gradient(95deg, #4b2b17 0%, #633a20 55%, #7a4928 100%)',
            }}
          />

          {/* Soft Wall Shadow below Shelf (down-left) */}
          <div className="pointer-events-none absolute top-6 -left-2 right-2 h-4 rounded-full bg-black/40 blur-[6px] -z-10" />

          {/* Two Wooden Brackets Underneath */}
          <div className="relative z-0 flex justify-between px-7 sm:px-8">
            {[0, 1].map((idx) => (
              <div key={idx} className="relative">
                <div
                  className="h-5 w-4 border-l border-b border-[#291509] shadow-[-3px_4px_6px_rgba(0,0,0,0.45)]"
                  style={{
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 25%, 28% 100%, 0% 100%)',
                    background:
                      'linear-gradient(135deg, #5e371e 0%, #3d2211 100%)',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
