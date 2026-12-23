import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LiveWeatherState, WeatherCondition } from '../hooks/useLiveWeather';

export type SceneryTimeMode = 'day' | 'sunset' | 'night';

export interface WindowTestMode {
  time: SceneryTimeMode;
  condition: WeatherCondition;
  label: string;
}

interface LiveWindowProps {
  weather: LiveWeatherState;
  testOverride?: WindowTestMode | null;
}

export const LiveWindow: React.FC<LiveWindowProps> = ({
  weather,
  testOverride,
}) => {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const activeTime: SceneryTimeMode = useMemo(() => {
    if (testOverride) return testOverride.time;
    if (weather.timeOfDay === 'night') return 'night';
    if (weather.timeOfDay === 'sunset' || weather.timeOfDay === 'dawn') return 'sunset';
    return 'day';
  }, [testOverride, weather.timeOfDay]);

  const activeCondition: WeatherCondition = testOverride
    ? testOverride.condition
    : weather.condition;

  const isCloudy = activeCondition === 'cloudy' || activeCondition === 'rain' || activeCondition === 'storm';
  const isRainy = activeCondition === 'rain' || activeCondition === 'storm';
  const isFoggy = activeCondition === 'fog';
  const isSnowy = activeCondition === 'snow';

  // Canvas 1: Night stars, glowing moon, rare shooting star; Daytime distant bird flock
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const w = (canvas.width = 420);
    const h = (canvas.height = 420);

    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random() * w,
      y: Math.random() * (h * 0.36),
      r: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));

    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShootTime = performance.now() + 5000 + Math.random() * 7000;

    let birdFlock: { x: number; y: number; vx: number; count: number } | null = null;
    let nextBirdTime = performance.now() + 2500 + Math.random() * 5000;

    const render = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      if (activeTime === 'night' && !isFoggy) {
        // Soft glowing moon (upper right sky)
        const mx = w * 0.72;
        const my = h * 0.14;
        const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 42);
        halo.addColorStop(0, 'rgba(235, 244, 255, 0.85)');
        halo.addColorStop(0.28, 'rgba(195, 218, 255, 0.35)');
        halo.addColorStop(1, 'rgba(150, 185, 245, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, 42, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(248, 251, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(mx, my, 10, 0, Math.PI * 2);
        ctx.fill();

        // Twinkling random stars
        for (const s of stars) {
          const alpha = reducedMotion
            ? 0.65
            : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 * s.speed * 40 + s.phase));
          ctx.fillStyle = `rgba(235, 245, 255, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rare shooting star
        if (!reducedMotion) {
          if (!shootingStar && now > nextShootTime) {
            shootingStar = {
              x: w * (0.2 + Math.random() * 0.35),
              y: h * (0.05 + Math.random() * 0.1),
              vx: 5.5,
              vy: 2.3,
              life: 1,
            };
            nextShootTime = now + 9000 + Math.random() * 11000;
          }
          if (shootingStar) {
            const grad = ctx.createLinearGradient(
              shootingStar.x,
              shootingStar.y,
              shootingStar.x - shootingStar.vx * 8,
              shootingStar.y - shootingStar.vy * 8
            );
            grad.addColorStop(0, `rgba(255,255,255,${shootingStar.life})`);
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(shootingStar.x - shootingStar.vx * 8, shootingStar.y - shootingStar.vy * 8);
            ctx.stroke();

            shootingStar.x += shootingStar.vx;
            shootingStar.y += shootingStar.vy;
            shootingStar.life -= 0.035;
            if (shootingStar.life <= 0) shootingStar = null;
          }
        }
      }

      // Daytime occasional small flock of distant birds
      if (activeTime === 'day' && !isRainy && !isFoggy && !reducedMotion) {
        if (!birdFlock && now > nextBirdTime) {
          birdFlock = {
            x: -30,
            y: h * (0.14 + Math.random() * 0.1),
            vx: 0.55,
            count: 5,
          };
          nextBirdTime = now + 11000 + Math.random() * 9000;
        }
        if (birdFlock) {
          ctx.strokeStyle = 'rgba(35, 45, 58, 0.7)';
          ctx.lineWidth = 1.1;
          for (let i = 0; i < birdFlock.count; i++) {
            const bx = birdFlock.x - i * 11 + (i % 2) * 3;
            const by = birdFlock.y + Math.sin(i * 1.4) * 6;
            const flap = Math.sin(now * 0.012 + i) * 2.2;
            ctx.beginPath();
            ctx.moveTo(bx - 3.5, by - flap);
            ctx.quadraticCurveTo(bx - 1.5, by - 2, bx, by);
            ctx.quadraticCurveTo(bx + 1.5, by - 2, bx + 3.5, by - flap);
            ctx.stroke();
          }
          birdFlock.x += birdFlock.vx;
          if (birdFlock.x > w + 70) birdFlock = null;
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [activeTime, isFoggy, isRainy, reducedMotion]);

  // Canvas 2: Weather effects (Rain streaks + glass droplets, Fog haze, Snowflakes)
  useEffect(() => {
    const canvas = weatherCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const w = (canvas.width = 420);
    const h = (canvas.height = 420);

    const farRain = Array.from({ length: 45 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 8 + Math.random() * 6,
      speed: 7 + Math.random() * 3,
    }));
    const nearRain = Array.from({ length: 35 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 14 + Math.random() * 10,
      speed: 11 + Math.random() * 4,
    }));
    const glassDrops = Array.from({ length: 18 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.3 + Math.random() * 1.4,
      speed: 0.25 + Math.random() * 0.55,
      wobble: Math.random() * Math.PI * 2,
    }));
    const snowFlakes = Array.from({ length: 55 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.0 + Math.random() * 2.4,
      vy: 0.65 + Math.random() * 1.35,
      vx: -0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      if (isRainy) {
        ctx.strokeStyle = 'rgba(205, 225, 245, 0.28)';
        ctx.lineWidth = 0.8;
        for (const r of farRain) {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 1.5, r.y + r.len);
          ctx.stroke();
          if (!reducedMotion) {
            r.y += r.speed;
            r.x -= 0.7;
            if (r.y > h) { r.y = -r.len; r.x = Math.random() * (w + 30); }
          }
        }

        ctx.strokeStyle = 'rgba(220, 236, 255, 0.48)';
        ctx.lineWidth = 1.2;
        for (const r of nearRain) {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 2.4, r.y + r.len);
          ctx.stroke();
          if (!reducedMotion) {
            r.y += r.speed;
            r.x -= 1.1;
            if (r.y > h) { r.y = -r.len; r.x = Math.random() * (w + 30); }
          }
        }

        // Droplets running down the glass pane
        for (const d of glassDrops) {
          ctx.fillStyle = 'rgba(235, 245, 255, 0.55)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(235, 245, 255, 0.18)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x, d.y - 10);
          ctx.stroke();
          if (!reducedMotion) {
            d.y += d.speed;
            d.x += Math.sin(now * 0.004 + d.wobble) * 0.14;
            if (d.y > h + 10) { d.y = -10; d.x = Math.random() * w; }
          }
        }
      }

      if (isSnowy) {
        for (const f of snowFlakes) {
          ctx.fillStyle = `rgba(255, 255, 255, ${0.55 + (f.r / 3.4) * 0.4})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          if (!reducedMotion) {
            f.y += f.vy;
            f.x += f.vx + Math.sin(now * 0.0015 + f.phase) * 0.35;
            if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
            if (f.x > w + 5) f.x = -5;
            if (f.x < -5) f.x = w + 5;
          }
        }
      }

      if (!reducedMotion && (isRainy || isSnowy)) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isRainy, isSnowy, reducedMotion]);

  const modes: SceneryTimeMode[] = ['day', 'sunset', 'night'];

  return (
    <div className="relative select-none w-[518px] h-[518px]">
      {/* Outdoor Scenery Viewport (Strictly behind window-frame.png) */}
      <div className="absolute inset-[10%] bottom-[13%] overflow-hidden bg-slate-900">
        {/* Layer 1: Sky (crossfaded WebPs) */}
        {modes.map((m) => (
          <img
            key={`sky-${m}`}
            src={`/assets/window/${m}-sky.webp`}
            alt=""
            draggable={false}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              activeTime === m ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Layer 1b: Celestial (Stars/Moon/Shooting Star) & Daytime Bird Flock */}
        <canvas
          ref={skyCanvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Layer 2: Drifting Transparent Clouds */}
        <img
          src="/assets/window/clouds.webp"
          alt=""
          draggable={false}
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -2px), calc(var(--py, 0) * -1px), 0)',
            willChange: 'transform',
          }}
          className={`animate-cloud-slow pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            activeTime === 'night' && !isCloudy
              ? 'opacity-20'
              : isCloudy
              ? 'opacity-95 brightness-90'
              : 'opacity-85'
          }`}
        />

        {/* Layer 3: Far Misty Mountain Hills (0.35x parallax) */}
        {modes.map((m) => (
          <img
            key={`hills-${m}`}
            src={`/assets/window/${m}-far-hills.webp`}
            alt=""
            draggable={false}
            style={{
              transform:
                'translate3d(calc(var(--px, 0) * -3.5px), calc(var(--py, 0) * -2px), 0) scale(1.03)',
              willChange: 'transform',
            }}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              activeTime === m ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Slow Moving Valley Mist */}
        <div
          className={`animate-mist pointer-events-none absolute inset-x-0 top-[34%] h-[28%] bg-gradient-to-b from-transparent via-white/25 to-transparent blur-md transition-opacity duration-1000 ${
            isFoggy ? 'opacity-80' : 'opacity-35'
          }`}
        />

        {/* Layer 4: Middle Pine Forest & Wooden Cabin (0.65x parallax) */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -6px), calc(var(--py, 0) * -3.5px), 0) scale(1.04)',
            willChange: 'transform',
          }}
          className="pointer-events-none absolute inset-0"
        >
          {modes.map((m) => (
            <img
              key={`mid-${m}`}
              src={`/assets/window/${m}-midground.webp`}
              alt=""
              draggable={false}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                activeTime === m ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}

          {/* Thin Chimney Smoke rising from Cabin Stone Chimney */}
          <div className="absolute left-[65%] top-[61%] flex flex-col items-center">
            <span className="animate-chimney-smoke h-3 w-3 rounded-full bg-slate-200/40 blur-[3px]" />
            <span
              className="animate-chimney-smoke h-4 w-4 rounded-full bg-slate-200/30 blur-[4px]"
              style={{ animationDelay: '1.8s' }}
            />
            <span
              className="animate-chimney-smoke h-3.5 w-3.5 rounded-full bg-slate-200/25 blur-[4px]"
              style={{ animationDelay: '3.6s' }}
            />
          </div>

          {/* Flickering Warm Cabin Window Glow in Sunset / Night */}
          {(activeTime === 'sunset' || activeTime === 'night') && (
            <div className="animate-cabin-flicker absolute left-[57%] top-[76%] h-[8%] w-[16%] rounded-full bg-amber-400/35 blur-md mix-blend-screen" />
          )}
        </div>

        {/* Layer 5: Foreground Out-of-Focus Pine Branches swaying gently & irregularly (0.95x parallax) */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px, 0) * -8.5px), calc(var(--py, 0) * -5px), 0) scale(1.05)',
            willChange: 'transform',
          }}
          className="pointer-events-none absolute inset-0"
        >
          {modes.map((m) => (
            <React.Fragment key={`near-${m}`}>
              <img
                src={`/assets/window/${m}-near-left.webp`}
                alt=""
                draggable={false}
                className={`animate-branch-left absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  activeTime === m ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={`/assets/window/${m}-near-right.webp`}
                alt=""
                draggable={false}
                className={`animate-branch-right absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  activeTime === m ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Cloudy Dimmer Light Overlay */}
        {isCloudy && (
          <div className="pointer-events-none absolute inset-0 bg-slate-900/22 transition-opacity duration-1000" />
        )}

        {/* Fog Thick Moving Haze */}
        {isFoggy && (
          <div className="animate-mist pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-200/55 via-slate-100/45 to-slate-200/35 backdrop-blur-[1.5px]" />
        )}

        {/* Weather Canvas (Rain streaks + glass droplets, Snowflakes) */}
        <canvas
          ref={weatherCanvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Glass Layer: Faint Reflection, Corner Frost & Inner Frame Shadow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 24px rgba(0, 0, 0, 0.58)',
            background: `
              linear-gradient(128deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.03) 34%, transparent 35%),
              radial-gradient(circle at 0% 0%, rgba(235,248,255,0.22) 0%, transparent 22%),
              radial-gradient(circle at 100% 0%, rgba(235,248,255,0.22) 0%, transparent 22%),
              radial-gradient(circle at 0% 100%, rgba(235,248,255,0.18) 0%, transparent 20%),
              radial-gradient(circle at 100% 100%, rgba(235,248,255,0.18) 0%, transparent 20%)
            `,
          }}
        />
      </div>

      {/* Stationary Window Frame PNG (no parallax on the frame itself) */}
      <img
        src="/assets/room/window-frame.png"
        alt="Rustic 4-pane window frame"
        draggable={false}
        className="pointer-events-none relative z-10 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.42)]"
      />

      {/* Mug on Sill: Cleaned Handle WebP + Contact Shadow + Soft Steam */}
      <div className="pointer-events-none absolute right-[13%] bottom-[8.5%] z-20 flex flex-col items-center">
        <div className="flex gap-1 -mb-1.5">
          <span className="animate-steam h-3.5 w-1 rounded-full bg-white/65 blur-[1.5px]" />
          <span
            className="animate-steam h-4 w-1 rounded-full bg-white/50 blur-[1.5px]"
            style={{ animationDelay: '1.1s' }}
          />
        </div>
        <img
          src="/assets/room/mug.webp"
          alt="Red mug on window sill"
          draggable={false}
          className="h-10 sm:h-12 md:h-13 w-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]"
        />
        <div className="-mt-1 h-1.5 w-9 rounded-full bg-black/55 blur-[2px]" />
      </div>
    </div>
  );
};
