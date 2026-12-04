// Tiny synth: every sound is generated, no audio files to load.
let ctx = null, master = null, musicBus = null, sfxBus = null, musicTimer = null;
let muted = localStorage.getItem('bp_muted') === '1';

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(comp);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.16; musicBus.connect(comp);
}
export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  localStorage.setItem('bp_muted', muted ? '1' : '0');
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  return muted;
}

function tone(freq, { type = 'sine', dur = 0.12, vol = 0.5, at = 0, slide = 0, bus = sfxBus, attack = 0.005 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(bus);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise({ dur = 0.3, vol = 0.3, at = 0, filter = 1200, sweep = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(filter, t0);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(sfxBus);
  src.start(t0);
}

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export const sfx = {
  tap: () => tone(880, { type: 'triangle', dur: 0.06, vol: 0.25 }),
  click: () => { tone(660, { type: 'square', dur: 0.05, vol: 0.12 }); tone(990, { type: 'triangle', dur: 0.06, vol: 0.15, at: 0.03 }); },
  coin: (k = 0) => { tone(NOTE(84 + k), { type: 'square', dur: 0.07, vol: 0.12 }); tone(NOTE(91 + k), { type: 'square', dur: 0.16, vol: 0.12, at: 0.06 }); },
  tick: (k = 0) => tone(NOTE(72 + (k % 24)), { type: 'triangle', dur: 0.04, vol: 0.12 }),
  good: () => [72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), { type: 'triangle', dur: 0.18, vol: 0.3, at: i * 0.06 })),
  bad: () => { tone(220, { type: 'sawtooth', dur: 0.28, vol: 0.18, slide: 0.5 }); tone(160, { type: 'square', dur: 0.3, vol: 0.12, slide: 0.6, at: 0.05 }); },
  squash: (k = 0) => { noise({ dur: 0.08, vol: 0.35, filter: 2500 }); tone(NOTE(60 + Math.min(k, 14) * 2), { type: 'square', dur: 0.09, vol: 0.18 }); },
  place: (k = 0) => tone(NOTE(60 + (k % 12) * 1), { type: 'triangle', dur: 0.12, vol: 0.3 }),
  perfect: (k = 0) => { const b = 67 + Math.min(k, 12) * 2; [0, 4, 7, 12].forEach((n, i) => tone(NOTE(b + n), { type: 'triangle', dur: 0.14, vol: 0.22, at: i * 0.035 })); },
  whoosh: () => noise({ dur: 0.35, vol: 0.25, filter: 400, sweep: 4000 }),
  thud: () => { tone(90, { type: 'sine', dur: 0.25, vol: 0.6, slide: 0.5 }); noise({ dur: 0.12, vol: 0.2, filter: 600 }); },
  pickup: (k = 0) => { tone(NOTE(76 + (k % 8)), { type: 'square', dur: 0.06, vol: 0.12 }); tone(NOTE(83 + (k % 8)), { type: 'triangle', dur: 0.14, vol: 0.2, at: 0.05 }); },
  launch: () => { noise({ dur: 2.6, vol: 0.5, filter: 300, sweep: 2400 }); tone(70, { type: 'sawtooth', dur: 2.4, vol: 0.2, slide: 3 }); },
  hype: (k = 0) => tone(NOTE(55 + (k % 30)), { type: 'square', dur: 0.05, vol: 0.1 }),
  win: () => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), { type: 'triangle', dur: 0.3, vol: 0.25, at: i * 0.07 })),
  go: () => { tone(NOTE(84), { type: 'square', dur: 0.25, vol: 0.2 }); tone(NOTE(91), { type: 'triangle', dur: 0.3, vol: 0.2 }); },
  count: () => tone(NOTE(72), { type: 'square', dur: 0.12, vol: 0.15 }),
};

// ---- background loop: bass + arp, 112 bpm ----
const PROG = [[45, 57, 60, 64], [41, 53, 57, 60], [36, 48, 52, 55], [43, 55, 59, 62]]; // Am F C G
export function startMusic() {
  if (!ctx || musicTimer) return;
  const step = 60 / 112 / 2; // eighth notes
  let next = ctx.currentTime + 0.1, i = 0;
  musicTimer = setInterval(() => {
    while (next < ctx.currentTime + 0.3) {
      const bar = Math.floor(i / 8) % 4, s = i % 8;
      const ch = PROG[bar];
      const at = next - ctx.currentTime;
      if (s % 2 === 0) tone(NOTE(ch[0]), { type: 'triangle', dur: step * 1.8, vol: 0.5, at, bus: musicBus });
      const arp = [1, 2, 3, 2, 1, 3, 2, 3][s];
      tone(NOTE(ch[arp] + 12), { type: 'square', dur: step * 0.8, vol: 0.12, at, bus: musicBus });
      if (s === 0 || s === 4) noise({ dur: 0.06, vol: 0.06, at, filter: 8000 });
      next += step; i++;
    }
  }, 60);
}
export function stopMusic() { clearInterval(musicTimer); musicTimer = null; }
export function vibrate(ms = 15) { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } }
