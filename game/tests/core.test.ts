import { describe, expect, it } from 'vitest';
import * as K from '../src/core/constants.ts';
import { CourseBuilder, type Course } from '../src/core/course.ts';
import { replayInput } from '../src/core/replay.ts';
import { bonusFor, medalCount, newState, step, type State } from '../src/core/step.ts';
import { moverAt, TIERS } from '../src/core/course.ts';
import { COURSES } from '../src/courses/index.ts';
import { PRACTICE } from '../src/courses/practice.ts';
import replays from '../src/courses/replays.json';

const meta = { id: 't', version: 1, theme: 'meadow' as const, timeLimit: 20, goalDx: 55 };
const flat = () => new CourseBuilder().ground(60);
function play(c: Course, input: (tick: number) => boolean, until: (s: State) => boolean = () => false) {
  const s = newState(c);
  const seen: string[] = [];
  let top = s.y;
  while (s.phase === 'run' && !until(s)) {
    step(s, input(s.tick), c);
    seen.push(...s.events.map((e) => e.type));
    top = Math.max(top, s.y);
  }
  return { s, seen, top };
}
const tap = (at: number, len: number) => (t: number) => t >= at && t < at + len;

describe('ジャンプ', () => {
  it('長く押すほど高い', () => {
    const c = flat().build(meta)(1);
    const h = (len: number) => play(c, tap(30, len)).top - 3;
    expect(h(6)).toBeGreaterThan(1.3);
    expect(h(6)).toBeLessThan(1.9);
    expect(h(48)).toBeGreaterThan(3.7);
  });
  it('押し続けても跳ぶのは1回', () => {
    expect(play(flat().build(meta)(1), (t) => t >= 30).seen.filter((e) => e === 'jump')).toHaveLength(1);
  });
  it('着地の直前に押しても次のジャンプになる', () => {
    const c = flat().build(meta)(1);
    const s = newState(c);
    let landed = 0;
    while (!landed) { step(s, tap(30, 6)(s.tick), c); if (s.events.some((e) => e.type === 'land')) landed = s.tick; }
    const { seen } = play(c, (t) => tap(30, 6)(t) || tap(landed - 6, 3)(t));
    expect(seen.filter((e) => e === 'jump')).toHaveLength(2);
  });
});

describe('自動の動き', () => {
  it('1段は登り、2段は止まる', () => {
    expect(play(flat().block(10, 2, 1).build(meta)(1), () => false).s.phase).toBe('cleared');
    const wall = play(flat().block(10, 2, 2).build(meta)(1), () => false).s;
    expect(wall.failReason).toBe('time');
    expect(wall.x).toBeLessThan(10);
  });
  it('小さい敵は無傷で越え、その間に押すと倒す', () => {
    const c = flat().frenchie(20).build(meta)(1);
    const auto = play(c, () => false);
    expect(auto.s.balloons).toBe(K.START_BALLOONS);
    expect(auto.s.enemies[0].alive).toBe(true);
    const s = newState(c);
    while (s.hop < 0) step(s, false, c);
    step(s, true, c);
    expect(s.enemies[0].alive).toBe(false);
    expect(s.biscuits).toBe(2);
  });
});

describe('風船と失敗', () => {
  const pit = () => new CourseBuilder().ground(20).gap(9).ground(60).build(meta)(1);
  it('落ちると安全な場所へ戻り、使い切ると失敗する', () => {
    const { s, seen } = play(pit(), () => false);
    expect(seen.filter((e) => e === 'float')).toHaveLength(2);
    expect(s.failReason).toBe('hurt');
    expect(s.safeX).toBeLessThan(16);
  });
  it('ビスケットは0未満にならず、同じものは2度取れない', () => {
    const c = new CourseBuilder().ground(20).biscuits(8, 0, 3).biscuits(16, 0, 2).gap(9).ground(60).build(meta)(1);
    const { s } = play(c, () => false);
    expect(s.biscuits).toBe(0);
    expect(s.taken.size).toBe(5);
  });
  it('いばらに触れると風船を使う', () => {
    expect(play(flat().bramble(20, 2).build(meta)(1), () => false, (s) => s.float !== null).s.balloons).toBe(1);
  });
});

describe('壁キックとスピン', () => {
  it('壁で押すと逆へ跳び、着地すると右へ戻る', () => {
    const c = flat().block(12, 3, 6).build(meta)(1);
    const s = newState(c);
    let kicked = false;
    for (let i = 0; i < 1200 && s.phase === 'run'; i++) {
      step(s, s.wall > 0 && !kicked ? true : tap(130, 8)(s.tick), c);
      if (s.events.some((e) => e.type === 'kick')) { kicked = true; expect(s.dir).toBe(-1); }
      if (kicked && s.grounded) break;
    }
    expect(kicked).toBe(true);
    expect(s.dir).toBe(1);
  });
  it('スピンは滞空中に1回だけで、飛距離が伸びる', () => {
    const c = flat().build(meta)(1);
    const landAt = (input: (t: number) => boolean) => play(c, input, (s) => s.events.some((e) => e.type === 'land'));
    const plain = landAt(tap(30, 48));
    const spun = landAt((t) => tap(30, 48)(t) || tap(84, 3)(t) || tap(92, 3)(t));
    expect(spun.seen.filter((e) => e === 'spin')).toHaveLength(1);
    expect(spun.s.x - plain.s.x).toBeGreaterThan(1);
  });
});

describe('動くもの', () => {
  it('決まった道を往復して元に戻る', () => {
    const m = { kind: 'lift' as const, x: 1, y: 2, w: 3, dx: 0, dy: 3, period: 2, phase: 0 };
    expect(moverAt(m, 0)).toEqual({ x: 1, y: 2 });
    expect(moverAt(m, 120)).toEqual({ x: 1, y: 5 });
    expect(moverAt(m, 240)).toEqual({ x: 1, y: 2 });
  });
  it('上下する足場に乗り続けられる', () => {
    const c = new CourseBuilder().ground(10).gap(40).lift(0, 0, 40, [0, 3], 1.5, 0.24).ground(20).build(meta)(1);
    const s = newState(c);
    while (s.x < 45) { step(s, false, c); if (s.x > 11) expect(s.lift).toBe(0); }
  });
  it('歯車に当たると風船を使う', () => {
    const c = flat().gear(20, 0.5, [0, 0], 2).build(meta)(1);
    expect(play(c, () => false, (s) => s.float !== null).s.balloons).toBe(1);
  });
});

describe.each(COURSES)('コース $id', ({ id, build }) => {
  const all = replays as Record<string, { version: number; toggles: number[] }>;
  it.each(TIERS)('段階%i: お手本で5枚取り、無傷でゴールできる', (tier) => {
    const c = build(tier);
    const replay = all[`${id}-${tier}`];
    expect(replay.version).toBe(c.version);
    expect(c.medals).toHaveLength(5);
    const { s } = play(c, replayInput(replay));
    expect(s.phase).toBe('cleared');
    expect(medalCount(s)).toBe(5);
    expect(s.balloons).toBe(K.START_BALLOONS);
    expect(play(c, replayInput(replay)).s).toEqual(s);
  });
  it('何もしないとゴールできない', () => expect(play(build(1), () => false).s.phase).toBe('failed'));
});

it('高く通るほどボーナスが大きい', () => expect([0, 1, 2.5, 4].map(bonusFor)).toEqual([0, 5, 10, 20]));

describe('練習', () => {
  const c = PRACTICE.build(1);
  it('操作しなくても失敗にならず、風船も減らない', () => {
    const { s } = play(c, () => false, (s) => s.tick > 120 * 100);
    expect(s.phase).toBe('run');
    expect(s.balloons).toBe(K.START_BALLOONS);
    expect(s.x).toBeLessThan(28);
  });
  it('教えたい動きをすべて使って終えられる', () => {
    const { s, seen } = play(c, replayInput(replays['practice-1']));
    expect(s.phase).toBe('cleared');
    for (const move of ['jump', 'kick', 'spin', 'hop']) expect(seen).toContain(move);
  });
  it('長押しなし、壁キックなし、スピンなしでは、それぞれの場所を越えられない', () => {
    const stuck = (input: (t: number, s: State) => boolean, startX: number, startY: number) => {
      const s = newState(c);
      s.x = s.safeX = startX; s.y = s.safeY = startY;
      let far = 0;
      while (s.tick < 120 * 40) { step(s, input(s.tick, s), c); far = Math.max(far, s.x); }
      return far;
    };
    expect(stuck((t) => t % 40 < 6, 47, 3)).toBeLessThan(54); // 短いタップだけ
    for (let j = 0; j < 80; j += 2) { // 1回跳ぶだけ。タイミングを変えて全部試す
      const s = newState(c);
      s.x = s.safeX = 114; s.y = s.safeY = 3;
      while (!s.float && s.x < 128) step(s, s.tick >= j && s.tick < j + 48, c);
      expect(s.float).not.toBeNull();
    }
    expect(stuck((_, s) => s.grounded || (s.rising && s.dir === 1), 86, 3)).toBeLessThan(98); // 壁で押さない
  });
});
