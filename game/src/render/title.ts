import { P } from './palette.ts';
import { drawSakichi } from './sakichi.ts';

type Ctx = CanvasRenderingContext2D;
const mod = (a: number, n: number) => ((a % n) + n) % n;

function dot(g: Ctx, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function heart(g: Ctx, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.5, x, y - r * 0.45);
  g.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r);
  g.fill();
}

function flower(g: Ctx, x: number, y: number, r: number, fill: string) {
  for (let i = 0; i < 5; i++) dot(g, x + Math.cos(i * 1.257 - 1.57) * r, y + Math.sin(i * 1.257 - 1.57) * r, r * 0.68, fill);
  dot(g, x, y, r * 0.55, P.balloon);
}

export interface Stage { x: number; bottom: number; size: number }

/** タイトル画面の景色。stage はさきちが立つ場所、size は1単位のpx。 */
export function drawTitle(g: Ctx, w: number, h: number, stage: Stage, t: number, joy: number) {
  const u = stage.size;
  const floor = stage.bottom - u * 0.42;
  const sky = g.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, '#ffb9a6');
  sky.addColorStop(0.55, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  // さきちの後ろの夕日と、ゆっくり回る光
  const sunY = stage.bottom - u * 1.55;
  g.save();
  g.translate(stage.x, sunY);
  g.rotate(t * 0.05);
  g.fillStyle = 'rgba(255,248,230,.32)';
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, Math.hypot(w, h), -0.13, 0.13);
    g.fill();
  }
  g.restore();
  dot(g, stage.x, sunY, u * 1.62, 'rgba(255,248,230,.55)');
  dot(g, stage.x, sunY, u * 1.42, P.sun);

  for (let i = 0; i < 5; i++) {
    const span = w + u * 3;
    const x = mod(i * span * 0.37 + t * (5 + i), span) - u * 1.5;
    const y = floor * (0.07 + mod(i * 0.23, 0.62));
    for (const [dx, dy, r] of [[-0.36, 0.05, 0.24], [0, -0.06, 0.33], [0.38, 0.05, 0.23]]) dot(g, x + dx * u, y + dy * u, r * u, P.cloud);
  }

  for (const [color, gap, rise, shift] of [[P.hillFar, 2.6, 0.75, 0.4], [P.hillNear, 2, 0.4, 1.3]] as const) {
    g.fillStyle = color;
    for (let x = mod(stage.x + shift * u, gap * u) - gap * u; x < w + gap * u; x += gap * u) {
      g.beginPath();
      g.ellipse(x, floor + u * 0.1, gap * u * 0.68, rise * u, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  // 縫い目のある草原
  g.fillStyle = P.grass;
  g.fillRect(0, floor, w, h - floor);
  g.fillStyle = P.grassLight;
  g.fillRect(0, floor, w, u * 0.1);
  g.strokeStyle = P.stitch;
  g.lineWidth = u * 0.035;
  g.setLineDash([u * 0.18, u * 0.14]);
  g.beginPath();
  g.moveTo(0, floor + u * 0.2);
  g.lineTo(w, floor + u * 0.2);
  g.stroke();
  g.setLineDash([]);
  for (let i = -8; i <= 8; i++) {
    if (Math.abs(i) < 2) continue;
    const x = stage.x + i * u * 0.62;
    const y = stage.bottom - u * (0.02 + mod(i * 0.37, 0.14));
    g.strokeStyle = P.scarfDark;
    g.lineWidth = u * 0.03;
    g.beginPath();
    g.moveTo(x, y + u * 0.18);
    g.lineTo(x + Math.sin(t * 1.5 + i) * u * 0.02, y);
    g.stroke();
    flower(g, x + Math.sin(t * 1.5 + i) * u * 0.02, y, u * 0.065, i % 2 ? P.white : '#ffb3c4');
  }

  g.save();
  g.translate(stage.x, stage.bottom);
  g.scale(u, u);
  drawSakichi(g, { t, joy });
  g.restore();

  if (joy > 0)
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const rise = 1 - joy;
      g.globalAlpha = Math.min(1, joy * 2);
      heart(g, stage.x + side * Math.min(w / 2 - u * 0.22, u * (1 + (i >> 1) * 0.12 + rise * 0.25)), stage.bottom - u * (1.1 + (i >> 1) * 0.5 + rise * 0.8), u * (0.08 + (i % 3) * 0.02), P.medal);
    }
  g.globalAlpha = 1;
}
