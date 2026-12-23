/**
 * Synthesised 1990s mechanical keyboard, ball-mouse, and CRT monitor sound effects.
 * Zero audio files — 100% Web Audio API with a master gain + compressor and voice cap.
 */

export const SOUND_CONFIG = {
  masterGain: 0.72,
  maxVoices: 8,
  autoRepeatMinIntervalMs: 83, // ~12 triggers/sec max on held key

  keyPress: {
    noiseMinFreq: 2100,
    noiseMaxFreq: 3900,
    noiseQ: 2.2,
    noiseDurationMs: 18,
    noiseGain: 0.24,
    thockFreq: 150, // 120-180 Hz range
    thockEndFreq: 68,
    thockDurationMs: 30,
    thockGain: 0.28,
    pitchJitter: 0.08, // +/- 8%
    filterVolJitter: 0.15, // +/- 15%
  },

  keyRelease: {
    noiseFreq: 4200,
    noiseDurationMs: 10,
    noiseGain: 0.08,
    tickFreq: 280,
    tickDurationMs: 14,
    tickGain: 0.06,
  },

  spaceEnter: {
    thockFreq: 98, // 90-110 Hz heavier thock
    thockEndFreq: 48,
    thockDurationMs: 46,
    thockGain: 0.36,
    noiseFreq: 1750,
    noiseDurationMs: 24,
    noiseGain: 0.22,
    spaceSpringFreq: 680,
    spaceSpringGain: 0.045,
    spaceSpringDurationMs: 52,
  },

  backspace: {
    thockFreq: 118, // slightly deeper than letters
    thockEndFreq: 56,
    thockDurationMs: 36,
    thockGain: 0.31,
    noiseFreq: 2050,
    noiseDurationMs: 20,
    noiseGain: 0.2,
  },

  mouse: {
    downLeftFreq: 3100,
    downRightFreq: 2650,
    downThockFreq: 190,
    downDurationMs: 14,
    downGain: 0.2,
    upLeftFreq: 3800,
    upRightFreq: 3350,
    upDurationMs: 9,
    upGain: 0.1,
  },

  crt: {
    powerOnThunkFreq: 78,
    powerOnThunkDurationMs: 140,
    powerOnHumStartFreq: 110,
    powerOnHumEndFreq: 240,
    powerOnHumDurationMs: 420,
    mainsHumFreq: 60,
    mainsHumGain: 0.012,
    flybackWhineFreq: 15200,
    flybackWhineGain: 0.0028,
    powerOffTickFreq: 1850,
    powerOffFadeMs: 260,
  },
} as const;

let audioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let activeVoices = 0;
let lastRepeatTime = 0;

let mainsOsc: OscillatorNode | null = null;
let whineOsc: OscillatorNode | null = null;
let mainsGainNode: GainNode | null = null;
let whineGainNode: GainNode | null = null;

function ensureAudioGraph(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    compressorNode = audioCtx.createDynamicsCompressor();
    compressorNode.threshold.value = -16;
    compressorNode.knee.value = 18;
    compressorNode.ratio.value = 6;
    compressorNode.attack.value = 0.002;
    compressorNode.release.value = 0.12;

    masterGainNode = audioCtx.createGain();
    masterGainNode.gain.value = SOUND_CONFIG.masterGain;

    masterGainNode.connect(compressorNode);
    compressorNode.connect(audioCtx.destination);
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  if (!noiseBuffer) {
    const length = Math.floor(audioCtx.sampleRate * 0.12);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  return audioCtx && masterGainNode ? { ctx: audioCtx, master: masterGainNode } : null;
}

function jitter(val: number, ratio: number): number {
  return val * (1 + (Math.random() * 2 - 1) * ratio);
}

function clampVolume(volumePercent: number, muted: boolean): number {
  if (muted) return 0;
  return Math.max(0, Math.min(1, volumePercent / 100));
}

function tryAcquireVoice(durationMs: number): boolean {
  if (activeVoices >= SOUND_CONFIG.maxVoices) return false;
  activeVoices++;
  window.setTimeout(() => {
    activeVoices = Math.max(0, activeVoices - 1);
  }, durationMs + 15);
  return true;
}

const MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Tab',
  'Escape',
]);

export function isModifierKey(key: string): boolean {
  return MODIFIER_KEYS.has(key);
}

function playNoiseBurst(
  ctx: AudioContext,
  master: GainNode,
  freq: number,
  q: number,
  durationMs: number,
  gainVal: number,
) {
  if (!noiseBuffer || gainVal <= 0.0005) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.setValueAtTime(q, now);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gainVal, now + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  src.connect(filter);
  filter.connect(g);
  g.connect(master);

  src.start(now);
  src.stop(now + durationMs / 1000 + 0.01);
}

function playSineThock(
  ctx: AudioContext,
  master: GainNode,
  startFreq: number,
  endFreq: number,
  durationMs: number,
  gainVal: number,
) {
  if (gainVal <= 0.0005) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + durationMs / 1000);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gainVal, now + 0.0012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(g);
  g.connect(master);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.01);
}

export function playKeyDown(key: string, muted: boolean, volumePercent = 40, isRepeat = false) {
  if (muted || volumePercent <= 0 || isModifierKey(key)) return;

  if (isRepeat) {
    const nowMs = performance.now();
    if (nowMs - lastRepeatTime < SOUND_CONFIG.autoRepeatMinIntervalMs) return;
    lastRepeatTime = nowMs;
  } else {
    lastRepeatTime = performance.now();
  }

  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;

  const cfg = SOUND_CONFIG.keyPress;
  const maxDur = Math.max(cfg.noiseDurationMs, cfg.thockDurationMs, 48);
  if (!tryAcquireVoice(maxDur)) return;

  if (key === ' ' || key === 'Enter') {
    const sc = SOUND_CONFIG.spaceEnter;
    const pitchF = jitter(1, cfg.pitchJitter);
    const vF = jitter(1, cfg.filterVolJitter);
    playNoiseBurst(
      ctx,
      master,
      jitter(sc.noiseFreq, cfg.filterVolJitter),
      cfg.noiseQ,
      sc.noiseDurationMs,
      sc.noiseGain * vol * vF,
    );
    playSineThock(
      ctx,
      master,
      sc.thockFreq * pitchF,
      sc.thockEndFreq * pitchF,
      sc.thockDurationMs,
      sc.thockGain * vol * vF,
    );
    if (key === ' ') {
      playSineThock(
        ctx,
        master,
        jitter(sc.spaceSpringFreq, 0.05),
        sc.spaceSpringFreq * 0.85,
        sc.spaceSpringDurationMs,
        sc.spaceSpringGain * vol,
      );
    }
    return;
  }

  if (key === 'Backspace') {
    const bc = SOUND_CONFIG.backspace;
    const pitchF = jitter(1, cfg.pitchJitter);
    const vF = jitter(1, cfg.filterVolJitter);
    playNoiseBurst(
      ctx,
      master,
      jitter(bc.noiseFreq, cfg.filterVolJitter),
      cfg.noiseQ,
      bc.noiseDurationMs,
      bc.noiseGain * vol * vF,
    );
    playSineThock(
      ctx,
      master,
      bc.thockFreq * pitchF,
      bc.thockEndFreq * pitchF,
      bc.thockDurationMs,
      bc.thockGain * vol * vF,
    );
    return;
  }

  const baseNoiseFreq =
    cfg.noiseMinFreq + Math.random() * (cfg.noiseMaxFreq - cfg.noiseMinFreq);
  const pitchF = jitter(1, cfg.pitchJitter);
  const vF = jitter(1, cfg.filterVolJitter);

  playNoiseBurst(
    ctx,
    master,
    jitter(baseNoiseFreq, cfg.filterVolJitter),
    cfg.noiseQ,
    cfg.noiseDurationMs,
    cfg.noiseGain * vol * vF,
  );
  playSineThock(
    ctx,
    master,
    cfg.thockFreq * pitchF,
    cfg.thockEndFreq * pitchF,
    cfg.thockDurationMs,
    cfg.thockGain * vol * vF,
  );
}

export function playKeyUp(key: string, muted: boolean, volumePercent = 40) {
  if (muted || volumePercent <= 0 || isModifierKey(key)) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;

  const kr = SOUND_CONFIG.keyRelease;
  if (!tryAcquireVoice(kr.tickDurationMs)) return;

  playNoiseBurst(
    ctx,
    master,
    jitter(kr.noiseFreq, 0.12),
    2.6,
    kr.noiseDurationMs,
    kr.noiseGain * vol,
  );
  playSineThock(
    ctx,
    master,
    jitter(kr.tickFreq, 0.08),
    kr.tickFreq * 0.65,
    kr.tickDurationMs,
    kr.tickGain * vol,
  );
}

export function playMouseClick(
  phase: 'down' | 'up',
  button: number,
  muted: boolean,
  volumePercent = 40,
) {
  if (muted || volumePercent <= 0) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;

  const mc = SOUND_CONFIG.mouse;
  const isRight = button === 2;

  if (phase === 'down') {
    if (!tryAcquireVoice(mc.downDurationMs)) return;
    playNoiseBurst(
      ctx,
      master,
      jitter(isRight ? mc.downRightFreq : mc.downLeftFreq, 0.08),
      2.8,
      mc.downDurationMs,
      mc.downGain * vol,
    );
    playSineThock(
      ctx,
      master,
      jitter(mc.downThockFreq, 0.06),
      90,
      mc.downDurationMs,
      mc.downGain * 0.55 * vol,
    );
  } else {
    if (!tryAcquireVoice(mc.upDurationMs)) return;
    playNoiseBurst(
      ctx,
      master,
      jitter(isRight ? mc.upRightFreq : mc.upLeftFreq, 0.08),
      3.1,
      mc.upDurationMs,
      mc.upGain * vol,
    );
  }
}

export function playSoftClick(muted: boolean, volumePercent = 40) {
  playMouseClick('down', 0, muted, volumePercent);
}

export function playCrtPowerOn(muted: boolean, volumePercent = 40) {
  if (muted || volumePercent <= 0) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;
  const crt = SOUND_CONFIG.crt;
  const now = ctx.currentTime;

  // Low CRT thunk
  playSineThock(ctx, master, crt.powerOnThunkFreq, 34, crt.powerOnThunkDurationMs, 0.36 * vol);

  // Short rising degauss / warm-up hum
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(crt.powerOnHumStartFreq, now + 0.02);
  osc.frequency.exponentialRampToValueAtTime(
    crt.powerOnHumEndFreq,
    now + 0.02 + crt.powerOnHumDurationMs / 1000,
  );
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.08 * vol, now + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02 + crt.powerOnHumDurationMs / 1000);
  osc.connect(g);
  g.connect(master);
  osc.start(now + 0.02);
  osc.stop(now + 0.05 + crt.powerOnHumDurationMs / 1000);
}

export function startMainsHum(muted: boolean, volumePercent = 40) {
  stopMainsHum();
  if (muted || volumePercent <= 0) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;
  const crt = SOUND_CONFIG.crt;
  const now = ctx.currentTime;

  mainsOsc = ctx.createOscillator();
  mainsOsc.type = 'sine';
  mainsOsc.frequency.setValueAtTime(crt.mainsHumFreq, now);
  mainsGainNode = ctx.createGain();
  mainsGainNode.gain.setValueAtTime(0.0001, now);
  mainsGainNode.gain.linearRampToValueAtTime(crt.mainsHumGain * vol, now + 0.25);
  mainsOsc.connect(mainsGainNode);
  mainsGainNode.connect(master);
  mainsOsc.start(now);

  whineOsc = ctx.createOscillator();
  whineOsc.type = 'sine';
  whineOsc.frequency.setValueAtTime(crt.flybackWhineFreq, now);
  whineGainNode = ctx.createGain();
  whineGainNode.gain.setValueAtTime(0.0001, now);
  whineGainNode.gain.linearRampToValueAtTime(crt.flybackWhineGain * vol, now + 0.35);
  whineOsc.connect(whineGainNode);
  whineGainNode.connect(master);
  whineOsc.start(now);
}

export function updateMainsHumVolume(muted: boolean, volumePercent = 40) {
  if (!audioCtx || !mainsGainNode || !whineGainNode) return;
  const vol = clampVolume(volumePercent, muted);
  const crt = SOUND_CONFIG.crt;
  const now = audioCtx.currentTime;
  mainsGainNode.gain.setTargetAtTime(crt.mainsHumGain * vol, now, 0.04);
  whineGainNode.gain.setTargetAtTime(crt.flybackWhineGain * vol, now, 0.04);
}

export function stopMainsHum() {
  try {
    mainsOsc?.stop();
    mainsOsc?.disconnect();
    mainsGainNode?.disconnect();
  } catch {
    // ignore
  }
  try {
    whineOsc?.stop();
    whineOsc?.disconnect();
    whineGainNode?.disconnect();
  } catch {
    // ignore
  }
  mainsOsc = null;
  whineOsc = null;
  mainsGainNode = null;
  whineGainNode = null;
}

export function playCrtPowerOff(muted: boolean, volumePercent = 40) {
  stopMainsHum();
  if (muted || volumePercent <= 0) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;
  const crt = SOUND_CONFIG.crt;
  const now = ctx.currentTime;

  playNoiseBurst(ctx, master, crt.powerOffTickFreq, 3.0, 18, 0.16 * vol);

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + crt.powerOffFadeMs / 1000);
  g.gain.setValueAtTime(0.14 * vol, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + crt.powerOffFadeMs / 1000);
  osc.connect(g);
  g.connect(master);
  osc.start(now);
  osc.stop(now + crt.powerOffFadeMs / 1000 + 0.02);
}

export function playStartupChime(muted: boolean, volumePercent = 40) {
  if (muted || volumePercent <= 0) return;
  const vol = clampVolume(volumePercent, muted);
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, master } = graph;

  const notes = [261.63, 329.63, 392.0, 523.25];
  notes.forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.11;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.065 * vol, start + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

    osc.connect(g);
    g.connect(master);

    osc.start(start);
    osc.stop(start + 0.48);
  });
}
