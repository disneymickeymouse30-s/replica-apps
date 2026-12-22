import { describe, expect, it } from 'vitest';
import * as K from '../src/core/constants.ts';
import { CourseBuilder, type Course } from '../src/core/course.ts';
import { replayInput } from '../src/core/replay.ts';
import { bonusFor, medalCount, newState, step, type State } from '../src/core/step.ts';
import { course11 } from '../src/courses/1-1.ts';
import replay from '../src/courses/1-1.replay.json';

const meta = { id: 't', version: 1, timeLimit: 20, goalDx: 55 };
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
    const c = flat().build(meta);
    const h = (len: number) => play(c, tap(30, len)).top - 3;
    expect(h(6)).toBeGreaterThan(1.3);
    expect(h(6)).toBeLessThan(1.9);
    expect(h(48)).toBeGreaterThan(3.7);
  });
  it('押し続けても跳ぶのは1回', () => {
    expect(play(flat().build(meta), (t) => t >= 30).seen.filter((e) => e === 'jump')).toHaveLength(1);
  });
  it('着地の直前に押しても次のジャンプになる', () => {
    const c = flat().build(meta);
    const s = newState(c);
    let landed = 0;
    while (!landed) { step(s, tap(30, 6)(s.tick), c); if (s.events.some((e) => e.type === 'land')) landed = s.tick; }
    const { seen } = play(c, (t) => tap(30, 6)(t) || tap(landed - 6, 3)(t));
    expect(seen.filter((e) => e === 'jump')).toHaveLength(2);
  });
});

describe('自動の動き', () => {
  it('1段は登り、2段は止まる', () => {
    expect(play(flat().block(10, 2, 1).build(meta), () => false).s.phase).toBe('cleared');
    const wall = play(flat().block(10, 2, 2).build(meta), () => false).s;
    expect(wall.failReason).toBe('time');
    expect(wall.x).toBeLessThan(10);
  });
  it('小さい敵は無傷で越え、その間に押すと倒す', () => {
    const c = flat().robo(20).build(meta);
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
  const pit = () => new CourseBuilder().ground(20).gap(9).ground(60).build(meta);
  it('落ちると安全な場所へ戻り、使い切ると失敗する', () => {
    const { s, seen } = play(pit(), () => false);
    expect(seen.filter((e) => e === 'float')).toHaveLength(2);
    expect(s.failReason).toBe('hurt');
    expect(s.safeX).toBeLessThan(16);
  });
  it('ビスケットは0未満にならず、同じものは2度取れない', () => {
    const c = new CourseBuilder().ground(20).biscuits(8, 0, 3).biscuits(16, 0, 2).gap(9).ground(60).build(meta);
    const { s } = play(c, () => false);
    expect(s.biscuits).toBe(0);
    expect(s.taken.size).toBe(5);
  });
  it('いばらに触れると風船を使う', () => {
    expect(play(flat().bramble(20, 2).build(meta), () => false, (s) => s.float !== null).s.balloons).toBe(1);
  });
});

describe('コース 1-1', () => {
  const rerun = () => play(course11, replayInput(replay)).s;
  it('お手本は今の版で作られている', () => expect(replay.version).toBe(course11.version));
  it('5枚のメダルを取り、無傷でゴールできる', () => {
    const s = rerun();
    expect(s.phase).toBe('cleared');
    expect(medalCount(s)).toBe(5);
    expect(course11.medals).toHaveLength(5);
    expect(s.balloons).toBe(K.START_BALLOONS);
  });
  it('同じ入力なら同じ結果になる', () => expect(rerun()).toEqual(rerun()));
  it('何もしないとゴールできない', () => expect(play(course11, () => false).s.phase).toBe('failed'));
  it('高く通るほどボーナスが大きい', () => expect([0, 1, 2.5, 4].map(bonusFor)).toEqual([0, 5, 10, 20]));
});
