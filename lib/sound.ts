// Lightweight procedural Web Audio engine for FORN's optional ASMR oven ambience.
// Muted by default until the user explicitly enables it.

let ctx: AudioContext | null = null;
let enabled = false;
let fireTimer: number | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  return ctx;
}

export function isOvenSoundEnabled() {
  return enabled;
}

function playCrackle() {
  const c = ensureContext();
  if (!c || !enabled) return;
  const now = c.currentTime;
  const dur = 0.025 + Math.random() * 0.03;
  const bufferSize = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.6);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const source = c.createBufferSource();
  source.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1100 + Math.random() * 1800;
  filter.Q.value = 2.2;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.022 + Math.random() * 0.02, now);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  source.start(now);
}

export function playSizzle() {
  if (!enabled) return;
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime;
  const dur = 0.24;
  const bufferSize = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const source = c.createBufferSource();
  source.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 3200;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  source.start(now);
}

export function playCrisp() {
  if (!enabled) return;
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);

  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.065);
}

export function setOvenSound(next: boolean) {
  enabled = next;
  if (fireTimer) {
    window.clearInterval(fireTimer);
    fireTimer = null;
  }
  if (next) {
    ensureContext();
    playCrisp();
    // Subtle occasional hearth crackle loop
    fireTimer = window.setInterval(() => {
      if (enabled && Math.random() > 0.32) playCrackle();
    }, 620);
  }
  window.dispatchEvent(new Event("forn:sound"));
}
