import { CourseBuilder } from '../core/course.ts';

// 鉱山。壁に触れてタップすると逆へ跳ぶ。向かい合う壁を登っていく。
export const course12 = new CourseBuilder()
  .ground(20).biscuits(10, 0, 5)
  // はじめての壁登り。失敗しても落ちるだけで痛くない
  .ground(20).pillar(6, 2, 7).block(11, 3, 5).arc(8, [1, 3, 4]).medal(1, 12, 6).medal(2, 8, 7).medal(3, 6, 8)
  .ground(16).frenchie(8, 11).biscuits(3, 0, 3)
  .gap(4).arc(0, [2, 3, 3, 2]).ground(12)
  // 段を登り、崖の下へ。崖の根もとには逆向きに戻らないと届かない
  .ground(6, 4).ground(6, 5).biscuits(1, 0, 4).ground(10, 6).frenchie(6)
  .ground(16, 2).pillar(4, 2, 7).medal(3, 0, 0).medal(2, 2, 4).biscuits(8, 0, 4)
  .ground(16, 2).pillar(5, 2, 7).block(10, 4, 5).medal(1, 7, 4).medal(3, 11, 9)
  .ground(12, 3).biscuits(3, 0, 5)
  // 穴の向こうの高い岸
  .gap(4).ground(10, 6).medal(1, 1, 2).biscuits(4, 0, 4)
  // いばらの上の板
  .ground(24, 3).bramble(6, 12).plank(6, 2, 3).plank(11, 3, 3).plank(16, 2, 2).medal(1, 12, 3).medal(2, 10, 5).medal(3, 15, 6)
  .ground(10).frenchie(6)
  // 最後の高い縦穴
  .ground(26).pillar(6, 2, 9).block(11, 3, 7).biscuits(11, 7, 3).medal(1, 9, 5).medal(2, 12, 9).medal(3, 6, 9)
  .ground(12).gap(3).arc(0, [2, 3, 2])
  .ground(28).pillar(8, 2, 5).block(12, 2, 3).medal(2, 10, 4)
  .build({ id: '1-2', version: 1, theme: 'mine', timeLimit: 80, goalDx: 19 });
