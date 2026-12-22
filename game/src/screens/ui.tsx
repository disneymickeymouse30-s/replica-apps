import { refreshAudio, sfx } from '../audio/audio.ts';
import { change, settings } from '../progress/settings.ts';
import type { Tier } from '../core/course.ts';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const TIER_NAME: Record<Tier, string> = { 1: 'さくら', 2: 'すみれ', 3: 'こがね' };

/** 色だけに頼らず、形でも段階が分かるようにする */
export function MedalIcon({ tier, on }: { tier: Tier; on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={on ? `on t${tier}` : ''} aria-hidden="true">
      {tier === 1 && <circle cx="12" cy="12" r="10.5" />}
      {tier === 2 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={12 + 6 * Math.cos((i * Math.PI) / 3)} cy={12 + 6 * Math.sin((i * Math.PI) / 3)} r="5.4" />)}
      {tier === 3 && <path d="M12 0 24 12 12 24 0 12Z" />}
      <g className="pad">
        <ellipse cx="12" cy="14.6" rx="3.4" ry="2.7" />
        <circle cx="7.9" cy="11.6" r="1.4" /><circle cx="10.5" cy="9" r="1.4" />
        <circle cx="13.5" cy="9" r="1.4" /><circle cx="16.1" cy="11.6" r="1.4" />
      </g>
    </svg>
  );
}

export function Paws({ got, tier }: { got: boolean[]; tier: Tier }) {
  return (
    <span className="paws" role="img" aria-label={`${TIER_NAME[tier]}メダル ${got.length}枚中${got.filter(Boolean).length}枚`}>
      {got.map((on, i) => <MedalIcon key={i} tier={tier} on={on} />)}
    </span>
  );
}

export function SoundToggles() {
  const [, redraw] = useState(0);
  const flip = (key: 'music' | 'sfx') => {
    change({ [key]: !settings()[key] });
    refreshAudio();
    sfx('tap');
    redraw((n) => n + 1);
  };
  return (
    <div className="toggles">
      {([['music', '音楽'], ['sfx', '効果音']] as const).map(([key, label]) => (
        <button key={key} role="switch" aria-checked={settings()[key]} onClick={() => flip(key)}>
          {label} <b>{settings()[key] ? 'オン' : 'オフ'}</b>
        </button>
      ))}
    </div>
  );
}

/** 重ねて出すカード。連打の勢いで誤って押さないよう、最初の0.5秒はボタンを止める。 */
export function Overlay({ label, children, main, onMain, others }: {
  label: string; children: ReactNode; main: string; onMain: () => void; others: [string, () => void][];
}) {
  const [ready, setReady] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => { if (ready) button.current?.focus(); }, [ready]);
  return (
    <div className="veil" role="dialog" aria-modal="true" aria-label={label}
      onKeyDown={(e) => { if (e.repeat && e.key !== 'Tab') e.preventDefault(); }}>
      <div className="card">
        {children}
        <div className="stack">
          <button ref={button} className="main" disabled={!ready} onClick={onMain}>{main}</button>
          {others.map(([text, run]) => <button key={text} disabled={!ready} onClick={run}>{text}</button>)}
        </div>
      </div>
    </div>
  );
}
