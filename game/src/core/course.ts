import { DT } from './constants.ts';

export const EMPTY = 0;
export const SOLID = 1;
export const PLANK = 2; // 下から通り抜けられる足場
export const BRAMBLE = 3;
export const BISCUIT = 4;

export type Point = [x: number, y: number];

export type Tier = 1 | 2 | 3;
export const TIERS: Tier[] = [1, 2, 3];
export type Theme = 'meadow' | 'mine' | 'cloud' | 'clock';

/** 決まった道を往復するもの。lift は x が左端で y が上面、gear は中心の位置。 */
export interface Mover {
  kind: 'lift' | 'gear';
  x: number; y: number; w: number;
  dx: number; dy: number;
  period: number; // 往復にかかる秒数
  phase: number; // 0〜1
}

/** 時刻だけで位置が決まるので、状態として持たなくてよい。環境で誤差の出る三角関数は使わない。 */
export function moverAt(m: Mover, tick: number): { x: number; y: number } {
  const t = (tick * DT) / m.period + m.phase;
  const tri = 1 - Math.abs(2 * (t - Math.floor(t)) - 1);
  const p = tri * tri * (3 - 2 * tri);
  return { x: m.x + m.dx * p, y: m.y + m.dy * p };
}

export interface Course {
  id: string;
  version: number;
  theme: Theme;
  practice?: boolean; // 時間も風船も減らない
  tier: Tier;
  timeLimit: number;
  w: number;
  h: number;
  grid: Uint8Array;
  medals: Point[]; // 選んだ段階の5枚
  movers: Mover[];
  enemies: Point[];
  goalX: number;
  goalY: number;
}

export function tileAt(c: Course, x: number, y: number): number {
  return x < 0 || y < 0 || x >= c.w || y >= c.h ? EMPTY : c.grid[y * c.w + x];
}

type Meta = { id: string; version: number; theme: Theme; timeLimit: number; goalDx: number; practice?: boolean };

/** 左から順に地形を足していく。dx は直前の地面の左端から、h はその地面からの高さ。 */
export class CourseBuilder {
  private cells = new Map<string, number>();
  private medals: Record<Tier, Point[]> = { 1: [], 2: [], 3: [] };
  private movers: Mover[] = [];
  private enemies: Point[] = [];
  private cursor = 0;
  private x0 = 0;
  private top = 3;
  readonly h: number;

  constructor(h = 14) {
    this.h = h;
  }

  private set(x: number, y: number, v: number) {
    if (y < 0 || y >= this.h) throw new Error(`範囲外: ${x},${y}`);
    this.cells.set(`${x},${y}`, v);
  }

  ground(len: number, top = this.top) {
    this.x0 = this.cursor;
    this.top = top;
    for (let x = 0; x < len; x++) for (let y = 0; y < top; y++) this.set(this.x0 + x, y, SOLID);
    this.cursor += len;
    return this;
  }
  gap(len: number) {
    this.x0 = this.cursor;
    this.cursor += len;
    return this;
  }
  block(dx: number, w: number, height: number) {
    for (let x = 0; x < w; x++)
      for (let y = 0; y < height; y++) this.set(this.x0 + dx + x, this.top + y, SOLID);
    return this;
  }
  plank(dx: number, h: number, w: number) {
    for (let x = 0; x < w; x++) this.set(this.x0 + dx + x, this.top + h - 1, PLANK);
    return this;
  }
  bramble(dx: number, w: number) {
    for (let x = 0; x < w; x++) this.set(this.x0 + dx + x, this.top, BRAMBLE);
    return this;
  }
  biscuits(dx: number, h: number, n: number) {
    for (let i = 0; i < n; i++) this.set(this.x0 + dx + i, this.top + h, BISCUIT);
    return this;
  }
  /** 跳ぶ軌道の目印になる山なりの列 */
  arc(dx: number, heights: number[]) {
    heights.forEach((h, i) => this.set(this.x0 + dx + i, this.top + h, BISCUIT));
    return this;
  }
  /** 空中から始まる壁。下は走って通れる。from〜to は地面からの高さ */
  pillar(dx: number, from: number, to: number, w = 1) {
    for (let x = 0; x < w; x++)
      for (let y = from; y < to; y++) this.set(this.x0 + dx + x, this.top + y, SOLID);
    return this;
  }
  lift(dx: number, h: number, w: number, move: [dx: number, dy: number], period: number, phase = 0) {
    this.movers.push({ kind: 'lift', x: this.x0 + dx, y: this.top + h, w, dx: move[0], dy: move[1], period, phase });
    return this;
  }
  gear(dx: number, h: number, move: [dx: number, dy: number], period: number, phase = 0) {
    this.movers.push({ kind: 'gear', x: this.x0 + dx, y: this.top + h, w: 0, dx: move[0], dy: move[1], period, phase });
    return this;
  }
  medal(tier: Tier, dx: number, h: number) {
    this.medals[tier].push([this.x0 + dx + 0.5, this.top + h + 0.5]);
    return this;
  }
  frenchie(...dxs: number[]) {
    for (const dx of dxs) this.enemies.push([this.x0 + dx + 0.5, this.top]);
    return this;
  }
  build(meta: Meta): (tier: Tier) => Course {
    const w = this.cursor;
    const grid = new Uint8Array(w * this.h);
    for (const [k, v] of this.cells) {
      const [x, y] = k.split(',').map(Number);
      grid[y * w + x] = v;
    }
    const { goalDx, ...rest } = meta;
    return (tier) => ({
      ...rest, tier, w, h: this.h, grid, medals: this.medals[tier], enemies: this.enemies, movers: this.movers,
      goalX: this.x0 + goalDx, goalY: this.top,
    });
  }
}
