// ホーム画面用アイコンの絵。ゲームと同じ drawPug を使う。
import { P } from '../src/render/palette.ts';
import { drawPug } from '../src/render/pug.ts';
export function drawIcon(canvas: HTMLCanvasElement, size: number) {
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, size, size);
  g.fillStyle = P.grass;
  g.fillRect(0, size * 0.8, size, size * 0.2);
  g.setTransform(size * 0.46, 0, 0, size * 0.46, size * 0.5, size * 0.81);
  drawPug(g, { phase: 0.6, air: 0, mood: 'happy' });
}
