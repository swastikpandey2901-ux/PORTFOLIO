import React from 'react';
import { playSwitchClick } from '../utils/roomSound';

interface RoomLightSwitchProps {
  roomLightsOn: boolean;
  onToggle: () => void;
}

export const RoomLightSwitch: React.FC<RoomLightSwitchProps> = ({
  roomLightsOn,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={() => {
        playSwitchClick();
        onToggle();
      }}
      aria-label={roomLightsOn ? 'Turn room lights off' : 'Turn room lights on'}
      title={roomLightsOn ? 'Room Lights: ON (click to dim room)' : 'Room Lights: OFF (click to turn on)'}
      className="group relative flex h-[72px] w-[46px] flex-col items-center justify-center rounded-[5px] border border-[#6e563a] bg-gradient-to-b from-[#d8c49e] via-[#c7ad81] to-[#a78d62] shadow-[0_6px_12px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.55)] transition hover:brightness-105 cursor-pointer focus:outline-none"
    >
      {/* Top brass screw */}
      <span className="mb-1.5 h-1.5 w-1.5 rounded-full border border-[#6b5438] bg-[#8e7450]" />

      {/* Switch Bezel */}
      <div className="flex h-[28px] w-[18px] items-center justify-center rounded-[2px] border border-[#5a452d] bg-[#36291a] p-[2px] shadow-inner">
        <div
          style={{
            transform: roomLightsOn ? 'translateY(-3px)' : 'translateY(3px)',
            transition: 'transform 140ms ease',
          }}
          className={`h-[12px] w-full rounded-[2px] border border-[#5f4a31] ${
            roomLightsOn
              ? 'bg-gradient-to-b from-[#f4e5c8] to-[#c7ad81]'
              : 'bg-gradient-to-b from-[#a88e64] to-[#745e40]'
          }`}
        />
      </div>

      {/* Bottom brass screw */}
      <span className="mt-1.5 h-1.5 w-1.5 rounded-full border border-[#6b5438] bg-[#8e7450]" />
    </button>
  );
};
