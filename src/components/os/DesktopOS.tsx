import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { OS_APPS, OS_APPS_BY_ID } from './apps';
import { OSWindow, type OSWindowState } from './OSWindow';
import {
  AccessoriesPixelIcon,
  GamesFolderPixelIcon,
  MyProjectsPixelIcon,
  NotepadPixelIcon,
  SettingsPixelIcon,
  SPLogoPixelIcon,
} from './pixelIcons';
import {
  playCrtPowerOff,
  playCrtPowerOn,
  playKeyDown,
  playKeyUp,
  playMouseClick,
  playSoftClick,
  playStartupChime,
  startMainsHum,
  stopMainsHum,
  updateMainsHumVolume,
} from '../../utils/osSound';
import {
  getDisplaySettings,
  saveDisplaySettings,
  type DisplaySettings,
} from '../../utils/osStorage';
import { SP_OS_DATA } from '../../data/spOsData';

type OSPhase = 'boot' | 'login' | 'desktop';

interface DesktopIconPos {
  x: number;
  y: number;
}

interface DesktopOSProps {
  onShutDown?: () => void;
  isPreview?: boolean;
}

const SESSION_KEY = 'sp_os_unlocked';

const INITIAL_ICON_POSITIONS: Record<string, DesktopIconPos> = {
  projects: { x: 14, y: 12 },
  'resume-pdf': { x: 14, y: 84 },
  photos: { x: 14, y: 156 },
  'sp-explorer': { x: 14, y: 228 },
  sptube: { x: 14, y: 300 },
  games: { x: 14, y: 372 },
  'recycle-bin': { x: 14, y: 444 },
  certificates: { x: 100, y: 12 },
};

export const DesktopOS: React.FC<DesktopOSProps> = ({
  onShutDown,
  isPreview = false,
}) => {
  const [phase, setPhase] = useState<OSPhase>(() => {
    if (isPreview) return 'desktop';
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1' ? 'desktop' : 'boot';
    } catch {
      return 'boot';
    }
  });
  const [bootStep, setBootStep] = useState(0);
  const [crtEnabled, setCrtEnabled] = useState(true);
  const [muted, setMuted] = useState(false);
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>(() =>
    getDisplaySettings()
  );
  const [screensaverActive, setScreensaverActive] = useState(false);
  const [screensaverPos, setScreensaverPos] = useState({ x: 35, y: 45 });

  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [iconPositions, setIconPositions] = useState<Record<string, DesktopIconPos>>(
    INITIAL_ICON_POSITIONS
  );
  const [refreshFlash, setRefreshFlash] = useState(false);

  const [startOpen, setStartOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);
  const [programsSubmenu, setProgramsSubmenu] = useState<'games' | 'accessories' | null>(
    null
  );
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(
    null
  );

  const [windows, setWindows] = useState<OSWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [launchProjectRequest, setLaunchProjectRequest] = useState<{
    projectId: string;
    nonce: number;
  } | null>(null);
  const [launchDocRequest, setLaunchDocRequest] = useState<{
    name: string;
    type: 'text' | 'image';
    nonce: number;
  } | null>(null);
  const [nowStr, setNowStr] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  const workAreaRef = useRef<HTMLDivElement | null>(null);
  const [bounds, setBounds] = useState({ width: 960, height: 560 });
  const topZRef = useRef(10);

  const iconDragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const clickSound = useCallback(
    () => playSoftClick(muted, displaySettings.volume),
    [displaySettings.volume, muted]
  );

  // Retro striped boot bar (~2.2s, 14 blocks)
  useEffect(() => {
    if (phase !== 'boot') return;
    let step = 0;
    const id = window.setInterval(() => {
      step += 1;
      setBootStep(step);
      if (step >= 14) {
        window.clearInterval(id);
        setPhase('login');
      }
    }, 155);
    return () => window.clearInterval(id);
  }, [phase]);

  // Clock update
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowStr(
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Measure desktop work area for window clamping
  useEffect(() => {
    const el = workAreaRef.current;
    if (!el) return;
    const update = () => {
      setBounds({
        width: el.clientWidth || 960,
        height: el.clientHeight || 560,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);

  // Icon dragging
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = iconDragRef.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        d.moved = true;
      }
      const nextX = Math.max(6, Math.min(bounds.width - 80, d.origX + dx));
      const nextY = Math.max(6, Math.min(bounds.height - 76, d.origY + dy));
      setIconPositions((prev) => ({
        ...prev,
        [d.id]: { x: nextX, y: nextY },
      }));
    };
    const onPointerUp = () => {
      iconDragRef.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [bounds.height, bounds.width]);

  const enterDesktop = (playChime: boolean) => {
    clickSound();
    if (playChime && displaySettings.startupChime) {
      playStartupChime(muted, displaySettings.volume);
    }
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setPhase('desktop');
  };

  const openApp = useCallback(
    (appId: string) => {
      clickSound();
      setStartOpen(false);
      setProgramsOpen(false);
      setContextMenu(null);

      const app = OS_APPS_BY_ID[appId];
      if (!app) return;

      setWindows((prev) => {
        const existing = prev.find((w) => w.appId === appId);
        topZRef.current += 1;
        const nextZ = topZRef.current;

        if (existing) {
          setActiveWindowId(existing.id);
          return prev.map((w) =>
            w.id === existing.id ? { ...w, minimized: false, zIndex: nextZ } : w
          );
        }

        const offset = (prev.length % 5) * 26;
        const wWidth = Math.min(
          app.defaultSize.width,
          Math.max(280, bounds.width - 36)
        );
        const wHeight = Math.min(
          app.defaultSize.height,
          Math.max(190, bounds.height - 36)
        );
        const startX = Math.max(
          10,
          Math.min(bounds.width - wWidth - 10, 128 + offset)
        );
        const startY = Math.max(
          10,
          Math.min(bounds.height - wHeight - 10, 28 + offset)
        );

        const newWin: OSWindowState = {
          id: `${appId}-${Date.now()}`,
          appId,
          title: app.title,
          x: startX,
          y: startY,
          width: wWidth,
          height: wHeight,
          minimized: false,
          maximized: false,
          zIndex: nextZ,
        };
        setActiveWindowId(newWin.id);
        return [...prev, newWin];
      });
    },
    [bounds.height, bounds.width, clickSound]
  );

  const openProjectInBrowser = useCallback(
    (projectId: string) => {
      setLaunchProjectRequest({ projectId, nonce: Date.now() });
      openApp('sp-explorer');
    },
    [openApp]
  );

  const openDocument = useCallback(
    (name: string, type: 'text' | 'image') => {
      setLaunchDocRequest({ name, type, nonce: Date.now() });
      openApp(type === 'image' ? 'paint' : 'notepad');
    },
    [openApp]
  );

  const focusWindow = useCallback((id: string) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setActiveWindowId(id);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ, minimized: false } : w))
    );
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true } : w))
    );
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const toggleMaximizeWindow = useCallback((id: string) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setActiveWindowId(id);
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, maximized: !w.maximized, zIndex: nextZ } : w
      )
    );
  }, []);

  const updateWindowRect = useCallback(
    (id: string, rect: { x: number; y: number; width: number; height: number }) => {
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...rect } : w)));
    },
    []
  );

  // Listen for external room-triggered app launches (e.g. Trophy Shelf -> Certificates)
  useEffect(() => {
    if (isPreview) return;
    const onOpenExternal = (e: Event) => {
      const appId = (e as CustomEvent<string>).detail;
      if (typeof appId === 'string') {
        setPhase('desktop');
        openApp(appId);
      }
    };
    window.addEventListener('sp-os-open-app', onOpenExternal);
    return () => window.removeEventListener('sp-os-open-app', onOpenExternal);
  }, [isPreview, openApp]);

  // Ctrl+Alt+Del (or Ctrl+Shift+Esc) -> Task Manager
  useEffect(() => {
    if (isPreview || phase !== 'desktop') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.altKey && e.key === 'Delete') ||
        (e.ctrlKey && e.shiftKey && e.key === 'Escape')
      ) {
        e.preventDefault();
        openApp('task-manager');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPreview, openApp, phase]);

  // Web Audio keyboard, mouse, touch, and CRT mains hum when computer is open & focused
  useEffect(() => {
    if (isPreview) return;

    const vol = displaySettings.volume;
    const isActive = () =>
      document.visibilityState === 'visible' && document.hasFocus();

    // Start CRT power-on + quiet mains hum (AudioContext is created after user click)
    playCrtPowerOn(muted, vol);
    startMainsHum(muted, vol);

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isActive()) return;
      playKeyDown(e.key, muted, vol, e.repeat);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!isActive()) return;
      playKeyUp(e.key, muted, vol);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!isActive()) return;
      playMouseClick('down', e.button, muted, vol);
    };

    const onMouseUp = (e: MouseEvent) => {
      if (!isActive()) return;
      playMouseClick('up', e.button, muted, vol);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isActive() || e.pointerType !== 'touch') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        playKeyDown('a', muted, vol, false);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        stopMainsHum();
      } else {
        startMainsHum(muted, vol);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mouseup', onMouseUp, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mouseup', onMouseUp, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('visibilitychange', onVisibility);
      stopMainsHum();
    };
  }, [displaySettings.volume, isPreview, muted]);

  useEffect(() => {
    if (isPreview) return;
    updateMainsHumVolume(muted, displaySettings.volume);
  }, [displaySettings.volume, isPreview, muted]);

  // 60-second idle screensaver
  useEffect(() => {
    if (isPreview || phase !== 'desktop' || !displaySettings.screensaverEnabled) {
      setScreensaverActive(false);
      return;
    }

    let idleTimer = 0;
    const resetIdle = () => {
      setScreensaverActive(false);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setScreensaverActive(true);
      }, displaySettings.screensaverTimeoutSec * 1000);
    };

    resetIdle();
    window.addEventListener('pointerdown', resetIdle, { passive: true });
    window.addEventListener('mousemove', resetIdle, { passive: true });
    window.addEventListener('keydown', resetIdle, { passive: true });
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [
    displaySettings.screensaverEnabled,
    displaySettings.screensaverTimeoutSec,
    phase,
  ]);

  // Float "Swastik Pandey" text while screensaver is active
  useEffect(() => {
    if (!screensaverActive) return;
    const id = window.setInterval(() => {
      setScreensaverPos({
        x: 10 + Math.floor(Math.random() * 65),
        y: 12 + Math.floor(Math.random() * 72),
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [screensaverActive]);

  const handleTaskbarAppClick = (win: OSWindowState) => {
    clickSound();
    if (win.minimized) {
      focusWindow(win.id);
    } else if (activeWindowId === win.id) {
      minimizeWindow(win.id);
    } else {
      focusWindow(win.id);
    }
  };

  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if ((e.target as HTMLElement).closest('[role="dialog"]')) return;
    const rect = workAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(rect.width - 155, Math.max(4, e.clientX - rect.left));
    const y = Math.min(rect.height - 96, Math.max(4, e.clientY - rect.top));
    setContextMenu({ x, y });
    setStartOpen(false);
    setProgramsOpen(false);
  };

  const desktopApps = OS_APPS.filter((a) => a.showOnDesktop);

  const wallpaperPatternStyle: React.CSSProperties =
    displaySettings.wallpaperPattern === 'grid'
      ? {
          backgroundColor: displaySettings.wallpaperColor,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }
      : displaySettings.wallpaperPattern === 'dots'
      ? {
          backgroundColor: displaySettings.wallpaperColor,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
        }
      : displaySettings.wallpaperPattern === 'stripes'
      ? {
          backgroundColor: displaySettings.wallpaperColor,
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 6px, transparent 6px, transparent 12px)',
        }
      : { backgroundColor: displaySettings.wallpaperColor };

  return (
    <div
      style={{ filter: `brightness(${displaySettings.brightness}%)` }}
      className={`relative h-full w-full overflow-hidden ${
        isPreview ? 'pointer-events-none select-none' : ''
      }`}
    >
      {/* 1. RETRO BOOT SCREEN */}
      {phase === 'boot' && (
        <div className="os-screen os-loading relative flex h-full w-full flex-col items-center justify-center bg-[#000000] text-white select-none">
          <div className="flex flex-col items-center gap-4">
            <div className="win95-raised flex items-center gap-3 px-5 py-3">
              <SPLogoPixelIcon size={32} />
              <div className="text-left text-black">
                <p className="text-[18px] font-bold leading-none tracking-wide">
                  SP OS
                </p>
                <p className="mt-1 text-[11px] text-[#404040]">
                  Personal Workstation 95
                </p>
              </div>
            </div>

            {/* Classic Striped Loading Bar */}
            <div className="win95-sunken-grey flex h-[18px] w-[238px] items-center gap-[2px] p-[2px]">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-full w-[14px] ${
                    i < bootStep ? 'bg-[#000080]' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-[#c0c0c0]">
              Starting SP OS...
            </p>
          </div>
        </div>
      )}

      {/* 2. RETRO LOGIN DIALOG */}
      {phase === 'login' && (
        <div className="os-screen relative flex h-full w-full items-center justify-center bg-[#008080] select-none">
          <div
            role="dialog"
            aria-label="Welcome to SP OS"
            className="win95-raised w-[330px] p-[3px]"
          >
            {/* Title Bar */}
            <div className="flex h-[20px] items-center justify-between bg-[#000080] px-1.5 text-white">
              <span className="text-[12px] font-bold">Welcome to SP OS</span>
            </div>

            {/* Dialog Body */}
            <div className="p-3.5 text-[12px] text-black">
              <div className="flex items-start gap-3">
                <div className="shrink-0 pt-0.5">
                  <SPLogoPixelIcon size={32} />
                </div>
                <div className="flex-1">
                  <p className="leading-snug">
                    Enter your user name to log on to SP OS.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="w-16 shrink-0">User name:</span>
                    <div className="win95-sunken flex-1 px-2 py-0.5 text-[12px] font-bold text-black os-cursor-text">
                      Swastik Pandey
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => enterDesktop(true)}
                  className="win95-btn w-[76px] py-1 text-[12px] font-bold"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => enterDesktop(false)}
                  className="win95-btn w-[76px] py-1 text-[12px]"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. RETRO DESKTOP */}
      {phase === 'desktop' && (
        <div
          className="os-screen relative flex h-full w-full flex-col overflow-hidden bg-[#008080] select-none"
          onClick={() => {
            setContextMenu(null);
          }}
        >
          {/* Teal Desktop Work Area */}
          <div
            ref={workAreaRef}
            onContextMenu={handleDesktopContextMenu}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedIconId(null);
                setStartOpen(false);
                setProgramsOpen(false);
                setContextMenu(null);
              }
            }}
            style={wallpaperPatternStyle}
            className="relative flex-1 overflow-hidden"
          >
            {/* Desktop Icons (down the left, draggable) */}
            <div
              className={`relative h-full w-full ${
                refreshFlash ? 'opacity-40' : 'opacity-100'
              }`}
            >
              {desktopApps.map((app) => {
                const pos = iconPositions[app.id] ?? { x: 14, y: 14 };
                const isSelected = selectedIconId === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.stopPropagation();
                      setSelectedIconId(app.id);
                      setStartOpen(false);
                      setProgramsOpen(false);
                      setContextMenu(null);
                      iconDragRef.current = {
                        id: app.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: pos.x,
                        origY: pos.y,
                        moved: false,
                      };
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      clickSound();
                      setSelectedIconId(app.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      openApp(app.id);
                    }}
                    onTouchEnd={(e) => {
                      if (!iconDragRef.current?.moved) {
                        e.preventDefault();
                        openApp(app.id);
                      }
                    }}
                    style={{
                      transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
                      willChange: 'transform',
                    }}
                    className="absolute left-0 top-0 flex w-[74px] flex-col items-center gap-1 p-1 text-center focus:outline-none"
                  >
                    <div className={isSelected ? 'brightness-75 contrast-125' : ''}>
                      {app.desktopIcon}
                    </div>
                    <span
                      className={`px-1 text-[11px] leading-tight text-white ${
                        isSelected
                          ? 'bg-[#000080] outline-1 outline-dotted outline-[#ffff00]'
                          : ''
                      }`}
                    >
                      {app.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Open Windows */}
            {windows.map((win) => {
              const app = OS_APPS_BY_ID[win.appId];
              if (!app) return null;
              const AppComponent = app.component;
              return (
                <OSWindow
                  key={win.id}
                  win={win}
                  isActive={activeWindowId === win.id}
                  bounds={bounds}
                  icon={app.icon}
                  noPadding={app.noPadding}
                  hideMenuBar={app.hideMenuBar}
                  onFocus={focusWindow}
                  onClose={closeWindow}
                  onMinimize={minimizeWindow}
                  onToggleMaximize={toggleMaximizeWindow}
                  onChangeRect={updateWindowRect}
                  onClickSound={clickSound}
                >
                  <AppComponent
                    crtEnabled={crtEnabled}
                    onToggleCrt={() => {
                      clickSound();
                      setCrtEnabled((v) => !v);
                    }}
                    muted={muted}
                    onToggleMute={() => setMuted((m) => !m)}
                    displaySettings={displaySettings}
                    onChangeDisplaySettings={(next) => {
                      clickSound();
                      setDisplaySettings(next);
                      saveDisplaySettings(next);
                    }}
                    onTriggerScreensaver={() => setScreensaverActive(true)}
                    onReplayBoot={() => {
                      try {
                        sessionStorage.removeItem(SESSION_KEY);
                      } catch {
                        // Ignore
                      }
                      setWindows([]);
                      setBootStep(0);
                      setPhase('boot');
                    }}
                    isWindowVisible={!win.minimized}
                    onClickSound={clickSound}
                    onOpenApp={openApp}
                    onCloseWindow={() => closeWindow(win.id)}
                    onEndTask={closeWindow}
                    openWindows={windows}
                    onOpenProjectInBrowser={openProjectInBrowser}
                    onOpenDocument={openDocument}
                    launchProjectRequest={launchProjectRequest}
                    launchDocRequest={launchDocRequest}
                  />
                </OSWindow>
              );
            })}

            {/* Right-Click Desktop Menu: Refresh, Arrange Icons, Properties */}
            {contextMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  transform: `translate3d(${contextMenu.x}px, ${contextMenu.y}px, 0)`,
                }}
                className="win95-raised absolute left-0 top-0 z-50 w-[148px] p-[2px] text-[12px] text-black"
              >
                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    setContextMenu(null);
                    setRefreshFlash(true);
                    window.setTimeout(() => setRefreshFlash(false), 140);
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    setIconPositions(INITIAL_ICON_POSITIONS);
                    setContextMenu(null);
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Arrange Icons
                </button>
                <div className="my-1 border-t border-[#808080] border-b border-b-white" />
                <button
                  type="button"
                  onClick={() => openApp('properties')}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Properties
                </button>
              </div>
            )}

            {/* Start Menu */}
            {startOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="win95-raised absolute bottom-0 left-0 z-50 flex w-[212px] p-[2px] text-[12px] text-black"
              >
                {/* Vertical Navy Sidebar with User Name */}
                <div className="flex w-[24px] shrink-0 items-end justify-center bg-[#000080] pb-2">
                  <span
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    className="whitespace-nowrap text-[11px] font-bold tracking-wider text-white"
                  >
                    SP OS — Swastik Pandey
                  </span>
                </div>

                {/* Start Menu Items: Programs, Documents, Settings, Shut Down */}
                <div className="flex-1 py-0.5">
                  <div
                    className="relative"
                    onMouseEnter={() => setProgramsOpen(true)}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        clickSound();
                        setProgramsOpen((v) => !v);
                      }}
                      className="flex w-full items-center justify-between px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <MyProjectsPixelIcon size={16} />
                        <span>Programs</span>
                      </span>
                      <span>▸</span>
                    </button>

                    {programsOpen && (
                      <div className="win95-raised absolute left-full top-0 z-50 w-[166px] p-[2px] text-[12px] text-black">
                        {/* Games Submenu */}
                        <div
                          className="relative"
                          onMouseEnter={() => setProgramsSubmenu('games')}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              clickSound();
                              setProgramsSubmenu((s) =>
                                s === 'games' ? null : 'games'
                              );
                            }}
                            className="flex w-full items-center justify-between px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                          >
                            <span className="flex items-center gap-2">
                              <GamesFolderPixelIcon size={16} />
                              <span>Games</span>
                            </span>
                            <span>▸</span>
                          </button>
                          {programsSubmenu === 'games' && (
                            <div className="win95-raised absolute left-full top-0 z-50 w-[150px] p-[2px]">
                              {['solitaire', 'minesweeper', 'sudoku', 'high-scores'].map(
                                (id) => {
                                  const a = OS_APPS_BY_ID[id];
                                  return (
                                    <button
                                      key={id}
                                      type="button"
                                      onClick={() => openApp(id)}
                                      className="flex w-full items-center gap-2 px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                                    >
                                      {a.icon}
                                      <span>{a.title}</span>
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          )}
                        </div>

                        {/* Accessories Submenu */}
                        <div
                          className="relative"
                          onMouseEnter={() => setProgramsSubmenu('accessories')}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              clickSound();
                              setProgramsSubmenu((s) =>
                                s === 'accessories' ? null : 'accessories'
                              );
                            }}
                            className="flex w-full items-center justify-between px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                          >
                            <span className="flex items-center gap-2">
                              <AccessoriesPixelIcon size={16} />
                              <span>Accessories</span>
                            </span>
                            <span>▸</span>
                          </button>
                          {programsSubmenu === 'accessories' && (
                            <div className="win95-raised absolute left-full top-0 z-50 w-[150px] p-[2px]">
                              {[
                                'notepad',
                                'paint',
                                'calculator',
                                'calendar',
                                'clock',
                                'typing-test',
                              ].map((id) => {
                                const a = OS_APPS_BY_ID[id];
                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => openApp(id)}
                                    className="flex w-full items-center gap-2 px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                                  >
                                    {a.icon}
                                    <span>{a.title}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="my-1 border-t border-[#808080] border-b border-b-white" />

                        {[
                          'terminal',
                          'resume-pdf',
                          'certificates',
                          'my-computer',
                          'about-me',
                          'task-manager',
                          'contact',
                          'sp-explorer',
                          'sptube',
                          'projects',
                        ].map((id) => {
                          const app = OS_APPS_BY_ID[id];
                          if (!app) return null;
                          return (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => openApp(app.id)}
                              className="flex w-full items-center gap-2 px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                            >
                              {app.icon}
                              <span>{app.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openApp('documents')}
                    className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
                  >
                    <NotepadPixelIcon size={16} />
                    <span>Documents</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openApp('properties')}
                    className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
                  >
                    <SettingsPixelIcon size={16} />
                    <span>Settings</span>
                  </button>

                  <div className="my-1 border-t border-[#808080] border-b border-b-white" />

                  <button
                    type="button"
                    onClick={() => {
                      clickSound();
                      playCrtPowerOff(muted, displaySettings.volume);
                      setStartOpen(false);
                      onShutDown?.();
                    }}
                    className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
                  >
                    <SPLogoPixelIcon size={16} />
                    <span>Shut Down...</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Win95 Taskbar */}
          <div className="relative z-40 flex h-[30px] shrink-0 items-center justify-between border-t-2 border-white bg-[#c0c0c0] px-[3px] py-[2px] text-black">
            <div className="flex items-center gap-[3px] overflow-x-auto">
              {/* Start Button */}
              <button
                type="button"
                aria-label="Start menu"
                onClick={(e) => {
                  e.stopPropagation();
                  clickSound();
                  setStartOpen((v) => !v);
                  setProgramsOpen(false);
                  setContextMenu(null);
                }}
                className={`flex h-[22px] items-center gap-1.5 px-2 text-[12px] font-bold ${
                  startOpen ? 'win95-btn-pressed' : 'win95-btn'
                }`}
              >
                <SPLogoPixelIcon size={15} />
                <span>Start</span>
              </button>

              <div className="mx-[2px] h-[20px] w-[2px] border-l border-[#808080] border-r border-r-white" />

              {/* Open Window Taskbar Buttons */}
              {windows.map((win) => {
                const app = OS_APPS_BY_ID[win.appId];
                const isPressed = activeWindowId === win.id && !win.minimized;
                return (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => handleTaskbarAppClick(win)}
                    className={`flex h-[22px] w-[136px] items-center gap-1.5 px-2 text-[11px] ${
                      isPressed
                        ? 'win95-btn-pressed font-bold bg-[#dfdfdf]'
                        : 'win95-btn'
                    }`}
                  >
                    <span className="shrink-0">{app?.icon}</span>
                    <span className="truncate">{win.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Sunken System Tray: CRT toggle, Volume/Mute, Clock */}
            <div className="win95-sunken-grey flex h-[22px] shrink-0 items-center gap-2 px-2 text-[11px] text-black">
              <button
                type="button"
                aria-label={crtEnabled ? 'Turn CRT off' : 'Turn CRT on'}
                title={crtEnabled ? 'CRT effect: ON (click to turn off)' : 'CRT effect: OFF (click to turn on)'}
                onClick={() => {
                  clickSound();
                  setCrtEnabled((v) => !v);
                }}
                className={`px-1 text-[10px] font-bold leading-none ${
                  crtEnabled ? 'text-[#000080]' : 'text-[#808080] line-through'
                }`}
              >
                CRT
              </button>
              <button
                type="button"
                aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                title={muted ? 'Unmute sound' : 'Mute sound'}
                onClick={() => setMuted((m) => !m)}
                className="flex items-center justify-center"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#800000]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-black" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : displaySettings.volume}
                aria-label="Master volume"
                title={`Volume: ${muted ? 0 : displaySettings.volume}%`}
                onChange={(e) => {
                  const nextVol = Number(e.target.value);
                  if (muted && nextVol > 0) setMuted(false);
                  const nextSettings = { ...displaySettings, volume: nextVol };
                  setDisplaySettings(nextSettings);
                  saveDisplaySettings(nextSettings);
                }}
                className="h-2 w-12 cursor-pointer accent-[#000080]"
              />
              <span className="tabular-nums leading-none">{nowStr}</span>
            </div>
          </div>
        </div>
      )}

      {/* Idle Screensaver (60s) */}
      {screensaverActive && phase === 'desktop' && (
        <div
          onClick={() => setScreensaverActive(false)}
          className="absolute inset-0 z-50 bg-black cursor-pointer"
        >
          <div
            style={{
              left: `${screensaverPos.x}%`,
              top: `${screensaverPos.y}%`,
              transition: 'left 2s linear, top 2s linear',
            }}
            className="win95-raised absolute px-4 py-2 text-center"
          >
            <p className="text-[16px] font-bold text-[#000080]">
              {SP_OS_DATA.owner.name}
            </p>
            <p className="text-[11px] text-[#404040]">SP OS Screensaver</p>
          </div>
        </div>
      )}

      {/* Night Light Warm Overlay */}
      {displaySettings.nightLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50 bg-[#ff9933]/[0.14] mix-blend-multiply"
        />
      )}

      {/* Subtle CRT Scanlines & Glow Overlay (toggleable) */}
      {crtEnabled && (
        <div
          aria-hidden="true"
          className="win95-crt-overlay pointer-events-none absolute inset-0 z-50"
        />
      )}
    </div>
  );
};
