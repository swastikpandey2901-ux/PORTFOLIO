import React, { useState } from 'react';
import { playSwitchClick } from '../utils/roomSound';

interface DeskPlantProps {
  lampOn: boolean;
}

export const DeskPlant: React.FC<DeskPlantProps> = ({ lampOn }) => {
  const [rustling, setRustling] = useState(false);

  const handleClick = () => {
    playSwitchClick();
    setRustling(true);
    window.setTimeout(() => setRustling(false), 550);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Potted Desk Plant"
      title="Click plant to rustle leaves"
      className="group relative flex flex-col items-center select-none cursor-pointer focus:outline-none"
    >
      <div
        style={{
          transformOrigin: 'bottom center',
          animation: rustling
            ? 'plant-rustle 500ms ease-in-out'
            : 'plant-breeze 5.5s ease-in-out infinite',
        }}
        className="relative z-10"
      >
        <img
          src="/assets/room/desk-plant.png"
          alt="Potted Desk Plant"
          draggable={false}
          style={{
            filter: lampOn
              ? 'sepia(0.08) saturate(1.1) brightness(1.04) drop-shadow(0 10px 14px rgba(0,0,0,0.45))'
              : 'drop-shadow(0 10px 14px rgba(0,0,0,0.48))',
            transition: 'filter 300ms ease',
          }}
          className="block h-auto w-[112px] object-contain"
        />
      </div>

      {/* Contact Shadow under clay pot */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-2 h-[10px] w-[70px] rounded-full bg-black/65 blur-[3px]"
      />

      <style>{`
        @keyframes plant-breeze {
          0%, 100% { transform: rotate(-0.7deg); }
          50% { transform: rotate(0.9deg); }
        }
        @keyframes plant-rustle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3.5deg); }
          55% { transform: rotate(3.2deg); }
          80% { transform: rotate(-1.5deg); }
        }
      `}</style>
    </button>
  );
};
