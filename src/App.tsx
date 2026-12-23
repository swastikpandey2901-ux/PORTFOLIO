import { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { useLiveWeather } from './hooks/useLiveWeather';
import { LiveWindow } from './components/LiveWindow';
import { WallDecor } from './components/WallDecor';
import { VintageRadioShelf } from './components/VintageRadioShelf';
import { MonitorOS } from './components/MonitorOS';
import { MonitorZoomOverlay } from './components/os/MonitorZoomOverlay';
import { BookshelfAndPens } from './components/BookshelfAndPens';
import { PhoneStandAndHand } from './components/PhoneStandAndHand';
import { TableLamp } from './components/TableLamp';
import { RoomLightSwitch } from './components/RoomLightSwitch';
import { FlipClock } from './components/FlipClock';
import { DeskRobot } from './components/DeskRobot';
import { DeskPlant } from './components/DeskPlant';
import { NewtonsCradle } from './components/NewtonsCradle';
import { TrophyShelf } from './components/TrophyShelf';

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

const LAMP_STORAGE_KEY = 'sp_room_lamp_on';
const LIGHTS_STORAGE_KEY = 'sp_room_lights_on';

function readBoolStorage(key: string, fallback: boolean): boolean {
  try {
    const val = localStorage.getItem(key);
    return val === null ? fallback : val === '1';
  } catch {
    return fallback;
  }
}

export function App() {
  const { weather } = useLiveWeather();
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [booksOpen, setBooksOpen] = useState(false);
  const [monitorZoomed, setMonitorZoomed] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  const [lampOn, setLampOn] = useState(() => readBoolStorage(LAMP_STORAGE_KEY, true));
  const [roomLightsOn, setRoomLightsOn] = useState(() =>
    readBoolStorage(LIGHTS_STORAGE_KEY, true)
  );

  const [stageScale, setStageScale] = useState(() =>
    typeof window !== 'undefined'
      ? Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT)
      : 1
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const monitorScreenRef = useRef<HTMLDivElement | null>(null);

  const toggleLamp = () => {
    setLampOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LAMP_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleRoomLights = () => {
    setRoomLightsOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LIGHTS_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleOpenCertificatesInPC = () => {
    setMonitorZoomed(true);
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('sp-os-open-app', { detail: 'certificates' }));
    }, 350);
  };

  // Fit 1920x1080 stage inside viewport using "contain" scaling (no scrollbars)
  useEffect(() => {
    const updateScale = () => {
      const next = Math.min(
        window.innerWidth / STAGE_WIDTH,
        window.innerHeight / STAGE_HEIGHT
      );
      setStageScale(next);
    };
    updateScale();
    window.addEventListener('resize', updateScale, { passive: true });
    window.addEventListener('orientationchange', updateScale, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
    };
  }, []);

  // Smooth rAF lerp parallax (zero React re-renders; stops when idle; off on touch/reduced-motion)
  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const stageEl = stageRef.current;
    if (!stageEl) return;

    if (isTouch || prefersReduced) {
      stageEl.style.setProperty('--px', '0');
      stageEl.style.setProperty('--py', '0');
      return;
    }

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;

    const step = () => {
      const dx = target.x - current.x;
      const dy = target.y - current.y;

      if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) {
        current.x = target.x;
        current.y = target.y;
        stageEl.style.setProperty('--px', current.x.toFixed(4));
        stageEl.style.setProperty('--py', current.y.toFixed(4));
        rafId = 0;
        return;
      }

      current.x += dx * 0.08;
      current.y += dy * 0.08;
      stageEl.style.setProperty('--px', current.x.toFixed(4));
      stageEl.style.setProperty('--py', current.y.toFixed(4));
      rafId = requestAnimationFrame(step);
    };

    const onMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) {
        rafId = requestAnimationFrame(step);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-[#1a110b]">
      {/* Matching Dark Wood Backdrop filling any leftover viewport space */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-45"
        style={{
          backgroundImage: 'url(/assets/room/wall.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: roomLightsOn
            ? 'brightness(0.58) saturate(0.95)'
            : 'brightness(0.24) saturate(0.75)',
          transition: 'filter 400ms ease',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(12,7,4,0.72)_100%)]"
      />

      {/* Fixed 1920x1080 16:9 Stage scaled with contain */}
      <div
        ref={stageRef}
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${stageScale})`,
          transformOrigin: 'center center',
        }}
        className="relative z-10 shrink-0 overflow-hidden bg-[#24160d] shadow-[0_0_80px_rgba(0,0,0,0.65)]"
      >
        {/* Layer 0: Wood-Paneled Wall Background (subtle 4px rAF parallax) */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -4px), calc(var(--py, 0) * -3px), 0) scale(1.02)',
            willChange: 'transform',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src="/assets/room/wall.png"
            alt=""
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Warm Right-Side Table Lamp Ambient Wall & Desk Glow (fades 0.3s) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            opacity: lampOn ? 1 : 0,
            transition: 'opacity 300ms ease',
            background:
              'radial-gradient(circle at 87% 68%, rgba(255, 198, 110, 0.30) 0%, rgba(255, 170, 75, 0.12) 28%, transparent 56%)',
          }}
        />

        {/* Room Lights OFF: Dark-blue ambient overlay (dims walls & inactive surfaces smoothly) */}
        <div
          aria-hidden="true"
          style={{
            opacity: roomLightsOn ? 0 : 1,
            transition: 'opacity 420ms ease',
          }}
          className="pointer-events-none absolute inset-0 z-[24] bg-[#071026]/65"
        />

        {/* Layer 1: Upper Wall Objects (Top 60%: y = 0..648, 6px rAF parallax) */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -6px), calc(var(--py, 0) * -4px), 0)',
            willChange: 'transform',
          }}
          className="absolute inset-x-0 top-0 z-[26] h-[648px] pointer-events-none"
        >
          {/* Top-Left Polaroids & Top-Right Framed Portrait */}
          <div className="pointer-events-auto">
            <WallDecor />
          </div>

          {/* Center-Top Live Weather Window (real outside scene stays bright even when room lights are off) */}
          <div className="pointer-events-auto absolute left-[701px] top-[34px] z-20">
            <LiveWindow weather={weather} />
          </div>

          {/* Vintage Room Light Switch Plate beside Window */}
          <div className="pointer-events-auto absolute left-[1238px] top-[256px] z-30">
            <RoomLightSwitch
              roomLightsOn={roomLightsOn}
              onToggle={toggleRoomLights}
            />
          </div>

          {/* Left Floating Shelf with Vintage Radio */}
          <div className="pointer-events-auto absolute left-[76px] top-[350px] z-30 w-[280px]">
            <VintageRadioShelf />
          </div>

          {/* Trophy Shelf on Empty Wall Right of Window */}
          <div className="pointer-events-auto absolute left-[1295px] top-[375px] z-30">
            <TrophyShelf
              roomLightsOn={roomLightsOn}
              onOpenCertificates={handleOpenCertificatesInPC}
            />
          </div>
        </div>

        {/* Layer 2: Desk & Foreground Objects (Bottom 40%: y = 648..1080, 9px rAF parallax) */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -9px), calc(var(--py, 0) * -5px), 0)',
            willChange: 'transform',
          }}
          className="absolute inset-0 z-[28] pointer-events-none"
        >
          {/* Mahogany Desk Surface */}
          <div
            style={{
              filter: roomLightsOn
                ? 'brightness(1)'
                : lampOn
                ? 'brightness(0.62)'
                : 'brightness(0.45)',
              transition: 'filter 400ms ease',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[175px] w-[1920px]"
          >
            <img
              src="/assets/room/desk.png"
              alt="Mahogany wooden desk"
              draggable={false}
              className="h-full w-full object-cover object-top shadow-[0_-10px_28px_rgba(0,0,0,0.45)]"
            />
          </div>

          {/* Left: Books & Pen Cup */}
          <div className="pointer-events-auto absolute left-[95px] bottom-[110px] z-30">
            <BookshelfAndPens
              isOpen={booksOpen}
              onOpen={() => setBooksOpen(true)}
              onClose={() => setBooksOpen(false)}
            />
          </div>

          {/* Left-Center: Newton's Cradle */}
          <div className="pointer-events-auto absolute left-[355px] bottom-[106px] z-30">
            <NewtonsCradle />
          </div>

          {/* Left-Center: Retro Flip Clock */}
          <div className="pointer-events-auto absolute left-[535px] bottom-[110px] z-30">
            <FlipClock />
          </div>

          {/* Center: Monitor OS + Keyboard + Mouse */}
          <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-[60px] z-30">
            <MonitorOS
              weather={weather}
              onOpenBooks={() => setBooksOpen(true)}
              onOpenPhone={() => setPhoneOpen(true)}
              onZoomIn={() => setMonitorZoomed(true)}
              screenRef={monitorScreenRef}
            />
          </div>

          {/* Right: Phone on Stand */}
          <div className="pointer-events-auto absolute left-[1268px] bottom-[105px] z-30">
            <PhoneStandAndHand
              isOpen={phoneOpen}
              onOpen={() => setPhoneOpen(true)}
              onClose={() => setPhoneOpen(false)}
              onToggleRadio={() => {}}
            />
          </div>

          {/* Right: Friendly Desk Robot (in cat's old spot) */}
          <div className="pointer-events-auto absolute left-[1405px] bottom-[105px] z-30">
            <DeskRobot roomLightsOn={roomLightsOn} />
          </div>

          {/* Right: Potted Desk Plant */}
          <div className="pointer-events-auto absolute left-[1555px] bottom-[108px] z-30">
            <DeskPlant lampOn={lampOn} />
          </div>

          {/* Far Right: Classic Table Lamp */}
          <div className="pointer-events-auto absolute left-[1700px] bottom-[108px] z-30">
            <TableLamp lampOn={lampOn} onToggle={toggleLamp} />
          </div>
        </div>
      </div>

      {/* Small "?" Hint Button in Bottom-Right Corner */}
      <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2">
        {hintOpen && (
          <div className="w-64 rounded-xl border border-amber-200/20 bg-stone-950/90 p-3 text-xs text-amber-100/90 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-amber-200/15 pb-1.5">
              <span className="font-semibold text-amber-300">Interactive Room</span>
              <button
                type="button"
                aria-label="Close hint"
                onClick={() => setHintOpen(false)}
                className="rounded p-0.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 leading-relaxed text-stone-300">
              Click the Monitor, Phone, Radio, Books, Flip Clock, Newton&apos;s Cradle, Desk Robot, Plant, Table Lamp, Wall Light Switch, Trophy Shelf, Wall Frame, or Polaroids to explore.
            </p>
          </div>
        )}
        <button
          type="button"
          aria-label="Show interactive room hints"
          onClick={() => setHintOpen((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/20 bg-stone-950/80 text-amber-200 shadow-lg backdrop-blur transition hover:bg-stone-900 hover:text-amber-100 cursor-pointer"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>

      {/* Zoomed Monitor OS Overlay */}
      {monitorZoomed && (
        <MonitorZoomOverlay
          originRef={monitorScreenRef}
          onClose={() => setMonitorZoomed(false)}
        />
      )}
    </div>
  );
}

export default App;
