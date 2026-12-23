import { getDisplaySettings } from './osStorage';

let roomAudioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!roomAudioCtx) roomAudioCtx = new Ctx();
  if (roomAudioCtx.state === 'suspended') {
    roomAudioCtx.resume().catch(() => {});
  }
  return roomAudioCtx;
}

function getRoomVolume(): number {
  const settings = getDisplaySettings();
  return Math.max(0, Math.min(1, settings.volume / 100));
}

export function playSwitchClick(isMuted = false) {
  if (isMuted) return;
  const vol = getRoomVolume();
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1400, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.18 * vol, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

export function playFlipTick(isMuted = false) {
  if (isMuted) return;
  const vol = getRoomVolume();
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.018);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.09 * vol, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.028);
}

export function playRobotBeep(isMuted = false) {
  if (isMuted) return;
  const vol = getRoomVolume();
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;

  const notes = [660, 880];
  notes.forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.06);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.11 * vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.09);
  });
}

export function playCradleTick(intensity = 1, isMuted = false) {
  if (isMuted) return;
  const vol = getRoomVolume();
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const clamped = Math.max(0.15, Math.min(1, intensity));
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2400, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.016);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.14 * clamped * vol, now + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.025);
}
