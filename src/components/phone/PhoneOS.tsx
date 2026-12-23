import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Calculator,
  CheckSquare,
  ChevronUp,
  Gamepad2,
  Images,
  Phone,
  Signal,
  StickyNote,
  Wifi,
} from 'lucide-react';
import { PHONE_CONFIG } from '../../data/phoneConfig';
import { GithubIcon, InstagramIcon, LinkedinIcon } from '../BrandIcons';
import { PhoneCallApp } from './apps/PhoneCallApp';
import { PhoneGame2048 } from './apps/PhoneGame2048';
import {
  PhoneCalculatorApp,
  PhoneNotesApp,
  PhoneTodoApp,
} from './apps/PhoneProductivityApps';
import {
  PhoneGitHubApp,
  PhoneInstagramApp,
  PhoneLinkedInApp,
} from './apps/SocialApps';
import { PhoneAlbumApp } from './apps/PhoneAlbumApp';

export type PhoneAppId =
  | 'instagram'
  | 'github'
  | 'linkedin'
  | 'phone'
  | 'album'
  | 'game2048'
  | 'notes'
  | 'todo'
  | 'calculator';

interface AppDef {
  id: PhoneAppId;
  name: string;
  bg: string;
  icon: React.ReactNode;
}

const ALL_APPS: AppDef[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    bg: 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white',
    icon: <InstagramIcon className="h-6 w-6" />,
  },
  {
    id: 'github',
    name: 'GitHub',
    bg: 'bg-gradient-to-b from-slate-800 to-slate-950 text-white border border-white/15',
    icon: <GithubIcon className="h-6 w-6" />,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    bg: 'bg-[#0a66c2] text-white',
    icon: <LinkedinIcon className="h-6 w-6" />,
  },
  {
    id: 'phone',
    name: 'Phone',
    bg: 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white',
    icon: <Phone className="h-6 w-6" />,
  },
  {
    id: 'game2048',
    name: '2048',
    bg: 'bg-gradient-to-br from-amber-400 to-orange-600 text-white',
    icon: <Gamepad2 className="h-6 w-6" />,
  },
  {
    id: 'notes',
    name: 'Notes',
    bg: 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900',
    icon: <StickyNote className="h-6 w-6" />,
  },
  {
    id: 'todo',
    name: 'To-Do',
    bg: 'bg-gradient-to-b from-sky-400 to-blue-600 text-white',
    icon: <CheckSquare className="h-6 w-6" />,
  },
  {
    id: 'album',
    name: 'Album',
    bg: 'bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-indigo-500 text-white',
    icon: <Images className="h-6 w-6" />,
  },
  {
    id: 'calculator',
    name: 'Calc',
    bg: 'bg-gradient-to-b from-neutral-700 to-neutral-900 text-amber-400 border border-white/15',
    icon: <Calculator className="h-6 w-6" />,
  },
];

const DOCK_IDS: PhoneAppId[] = ['phone', 'notes', 'github', 'instagram'];

export const PhoneOS: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [activeApp, setActiveApp] = useState<PhoneAppId | null>(null);
  const [appClosing, setAppClosing] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const swipeStartYRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateStr = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const openApp = (id: PhoneAppId) => {
    setAppClosing(false);
    setActiveApp(id);
  };

  const closeAppToHome = () => {
    if (!activeApp || appClosing) return;
    setAppClosing(true);
    window.setTimeout(() => {
      setActiveApp(null);
      setAppClosing(false);
    }, 180);
  };

  const renderAppBody = (id: PhoneAppId) => {
    switch (id) {
      case 'instagram':
        return <PhoneInstagramApp />;
      case 'github':
        return <PhoneGitHubApp />;
      case 'linkedin':
        return <PhoneLinkedInApp />;
      case 'phone':
        return <PhoneCallApp />;
      case 'album':
        return <PhoneAlbumApp />;
      case 'game2048':
        return <PhoneGame2048 />;
      case 'notes':
        return <PhoneNotesApp />;
      case 'todo':
        return <PhoneTodoApp />;
      case 'calculator':
        return <PhoneCalculatorApp />;
    }
  };

  const isDarkStatusBar =
    !unlocked ||
    activeApp === null ||
    activeApp === 'github' ||
    activeApp === 'phone' ||
    activeApp === 'calculator';

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[32px] bg-slate-950 font-sans text-white select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.55) 0%, transparent 50%), radial-gradient(circle at 85% 80%, rgba(236,72,153,0.45) 0%, transparent 52%), linear-gradient(165deg, #0f172a 0%, #1e1b4b 55%, #090d16 100%)',
      }}
    >
      {/* Status Bar (sits cleanly around the Dynamic Island cutout) */}
      <div
        className={`relative z-30 flex h-[32px] shrink-0 items-center justify-between px-4 pt-2 text-[10px] font-semibold ${
          isDarkStatusBar ? 'text-white' : 'text-slate-900'
        }`}
      >
        <span className="tabular-nums">{timeStr}</span>
        <div className="flex items-center gap-1">
          <Signal className="h-3 w-3" />
          <Wifi className="h-3 w-3" />
          <BatteryCharging className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative flex-1 overflow-hidden">
        {/* 1. LOCK SCREEN */}
        {!unlocked && (
          <div
            onPointerDown={(e) => {
              swipeStartYRef.current = e.clientY;
            }}
            onPointerUp={(e) => {
              const startY = swipeStartYRef.current;
              swipeStartYRef.current = null;
              if (startY !== null && startY - e.clientY > 28) {
                setUnlocked(true);
              }
            }}
            onClick={() => setUnlocked(true)}
            className="flex h-full flex-col justify-between px-4 pt-5 pb-3 cursor-pointer"
          >
            <div className="text-center">
              <p className="text-[11px] font-medium text-indigo-100/85">
                {dateStr}
              </p>
              <p className="mt-0.5 text-[42px] font-bold leading-none tracking-tight tabular-nums text-white drop-shadow">
                {timeStr}
              </p>
            </div>

            {/* Lock Screen Notifications */}
            <div className="space-y-2">
              <div className="rounded-2xl border border-white/15 bg-white/12 p-2.5 backdrop-blur-md shadow-lg">
                <div className="flex items-center justify-between text-[9.5px] text-indigo-200">
                  <span className="font-semibold">Phone • {PHONE_CONFIG.ownerName}</span>
                  <span>now</span>
                </div>
                <p className="mt-0.5 text-[11px] text-white/95">
                  Tap Phone app to ring Swastik or leave a message
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/12 p-2.5 backdrop-blur-md shadow-lg">
                <div className="flex items-center justify-between text-[9.5px] text-pink-200">
                  <span className="font-semibold">GitHub • Live</span>
                  <span>2m</span>
                </div>
                <p className="mt-0.5 text-[11px] text-white/95">
                  Explore live repos, 2048, Notes &amp; To-Do inside
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1 pb-1 text-white/80">
              <ChevronUp className="h-4 w-4 animate-bounce" />
              <span className="text-[10px] font-medium tracking-wide">
                Swipe up or click to unlock
              </span>
              <div className="mt-1 h-1 w-24 rounded-full bg-white/75" />
            </div>
          </div>
        )}

        {/* 2. HOME SCREEN */}
        {unlocked && (
          <div className="flex h-full flex-col justify-between px-3.5 pt-3 pb-2">
            {/* App Grid */}
            <div className="grid grid-cols-4 gap-x-2 gap-y-3.5">
              {ALL_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="group flex flex-col items-center gap-1 cursor-pointer"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg transition-transform duration-150 group-hover:scale-105 group-active:scale-95 ${app.bg}`}
                  >
                    {app.icon}
                  </div>
                  <span className="truncate text-[9.5px] font-medium text-white/90 drop-shadow">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>

            {/* Bottom Glass Dock + Home Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-around rounded-2xl border border-white/15 bg-white/15 px-2 py-2 backdrop-blur-md shadow-xl">
                {DOCK_IDS.map((id) => {
                  const app = ALL_APPS.find((a) => a.id === id)!;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      aria-label={app.name}
                      onClick={() => openApp(app.id)}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shadow transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer ${app.bg}`}
                    >
                      {app.icon}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pb-0.5">
                <button
                  type="button"
                  aria-label="Lock screen"
                  title="Lock phone"
                  onClick={() => setUnlocked(false)}
                  className="h-1 w-24 rounded-full bg-white/75 transition hover:bg-white cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. OPEN APP WINDOW (smooth scale/opacity open & close) */}
        {unlocked && activeApp && (
          <div
            style={{
              transform: appClosing ? 'scale(0.88)' : 'scale(1)',
              opacity: appClosing ? 0 : 1,
              transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
            }}
            className="absolute inset-0 z-20 flex flex-col overflow-hidden bg-slate-950"
          >
            <div className="flex-1 overflow-hidden">{renderAppBody(activeApp)}</div>

            {/* Bottom Home Bar */}
            <div className="flex h-[22px] shrink-0 items-center justify-center bg-black/90">
              <button
                type="button"
                aria-label="Home bar"
                title="Close app (Home)"
                onClick={closeAppToHome}
                className="h-1 w-24 rounded-full bg-white/80 transition hover:bg-white cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
