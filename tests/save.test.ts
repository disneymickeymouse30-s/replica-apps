import { beforeEach, expect, it, vi } from 'vitest';

let data: Record<string, string>;
let broken = false;
beforeEach(() => {
  data = {};
  broken = false;
  vi.resetModules();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => { if (broken) throw new Error('blocked'); return data[k] ?? null; },
    setItem: (k: string, v: string) => { if (broken) throw new Error('blocked'); data[k] = v; },
    removeItem: (k: string) => { delete data[k]; },
  });
});
const fresh = () => import('../src/progress/save.ts');

it('最初は1-1の第1段階だけ開いている', async () => {
  const m = await fresh();
  expect(['1-1', '1-2', '1-3', '1-4'].map(m.isOpen)).toEqual([true, false, false, false]);
  expect(m.maxTier('1-1')).toBe(1);
});
it('ゴールで次のコース、5枚揃えて次の段階が開き、再読み込みしても残る', async () => {
  let m = await fresh();
  m.record('1-1', 1, 40, false);
  expect(m.isOpen('1-2')).toBe(true);
  expect(m.maxTier('1-1')).toBe(1);
  m.record('1-1', 1, 90, true);
  vi.resetModules();
  m = await fresh();
  expect(m.maxTier('1-1')).toBe(2);
  expect(m.isOpen('1-3')).toBe(false);
});
it('低い得点や易しい段階で記録が下がらない', async () => {
  const m = await fresh();
  m.record('1-1', 2, 90, true);
  expect(m.record('1-1', 1, 50, true)).toEqual({ best: 90, isBest: false });
  expect(m.load().courses['1-1']).toEqual({ bestCoins: 90, tiersDone: 2 });
});
it('壊れたデータは退避して最初から', async () => {
  data['runner.save'] = '{"v":1,"courses":{"1-1":{"bestCoins":"x"}}}';
  const m = await fresh();
  expect(m.load().courses).toEqual({});
  expect(data['runner.save.broken']).toContain('"x"');
});
it('保存できない端末でも遊べる', async () => {
  broken = true;
  const m = await fresh();
  m.record('1-1', 1, 40, true);
  expect(m.canStore()).toBe(false);
  expect(m.isOpen('1-2')).toBe(true);
});
