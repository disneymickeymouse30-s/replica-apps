import { CourseBuilder } from '../core/course.ts';
import type { CourseInfo } from './index.ts';

// 練習。その動きができるまで先へ進めない地形にしてあり、風船も時間も減らない。
const build = new CourseBuilder()
  .ground(24)
  .gap(3).arc(0, [2, 2, 2]).ground(18)
  .ground(20).block(9, 3, 3).biscuits(9, 3, 3)
  .ground(20).frenchie(14)
  .ground(34).pillar(8, 2, 7).block(13, 3, 5).biscuits(13, 5, 3)
  .gap(7).arc(0, [2, 3, 4, 4, 4, 3, 2]).ground(16)
  .ground(26).medal(1, 5, 2).medal(2, 5, 2).medal(3, 5, 2)
  .build({ id: 'practice', version: 1, theme: 'meadow', timeLimit: 999, goalDx: 16, practice: true });

export const PRACTICE: CourseInfo = {
  id: 'practice', name: 'れんしゅう', hint: '', build,
  tips: [
    [0, 'さきちは自動で走るよ。穴の手前でタップ！'],
    [30, '高い段は、長く押して大きくジャンプ'],
    [59, 'フレンチブルドッグは、自動で飛び越えるよ'],
    [83, '壁にくっついたらタップ。反対へ跳んで登ろう'],
    [102, '大きく跳んで、空中でもう1回タップ！'],
    [128, '肉球メダルを見つけながら、おうちを目指そう'],
  ],
};
