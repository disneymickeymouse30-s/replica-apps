export interface Settings { v: 1; music: boolean; sfx: boolean; practiced: boolean }
const KEY = 'runner.settings';
let current: Settings | null = null;

export function settings(): Settings {
  if (current) return current;
  current = { v: 1, music: true, sfx: true, practiced: false };
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (d?.v === 1) for (const k of ['music', 'sfx', 'practiced'] as const) if (typeof d[k] === 'boolean') current[k] = d[k];
  } catch { /* 保存できない環境では初期値のまま */ }
  return current;
}

export function change(part: Partial<Omit<Settings, 'v'>>) {
  current = { ...settings(), ...part };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* この回だけ有効 */ }
}
