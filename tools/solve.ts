// 模範プレイを探して保存する。コースや調整値を変えたら `npm run solve` で作り直す。
import { writeFileSync } from 'node:fs';
import { cloneState, medalCount, newState, score, step, type State } from '../src/core/step.ts';
import { course11 as c } from '../src/courses/1-1.ts';

const HOLD = 6; // 判断の間隔（ステップ）
const WIDTH = 400;
interface Node { s: State; path: Node | null; down: boolean }

const value = (s: State) => medalCount(s) * 1000 + s.balloons * 3000 + s.biscuits + s.x * 2;
let beam: Node[] = [{ s: newState(c), path: null, down: false }];
let best: Node | null = null;
while (beam.length) {
  const next = new Map<string, Node>();
  for (const n of beam)
    for (const down of [false, true]) {
      const s = cloneState(n.s);
      for (let i = 0; i < HOLD; i++) step(s, down, c);
      const node = { s, path: n, down };
      if (s.phase === 'cleared') {
        if (medalCount(s) === c.medals.length && (!best || score(s) > score(best.s))) best = node;
      } else if (s.phase === 'run') {
        const key = [s.x.toFixed(1), s.y.toFixed(1), s.vy.toFixed(0), s.down, s.medals, s.balloons].join();
        const old = next.get(key);
        if (!old || value(s) > value(old.s)) next.set(key, node);
      }
    }
  beam = [...next.values()].sort((a, b) => value(b.s) - value(a.s)).slice(0, WIDTH);
}
if (!best) throw new Error('5枚揃えてゴールする道が見つからない');
const downs: boolean[] = [];
for (let n: Node | null = best; n?.path; n = n.path) downs.unshift(n.down);
// 押す・離すが切り替わるステップ番号の列にする
const toggles: number[] = [];
let prev = false;
downs.forEach((d, i) => { if (d !== prev) toggles.push(i * HOLD); prev = d; });
writeFileSync('src/courses/1-1.replay.json', JSON.stringify({ version: c.version, toggles }) + '\n');
console.log({ width: c.w, seconds: best.s.tick / 120, score: score(best.s), medals: medalCount(best.s), balloons: best.s.balloons, presses: toggles.length / 2 });
