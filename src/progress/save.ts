import type { Tier } from '../core/course.ts';
import { COURSES } from '../courses/index.ts';

export interface CourseSave { bestCoins: number; tiersDone: 0 | Tier }
export interface Save { v: 1; courses: Record<string, CourseSave> }
export interface Outcome { best: number; isBest: boolean }

const KEY = 'runner.save';
const empty = (): Save => ({ v: 1, courses: {} });

/** 壊れたデータや知らない版は null */
export function parse(text: string): Save | null {
  try {
    const d = JSON.parse(text);
    if (d?.v !== 1 || typeof d.courses !== 'object' || d.courses === null) return null;
    const out = empty();
    for (const { id } of COURSES) {
      const c = d.courses[id];
      if (c === undefined) continue;
      if (!Number.isInteger(c?.bestCoins) || c.bestCoins < 0 || ![0, 1, 2, 3].includes(c.tiersDone)) return null;
      out.courses[id] = { bestCoins: c.bestCoins, tiersDone: c.tiersDone };
    }
    return out;
  } catch {
    return null;
  }
}

let memory = empty();
let stored = true; // この端末に保存できているか
let testOpen = false; // 試作用。保存はしない

export function load(): Save {
  try {
    const text = localStorage.getItem(KEY);
    if (text === null) return memory;
    const good = parse(text);
    if (good) return (memory = good);
    localStorage.setItem(`${KEY}.broken`, text);
    localStorage.removeItem(KEY);
    return (memory = empty());
  } catch {
    stored = false;
    return memory;
  }
}

/** ゴールした時だけ呼ぶ。直前に読み直すので、別のタブの記録も消さない。 */
export function record(id: string, tier: Tier, points: number, full: boolean): Outcome {
  const save = load();
  const old = save.courses[id];
  const isBest = !old || points > old.bestCoins;
  const best = isBest ? points : old.bestCoins;
  save.courses[id] = { bestCoins: best, tiersDone: Math.max(old?.tiersDone ?? 0, full ? tier : 0) as 0 | Tier };
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    stored = true;
  } catch {
    stored = false;
  }
  return { best, isBest };
}

export const canStore = () => stored;
export const allOpen = () => testOpen;
export const openAll = () => { testOpen = true; };

export function isOpen(id: string): boolean {
  const i = COURSES.findIndex((c) => c.id === id);
  return testOpen || i === 0 || load().courses[COURSES[i - 1].id] !== undefined;
}

/** いま狙える最も難しい段階 */
export function maxTier(id: string): Tier {
  return testOpen ? 3 : (Math.min(3, (load().courses[id]?.tiersDone ?? 0) + 1) as Tier);
}
