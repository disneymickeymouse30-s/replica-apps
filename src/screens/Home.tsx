import { useEffect, useRef } from 'react';
import { drawPug } from '../render/pug.ts';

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
      <canvas ref={ref} role="img" aria-label="青いスカーフを巻いて走るパグ" />
      <h1>ぽてぽてパグ</h1>
      <p>指1本で、おうちまでおさんぽダッシュ。</p>
      <div className="stack">
        <button className="main" onClick={() => go('play-1-1')}>おさんぽに出る</button>
        <button onClick={() => go('demo-1-1')}>お手本を見る</button>
      </div>
      <small>試作版・名前は仮です</small>
    </main>
  );
}
