import * as K from '../core/constants.ts';
import { BISCUIT, BRAMBLE, moverAt, PLANK, SOLID, tileAt, type Course, type Theme, type Tier } from '../core/course.ts';
import type { State } from '../core/step.ts';
import { GEAR, LIFT, P, SCENERY, TIER_COLOR, type Scenery } from './palette.ts';
import { drawRunner } from './sakichi.ts';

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

/** 段階ごとに形も変える: 丸、花、ひし形 */
function medalShape(g: Ctx, tier: Tier, r: number, fill: string) {
  if (tier === 1) return circle(g, 0, 0, r, fill);
  if (tier === 2) {
    for (let i = 0; i < 6; i++) circle(g, Math.cos((i * Math.PI) / 3) * r * 0.62, Math.sin((i * Math.PI) / 3) * r * 0.62, r * 0.5, fill);
    return circle(g, 0, 0, r * 0.7, fill);
  }
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(0, -r * 1.2);
  g.lineTo(r * 1.1, 0);
  g.lineTo(0, r * 1.2);
  g.lineTo(-r * 1.1, 0);
  g.fill();
}

function gear(g: Ctx, x: number, y: number, r: number, turn: number, body: string, dark: string, hub: string) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.fillStyle = dark;
  for (let i = 0; i < 8; i++) {
    g.rotate(Math.PI / 4);
    g.fillRect(-r * 0.17, -r, r * 0.34, r * 0.4);
  }
  circle(g, 0, 0, r * 0.8, dark);
  circle(g, 0, 0, r * 0.66, body);
  circle(g, 0, 0, r * 0.24, hub);
  g.restore();
}

function background(g: Ctx, P: Scenery, theme: Theme, w: number, h: number, cam: number, horizon: number, t: number) {
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  if (theme !== 'mine') circle(g, w * 0.74, horizon - 6.6, 1.25, P.sun);
  if (theme !== 'mine') for (let i = 0; i < (theme === 'cloud' ? 9 : 6); i++) {
    const span = w + 8;
    const x = mod(i * 5.3 - cam * 0.12, span) - 4;
    const y = horizon - 9.6 + mod(i * 2.7, 5);
    for (const [dx, dy, r] of [[0, 0, 0.55], [0.6, -0.22, 0.7], [1.25, 0, 0.5]]) circle(g, x + dx, y + dy, r, P.cloud);
  }
  if (theme === 'mine') {
    // 天井の岩と、つるしたランプ
    g.fillStyle = P.hillNear;
    for (let x = -mod(cam * 0.25, 3) - 3; x < w + 3; x += 3) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 3, 0);
      g.lineTo(x + 1.6, 2.6 + mod(Math.round((x + cam * 0.25) / 3) * 1.7, 1.6));
      g.fill();
    }
    for (let x = -mod(cam * 0.3, 7) - 1; x < w + 1; x += 7) {
      circle(g, x, horizon - 5.4, 0.9, 'rgba(255,217,138,.16)');
      circle(g, x, horizon - 5.4, 0.28, P.sun);
      g.fillRect(x - 0.02, 0, 0.04, Math.max(0, horizon - 5.7));
    }
  }
  if (theme === 'clock')
    for (let i = -1, off = mod(cam * 0.15, 6); i * 6 - off < w + 3; i++)
      gear(g, i * 6 - off + 2, horizon - 4.5 - mod(i - Math.floor((cam * 0.15) / 6), 2), 2.1, t * 0.2, P.hillFar, P.hillFar, P.hillNear);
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

function terrain(g: Ctx, P: Scenery, c: Course, x: number, y: number, sy: number, depth: number) {
  const topOpen = tileAt(c, x, y + 1) !== SOLID;
  // 宙に浮いた柱の下には土を伸ばさない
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
  const S = SCENERY[c.theme];
  const size = Math.min(v.cssW / 10, v.cssH / 13);
  const w = v.cssW / size;
  const h = v.cssH / size;
  // 縦画面は地面の下に指を置く余白を残す
  const baseY = h - Math.max(0, (h - 13) * 0.45);
  const Y = (y: number) => baseY - y;
  const cam = Math.max(0, px - Math.min(w * 0.26, 5));
  g.setTransform(size * v.dpr, 0, 0, size * v.dpr, 0, 0);
  background(g, S, c.theme, w, h, cam, Y(3), t);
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
      if (tile === SOLID) terrain(g, S, c, x, y, sy, h - Y(1) + 1);
      else if (tile === PLANK) {
        g.fillStyle = P.plankDark;
        g.fillRect(x, sy + 0.24, 1.02, 0.12);
        g.fillStyle = P.plank;
        g.fillRect(x, sy, 1.02, 0.26);
        circle(g, x + 0.5, sy + 0.13, 0.05, P.plankDark);
      } else if (tile === BRAMBLE) {
        for (let i = 0; i < 3; i++) {
          g.fillStyle = P.bramble;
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
    medalShape(g, c.tier, 0.5, TIER_COLOR[c.tier].edge);
    medalShape(g, c.tier, 0.41, TIER_COLOR[c.tier].fill);
    paw(g, 0.34, P.medalPaw);
    g.restore();
  });
  for (const m of c.movers) {
    if (m.x + Math.max(0, m.dx) + m.w < x0 - 1 || m.x + Math.min(0, m.dx) > x1 + 1) continue;
    const p = moverAt(m, s.tick);
    // 動く道すじ
    g.strokeStyle = S.soilDark;
    g.globalAlpha = 0.45;
    g.lineWidth = 0.08;
    g.setLineDash([0.2, 0.2]);
    g.beginPath();
    g.moveTo(m.x + m.w / 2, Y(m.y));
    g.lineTo(m.x + m.dx + m.w / 2, Y(m.y + m.dy));
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    if (m.kind === 'gear') gear(g, p.x, Y(p.y), K.GEAR_R, t * 2.4, GEAR.body, GEAR.dark, GEAR.hub);
    else {
      g.fillStyle = LIFT.dark;
      g.beginPath();
      g.roundRect(p.x, Y(p.y), m.w, 0.42, 0.2);
      g.fill();
      g.fillStyle = LIFT.body;
      g.beginPath();
      g.roundRect(p.x, Y(p.y), m.w, 0.3, 0.15);
      g.fill();
      for (let i = 0.5; i < m.w; i++) circle(g, p.x + i, Y(p.y) + 0.15, 0.06, LIFT.dot);
    }
  }
  for (const e of s.enemies) if (e.alive && e.x > x0 && e.x < x1) robo(g, e.x, Y(e.y), e.dir, t);

  // さきち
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
  g.scale(s.dir, 1);
  if (s.spin > 0) {
    g.translate(0, -0.6);
    g.rotate((1 - s.spin / K.SPIN_TICKS) * Math.PI * 2);
    g.translate(0, 0.6);
  }
  drawRunner(g, {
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
