/**
 * Web Audio API synthesizer for the smartphone ringtone and end-call beep.
 * AudioContext is created lazily only after a user tap/click.
 */

let phoneAudioCtx: AudioContext | null = null;
let ringIntervalId: number | null = null;
let activeOscillators: OscillatorNode[] = [];

function getPhoneAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!phoneAudioCtx) {
    phoneAudioCtx = new Ctx();
  }
  if (phoneAudioCtx.state === 'suspended') {
    phoneAudioCtx.resume().catch(() => {});
  }
  return phoneAudioCtx;
}

function playTwoToneBurst(ctx: AudioContext) {
  const now = ctx.currentTime;
  // Classic US/modern two-tone ringback: 440Hz + 480Hz for 1.0s
  const freqs = [440, 480];
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.11, now + 0.04);
  master.gain.setValueAtTime(0.11, now + 0.92);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 1.04);
  master.connect(ctx.destination);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.connect(master);
    osc.start(now);
    osc.stop(now + 1.06);
    activeOscillators.push(osc);
    osc.onended = () => {
      activeOscillators = activeOscillators.filter((o) => o !== osc);
    };
  });
}

export function startRingtone() {
  stopRingtone();
  const ctx = getPhoneAudioCtx();
  if (!ctx) return;

  playTwoToneBurst(ctx);
  ringIntervalId = window.setInterval(() => {
    if (phoneAudioCtx) {
      playTwoToneBurst(phoneAudioCtx);
    }
  }, 2200);
}

export function stopRingtone() {
  if (ringIntervalId !== null) {
    window.clearInterval(ringIntervalId);
    ringIntervalId = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // ignore
    }
  });
  activeOscillators = [];
}

export function playCallEndBeep() {
  const ctx = getPhoneAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.setValueAtTime(360, now + 0.14);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.36);
}
