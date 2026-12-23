import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { PhoneOS } from './phone/PhoneOS';
import { stopRingtone } from '../utils/phoneSound';

interface PhoneStandAndHandProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggleRadio?: () => void;
}

const ZOOM_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ZOOM_MS = 680;

export const PhoneStandAndHand: React.FC<PhoneStandAndHandProps> = ({
  isOpen,
  onOpen,
  onClose,
}) => {
  const deskPhoneRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      {/* Desk Phone on Stand PNG with Soft Contact Shadow */}
      <button
        ref={deskPhoneRef}
        type="button"
        onClick={onOpen}
        title="Click to pick up phone"
        className="group relative flex flex-col items-center select-none cursor-pointer transition-transform hover:-translate-y-1.5"
      >
        <span className="absolute -top-2 right-0 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 to-amber-400 text-[9px] font-bold text-white shadow animate-bounce">
          2
        </span>

        <img
          src="/assets/room/phone-stand.png"
          alt="Smartphone on silver stand"
          draggable={false}
          className="relative z-10 h-auto w-[76px] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.48)]"
        />
        <div className="-mt-1.5 h-2.5 w-14 rounded-full bg-black/55 blur-[3px]" />
      </button>

      {isOpen && (
        <PhoneZoomOverlay originRef={deskPhoneRef} onClose={onClose} />
      )}
    </>
  );
};

const PhoneZoomOverlay: React.FC<{
  originRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}> = ({ originRef, onClose }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [originTransform, setOriginTransform] = useState(
    'translate3d(220px, 160px, 0) scale(0.18)'
  );

  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    const origEl = originRef.current;
    if (stageEl && origEl) {
      const targetRect = stageEl.getBoundingClientRect();
      const origRect = origEl.getBoundingClientRect();
      if (targetRect.width > 0 && origRect.width > 0) {
        const dx =
          origRect.left +
          origRect.width / 2 -
          (targetRect.left + targetRect.width / 2);
        const dy =
          origRect.top +
          origRect.height / 2 -
          (targetRect.top + targetRect.height / 2);
        const sx = Math.max(0.12, origRect.width / targetRect.width);
        setOriginTransform(
          `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)})`
        );
      }
    }
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(raf1);
  }, [originRef]);

  const handleClose = React.useCallback(() => {
    if (closing) return;
    stopRingtone();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setClosing(true);
    setEntered(false);
    window.setTimeout(() => {
      onClose();
    }, ZOOM_MS);
  }, [closing, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  const isExpanded = entered && !closing;

  return createPortal(
    <div
      role="dialog"
      aria-label="Smartphone View"
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden sm:items-center"
    >
      {/* Blurred & darkened room backdrop */}
      <div
        aria-hidden="true"
        style={{
          opacity: isExpanded ? 1 : 0,
          transition: `opacity ${ZOOM_MS}ms ${ZOOM_EASING}`,
          willChange: 'opacity',
        }}
        className="pointer-events-none fixed inset-0 bg-black/68 backdrop-blur-md"
      />

      {/* Small "Back" button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        style={{
          opacity: isExpanded ? 1 : 0,
          transition: `opacity 300ms ease-out ${isExpanded ? '200ms' : '0ms'}`,
        }}
        className="fixed right-4 top-4 z-30 flex items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/85 px-3.5 py-1.5 text-xs font-medium text-white shadow-xl backdrop-blur hover:bg-stone-900 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
        <span>Back (Esc)</span>
      </button>

      {/* Hand Holding Phone (transform & opacity only) */}
      <div
        ref={stageRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: isExpanded
            ? 'translate3d(0px, 0px, 0) scale(1)'
            : originTransform,
          opacity: isExpanded ? 1 : 0.15,
          transition: `transform ${ZOOM_MS}ms ${ZOOM_EASING}, opacity ${ZOOM_MS}ms ${ZOOM_EASING}`,
          willChange: 'transform, opacity',
        }}
        className="relative z-20 aspect-[864/1152] h-[min(94dvh,860px)] max-w-[96vw]"
      >
        {/* Interactive Phone OS inside measured screen aperture */}
        <div
          style={{
            left: '32.75%',
            top: '13.28%',
            width: '34.38%',
            height: '57.29%',
          }}
          className="absolute z-10 overflow-hidden rounded-[34px] bg-black"
        >
          <PhoneOS />
        </div>

        {/* Realistic Hand + Phone Bezel + Dynamic Island PNG on top */}
        <img
          src="/assets/room/hand-holding-phone.png"
          alt="Hand holding modern smartphone"
          draggable={false}
          className="pointer-events-none relative z-20 h-full w-full object-contain drop-shadow-[0_28px_60px_rgba(0,0,0,0.75)]"
        />
      </div>
    </div>,
    document.body
  );
};
