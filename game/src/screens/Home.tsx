import { useEffect, useRef } from 'react';
import { sfx } from '../audio/audio.ts';
import { load } from '../progress/save.ts';
import { settings } from '../progress/settings.ts';
import { drawTitle } from '../render/title.ts';
import { SoundToggles } from './ui.tsx';

const LOGO = ['ぽてぽて', 'さきち'];
const JOY_SECONDS = 1.1;

export function Home({ go }: { go: (hash: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const joyAt = useRef(-Infinity);
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let id = 0;
    const draw = (now: number) => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      const box = stage.current!.getBoundingClientRect();
      const home = el.getBoundingClientRect();
      const size = Math.min(box.height / 2.75, box.width / 2.5, 190);
      const joy = Math.max(0, 1 - (now - joyAt.current) / 1000 / JOY_SECONDS);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawTitle(g, w, h, { x: box.left - home.left + box.width / 2, bottom: box.bottom - home.top - size * 0.1, size },
        still.matches ? 1 : now / 1000, still.matches ? 0 : joy);
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, []);
  const pet = () => { joyAt.current = performance.now(); sfx('medal'); };
  let n = 0;
  return (
    <main className="home">
      <canvas ref={canvas} aria-hidden="true" />
      <h1 aria-label={LOGO.join('')}>
        {LOGO.map((word) => (
          <span key={word} className="word" aria-hidden="true">
            {[...word].map((c) => { const i = n++; return <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>{c}</span>; })}
          </span>
        ))}
      </h1>
      <button ref={stage} className="stage" onClick={pet} aria-label="紺色の帽子をかぶったパグ、さきちをなでる" />
      <div className="menu">
        <button className="main" onClick={() => go(settings().practiced || load().courses['1-1'] ? 'courses' : 'practice')}>おさんぽに出る</button>
        <SoundToggles />
        <small>指1本で遊べるよ・試作版</small>
      </div>
    </main>
  );
}
