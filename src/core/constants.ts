// 単位はタイルと秒。手触りの調整はこのファイルだけで行う。
export const HZ = 120;
export const DT = 1 / HZ;
export const ticks = (seconds: number) => Math.round(seconds * HZ);

export const RUN_SPEED = 7;
export const JUMP_V = 20;
export const G_HOLD = 50; // 上昇中、押している間
export const G_CUT = 200; // 上昇中、離した後
export const G_FALL = 60;
export const MAX_FALL = 18;

export const COYOTE = ticks(0.08);
export const BUFFER = ticks(0.1);

export const HALF_W = 0.35;
export const HEIGHT = 0.9;

export const CLIMB_SPEED = 12;
export const LEDGE_REACH = 0.7; // 空中で足りない高さがこれ以下なら、よじ登る

export const HOP_V = 11; // 小さい敵を自動で越える跳び
export const HOP_RANGE = 1.6;
export const BOUNCE_HIGH = 19;
export const BOUNCE_LOW = 13;

export const KICK_V = 17; // 壁キック
export const SLIDE_FALL = 4; // 壁をすべり落ちる速さの上限

export const SPIN_TICKS = ticks(0.35);
export const SPIN_LIFT = 3;
export const SPIN_FALL = 2.5; // スピン中の落下速度の上限
export const SPIN_CLEAR = 1.6; // 足もとにこれだけ余裕がなければ、スピンせず次のジャンプの予約にする

export const LIFT_REACH = 0.35; // 動く足場は、これだけ低くても乗れたことにする

export const GEAR_R = 0.7;
export const GEAR_HIT = 0.58; // 見た目より少し小さくして、かすっても許す

export const ENEMY_SPEED = 1.2;
export const ENEMY_HALF_W = 0.4;
export const ENEMY_H = 0.7;
export const ENEMY_WAKE = 16;

export const START_BALLOONS = 2;
export const HURT_COST = 5;
export const FLOAT_TICKS = ticks(0.9);
export const FLOAT_AUTO_DROP = ticks(3);
export const FLOAT_H = 2;
export const INVULN = ticks(1.2);

export const MEDAL_VALUE = 10;
