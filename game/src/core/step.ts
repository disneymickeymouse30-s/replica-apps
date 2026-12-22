import * as K from './constants.ts';
import { BISCUIT, BRAMBLE, EMPTY, moverAt, PLANK, SOLID, tileAt, type Course } from './course.ts';

export interface Enemy { x: number; y: number; dir: number; alive: boolean }
export type GameEvent =
  | { type: 'jump' | 'land' | 'kick' | 'spin' | 'climb' | 'hop' | 'float' | 'drop' }
  | { type: 'biscuit' | 'medal' | 'hurt'; x: number; y: number }
  | { type: 'stomp'; x: number; y: number; gain: number };

export interface State {
  tick: number;
  phase: 'run' | 'cleared' | 'failed';
  failReason: 'time' | 'hurt' | null;
  x: number; y: number; vy: number;
  dir: number; // 1 = 右。壁キックで反転し、着地すると右に戻る
  grounded: boolean;
  lift: number; // 乗っている動く足場の番号。なければ -1
  wall: number; // 壁に触れてから壁キックできる残り時間
  spin: number; // スピンの残り時間
  spun: boolean; // この滞空でもうスピンしたか
  down: boolean;
  rising: boolean; // 押し続けて高く跳んでいる途中
  coyote: number; buffer: number;
  climbTo: number | null;
  hop: number; // 飛び越えている敵の番号。なければ -1
  combo: number;
  invuln: number;
  balloons: number;
  float: { fromX: number; fromY: number; t: number } | null;
  safeX: number; safeY: number;
  biscuits: number;
  taken: Set<number>;
  medals: boolean[];
  enemies: Enemy[];
  goalBonus: number;
  events: GameEvent[];
}

export function newState(c: Course): State {
  return {
    tick: 0, phase: 'run', failReason: null, x: 2, y: 3, vy: 0, dir: 1, grounded: true, lift: -1, wall: 0, spin: 0, spun: false, down: false,
    rising: false, coyote: 0, buffer: 0, climbTo: null, hop: -1, combo: 0, invuln: 0,
    balloons: K.START_BALLOONS, float: null, safeX: 2, safeY: 3, biscuits: 0, taken: new Set(),
    medals: c.medals.map(() => false),
    enemies: c.enemies.map(([x, y]) => ({ x, y, dir: -1, alive: true })),
    goalBonus: 0, events: [],
  };
}

export function cloneState(s: State): State {
  return {
    ...s, float: s.float && { ...s.float }, taken: new Set(s.taken), medals: [...s.medals],
    enemies: s.enemies.map((e) => ({ ...e })), events: [],
  };
}

export const timeLeft = (s: State, c: Course) => Math.max(0, c.timeLimit - s.tick * K.DT);
export const medalCount = (s: State) => s.medals.filter(Boolean).length;
export const score = (s: State) => s.biscuits + medalCount(s) * K.MEDAL_VALUE + s.goalBonus;

const solid = (c: Course, x: number, y: number) => tileAt(c, x, y) === SOLID;
const floorLike = (t: number) => t === SOLID || t === PLANK;

/** 1/120秒進める。s を書き換える。同じコースと入力なら必ず同じ結果になる。 */
export function step(s: State, down: boolean, c: Course): void {
  s.events = [];
  if (s.phase !== 'run') return;
  s.tick++;
  const pressed = down && !s.down;
  s.down = down;
  if (!c.practice && timeLeft(s, c) <= 0) {
    s.phase = 'failed';
    s.failReason = 'time';
    return;
  }
  moveEnemies(s, c);
  if (s.float) {
    moveFloat(s, pressed);
    return;
  }
  if (pressed) s.buffer = K.BUFFER;
  else if (s.buffer > 0) s.buffer--;
  if (s.invuln > 0) s.invuln--;
  s.coyote = s.grounded ? K.COYOTE : Math.max(0, s.coyote - 1);
  if (s.wall > 0) s.wall--;
  if (s.spin > 0) s.spin--;
  if (!down) s.rising = false;

  if (s.buffer > 0 && (s.coyote > 0 || s.hop >= 0 || s.climbTo !== null)) jump(s, down);
  else if (s.buffer > 0 && s.wall > 0) kick(s, down);
  else if (pressed && !s.spun && !s.grounded && roomToSpin(s, c)) spin(s);
  else if (s.grounded) tryHop(s);

  moveX(s, c);
  moveY(s, c);
  collect(s, c);
  touchEnemies(s, c);
  if (s.phase === 'run' && !s.float) touchHazards(s, c);
  if (s.phase === 'run' && !s.float) {
    rememberSafe(s, c);
    if (s.x >= c.goalX) finish(s, c);
  }
}

function jump(s: State, down: boolean) {
  if (s.hop >= 0) defeat(s, s.hop);
  s.vy = K.JUMP_V;
  s.rising = down;
  s.grounded = false;
  s.climbTo = null;
  s.hop = s.lift = -1;
  s.buffer = s.coyote = s.wall = 0;
  s.events.push({ type: 'jump' });
}

function kick(s: State, down: boolean) {
  s.vy = K.KICK_V;
  s.dir = -s.dir;
  s.rising = down;
  s.spun = false;
  s.buffer = s.wall = s.spin = 0;
  s.events.push({ type: 'kick' });
}

function spin(s: State) {
  s.spin = K.SPIN_TICKS;
  s.spun = true;
  s.vy = Math.max(s.vy, K.SPIN_LIFT);
  s.events.push({ type: 'spin' });
}

/** すぐ着地する、または壁に触れる時は、スピンではなく次の動作の予約として扱う */
function roomToSpin(s: State, c: Course): boolean {
  const ahead = s.x + s.dir * (K.HALF_W + K.RUN_SPEED * 0.1);
  if (solid(c, Math.floor(ahead), Math.floor(s.y + 0.3))) return false;
  if (s.vy > 0) return true;
  for (let y = Math.floor(s.y); y >= Math.floor(s.y - K.SPIN_CLEAR); y--)
    for (const x of [s.x, ahead]) if (floorLike(tileAt(c, Math.floor(x), y))) return false;
  return !c.movers.some((m) => {
    if (m.kind !== 'lift') return false;
    const p = moverAt(m, s.tick);
    return ahead > p.x && s.x < p.x + m.w && p.y <= s.y && s.y - p.y < K.SPIN_CLEAR;
  });
}

const airborneReset = { hop: -1, combo: 0, dir: 1, spin: 0, spun: false, wall: 0 };

function tryHop(s: State) {
  const i = s.enemies.findIndex(
    (e) => e.alive && e.x > s.x && e.x - s.x < K.HOP_RANGE && Math.abs(e.y - s.y) < 0.3,
  );
  if (i < 0) return;
  s.hop = i;
  s.vy = K.HOP_V;
  s.grounded = false;
  s.coyote = 0;
  s.events.push({ type: 'hop' });
}

function moveX(s: State, c: Course) {
  s.x = Math.max(K.HALF_W, s.x + s.dir * K.RUN_SPEED * K.DT);
  const tx = Math.floor(s.x + s.dir * K.HALF_W);
  const feet = Math.floor(s.y + 0.001);
  const head = Math.floor(s.y + K.HEIGHT - 0.02);
  let hit = false;
  for (let y = feet; y <= head; y++) hit ||= solid(c, tx, y);
  if (!hit) return;
  s.x = s.dir > 0 ? tx - K.HALF_W - 1e-6 : tx + 1 + K.HALF_W + 1e-6;
  if (s.climbTo !== null) return;
  // 1段の段差、または空中であと少し届かない縁は自動で登る
  const top = feet + 1;
  const reachable = s.grounded || (s.vy <= 2 && top - s.y <= K.LEDGE_REACH);
  if (reachable && solid(c, tx, feet) && !solid(c, tx, top) && !solid(c, Math.floor(s.x), top)) {
    s.climbTo = top;
    s.wall = 0;
    s.events.push({ type: 'climb' });
  } else if (!s.grounded) {
    s.wall = K.COYOTE;
    s.spin = 0;
    s.vy = Math.max(s.vy, -K.SLIDE_FALL);
  }
}

function moveY(s: State, c: Course) {
  if (s.climbTo !== null) {
    s.y += K.CLIMB_SPEED * K.DT;
    s.vy = 0;
    if (s.y >= s.climbTo) {
      s.y = s.climbTo;
      s.climbTo = null;
      Object.assign(s, airborneReset);
      s.grounded = true;
    }
    return;
  }
  const g = s.vy > 0 ? (s.rising || s.hop >= 0 ? K.G_HOLD : K.G_CUT) : K.G_FALL;
  s.vy = Math.max(s.vy - g * K.DT, s.spin > 0 ? -K.SPIN_FALL : -K.MAX_FALL);
  const prev = s.y;
  s.y += s.vy * K.DT;
  const wasGrounded = s.grounded;
  s.grounded = false;
  const x0 = Math.floor(s.x - K.HALF_W + 0.05);
  const x1 = Math.floor(s.x + K.HALF_W - 0.05);
  if (s.vy <= 0) {
    if (landOnLift(s, c, prev)) {
      if (!wasGrounded) s.events.push({ type: 'land' });
      return;
    }
    const ty = Math.floor(s.y);
    const top = ty + 1;
    if (prev < top) return;
    for (let x = x0; x <= x1; x++) {
      if (!floorLike(tileAt(c, x, ty))) continue;
      s.y = top;
      s.vy = 0;
      s.grounded = true;
      Object.assign(s, airborneReset);
      if (!wasGrounded) s.events.push({ type: 'land' });
      return;
    }
  } else {
    const ty = Math.floor(s.y + K.HEIGHT);
    for (let x = x0; x <= x1; x++) {
      if (!solid(c, x, ty)) continue;
      s.y = ty - K.HEIGHT - 1e-6;
      s.vy = 0;
      return;
    }
  }
}

function landOnLift(s: State, c: Course, prev: number): boolean {
  const riding = s.lift;
  s.lift = -1;
  for (let i = 0; i < c.movers.length; i++) {
    const m = c.movers[i];
    if (m.kind !== 'lift') continue;
    const now = moverAt(m, s.tick);
    const was = moverAt(m, s.tick - 1);
    if (s.x + K.HALF_W < now.x || s.x - K.HALF_W > now.x + m.w) continue;
    if (riding !== i && (prev < was.y - K.LIFT_REACH || s.y > now.y)) continue;
    s.y = now.y;
    s.x += now.x - was.x;
    s.vy = 0;
    s.grounded = true;
    Object.assign(s, airborneReset);
    s.lift = i;
    return true;
  }
  return false;
}

function collect(s: State, c: Course) {
  const pad = 0.15;
  for (let y = Math.floor(s.y - pad); y <= Math.floor(s.y + K.HEIGHT + pad); y++)
    for (let x = Math.floor(s.x - K.HALF_W - pad); x <= Math.floor(s.x + K.HALF_W + pad); x++) {
      const i = y * c.w + x;
      if (tileAt(c, x, y) !== BISCUIT || s.taken.has(i)) continue;
      s.taken.add(i);
      s.biscuits++;
      s.events.push({ type: 'biscuit', x: x + 0.5, y: y + 0.5 });
    }
  c.medals.forEach(([x, y], i) => {
    if (s.medals[i] || Math.abs(x - s.x) > 0.8 || Math.abs(y - s.y - K.HEIGHT / 2) > 0.9) return;
    s.medals[i] = true;
    s.events.push({ type: 'medal', x, y });
  });
}

function moveEnemies(s: State, c: Course) {
  for (const e of s.enemies) {
    if (!e.alive || e.x - s.x > K.ENEMY_WAKE || s.x - e.x > K.ENEMY_WAKE) continue;
    const nx = e.x + e.dir * K.ENEMY_SPEED * K.DT;
    const edge = Math.floor(nx + e.dir * K.ENEMY_HALF_W);
    if (solid(c, edge, e.y) || !floorLike(tileAt(c, edge, e.y - 1)) || tileAt(c, edge, e.y) === BRAMBLE)
      e.dir = -e.dir;
    else e.x = nx;
  }
}

function defeat(s: State, i: number) {
  const e = s.enemies[i];
  if (!e.alive) return;
  e.alive = false;
  const gain = 2 + s.combo++;
  s.biscuits += gain;
  s.events.push({ type: 'stomp', x: e.x, y: e.y, gain });
}

function touchEnemies(s: State, c: Course) {
  for (let i = 0; i < s.enemies.length; i++) {
    const e = s.enemies[i];
    if (!e.alive || i === s.hop || Math.abs(e.x - s.x) > K.HALF_W + K.ENEMY_HALF_W) continue;
    if (s.y >= e.y + K.ENEMY_H || s.y + K.HEIGHT <= e.y) continue;
    if (s.vy < 0 && s.y > e.y + 0.2) {
      defeat(s, i);
      s.vy = s.down ? K.BOUNCE_HIGH : K.BOUNCE_LOW;
      s.rising = true;
      s.hop = -1;
      s.spin = 0;
      s.spun = false;
    } else if (s.invuln === 0 && s.hop < 0) {
      hurt(s, c);
      return;
    }
  }
}

function touchHazards(s: State, c: Course) {
  if (s.y < -1.5) return hurt(s, c);
  if (s.invuln > 0) return;
  const y = Math.floor(s.y + 0.15);
  for (const dx of [-0.2, 0.2])
    if (tileAt(c, Math.floor(s.x + dx), y) === BRAMBLE && s.y - y < 0.6) return hurt(s, c);
  for (const m of c.movers) {
    if (m.kind !== 'gear') continue;
    const p = moverAt(m, s.tick);
    const gx = Math.max(s.x - K.HALF_W, Math.min(p.x, s.x + K.HALF_W)) - p.x;
    const gy = Math.max(s.y, Math.min(p.y, s.y + K.HEIGHT)) - p.y;
    if (gx * gx + gy * gy < K.GEAR_HIT * K.GEAR_HIT) return hurt(s, c);
  }
}

function hurt(s: State, c: Course) {
  s.events.push({ type: 'hurt', x: s.x, y: s.y });
  if (!c.practice && s.balloons === 0) {
    s.phase = 'failed';
    s.failReason = 'hurt';
    return;
  }
  if (!c.practice) s.balloons--;
  s.biscuits = Math.max(0, s.biscuits - K.HURT_COST);
  s.float = { fromX: s.x, fromY: Math.max(s.y, 0), t: 0 };
  Object.assign(s, { vy: 0, grounded: false, rising: false, climbTo: null, buffer: 0, coyote: 0, lift: -1, ...airborneReset });
  s.events.push({ type: 'float' });
}

/** 風船で直前の安全な足場の上まで戻り、タップで降りる */
function moveFloat(s: State, pressed: boolean) {
  const f = s.float!;
  f.t++;
  const p = Math.min(1, f.t / K.FLOAT_TICKS);
  const ease = p * p * (3 - 2 * p);
  s.x = f.fromX + (s.safeX - f.fromX) * ease;
  s.y = f.fromY + (s.safeY + K.FLOAT_H - f.fromY) * ease;
  if (p < 1 || !(pressed || f.t >= K.FLOAT_AUTO_DROP)) return;
  s.float = null;
  s.invuln = K.INVULN;
  s.events.push({ type: 'drop' });
}

function rememberSafe(s: State, c: Course) {
  if (!s.grounded || s.lift >= 0) return;
  const x = Math.floor(s.x);
  for (let i = -1; i <= 4; i++) {
    if (!floorLike(tileAt(c, x + i, s.y - 1))) return;
    const t = tileAt(c, x + i, s.y);
    if (t !== EMPTY && t !== BISCUIT) return;
  }
  s.safeX = s.x;
  s.safeY = s.y;
}

export function bonusFor(height: number): number {
  return height >= 3.2 ? 20 : height >= 2 ? 10 : height >= 0.8 ? 5 : 0;
}

function finish(s: State, c: Course) {
  s.goalBonus = bonusFor(s.y - c.goalY);
  s.phase = 'cleared';
}
