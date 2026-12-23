import React, { useCallback, useEffect, useRef, useState } from 'react';
import { playCradleTick } from '../utils/roomSound';

const NUM_BALLS = 5;
const BALL_R = 11;
const STRING_LEN = 62;
const PIVOT_Y = 20;
const BASE_CENTER_X = 80;
const MAX_ANGLE = 0.62; // ~35 deg

export const NewtonsCradle: React.FC = () => {
  const [angles, setAngles] = useState<number[]>([0, 0, 0, 0, 0]);
  const simRef = useRef<{
    active: boolean;
    side: 'left' | 'right';
    theta: number; // positive outward angle on active side
    omega: number;
    dragging: boolean;
    dragStartX: number;
  }>({
    active: false,
    side: 'left',
    theta: 0,
    omega: 0,
    dragging: false,
    dragStartX: 0,
  });
  const rafRef = useRef<number>(0);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const startPhysicsLoop = useCallback(() => {
    stopLoop();
    let lastTime = performance.now();

    const step = (now: number) => {
      if (document.visibilityState === 'hidden') {
        lastTime = now;
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;

      if (!sim.active || sim.dragging) {
        rafRef.current = 0;
        return;
      }

      // Simple harmonic pendulum gravity: alpha = -(g / L) * sin(theta)
      const gOverL = 22;
      const alpha = -gOverL * Math.sin(sim.theta);
      sim.omega += alpha * dt;
      sim.theta += sim.omega * dt;

      // Elastic collision at bottom (theta crosses 0 going inward)
      if (sim.theta <= 0) {
        const impactSpeed = Math.abs(sim.omega);
        sim.theta = Math.abs(sim.theta) * 0.96;
        sim.omega = impactSpeed * 0.955; // gradual damping
        sim.side = sim.side === 'left' ? 'right' : 'left';

        if (impactSpeed > 0.14) {
          playCradleTick(Math.min(1, impactSpeed / 2.6));
        }

        if (impactSpeed < 0.11 && sim.theta < 0.015) {
          sim.active = false;
          sim.theta = 0;
          sim.omega = 0;
          setAngles([0, 0, 0, 0, 0]);
          rafRef.current = 0;
          return;
        }
      }

      const nextAngles = [0, 0, 0, 0, 0];
      if (sim.side === 'left') {
        nextAngles[0] = -sim.theta;
      } else {
        nextAngles[4] = sim.theta;
      }
      setAngles(nextAngles);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [stopLoop]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else if (simRef.current.active && !simRef.current.dragging) {
        startPhysicsLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stopLoop();
    };
  }, [startPhysicsLoop, stopLoop]);

  const triggerSwing = (side: 'left' | 'right', initialAngle = 0.52) => {
    const sim = simRef.current;
    sim.side = side;
    sim.theta = Math.max(0.25, Math.min(MAX_ANGLE, initialAngle));
    sim.omega = 0;
    sim.active = true;
    sim.dragging = false;
    setAngles(side === 'left' ? [-sim.theta, 0, 0, 0, 0] : [0, 0, 0, 0, sim.theta]);
    startPhysicsLoop();
  };

  return (
    <div
      title="Newton's Cradle — click or drag an end ball"
      className="relative flex flex-col items-center select-none"
    >
      <svg
        width="160"
        height="118"
        viewBox="0 0 160 118"
        className="overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id="cradle-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f3320" />
            <stop offset="50%" stopColor="#352013" />
            <stop offset="100%" stopColor="#21130b" />
          </linearGradient>
          <linearGradient id="cradle-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="45%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <radialGradient id="steel-ball" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#cbd5e1" />
            <stop offset="75%" stopColor="#475569" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>

        {/* Dark Wood Base */}
        <rect x="16" y="98" width="128" height="14" rx="3" fill="url(#cradle-wood)" stroke="#1b0f07" strokeWidth="1" />
        <rect x="20" y="99" width="120" height="2" rx="1" fill="rgba(255,220,170,0.18)" />

        {/* Back & Front Brushed Steel Frame Arch */}
        <path
          d="M 26 98 L 26 22 Q 26 16 32 16 L 128 16 Q 134 16 134 22 L 134 98"
          fill="none"
          stroke="url(#cradle-chrome)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* 5 Strings & Shiny Steel Balls */}
        {Array.from({ length: NUM_BALLS }, (_, i) => {
          const anchorX = BASE_CENTER_X + (i - 2) * (BALL_R * 2);
          const angle = angles[i];
          const ballX = anchorX + Math.sin(angle) * STRING_LEN;
          const ballY = PIVOT_Y + Math.cos(angle) * STRING_LEN;
          const isEnd = i === 0 || i === 4;

          return (
            <g
              key={i}
              onPointerDown={(e) => {
                if (!isEnd) {
                  triggerSwing('left', 0.48);
                  return;
                }
                e.currentTarget.setPointerCapture(e.pointerId);
                simRef.current.dragging = true;
                simRef.current.dragStartX = e.clientX;
                simRef.current.side = i === 0 ? 'left' : 'right';
                stopLoop();
              }}
              onPointerMove={(e) => {
                const sim = simRef.current;
                if (!sim.dragging) return;
                const dx = e.clientX - sim.dragStartX;
                const angleVal =
                  sim.side === 'left'
                    ? Math.max(0.08, Math.min(MAX_ANGLE, -dx / 55))
                    : Math.max(0.08, Math.min(MAX_ANGLE, dx / 55));
                sim.theta = angleVal;
                setAngles(
                  sim.side === 'left'
                    ? [-angleVal, 0, 0, 0, 0]
                    : [0, 0, 0, 0, angleVal]
                );
              }}
              onPointerUp={() => {
                const sim = simRef.current;
                if (!sim.dragging) return;
                sim.dragging = false;
                triggerSwing(sim.side, sim.theta > 0.15 ? sim.theta : 0.5);
              }}
              className="cursor-pointer"
            >
              <line
                x1={anchorX}
                y1={PIVOT_Y}
                x2={ballX}
                y2={ballY}
                stroke="rgba(226,232,240,0.72)"
                strokeWidth="1.1"
              />
              <circle
                cx={ballX}
                cy={ballY}
                r={BALL_R}
                fill="url(#steel-ball)"
                stroke="#0f172a"
                strokeWidth="0.6"
              />
              {/* Specular reflection dot */}
              <circle
                cx={ballX - 3.5}
                cy={ballY - 3.5}
                r="2.4"
                fill="rgba(255,255,255,0.85)"
              />
            </g>
          );
        })}
      </svg>

      {/* Contact Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-2 h-[10px] w-[132px] rounded-full bg-black/65 blur-[3px]"
      />
    </div>
  );
};
