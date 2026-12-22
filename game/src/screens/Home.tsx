import { useEffect, useRef } from 'react';
import { load } from '../progress/save.ts';
import { settings } from '../progress/settings.ts';
import { drawPug } from '../render/pug.ts';
import { SoundToggles } from './ui.tsx';

export function Home({ go }: { go: (hash: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas.width = canvas.height = 780;
    let id = 0;
    const draw = (t: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 780, 780);
      g.setTransform(460, 0, 0, 460, 372, 690);
      drawPug(g, { phase: still ? 0.6 : t / 130, air: 0, mood: 'happy' });
      if (!still) id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <main className="home">
      <canvas ref={ref} role="img" aria-label="青いスカーフを巻いて走るパグの、さきち" />
      <h1>ぽてぽてさきち</h1>
      <p><span className="keep">パグの「さきち」と、</span><span className="keep">指1本でおさんぽダッシュ。</span></p>
      <div className="stack">
        <button className="main" onClick={() => go(settings().practiced || load().courses['1-1'] ? 'courses' : 'practice')}>おさんぽに出る</button>
        <SoundToggles />
      </div>
      <small>試作版</small>
    </main>
  );
}
