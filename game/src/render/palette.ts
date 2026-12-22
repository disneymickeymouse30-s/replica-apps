import type { Theme, Tier } from '../core/course.ts';

// Canvas用の色。画面部品の色は styles/tokens.css にある。
export const P = {
  skyTop: '#ffc9a8', skyBottom: '#fff1d6', sun: '#fff8e6', cloud: '#fffaf0',
  hillFar: '#e9a9a0', hillNear: '#c98a94',
  grass: '#4f9d8a', grassLight: '#7cc3a9', soil: '#8a5a55', soilDark: '#75494a', stitch: '#ffe9c9',
  plank: '#e8b06a', plankDark: '#b87b45',
  bramble: '#c93f68', brambleTip: '#ffe3ea',
  biscuit: '#f3c27a', biscuitEdge: '#b9793a',
  medal: '#f27a9b', medalEdge: '#b8385f', medalPaw: '#fff3f0',
  fur: '#f0c891', furLight: '#fbe3bd', furShade: '#d9a86c', mask: '#4a3636', ear: '#3c2b2d',
  eye: '#241a1c', white: '#ffffff', tongue: '#f58a93', blush: '#f2a08a', scarf: '#2f8f9d', scarfDark: '#1f6b78',
  robo: '#dfe6ee', roboDark: '#6b7a90', roboEye: '#e4574c', shadow: 'rgba(60,30,40,.18)',
  balloon: '#f2b134', balloonDark: '#c98517', string: '#6d4a4a', roof: '#d9574e', wall: '#fbe3bd', ink: '#4a2f38',
} as const;

/** コースごとの景色。地形と空だけを差し替える。 */
export interface Scenery {
  skyTop: string; skyBottom: string; sun: string; cloud: string; hillFar: string; hillNear: string;
  grass: string; grassLight: string; soil: string; soilDark: string; stitch: string; ink: string;
}
export const SCENERY: Record<Theme, Scenery> = {
  meadow: P,
  mine: {
    skyTop: '#2f3a4f', skyBottom: '#5a5f73', sun: '#ffd98a', cloud: '#46506a', hillFar: '#3c4660', hillNear: '#2b3349',
    grass: '#e0a04a', grassLight: '#f5c878', soil: '#6b5566', soilDark: '#574455', stitch: '#fff0cf', ink: '#fff3dc',
  },
  cloud: {
    skyTop: '#8fc4ea', skyBottom: '#f3e3f2', sun: '#fff6d8', cloud: '#ffffff', hillFar: '#dcd6f0', hillNear: '#c6c4e8',
    grass: '#ffffff', grassLight: '#ffffff', soil: '#8582c4', soilDark: '#726fb0', stitch: '#8582c4', ink: P.ink,
  },
  clock: {
    skyTop: '#3d2f5e', skyBottom: '#c77a8c', sun: '#ffe7b0', cloud: '#7d5a86', hillFar: '#7a4f7f', hillNear: '#553a66',
    grass: '#d8a24a', grassLight: '#f2cc7e', soil: '#4a3f63', soilDark: '#3a3150', stitch: '#4a3f63', ink: '#fff3dc',
  },
};
export const GEAR = { body: '#f0b95a', dark: '#9c5f2c', hub: '#fff3dc' } as const;
export const LIFT = { body: '#f27a9b', dark: '#b8385f', dot: '#fff3f0' } as const;

export const TIER_COLOR: Record<Tier, { fill: string; edge: string }> = {
  1: { fill: P.medal, edge: P.medalEdge },
  2: { fill: '#9a7be0', edge: '#5b3fa3' },
  3: { fill: '#f4bd3a', edge: '#97650a' },
};
