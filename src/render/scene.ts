import * as K from '../core/constants.ts';
import { BISCUIT, BRAMBLE, PLANK, SOLID, tileAt, type Course } from '../core/course.ts';
import type { State } from '../core/step.ts';
import { P } from './palette.ts';
import { drawPug } from './pug.ts';

type Ctx = CanvasRenderingContext2D;
export interface Pop { x: number; y: number; text: string; age: number }

const mod = (a: number, n: number) => ((a % n) + n) % n;

function circle(g: Ctx, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function paw(g: Ctx, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(0, r * 0.28, r * 0.42, r * 0.34, 0, 0, Math.PI * 2);
  g.fill();
  for (const [x, y] of [[-0.5, -0.1], [-0.18, -0.42], [0.18, -0.42], [0.5, -0.1]]) circle(g, x * r, y * r, r * 0.17, fill);
}

function bone(g: Ctx, x: number, y: number, size: number, rot: number, fill: string, grow = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(size, size);
  for (const [bx, by] of [[-0.2, -0.09], [-0.2, 0.09], [0.2, -0.09], [0.2, 0.09]]) circle(g, bx, by, 0.11 + grow, fill);
  g.fillStyle = fill;
  g.fillRect(-0.2, -0.09 - grow, 0.4, 0.18 + grow * 2);
  g.restore();
}

function balloon(g: Ctx, x: number, y: number, r: number, color: string) {
  g.strokeStyle = P.string;
  g.lineWidth = 0.04;
  g.beginPath();
  g.moveTo(x, y + r);
  g.quadraticCurveTo(x + 0.1, y + r + 0.3, x, y + r + 0.6);
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(x - 0.08, y + r + 0.08);
  g.lineTo(x + 0.08, y + r + 0.08);
  g.lineTo(x, y + r - 0.06);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.beginPath();
  g.ellipse(x - r * 0.3, y - r * 0.4, r * 0.14, r * 0.24, 0.5, 0, Math.PI * 2);
  g.fill();
}

function background(g: Ctx, w: number, h: number, cam: number, horizon: number) {
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  circle(g, w * 0.74, horizon - 6.6, 1.25, P.sun);
  for (let i = 0; i < 6; i++) {
    const span = w + 8;
    const x = mod(i * 5.3 - cam * 0.12, span) - 4;
    const y = horizon - 9.6 + mod(i * 2.7, 5);
    for (const [dx, dy, r] of [[0, 0, 0.55], [0.6, -0.22, 0.7], [1.25, 0, 0.5]]) circle(g, x + dx, y + dy, r, P.cloud);
  }
  // 遠くの丘は、伏せた犬の背中のような丸い形
  for (const [speed, color, r, gap, sink] of [[0.2, P.hillFar, 3.6, 5.2, 1.3], [0.38, P.hillNear, 2.5, 4.1, 1.1]] as const) {
    const off = mod(cam * speed, gap);
    g.fillStyle = color;
    for (let x = -off - gap; x < w + gap; x += gap) {
      g.beginPath();
      g.ellipse(x + gap / 2, horizon + sink, gap * 0.72, r, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(0, horizon + sink, w, h);
  }
}

function terrain(g: Ctx, c: Course, x: number, y: number, sy: number, depth: number) {
  const topOpen = tileAt(c, x, y + 1) !== SOLID;
  const bottom = y === 0 ? depth : 1.02;
  g.fillStyle = P.soil;
  g.fillRect(x, sy, 1.02, bottom);
  // 土の中の小石と、ところどころに埋まった骨
  for (let i = 0; i < bottom; i++) {
    const n = mod(x * 37 + (y - i) * 101, 23);
    if (n === 4) bone(g, x + 0.5, sy + i + 0.68, 0.9, 0.5, P.soilDark);
    else if (n < 8 && n % 2) circle(g, x + 0.2 + n * 0.08, sy + i + 0.72, 0.05 + n * 0.008, P.soilDark);
  }
  if (!topOpen) return;
  g.fillStyle = P.grass;
  g.fillRect(x, sy, 1.02, 0.42);
  g.fillStyle = P.grassLight;
  g.fillRect(x, sy, 1.02, 0.12);
  // 縫い目
  g.fillStyle = P.stitch;
  g.fillRect(x + 0.12, sy + 0.27, 0.3, 0.05);
  g.fillRect(x + 0.62, sy + 0.27, 0.3, 0.05);
}

function robo(g: Ctx, x: number, sy: number, dir: number, t: number) {
  g.save();
  g.translate(x, sy);
  g.scale(dir, 1);
  circle(g, -0.22, -0.08, 0.08, P.roboDark);
  circle(g, 0.22, -0.08, 0.08, P.roboDark);
  g.fillStyle = P.robo;
  g.beginPath();
  g.roundRect(-0.46, -0.56, 0.92, 0.46, [0.3, 0.3, 0.1, 0.1]);
  g.fill();
  g.fillStyle = P.roboDark;
  g.fillRect(-0.46, -0.24, 0.92, 0.09);
  circle(g, 0.2, -0.39, 0.09, P.white);
  circle(g, 0.22, -0.38, 0.05, P.roboEye);
  g.strokeStyle = P.roboDark;
  g.lineWidth = 0.05;
  g.beginPath();
  g.moveTo(0.08, -0.53);
  g.lineTo(0.32, -0.46);
  g.moveTo(-0.2, -0.55);
  g.lineTo(-0.2, -0.72);
  g.stroke();
  circle(g, -0.2, -0.75, 0.06, Math.sin(t * 9) > 0 ? P.roboEye : P.roboDark);
  g.restore();
}

export interface View { cssW: number; cssH: number; dpr: number }

export function drawScene(g: Ctx, v: View, c: Course, s: State, px: number, py: number, t: number, pops: Pop[]) {
  // 縦画面では横10タイル、横画面では高さ13タイルが入る大きさ
  const size = Math.min(v.cssW / 10, v.cssH / 13);
  const w = v.cssW / size;
  const h = v.cssH / size;
  // 縦画面は地面の下に指を置く余白を残す
  const baseY = h - Math.max(0, (h - 13) * 0.45);
  const Y = (y: number) => baseY - y;
  const cam = Math.max(0, px - Math.min(w * 0.26, 5));
  g.setTransform(size * v.dpr, 0, 0, size * v.dpr, 0, 0);
  background(g, w, h, cam, Y(3));
  g.translate(-cam, 0);

  const x0 = Math.floor(cam) - 1;
  const x1 = Math.ceil(cam + w) + 1;

  // 犬小屋とゴールの風船
  const gx = c.goalX;
  if (gx < x1 + 1 && gx > x0 - 9) {
    const gy = Y(c.goalY);
    ([[1.3, '5', P.scarf], [2.7, '10', P.medal], [4, '20', P.balloon]] as const).forEach(([height, label, color], i) => {
      const y = gy - height + Math.sin(t * 2 + i) * 0.06;
      balloon(g, gx, y, 0.45, color);
      g.fillStyle = P.white;
      g.font = '800 .4px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`+${label}`, gx, y + 0.14);
    });
    g.fillStyle = P.wall;
    g.fillRect(gx + 4.2, gy - 1.9, 2.8, 1.9);
    g.fillStyle = P.roof;
    g.beginPath();
    g.moveTo(gx + 3.8, gy - 1.8);
    g.lineTo(gx + 5.6, gy - 3.3);
    g.lineTo(gx + 7.4, gy - 1.8);
    g.fill();
    g.fillStyle = P.mask;
    g.beginPath();
    g.roundRect(gx + 5, gy - 1.35, 1.2, 1.35, [0.6, 0.6, 0, 0]);
    g.fill();
  }

  for (let x = x0; x <= x1; x++)
    for (let y = 0; y < c.h; y++) {
      const tile = tileAt(c, x, y);
      const sy = Y(y + 1);
      if (tile === SOLID) terrain(g, c, x, y, sy, h - Y(1) + 1);
      else if (tile === PLANK) {
        g.fillStyle = P.plankDark;
        g.fillRect(x, sy + 0.24, 1.02, 0.12);
        g.fillStyle = P.plank;
        g.fillRect(x, sy, 1.02, 0.26);
        circle(g, x + 0.5, sy + 0.13, 0.05, P.plankDark);
      } else if (tile === BRAMBLE) {
        g.fillStyle = P.bramble;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(x + i * 0.33 - 0.06, sy + 1);
          g.lineTo(x + i * 0.33 + 0.17, sy + 0.3 + (i % 2) * 0.16);
          g.lineTo(x + i * 0.33 + 0.4, sy + 1);
          g.fill();
          circle(g, x + i * 0.33 + 0.17, sy + 0.34 + (i % 2) * 0.16, 0.06, P.brambleTip);
        }
      } else if (tile === BISCUIT && !s.taken.has(y * c.w + x)) {
        // 骨の形のビスケット
        const by = sy + 0.5 + Math.sin(t * 3 + x) * 0.04;
        bone(g, x + 0.5, by, 1, -0.5, P.biscuitEdge, 0.05);
        bone(g, x + 0.5, by, 1, -0.5, P.biscuit);
      }
    }

  c.medals.forEach(([x, y], i) => {
    if (s.medals[i]) return;
    g.save();
    g.translate(x, Y(y) + Math.sin(t * 2.5 + i) * 0.07);
    circle(g, 0, 0, 0.5, P.medalEdge);
    circle(g, 0, 0, 0.42, P.medal);
    paw(g, 0.36, P.medalPaw);
    g.restore();
  });
  for (const e of s.enemies) if (e.alive && e.x > x0 && e.x < x1) robo(g, e.x, Y(e.y), e.dir, t);

  // パグ
  const floating = s.float !== null;
  const blink = s.invuln > 0 && Math.floor(t * 12) % 2 === 0;
  g.save();
  g.globalAlpha = blink ? 0.45 : 1;
  g.translate(px, Y(py) + (floating ? Math.sin(t * 4) * 0.08 : 0));
  if (floating) balloon(g, 0, -2.3, 0.62, P.balloon);
  else if (s.grounded) {
    g.fillStyle = P.shadow;
    g.beginPath();
    g.ellipse(0, 0.02, 0.5, 0.09, 0, 0, Math.PI * 2);
    g.fill();
  }
  const air = s.grounded || s.climbTo !== null ? 0 : floating ? -0.2 : Math.max(-1, Math.min(1, s.vy / K.JUMP_V || -0.01));
  drawPug(g, {
    phase: px * 2.6, air,
    mood: floating || s.phase === 'failed' ? 'worried' : s.phase === 'cleared' ? 'happy' : 'run',
  });
  g.restore();

  g.textAlign = 'center';
  g.font = '800 .55px system-ui, sans-serif';
  g.lineWidth = 0.12;
  g.lineJoin = 'round';
  for (const p of pops) {
    g.globalAlpha = Math.max(0, 1 - p.age);
    g.strokeStyle = P.white;
    g.strokeText(p.text, p.x, Y(p.y) - 1 - p.age);
    g.fillStyle = P.ink;
    g.fillText(p.text, p.x, Y(p.y) - 1 - p.age);
  }
  g.globalAlpha = 1;
}
