import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { DesktopOS } from './DesktopOS';
import { stopMainsHum } from '../../utils/osSound';

interface MonitorZoomOverlayProps {
  originRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
}

const ZOOM_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ZOOM_MS = 800;

export const MonitorZoomOverlay: React.FC<MonitorZoomOverlayProps> = ({
  originRef,
  onClose,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const originTransformRef = useRef('translate3d(0px, 0px, 0) scale(0.25)');

  useLayoutEffect(() => {
    const frameEl = frameRef.current;
    const origEl = originRef.current;
    if (!frameEl || !origEl) {
      requestAnimationFrame(() => setEntered(true));
      return;
    }

    const targetRect = frameEl.getBoundingClientRect();
    const origRect = origEl.getBoundingClientRect();

    if (targetRect.width > 0 && targetRect.height > 0 && origRect.width > 0) {
      const targetCx = targetRect.left + targetRect.width / 2;
      const targetCy = targetRect.top + targetRect.height / 2;
      const origCx = origRect.left + origRect.width / 2;
      const origCy = origRect.top + origRect.height / 2;

      const dx = origCx - targetCx;
      const dy = origCy - targetCy;
      const sx = origRect.width / targetRect.width;
      const sy = origRect.height / targetRect.height;

      originTransformRef.current = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }

    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setEntered(true);
      });
    });
    return () => cancelAnimationFrame(raf1);
  }, [originRef]);

  const handleBackToRoom = React.useCallback(() => {
    if (closing) return;
    stopMainsHum();
    setClosing(true);
    setEntered(false);
    window.setTimeout(() => {
      onClose();
    }, ZOOM_MS);
  }, [closing, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleBackToRoom();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackToRoom]);

  const isExpanded = entered && !closing;

  return createPortal(
    <div
      role="region"
      aria-label="SP OS Monitor View"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-2 sm:p-4"
    >
      {/* Blurred & darkened room backdrop (opacity only) */}
      <div
        aria-hidden="true"
        style={{
          opacity: isExpanded ? 1 : 0,
          transition: `opacity ${ZOOM_MS}ms ${ZOOM_EASING}`,
          willChange: 'opacity',
        }}
        className="pointer-events-none fixed inset-0 bg-black/78 backdrop-blur-md"
      />

      {/* Small "Esc / Back to room" button */}
      <button
        type="button"
        onClick={handleBackToRoom}
        style={{
          opacity: isExpanded ? 1 : 0,
          transition: `opacity 350ms ease-out ${isExpanded ? '250ms' : '0ms'}`,
          willChange: 'opacity',
        }}
        className="fixed right-3 top-3 sm:right-5 sm:top-4 z-30 flex items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/85 px-3 py-1.5 text-xs font-medium text-amber-100 shadow-xl backdrop-blur hover:bg-stone-900 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
        <span>Esc / Back to room</span>
      </button>

      {/* Zoomed 4:3 CRT Monitor Container (transform & opacity only) */}
      <div
        ref={frameRef}
        style={{
          transform: isExpanded
            ? 'translate3d(0px, 0px, 0) scale(1)'
            : originTransformRef.current,
          opacity: isExpanded ? 1 : 0.92,
          transition: `transform ${ZOOM_MS}ms ${ZOOM_EASING}, opacity 280ms ease-out`,
          willChange: 'transform, opacity',
        }}
        className="relative z-20 flex aspect-[4/3] w-[min(92vw,calc(86dvh*4/3),960px)] flex-col overflow-hidden rounded-[18px] border-2 border-[#a89f8c] bg-[#d6ceb9] p-3 sm:p-4 shadow-[0_30px_90px_rgba(0,0,0,0.88),inset_0_2px_4px_rgba(255,255,255,0.65),inset_0_-3px_6px_rgba(90,82,66,0.4)]"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[14px] border-[3px] border-[#3d3930] bg-black shadow-[inset_0_0_24px_rgba(0,0,0,0.7)]">
          <DesktopOS onShutDown={handleBackToRoom} />
          {/* Curved glass highlight & corner vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[60] rounded-[12px]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, transparent 68%, rgba(0,0,0,0.28) 100%), linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 28%, transparent 100%)',
            }}
          />
        </div>
        {/* CRT Bezel bottom badge & glowing power LED */}
        <div className="mt-1.5 flex items-center justify-between px-3 text-[10px] font-bold tracking-wider text-[#5b5344] select-none">
          <span className="border border-[#9c927d] bg-[#c8bfa9] px-1.5 py-0.5 text-[9px] shadow-inner">
            SP
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-widest opacity-75">
              Power
            </span>
            <span className="h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_2px_rgba(74,222,128,0.85)]" />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
