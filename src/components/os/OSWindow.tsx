import React, { useEffect, useRef, useState } from 'react';

export interface OSWindowState {
  id: string;
  appId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
}

interface OSWindowProps {
  win: OSWindowState;
  isActive: boolean;
  bounds: { width: number; height: number };
  icon: React.ReactNode;
  noPadding?: boolean;
  hideMenuBar?: boolean;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onChangeRect: (
    id: string,
    rect: { x: number; y: number; width: number; height: number }
  ) => void;
  onClickSound: () => void;
  children: React.ReactNode;
}

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const MIN_W = 280;
const MIN_H = 190;
const MENU_ITEMS = ['File', 'Edit', 'View', 'Help'];

export const OSWindow: React.FC<OSWindowProps> = ({
  win,
  isActive,
  bounds,
  icon,
  noPadding = false,
  hideMenuBar = false,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onChangeRect,
  onClickSound,
  children,
}) => {
  const [closing, setClosing] = useState(false);

  const dragRef = useRef<{
    type: 'move' | 'resize';
    dir?: ResizeDir;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const maxW = Math.max(MIN_W, bounds.width);
      const maxH = Math.max(MIN_H, bounds.height);

      if (d.type === 'move') {
        const nextX = Math.max(0, Math.min(maxW - d.origW, d.origX + dx));
        const nextY = Math.max(0, Math.min(maxH - d.origH, d.origY + dy));
        onChangeRect(win.id, {
          x: nextX,
          y: nextY,
          width: d.origW,
          height: d.origH,
        });
        return;
      }

      let nextX = d.origX;
      let nextY = d.origY;
      let nextW = d.origW;
      let nextH = d.origH;
      const dir = d.dir!;

      if (dir.includes('e')) {
        nextW = Math.max(MIN_W, Math.min(maxW - d.origX, d.origW + dx));
      }
      if (dir.includes('s')) {
        nextH = Math.max(MIN_H, Math.min(maxH - d.origY, d.origH + dy));
      }
      if (dir.includes('w')) {
        const maxDelta = d.origW - MIN_W;
        const clampedDx = Math.max(-d.origX, Math.min(maxDelta, dx));
        nextX = d.origX + clampedDx;
        nextW = d.origW - clampedDx;
      }
      if (dir.includes('n')) {
        const maxDelta = d.origH - MIN_H;
        const clampedDy = Math.max(-d.origY, Math.min(maxDelta, dy));
        nextY = d.origY + clampedDy;
        nextH = d.origH - clampedDy;
      }

      onChangeRect(win.id, {
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      });
    };

    const onPointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [bounds.height, bounds.width, onChangeRect, win.id]);

  if (win.minimized) return null;

  const startMove = (e: React.PointerEvent) => {
    if (win.maximized || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    dragRef.current = {
      type: 'move',
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      origW: win.width,
      origH: win.height,
    };
  };

  const startResize = (dir: ResizeDir) => (e: React.PointerEvent) => {
    if (win.maximized || e.button !== 0) return;
    e.stopPropagation();
    onFocus(win.id);
    dragRef.current = {
      type: 'resize',
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      origW: win.width,
      origH: win.height,
    };
  };

  const handleClose = () => {
    onClickSound();
    setClosing(true);
    window.setTimeout(() => onClose(win.id), 100);
  };

  const style: React.CSSProperties = win.maximized
    ? {
        transform: 'translate3d(0px, 0px, 0)',
        width: bounds.width,
        height: bounds.height,
        zIndex: win.zIndex,
        willChange: 'transform',
      }
    : {
        transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
        willChange: 'transform',
      };

  return (
    <div
      role="dialog"
      aria-label={win.title}
      onPointerDown={() => onFocus(win.id)}
      style={style}
      className={`animate-os-window-in win95-raised absolute left-0 top-0 flex flex-col p-[3px] transition-opacity duration-100 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Title Bar */}
      <div
        onPointerDown={startMove}
        onDoubleClick={() => {
          onClickSound();
          onToggleMaximize(win.id);
        }}
        className={`flex h-[20px] shrink-0 items-center justify-between px-1 select-none ${
          isActive
            ? 'bg-[#000080] text-white'
            : 'bg-[#808080] text-[#c0c0c0]'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center">
            {icon}
          </span>
          <span className="truncate text-[12px] font-bold leading-none">
            {win.title}
          </span>
        </div>

        {/* Classic 3D Title Bar Buttons */}
        <div className="flex items-center gap-[2px]">
          <button
            type="button"
            aria-label={`Minimize ${win.title}`}
            onClick={() => {
              onClickSound();
              onMinimize(win.id);
            }}
            className="win95-btn flex h-[14px] w-[16px] items-center justify-center"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
              <rect x="1" y="6" width="6" height="1" fill="#000000" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`${win.maximized ? 'Restore' : 'Maximize'} ${win.title}`}
            onClick={() => {
              onClickSound();
              onToggleMaximize(win.id);
            }}
            className="win95-btn flex h-[14px] w-[16px] items-center justify-center"
          >
            {win.maximized ? (
              <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges">
                <rect x="2" y="1" width="6" height="1" fill="#000000" />
                <rect x="7" y="1" width="1" height="5" fill="#000000" />
                <rect x="1" y="3" width="5" height="5" fill="none" stroke="#000000" strokeWidth="1" />
                <rect x="1" y="3" width="5" height="1" fill="#000000" />
              </svg>
            ) : (
              <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges">
                <rect x="1" y="1" width="7" height="1" fill="#000000" />
                <rect x="1" y="1" width="1" height="7" fill="#000000" />
                <rect x="7" y="1" width="1" height="7" fill="#000000" />
                <rect x="1" y="7" width="7" height="1" fill="#000000" />
                <rect x="1" y="2" width="7" height="1" fill="#000000" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label={`Close ${win.title}`}
            onClick={handleClose}
            className="win95-btn ml-[2px] flex h-[14px] w-[16px] items-center justify-center"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
              <path
                d="M1 1 L7 7 M7 1 L1 7"
                stroke="#000000"
                strokeWidth="1.4"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Menu Bar: File, Edit, View, Help (unless app provides its own custom menu bar) */}
      {!hideMenuBar && (
        <div className="flex h-[20px] shrink-0 items-center gap-0.5 bg-[#c0c0c0] px-1 text-[12px] text-black select-none">
          {MENU_ITEMS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={onClickSound}
              className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
            >
              <span className="underline">{item[0]}</span>
              {item.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* Content Area (sunken white for simple dialogs, or full-bleed for explorer/browser/video apps) */}
      {noPadding ? (
        <div className="relative flex-1 overflow-hidden text-black select-text">
          {children}
        </div>
      ) : (
        <>
          <div className="win95-sunken relative flex-1 overflow-auto p-3 text-black select-text">
            {children}
          </div>

          {/* Classic Bottom Status Bar */}
          <div className="mt-[2px] flex h-[18px] shrink-0 items-center gap-1 text-[11px] text-black select-none">
            <div className="win95-sunken-grey flex-1 truncate px-1.5 py-[1px]">
              {win.title} — Ready
            </div>
            <div className="win95-sunken-grey w-20 truncate px-1.5 py-[1px]">
              SP OS
            </div>
          </div>
        </>
      )}

      {/* Edge & Corner Resize Handles (when not maximized) */}
      {!win.maximized && (
        <>
          <div
            onPointerDown={startResize('n')}
            className="os-resize-ns absolute inset-x-2 top-0 h-[4px]"
          />
          <div
            onPointerDown={startResize('s')}
            className="os-resize-ns absolute inset-x-2 bottom-0 h-[4px]"
          />
          <div
            onPointerDown={startResize('w')}
            className="os-resize-ew absolute inset-y-2 left-0 w-[4px]"
          />
          <div
            onPointerDown={startResize('e')}
            className="os-resize-ew absolute inset-y-2 right-0 w-[4px]"
          />
          <div
            onPointerDown={startResize('nw')}
            className="os-resize-nwse absolute left-0 top-0 h-[8px] w-[8px]"
          />
          <div
            onPointerDown={startResize('ne')}
            className="os-resize-nesw absolute right-0 top-0 h-[8px] w-[8px]"
          />
          <div
            onPointerDown={startResize('sw')}
            className="os-resize-nesw absolute bottom-0 left-0 h-[8px] w-[8px]"
          />
          <div
            onPointerDown={startResize('se')}
            className="os-resize-nwse absolute bottom-0 right-0 h-[8px] w-[8px]"
          />
        </>
      )}
    </div>
  );
};
