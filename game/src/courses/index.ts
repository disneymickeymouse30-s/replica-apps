import type { Course, Tier } from '../core/course.ts';
import { course11 } from './1-1.ts';
import { course12 } from './1-2.ts';
import { course13 } from './1-3.ts';
import { course14 } from './1-4.ts';

export interface CourseInfo { id: string; name: string; hint: string; build: (tier: Tier) => Course; tips?: [x: number, text: string][] }

export const COURSES: CourseInfo[] = [
  { id: '1-1', name: 'さんぽ野原', hint: 'タップでジャンプ、長く押すと高く跳ぶよ', build: course11 },
  { id: '1-2', name: 'ほりほり鉱山', hint: '壁にくっついてタップすると、反対へ跳ぶよ', build: course12 },
  { id: '1-3', name: 'ふわふわ雲海', hint: '空中でもう1回タップすると、ふわっと浮くよ', build: course13 },
  { id: '1-4', name: 'カチコチ時計塔', hint: '歯車の動きをよく見てね', build: course14 },
];
