import { settings } from '../progress/settings.ts';
import type { SongName } from './songs.ts';
import { playCell, playSound, type Sound } from './synth.ts';

let ctx: AudioContext | null = null;
let master: AudioNode;
let bus: GainNode | null = null; // 今の曲の出口。止める時はこれを絞って捨てる
let wanted: SongName | null = null;
let playing: SongName | null = null;
let cell = 0;
let nextAt = 0;
let timer = 0;
let streak = 0;
let lastBiscuit = 0;

/** ブラウザは、最初の操作があるまで音を出せない */
function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      const limiter = ctx.createDynamicsCompressor();
      limiter.connect(ctx.destination);
      master = limiter;
    }
    if (ctx.state !== 'running' && !document.hidden) void ctx.resume().then(sync, () => {});
    sync();
  } catch {
    ctx = null; // 音を使えない環境では無音で遊べる
  }
}

export function startAudio() {
  for (const type of ['pointerup', 'keydown', 'click']) addEventListener(type, unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume().catch(() => {});
  });
}

function sync() {
  const target = settings().music ? wanted : null;
  if (!ctx || target === playing) return;
  clearInterval(timer);
  if (bus) {
    const old = bus;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    setTimeout(() => old.disconnect(), 400);
    bus = null;
  }
  playing = target;
  if (!target) return;
  bus = ctx.createGain();
  bus.gain.value = 1;
  bus.connect(master);
  cell = 0;
  nextAt = ctx.currentTime + 0.08;
  fill();
  timer = window.setInterval(fill, 60);
}

function fill() {
  if (!ctx || !bus || !playing || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.25) nextAt += playCell(ctx, bus, playing, cell++, nextAt);
}

export function music(name: SongName | null) {
  wanted = name;
  sync();
}
export const refreshAudio = sync;

export function sfx(sound: Sound, n = 0) {
  if (!ctx || ctx.state !== 'running' || !settings().sfx) return;
  const now = ctx.currentTime;
  if (sound === 'biscuit') {
    streak = now - lastBiscuit < 0.4 ? streak + 1 : 0;
    lastBiscuit = now;
    n = streak;
  }
  playSound(ctx, master, sound, now, n);
}
