import React, { useState } from 'react';
import { SP_OS_DATA } from '../../../data/spOsData';
import {
  playCrtPowerOff,
  playCrtPowerOn,
  playKeyDown,
  playKeyUp,
  playMouseClick,
  playStartupChime,
} from '../../../utils/osSound';
import {
  DEFAULT_DISPLAY_SETTINGS,
  type DisplaySettings,
} from '../../../utils/osStorage';
import { SettingsPixelIcon, SPLogoPixelIcon } from '../pixelIcons';

interface SettingsAppProps {
  crtEnabled: boolean;
  onToggleCrt: () => void;
  muted: boolean;
  onToggleMute: () => void;
  displaySettings: DisplaySettings;
  onChangeDisplaySettings: (next: DisplaySettings) => void;
  onTriggerScreensaver: () => void;
  onReplayBoot: () => void;
  onClickSound: () => void;
}

type SettingsTab = 'display' | 'sound' | 'power' | 'system';

const WALLPAPER_COLORS = [
  { label: 'Classic Teal', color: '#008080' },
  { label: 'Midnight Blue', color: '#002b36' },
  { label: 'Slate Grey', color: '#2f4f4f' },
  { label: 'Deep Forest', color: '#1b4332' },
  { label: 'Royal Navy', color: '#1e3a5f' },
  { label: 'Retro Plum', color: '#3b1d4a' },
];

const PATTERNS: Array<{ id: DisplaySettings['wallpaperPattern']; label: string }> = [
  { id: 'solid', label: 'Solid' },
  { id: 'grid', label: 'Pixel Grid' },
  { id: 'dots', label: 'Retro Dots' },
  { id: 'stripes', label: 'Diagonal' },
];

export const SettingsApp: React.FC<SettingsAppProps> = ({
  crtEnabled,
  onToggleCrt,
  muted,
  onToggleMute,
  displaySettings,
  onChangeDisplaySettings,
  onTriggerScreensaver,
  onReplayBoot,
  onClickSound,
}) => {
  const [tab, setTab] = useState<SettingsTab>('display');
  const [showSoundTest, setShowSoundTest] = useState(false);

  const update = (patch: Partial<DisplaySettings>) => {
    onChangeDisplaySettings({ ...displaySettings, ...patch });
  };

  return (
    <div className="flex h-full flex-col text-[12px] text-black select-none">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-[#808080] pb-2">
        <SettingsPixelIcon size={20} />
        <div>
          <h2 className="text-[13px] font-bold text-[#000080]">
            SP OS Control Panel &amp; Settings
          </h2>
          <p className="text-[11px] text-[#404040]">
            Customize display, wallpaper, brightness, audio, and power
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-2 flex gap-1">
        {(
          [
            ['display', 'Display & Wallpaper'],
            ['sound', 'Audio'],
            ['power', 'Screensaver'],
            ['system', 'System'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              onClickSound();
              setTab(id);
            }}
            className={`px-2.5 py-1 text-[11px] font-bold ${
              tab === id ? 'win95-btn-pressed bg-[#dfdfdf]' : 'win95-btn'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="win95-sunken mt-2 flex-1 overflow-auto bg-white p-3">
        {tab === 'display' && (
          <div className="space-y-3">
            {/* Wallpaper Color */}
            <div>
              <p className="font-bold text-[#000080]">Wallpaper Color</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {WALLPAPER_COLORS.map((wp) => (
                  <button
                    key={wp.color}
                    type="button"
                    onClick={() => update({ wallpaperColor: wp.color })}
                    className={`flex items-center gap-1.5 px-2 py-1 text-[11px] ${
                      displaySettings.wallpaperColor === wp.color
                        ? 'win95-btn-pressed font-bold'
                        : 'win95-btn'
                    }`}
                  >
                    <span
                      className="inline-block h-3 w-3 border border-black"
                      style={{ backgroundColor: wp.color }}
                    />
                    <span>{wp.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Wallpaper Pattern */}
            <div>
              <p className="font-bold text-[#000080]">Wallpaper Pattern</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {PATTERNS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => update({ wallpaperPattern: p.id })}
                    className={`px-2.5 py-1 text-[11px] ${
                      displaySettings.wallpaperPattern === p.id
                        ? 'win95-btn-pressed font-bold'
                        : 'win95-btn'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Brightness Slider */}
            <div className="border-t border-[#c0c0c0] pt-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#000080]">
                  Screen Brightness
                </span>
                <span className="font-mono-code font-bold">
                  {displaySettings.brightness}%
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[10px] text-[#404040]">Dim</span>
                <input
                  type="range"
                  aria-label="Screen brightness"
                  min={50}
                  max={120}
                  step={5}
                  value={displaySettings.brightness}
                  onChange={(e) =>
                    update({ brightness: Number(e.target.value) })
                  }
                  className="flex-1 accent-[#000080]"
                />
                <span className="text-[10px] text-[#404040]">Bright</span>
              </div>
            </div>

            {/* Night Light & CRT */}
            <div className="space-y-1.5 border-t border-[#c0c0c0] pt-2.5">
              <div className="flex items-center justify-between">
                <span>Night Light (Warm Eye Comfort)</span>
                <button
                  type="button"
                  onClick={() => update({ nightLight: !displaySettings.nightLight })}
                  className="win95-btn px-3 py-0.5 text-[11px] font-bold"
                >
                  {displaySettings.nightLight ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>CRT Scanlines &amp; Glow</span>
                <button
                  type="button"
                  onClick={onToggleCrt}
                  className="win95-btn px-3 py-0.5 text-[11px] font-bold"
                >
                  {crtEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'sound' && (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#000080]">Master Volume</span>
                <span className="font-mono-code font-bold">
                  {muted ? 'Muted' : `${displaySettings.volume}%`}
                </span>
              </div>
              <input
                type="range"
                aria-label="System audio volume"
                min={0}
                max={100}
                step={5}
                value={muted ? 0 : displaySettings.volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (muted && v > 0) onToggleMute();
                  update({ volume: v });
                }}
                className="mt-1.5 w-full accent-[#000080]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#c0c0c0] pt-2.5">
              <span>Mute All System Sounds</span>
              <button
                type="button"
                onClick={onToggleMute}
                className="win95-btn px-3 py-0.5 text-[11px] font-bold"
              >
                {muted ? 'Muted' : 'Enabled'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span>Startup Chime on Login</span>
              <button
                type="button"
                onClick={() =>
                  update({ startupChime: !displaySettings.startupChime })
                }
                className="win95-btn px-3 py-0.5 text-[11px] font-bold"
              >
                {displaySettings.startupChime ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="border-t border-[#c0c0c0] pt-2.5">
              <button
                type="button"
                onClick={() => playStartupChime(muted, displaySettings.volume)}
                className="win95-btn px-3 py-1 text-[11px] font-bold"
              >
                Test System Chime
              </button>
            </div>
          </div>
        )}

        {tab === 'power' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#000080]">Idle Screensaver</span>
              <button
                type="button"
                onClick={() =>
                  update({
                    screensaverEnabled: !displaySettings.screensaverEnabled,
                  })
                }
                className="win95-btn px-3 py-0.5 text-[11px] font-bold"
              >
                {displaySettings.screensaverEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <p className="font-bold text-[#000080]">Wait Before Screensaver</p>
              <div className="mt-1.5 flex gap-1.5">
                {([30, 60, 120] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => update({ screensaverTimeoutSec: sec })}
                    className={`px-3 py-1 text-[11px] ${
                      displaySettings.screensaverTimeoutSec === sec
                        ? 'win95-btn-pressed font-bold'
                        : 'win95-btn'
                    }`}
                  >
                    {sec < 60 ? `${sec}s` : `${sec / 60} min`}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#c0c0c0] pt-2.5">
              <button
                type="button"
                onClick={onTriggerScreensaver}
                className="win95-btn px-3 py-1 text-[11px] font-bold"
              >
                Preview Screensaver Now
              </button>
            </div>
          </div>
        )}

        {tab === 'system' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 border-b border-[#c0c0c0] pb-2">
              <SPLogoPixelIcon size={28} />
              <div>
                <p className="font-bold text-[#000080]">SP OS 95 — v1.0</p>
                <p className="text-[11px] text-[#404040]">
                  {SP_OS_DATA.owner.name} • {SP_OS_DATA.owner.course}
                </p>
                <p className="text-[11px] text-[#404040]">
                  {SP_OS_DATA.owner.college}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeDisplaySettings({ ...DEFAULT_DISPLAY_SETTINGS })
                }
                className="win95-btn px-3 py-1 text-[11px] font-bold"
              >
                Reset Settings to Default
              </button>
              <button
                type="button"
                onClick={onReplayBoot}
                className="win95-btn px-3 py-1 text-[11px]"
              >
                Replay Boot &amp; Login
              </button>
              <button
                type="button"
                onClick={() => setShowSoundTest((v) => !v)}
                className="win95-btn px-2.5 py-1 text-[11px] text-[#404040]"
              >
                {showSoundTest ? 'Hide Sound Test' : 'Sound Test...'}
              </button>
            </div>

            {showSoundTest && (
              <div className="win95-sunken-grey space-y-2 p-2">
                <p className="font-bold text-[#000080]">
                  Hidden Sound Test (Web Audio Synth)
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => playKeyDown('a', muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Key Clack (A)
                  </button>
                  <button
                    type="button"
                    onClick={() => playKeyUp('a', muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Key Release
                  </button>
                  <button
                    type="button"
                    onClick={() => playKeyDown(' ', muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Spacebar
                  </button>
                  <button
                    type="button"
                    onClick={() => playKeyDown('Enter', muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Enter Key
                  </button>
                  <button
                    type="button"
                    onClick={() => playKeyDown('Backspace', muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Backspace
                  </button>
                  <button
                    type="button"
                    onClick={() => playMouseClick('down', 0, muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Mouse Left
                  </button>
                  <button
                    type="button"
                    onClick={() => playMouseClick('down', 2, muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Mouse Right
                  </button>
                  <button
                    type="button"
                    onClick={() => playCrtPowerOn(muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    CRT Power On
                  </button>
                  <button
                    type="button"
                    onClick={() => playCrtPowerOff(muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    CRT Power Off
                  </button>
                  <button
                    type="button"
                    onClick={() => playStartupChime(muted, displaySettings.volume)}
                    className="win95-btn px-2 py-1 text-[11px]"
                  >
                    Startup Chime
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
