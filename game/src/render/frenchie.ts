import { P } from './palette.ts';
import { oval, shape } from './sakichi.ts';

type Ctx = CanvasRenderingContext2D;
const F = { coat: '#fdf8f1', shade: '#e6dbd6', patch: '#59525f', inner: '#f3a3a6', muzzle: '#fffdf9', collar: '#dd4f55', bell: '#f2b134', ink: '#2a2027' };
const LINE = 0.034;

/** 道をおさんぽするフレンチブルドッグ。原点は足もとの中央、右向き。friend は上に乗られて仲よくなった後のおすわり姿。 */
export function drawFrenchie(g: Ctx, t: number, friend: boolean) {
  const phase = t * 7;
  const bob = friend ? Math.sin(t * 3) * 0.008 : Math.abs(Math.sin(phase)) * 0.025;

  g.fillStyle = P.shadow;
  g.beginPath();
  g.ellipse(0, 0.01, 0.44, 0.07, 0, 0, Math.PI * 2);
  g.fill();

  const leg = (x: number, half: number, far: boolean) => {
    const a = phase + half * Math.PI;
    shape(g, far ? F.shade : F.coat, oval(g, x + Math.cos(a) * 0.06, -0.075 - Math.max(0, Math.sin(a)) * 0.05, 0.085, 0.075), LINE);
  };
  g.save();
  if (friend) {
    // おすわり
    shape(g, F.patch, oval(g, -0.38, -0.12, 0.06, 0.05), LINE);
    shape(g, F.coat, oval(g, -0.1, -0.23, 0.29, 0.22), LINE);
    for (const x of [-0.26, 0.04, 0.2]) shape(g, F.coat, oval(g, x, -0.06, 0.1, 0.06), LINE);
  } else {
    leg(-0.22, 1, true);
    leg(0.18, 0, true);
    g.translate(0, -bob);
    // ちょこんと短いしっぽ、むっちりした胴、背中のぶち
    shape(g, F.patch, oval(g, -0.42, -0.38 + Math.sin(t * 16) * 0.012, 0.055, 0.05), LINE);
    const body = oval(g, -0.08, -0.28, 0.36, 0.2);
    shape(g, F.coat, body, 0);
    g.save();
    g.beginPath();
    body();
    g.clip();
    shape(g, F.patch, oval(g, -0.24, -0.43, 0.17, 0.13, -0.2), 0);
    g.restore();
    g.beginPath();
    body();
    g.lineWidth = LINE;
    g.stroke();
    leg(-0.3, 0, false);
    leg(0.08, 1, false);
  }

  // 頭
  g.translate(0.13, -0.27 - (friend ? bob + 0.05 : 0));
  g.rotate(friend ? Math.sin(t * 2) * 0.05 : Math.sin(phase) * 0.02);

  // ぴんと立ったコウモリ耳
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * 0.2, -0.4);
    g.rotate(side * (0.16 + (friend ? 0.12 : 0) + Math.sin(t * 5) * 0.03));
    const ear = (k: number) => () => {
      g.moveTo(-0.095 * k, 0.05);
      g.bezierCurveTo(-0.12 * k, -0.12 * k, -0.07 * k, -0.25 * k, 0, -0.25 * k);
      g.bezierCurveTo(0.07 * k, -0.25 * k, 0.12 * k, -0.12 * k, 0.095 * k, 0.05);
    };
    shape(g, side < 0 ? F.patch : F.coat, ear(1), LINE);
    shape(g, F.inner, ear(0.58), 0);
    g.restore();
  }

  // 赤い首輪と鈴
  shape(g, F.collar, oval(g, 0, 0.0, 0.25, 0.085), LINE);

  const face = () => {
    g.moveTo(0, -0.47);
    g.bezierCurveTo(0.24, -0.48, 0.34, -0.36, 0.34, -0.21);
    g.bezierCurveTo(0.34, -0.04, 0.2, 0.03, 0, 0.03);
    g.bezierCurveTo(-0.2, 0.03, -0.34, -0.04, -0.34, -0.21);
    g.bezierCurveTo(-0.34, -0.36, -0.24, -0.48, 0, -0.47);
  };
  shape(g, F.coat, face, 0);
  g.save();
  g.beginPath();
  face();
  g.clip();
  shape(g, F.patch, oval(g, -0.23, -0.3, 0.17, 0.2, 0.2), 0); // 目のまわりのぶち
  g.restore();
  g.beginPath();
  face();
  g.lineWidth = LINE;
  g.stroke();
  shape(g, F.bell, oval(g, 0, 0.075, 0.05, 0.05), LINE * 0.8);

  // 顔。少し進む向きへ寄せる
  g.translate(0.03, 0);
  for (const side of [-1, 1]) {
    const x = side * 0.17;
    if (friend) {
      g.beginPath();
      g.arc(x, -0.2, 0.05, Math.PI * 1.1, Math.PI * 1.9);
      g.strokeStyle = side < 0 ? F.muzzle : F.ink;
      g.lineWidth = 0.03;
      g.stroke();
    } else {
      shape(g, F.muzzle, oval(g, x, -0.23, 0.068, 0.072), 0);
      shape(g, F.ink, oval(g, x + 0.008, -0.225, 0.055, 0.061), 0);
      shape(g, '#ffffff', oval(g, x + 0.026, -0.248, 0.021, 0.023), 0);
    }
    shape(g, F.inner, oval(g, side * 0.235, -0.115, 0.045, 0.028), 0);
  }
  // ふっくらした口もと、ぺちゃ鼻、ちょこんと出た下の歯
  for (const side of [-1, 1]) shape(g, F.shade, oval(g, side * 0.062, -0.085, 0.092, 0.07), 0);
  for (const side of [-1, 1]) shape(g, F.muzzle, oval(g, side * 0.06, -0.097, 0.085, 0.062), 0);
  shape(g, F.ink, oval(g, 0, -0.155, 0.052, 0.034), 0);
  if (friend) shape(g, P.tongue, oval(g, 0, -0.03, 0.036, 0.045), 0);
  g.beginPath();
  g.moveTo(-0.085, -0.075);
  g.quadraticCurveTo(-0.04, -0.035, 0, -0.085);
  g.quadraticCurveTo(0.04, -0.035, 0.085, -0.075);
  g.strokeStyle = F.ink;
  g.lineWidth = 0.02;
  g.stroke();
  if (!friend) for (const side of [-1, 1]) shape(g, '#ffffff', oval(g, side * 0.042, -0.068, 0.012, 0.017), 0.008);
  g.restore();

  if (friend) {
    const y = -1.1 - Math.sin(t * 3) * 0.03;
    g.fillStyle = P.medal;
    g.beginPath();
    g.moveTo(0.42, y + 0.1);
    g.bezierCurveTo(0.22, y - 0.04, 0.34, y - 0.15, 0.42, y - 0.045);
    g.bezierCurveTo(0.5, y - 0.15, 0.62, y - 0.04, 0.42, y + 0.1);
    g.fill();
  }
}
