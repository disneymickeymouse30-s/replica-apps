// 12通り（4コース x 3段階）の模範プレイを探して保存する。
// コースや調整値を変えたら `npm run solve`。1つだけ試すなら `npm run solve -- 1-2 3`（保存しない）。
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { TIERS, type Course, type Tier } from '../src/core/course.ts';
import { cloneState, medalCount, newState, score, step, type State } from '../src/core/step.ts';
import { COURSES } from '../src/courses/index.ts';
import { PRACTICE } from '../src/courses/practice.ts';

const ALL = [...COURSES, PRACTICE];

const WIDTHS = [700, 5000]; // 見つからなければ候補を増やす
interface Node { s: State; path: Node | null; down: boolean; presses: number }
interface Found { toggles: number[]; seconds: number; score: number }

/** hold = 押す・離すを決める間隔（ステップ）。大きいほど大ざっぱな操作しかできない */
function solve(c: Course, hold: number, width: number): Found | { stuck: number; missed: string } {
  // お手本として見やすいよう、押す回数が少ない道を選ぶ
  const value = ({ s, presses }: Node) => medalCount(s) * 1000 + s.biscuits + s.goalBonus + s.x * 2 + s.y - presses * 3;
  const alive = (s: State) => s.balloons === 2 && c.medals.every(([x], i) => s.medals[i] || s.x < x + 7);
  let beam: Node[] = [{ s: newState(c), path: null, down: false, presses: 0 }];
  let best: Node | null = null;
  let far = 0;
  let most = 0;
  while (beam.length) {
    const next = new Map<string, Node>();
    for (const n of beam)
      for (const down of [false, true]) {
        const s = cloneState(n.s);
        for (let i = 0; i < hold; i++) step(s, down, c);
        const node = { s, path: n, down, presses: n.presses + (down && !n.down ? 1 : 0) };
        if (s.phase === 'cleared') {
          if (medalCount(s) === c.medals.length && (!best || value(node) > value(best))) best = node;
        } else if (s.phase === 'run' && alive(s)) {
          const key = [s.x.toFixed(1), s.y.toFixed(1), s.vy.toFixed(0), s.dir, s.spun, s.down, s.medals].join();
          const old = next.get(key);
          if (!old || value(node) > value(old)) next.set(key, node);
        }
      }
    beam = [...next.values()].sort((a, b) => value(b) - value(a)).slice(0, width);
    for (const n of beam) { far = Math.max(far, n.s.x); most = Math.max(most, medalCount(n.s)); }
  }
  if (!best) return { stuck: Math.round(far), missed: `メダル${most}枚まで。${c.medals.map(([x, y]) => `${x},${y}`).join(' ')}` };
  const downs: boolean[] = [];
  for (let n: Node | null = best; n?.path; n = n.path) downs.unshift(n.down);
  const toggles: number[] = [];
  let prev = false;
  downs.forEach((d, i) => { if (d !== prev) toggles.push(i * hold); prev = d; });
  return { toggles, seconds: best.s.tick / 120, score: score(best.s) };
}

const [id, tierArg, child] = process.argv.slice(2);
if (id) {
  const c = ALL.find((x) => x.id === id)!.build(Number(tierArg) as Tier);
  // まず0.1秒刻みの大ざっぱな操作で探し、だめなら0.05秒刻み
  let hold = 12;
  let r = solve(c, hold, WIDTHS[0]);
  if ('stuck' in r) r = solve(c, hold, WIDTHS[1]);
  if ('stuck' in r) r = solve(c, (hold = 6), WIDTHS[1]);
  if (child) process.send!({ version: c.version, hold, ...r });
  else console.log({ hold, ...r, toggles: undefined });
} else {
  const jobs: [string, Tier][] = COURSES.flatMap((x) => TIERS.map((t): [string, Tier] => [x.id, t]));
  jobs.push(['practice', 1]);
  const out: Record<string, { version: number; toggles: number[] }> = {};
  let failed = 0;
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const key = job.join('-');
      const r = await new Promise<any>((ok) => fork(process.argv[1], [job![0], String(job![1]), 'child']).once('message', ok));
      if (r.toggles) {
        out[key] = { version: r.version, toggles: r.toggles };
        console.log(`${key} ok  操作の刻み${r.hold === 12 ? '0.1' : '0.05'}秒  ${r.seconds.toFixed(1)}秒  ${r.score}点  ${r.toggles.length / 2}回`);
      } else { failed++; console.log(`${key} NG  x=${r.stuck}で詰まり  ${r.missed}`); }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker));
  if (failed) process.exit(1);
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(new URL('../src/courses/replays.json', import.meta.url), JSON.stringify(sorted) + '\n');
}
