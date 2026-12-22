export const EMPTY = 0;
export const SOLID = 1;
export const PLANK = 2; // 下から通り抜けられる足場
export const BRAMBLE = 3;
export const BISCUIT = 4;

export type Point = [x: number, y: number];

export interface Course {
  id: string;
  version: number;
  timeLimit: number;
  w: number;
  h: number;
  grid: Uint8Array;
  medals: Point[]; // 第1段階の色メダル。第2・第3段階は M2
  enemies: Point[];
  goalX: number;
  goalY: number;
}

export function tileAt(c: Course, x: number, y: number): number {
  return x < 0 || y < 0 || x >= c.w || y >= c.h ? EMPTY : c.grid[y * c.w + x];
}

/** 左から順に地形を足していく。dx は直前の地面の左端から、h はその地面からの高さ。 */
export class CourseBuilder {
  private cells = new Map<string, number>();
  private medals: Point[] = [];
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
  medal(dx: number, h: number) {
    this.medals.push([this.x0 + dx + 0.5, this.top + h + 0.5]);
    return this;
  }
  robo(...dxs: number[]) {
    for (const dx of dxs) this.enemies.push([this.x0 + dx + 0.5, this.top]);
    return this;
  }
  build(meta: { id: string; version: number; timeLimit: number; goalDx: number }): Course {
    const w = this.cursor;
    const grid = new Uint8Array(w * this.h);
    for (const [k, v] of this.cells) {
      const [x, y] = k.split(',').map(Number);
      grid[y * w + x] = v;
    }
    const { goalDx, ...rest } = meta;
    return {
      ...rest, w, h: this.h, grid, medals: this.medals, enemies: this.enemies,
      goalX: this.x0 + goalDx, goalY: this.top,
    };
  }
}
