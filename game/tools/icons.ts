// ホーム画面用アイコンの絵。タイトル画面と同じ drawSakichi を大きく描く。
import { P } from '../src/render/palette.ts';
import { drawSakichi } from '../src/render/sakichi.ts';
export function drawIcon(canvas: HTMLCanvasElement, size: number) {
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, '#ffb9a6');
  sky.addColorStop(1, P.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, size, size);
  g.fillStyle = P.sun;
  g.beginPath();
  g.arc(size / 2, size * 0.53, size * 0.43, 0, Math.PI * 2);
  g.fill();
  g.setTransform(size * 0.36, 0, 0, size * 0.36, size * 0.5, size * 1.08);
  drawSakichi(g, { t: 1.4, joy: 0 });
}
