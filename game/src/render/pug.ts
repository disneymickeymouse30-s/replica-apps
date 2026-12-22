import { P } from './palette.ts';

export interface PugPose {
  phase: number; // 足の周期（ラジアン）
  air: number; // 0 = 地上、正 = 上昇、負 = 落下（-1〜1）
  mood: 'run' | 'happy' | 'worried';
}

type Ctx = CanvasRenderingContext2D;

function oval(g: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
}

function line(g: Ctx, w: number, color: string, draw: () => void) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  draw();
  g.stroke();
}

/** オリジナルのパグ。原点は足もとの中央、1単位 = 1タイル、上がマイナス。 */
export function drawPug(g: Ctx, { phase, air, mood }: PugPose) {
  const run = air === 0 ? 1 : 0;
  const bob = run * Math.abs(Math.sin(phase)) * 0.05;
  const flap = run ? Math.sin(phase * 2) * 0.12 : air * 0.45;
  g.save();
  g.translate(0, -bob);
  g.rotate(run ? 0 : -air * 0.16);

  // くるんと巻いたしっぽ
  const wag = Math.sin(phase * 2) * 0.03;
  line(g, 0.13, P.furShade, () => {
    g.moveTo(-0.46, -0.5);
    g.bezierCurveTo(-0.78, -0.56 + wag, -0.74, -0.96 + wag, -0.5, -0.86 + wag);
    g.bezierCurveTo(-0.38, -0.8 + wag, -0.46, -0.66, -0.57, -0.72);
  });

  // 短い足。奥の2本を先に描く
  const legs = [[-0.24, 1, 1], [0.2, 0, 1], [-0.36, 0, 0], [0.08, 1, 0]] as const;
  for (const [x, half, far] of legs) {
    const a = phase + half * Math.PI;
    const dx = run ? Math.cos(a) * 0.15 : (x > 0 ? 0.16 : -0.14) * (air > 0 ? 1 : 0.6);
    const dy = run ? Math.max(0, Math.sin(a)) * 0.12 : 0.05;
    line(g, 0.17, far ? P.furShade : P.fur, () => {
      g.moveTo(x, -0.26);
      g.lineTo(x + dx, -0.1 - dy);
    });
    oval(g, x + dx + 0.03, -0.065 - dy, 0.105, 0.065, far ? P.furShade : P.furLight);
  }

  // ころんとした胴
  oval(g, -0.12, -0.44, 0.45, 0.31, P.fur);
  oval(g, -0.08, -0.3, 0.33, 0.15, P.furLight);

  // スカーフ
  g.fillStyle = P.scarfDark;
  g.beginPath();
  g.moveTo(-0.02, -0.52);
  g.quadraticCurveTo(0.1, -0.22, 0.2, -0.18);
  g.quadraticCurveTo(0.36, -0.3, 0.42, -0.5);
  g.fill();
  line(g, 0.12, P.scarf, () => {
    g.moveTo(-0.06, -0.58);
    g.quadraticCurveTo(0.18, -0.34, 0.46, -0.5);
  });

  // 大きな頭
  const hx = 0.24;
  const hy = -0.86;
  g.translate(hx, hy);
  g.rotate(run ? Math.sin(phase * 2) * 0.025 : 0);
  oval(g, 0, 0, 0.47, 0.41, P.fur);
  oval(g, -0.24, 0.13, 0.2, 0.2, P.fur);
  oval(g, 0.28, 0.13, 0.2, 0.2, P.fur);

  // 垂れ耳
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * 0.33, -0.27);
    g.rotate(side * -flap);
    g.fillStyle = P.ear;
    g.beginPath();
    g.moveTo(side * -0.13, -0.08);
    g.bezierCurveTo(side * 0.06, -0.2, side * 0.24, -0.06, side * 0.2, 0.2);
    g.bezierCurveTo(side * 0.17, 0.3, side * 0.06, 0.24, side * -0.13, -0.08);
    g.fill();
    g.restore();
  }

  // おでこのしわ
  line(g, 0.032, P.furShade, () => {
    g.moveTo(-0.08, -0.27);
    g.quadraticCurveTo(0.03, -0.2, 0.14, -0.27);
    g.moveTo(-0.04, -0.19);
    g.quadraticCurveTo(0.03, -0.14, 0.1, -0.19);
  });

  // 黒い口まわり
  oval(g, 0.04, 0.17, 0.27, 0.19, P.mask);
  oval(g, 0.04, 0.05, 0.13, 0.12, P.mask);

  // 目
  for (const x of [-0.2, 0.28]) {
    oval(g, x, -0.02, 0.125, 0.135, P.eye);
    oval(g, x + 0.035, -0.065, 0.046, 0.05, P.white);
    oval(g, x - 0.045, 0.04, 0.022, 0.024, P.white);
  }
  if (mood === 'worried')
    line(g, 0.04, P.mask, () => {
      g.moveTo(-0.32, -0.17);
      g.lineTo(-0.17, -0.23);
      g.moveTo(0.4, -0.17);
      g.lineTo(0.25, -0.23);
    });
  oval(g, -0.33, 0.15, 0.075, 0.05, P.blush);
  oval(g, 0.41, 0.15, 0.075, 0.05, P.blush);

  // 舌、鼻、口
  if (mood !== 'worried') {
    const len = mood === 'happy' || !run ? 0.12 : 0.08;
    oval(g, 0.04, 0.27, 0.075, len, P.tongue);
  }
  line(g, 0.028, P.furShade, () => {
    g.moveTo(-0.1, 0.2);
    g.quadraticCurveTo(-0.03, 0.27, 0.04, 0.19);
    g.quadraticCurveTo(0.11, 0.27, 0.18, 0.2);
  });
  oval(g, 0.04, 0.09, 0.075, 0.05, P.eye);
  oval(g, 0.015, 0.075, 0.022, 0.014, P.white);
  g.restore();
}
