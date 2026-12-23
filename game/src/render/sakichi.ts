import { P } from './palette.ts';

// 主人公「さきち」。紺の帽子と太いまゆが目印の、オリジナルのパグ。
const C = {
  line: '#5f3d33', coat: '#f4cd97', coatShade: '#dba873', cream: '#fff0d3', mask: '#614239', maskLight: '#7d5a4e',
  ear: '#513730', earLight: '#6f4e44', ink: '#2a1d1f', lip: '#efc39a', cheek: '#f58f7c',
  hat: '#35456f', hatLight: '#4a5d8e', band: '#f6e6c8', badge: '#f2b134',
};

export interface SakichiPose {
  t: number; // 秒
  joy: number; // さわられた喜び。1から0へ減る
}

type Ctx = CanvasRenderingContext2D;

export function shape(g: Ctx, fill: string, path: () => void, line = 0.04) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  if (!line) return;
  g.strokeStyle = C.line;
  g.lineWidth = line;
  g.lineJoin = g.lineCap = 'round';
  g.stroke();
}
export const oval = (g: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => () => g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);

interface HeadPose {
  turn: number; // 顔を右へ寄せる量
  line: number; // 線の太さの倍率。小さく描く時は太くする
  eyes: 'open' | 'closed' | 'smile';
  laugh: boolean;
  worry: number; // 0〜1
  brow: number; // まゆの上がり
  ear: number; // 耳の開き（ラジアン。マイナスで上がる）
  hat: number; // 帽子の浮き
}

/** 帽子をかぶった頭。原点はあごの下。 */
function drawHead(g: Ctx, { turn, line, eyes, laugh, worry, brow, ear, hat }: HeadPose) {
  const smile = eyes === 'smile';
  shape(g, C.coat, () => {
    g.moveTo(0, -1.36);
    g.bezierCurveTo(0.56, -1.36, 0.85, -1.04, 0.88, -0.6);
    g.bezierCurveTo(0.9, -0.16, 0.54, 0.05, 0, 0.05);
    g.bezierCurveTo(-0.54, 0.05, -0.9, -0.16, -0.88, -0.6);
    g.bezierCurveTo(-0.85, -1.04, -0.56, -1.36, 0, -1.36);
  }, 0.045 * line);

  // 顔。turn のぶんだけ進む向きへ寄せる
  g.save();
  g.translate(turn, 0);
  // ふたこぶの黒っぽい口まわり、鼻、舌
  shape(g, C.mask, oval(g, 0, -0.42, 0.2, 0.2), 0);
  for (const side of [-1, 1]) shape(g, C.mask, oval(g, side * 0.15, -0.25, 0.23, 0.19, side * 0.15), 0);
  for (const side of [-1, 1]) shape(g, C.maskLight, oval(g, side * 0.17, -0.31, 0.11, 0.06, side * 0.2), 0);
  if (laugh)
    shape(g, '#a8434a', () => {
      g.moveTo(-0.17, -0.24);
      g.quadraticCurveTo(0, -0.18, 0.17, -0.24);
      g.bezierCurveTo(0.16, 0.0, -0.16, 0.0, -0.17, -0.24);
    }, 0);
  shape(g, P.tongue, oval(g, 0, laugh ? -0.1 : -0.13, laugh ? 0.1 : 0.075, laugh ? 0.055 : 0.085), 0);
  g.beginPath();
  g.moveTo(-0.17, -0.24);
  g.quadraticCurveTo(-0.08, -0.13, 0, -0.24);
  g.quadraticCurveTo(0.08, -0.13, 0.17, -0.24);
  g.strokeStyle = C.lip;
  g.lineWidth = 0.032 * line;
  g.stroke();
  shape(g, C.ink, () => {
    g.moveTo(0, -0.33);
    g.bezierCurveTo(-0.06, -0.33, -0.15, -0.44, -0.1, -0.49);
    g.quadraticCurveTo(0, -0.53, 0.1, -0.49);
    g.bezierCurveTo(0.15, -0.44, 0.06, -0.33, 0, -0.33);
  }, 0);
  shape(g, '#ffffff', oval(g, -0.035, -0.46, 0.035, 0.018), 0);

  for (const side of [-1, 1]) {
    // こぼれそうな大きな目
    const x = side * 0.42;
    if (eyes !== 'open') {
      g.beginPath();
      g.arc(x, -0.6 + (smile ? 0.04 : -0.05), 0.12, smile ? Math.PI * 1.1 : 0.15, smile ? Math.PI * 1.9 : Math.PI - 0.15);
      g.strokeStyle = C.ink;
      g.lineWidth = 0.05 * line;
      g.stroke();
    } else {
      shape(g, C.ink, oval(g, x, -0.6, 0.15, 0.165), 0);
      shape(g, '#7a4a35', oval(g, x, -0.53, 0.09, 0.07), 0);
      shape(g, '#ffffff', oval(g, x + 0.045, -0.665, 0.055, 0.06), 0);
      shape(g, '#ffffff', oval(g, x - 0.06, -0.55, 0.026, 0.028), 0);
    }
    // 太いまゆ
    shape(g, C.ink, oval(g, side * 0.42, -0.87 - brow, 0.15, 0.06, side * (0.22 + worry * 0.25)), 0);
    shape(g, C.cheek, oval(g, side * 0.64, -0.34, 0.11, 0.07), 0);
  }
  g.restore();

  for (const side of [-1, 1]) {
    // 折れた三角の耳
    g.save();
    g.translate(side * 0.7, -1.06);
    g.rotate(side * (-0.1 + ear));
    shape(g, C.ear, () => {
      g.moveTo(side * -0.16, -0.1);
      g.quadraticCurveTo(side * 0.14, -0.2, side * 0.27, 0.0);
      g.quadraticCurveTo(side * 0.34, 0.24, side * 0.22, 0.48);
      g.quadraticCurveTo(side * 0.16, 0.54, side * 0.1, 0.45);
      g.quadraticCurveTo(side * 0.0, 0.2, side * -0.16, -0.1);
    }, 0.04 * line);
    shape(g, C.earLight, oval(g, side * 0.17, 0.13, 0.045, 0.14, side * -0.15), 0);
    g.restore();
  }

  // 帽子。はねた時に少し浮く
  g.save();
  g.translate(0, -1.13 - hat);
  g.rotate(-0.05);
  shape(g, C.hat, () => {
    g.moveTo(-0.58, 0);
    g.bezierCurveTo(-0.56, -0.42, -0.4, -0.66, -0.04, -0.66);
    g.bezierCurveTo(0.36, -0.67, 0.54, -0.42, 0.58, 0);
  }, 0.04 * line);
  g.beginPath();
  g.moveTo(-0.36, -0.4);
  g.quadraticCurveTo(-0.26, -0.55, -0.1, -0.57);
  g.strokeStyle = C.hatLight;
  g.lineWidth = 0.055 * line;
  g.stroke();
  shape(g, C.band, () => {
    g.moveTo(-0.59, -0.03);
    g.quadraticCurveTo(0, -0.16, 0.59, -0.03);
    g.lineTo(0.565, -0.2);
    g.quadraticCurveTo(0, -0.33, -0.565, -0.2);
    g.closePath();
  }, 0.035 * line);
  shape(g, C.hat, () => {
    g.moveTo(-0.6, -0.08);
    g.quadraticCurveTo(0, -0.2, 0.6, -0.08);
    g.bezierCurveTo(0.95, -0.04, 1.14, 0.08, 1.08, 0.17);
    g.bezierCurveTo(0.95, 0.2, 0.55, 0.04, 0, 0.04);
    g.bezierCurveTo(-0.55, 0.04, -0.95, 0.2, -1.08, 0.17);
    g.bezierCurveTo(-1.14, 0.08, -0.95, -0.04, -0.6, -0.08);
  }, 0.04 * line);
  g.beginPath();
  g.moveTo(-0.93, 0.07);
  g.quadraticCurveTo(-0.5, -0.03, 0, -0.04);
  g.quadraticCurveTo(0.5, -0.03, 0.93, 0.07);
  g.setLineDash([0.06, 0.06]);
  g.strokeStyle = C.hatLight;
  g.lineWidth = 0.022 * line;
  g.stroke();
  g.setLineDash([]);
  // 肉球のワッペン
  shape(g, C.badge, oval(g, 0.3, -0.3, 0.13, 0.13), 0.03 * line);
  shape(g, C.cream, oval(g, 0.3, -0.265, 0.055, 0.045), 0);
  for (const dx of [-0.06, 0, 0.06]) shape(g, C.cream, oval(g, 0.3 + dx, -0.345 + Math.abs(dx) * 0.4, 0.022, 0.026), 0);
  g.restore();
}

/** タイトル画面の立ち姿。原点は足もとの中央、上がマイナス。高さは約2.7、幅は約2.3。 */
export function drawSakichi(g: Ctx, { t, joy }: SakichiPose) {
  const breath = Math.sin(t * 2.2);
  const hop = Math.abs(Math.sin(joy * Math.PI * 2)) * 0.32;
  const blink = joy === 0 && t % 3.7 > 3.56;
  const happy = joy > 0;

  shape(g, P.shadow, oval(g, 0, 0.02, 0.68 - hop * 0.5, 0.09), 0);
  g.save();
  g.translate(0, -hop);

  // しっぽ
  g.save();
  g.translate(0.4, -0.35);
  g.rotate(Math.sin(t * (happy ? 18 : 7)) * 0.25);
  g.translate(0.13, -0.12);
  shape(g, C.coat, oval(g, 0, 0, 0.17, 0.16), 0.04);
  g.beginPath();
  g.arc(0.01, 0.01, 0.075, -0.6, 3.6);
  g.strokeStyle = C.line;
  g.lineWidth = 0.035;
  g.stroke();
  g.restore();

  // 足とからだ
  for (const x of [-0.24, 0.24]) shape(g, C.cream, oval(g, x, -0.1, 0.2, 0.12));
  shape(g, C.coat, () => {
    g.moveTo(-0.4, -0.85);
    g.bezierCurveTo(-0.58, -0.4, -0.52, -0.08, -0.2, -0.08);
    g.lineTo(0.2, -0.08);
    g.bezierCurveTo(0.52, -0.08, 0.58, -0.4, 0.4, -0.85);
  });
  shape(g, C.cream, oval(g, 0, -0.27, 0.24, 0.15), 0);

  // おろしている手
  g.save();
  g.translate(-0.42, -0.62);
  g.rotate(0.45 + breath * 0.05 + joy * 0.8);
  shape(g, C.coat, oval(g, 0, 0.17, 0.12, 0.24));
  g.restore();

  // スカーフ
  shape(g, P.scarfDark, () => {
    g.moveTo(-0.2, -0.72);
    g.quadraticCurveTo(-0.12, -0.42, 0, -0.36);
    g.quadraticCurveTo(0.12, -0.42, 0.2, -0.72);
  });

  // 頭。呼吸に合わせてゆっくりかしげる
  g.save();
  g.translate(0, -0.72 - breath * 0.012);
  g.rotate(Math.sin(t * 1.1) * 0.035);
  shape(g, P.scarf, oval(g, 0, 0.0, 0.48, 0.12));
  drawHead(g, {
    turn: 0, line: 1, eyes: happy ? 'smile' : blink ? 'closed' : 'open', laugh: happy, worry: 0,
    brow: Math.max(0, Math.sin(t * 1.7)) * 0.025 + (happy ? 0.03 : 0),
    ear: Math.sin(t * 2.2 + 0.6) * 0.04 - hop * 1.6, hat: hop * 0.35,
  });
  g.restore();

  // 手をふる
  g.save();
  g.translate(0.44, -0.6);
  g.rotate(-1.75 + Math.sin(t * (happy ? 16 : 5)) * 0.2);
  shape(g, C.coat, oval(g, 0, 0.27, 0.125, 0.31));
  g.restore();
  g.restore();
}

export interface RunnerPose {
  phase: number; // 足の周期（ラジアン）
  air: number; // 0 = 地上、正 = 上昇、負 = 落下（-1〜1）
  mood: 'run' | 'happy' | 'worried';
}

/** コースを走る姿。原点は足もとの中央、1単位 = 1タイル、上がマイナス。 */
export function drawRunner(g: Ctx, { phase, air, mood }: RunnerPose) {
  const run = air === 0;
  const line = 0.036;
  const bob = run ? Math.abs(Math.sin(phase)) * 0.05 : 0;
  g.save();
  g.translate(0, -bob);
  g.rotate(run ? 0 : -air * 0.16);

  // くるんと巻いたしっぽ
  g.save();
  g.translate(-0.57, -0.58);
  g.rotate(Math.sin(phase * 2) * 0.2);
  shape(g, C.coat, oval(g, 0, 0, 0.17, 0.16), line);
  g.beginPath();
  g.arc(0.01, 0.01, 0.075, -0.6, 3.6);
  g.strokeStyle = C.line;
  g.lineWidth = 0.03;
  g.stroke();
  g.restore();

  // 短い足。奥の2本を先に描く
  const leg = (x: number, half: number, far: boolean) => {
    const a = phase + half * Math.PI;
    const dx = run ? Math.cos(a) * 0.16 : (x > 0 ? 0.17 : -0.15) * (air > 0 ? 1 : 0.6);
    const dy = run ? Math.max(0, Math.sin(a)) * 0.12 : 0.05;
    shape(g, far ? C.coatShade : C.cream, oval(g, x + dx, -0.12 - dy, 0.12, 0.105, run ? 0 : -0.3), line);
  };
  leg(-0.22, 1, true);
  leg(0.22, 0, true);
  shape(g, C.coat, oval(g, -0.12, -0.4, 0.45, 0.28), line);
  shape(g, C.cream, oval(g, -0.1, -0.24, 0.28, 0.08), 0);
  leg(-0.38, 0, false);
  leg(0.08, 1, false);

  // スカーフ
  shape(g, P.scarf, () => {
    g.moveTo(-0.12, -0.5);
    g.quadraticCurveTo(0.02, -0.2, 0.16, -0.16);
    g.quadraticCurveTo(0.34, -0.24, 0.42, -0.46);
  }, line);

  g.translate(0.16, -0.4);
  g.rotate(run ? Math.sin(phase * 2) * 0.025 : 0);
  g.scale(0.5, 0.5);
  drawHead(g, {
    turn: 0.1, line: 1.7, eyes: mood === 'happy' ? 'smile' : 'open', laugh: mood === 'happy',
    worry: mood === 'worried' ? 1 : 0, brow: mood === 'worried' ? 0.04 : 0,
    ear: run ? Math.sin(phase * 2) * 0.1 : -Math.abs(air) * 0.5, hat: run ? 0 : Math.max(0, -air) * 0.12,
  });
  g.restore();
}
