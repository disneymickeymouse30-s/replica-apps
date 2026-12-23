import { CourseBuilder } from '../core/course.ts';

// 時計塔。これまでの全部と、決まった間隔で動く歯車。
export const course14 = new CourseBuilder()
  .ground(20).biscuits(9, 0, 5)
  // 歯車の上を跳ぶか、下をくぐるか
  .ground(22).gear(11.5, 0.8, [0, 3.2], 2.4).biscuits(14, 0, 4).medal(1, 11, 4)
  .ground(20).pillar(6, 2, 7).block(11, 3, 5).medal(2, 8, 7).medal(3, 6, 8)
  .ground(10).biscuits(3, 0, 4)
  .gap(6).gear(3, 5.6, [0, -2], 2).ground(14).frenchie(9).medal(3, 11, 5)
  // 足場と歯車
  .gap(15).lift(2, 0, 3, [0, 2.5], 3).lift(9, 1, 3, [0, 2.5], 3, 0.5).gear(7, 6, [0, -2.5], 3).medal(1, 10, 5).medal(2, 3, 6)
  .ground(12, 4).biscuits(4, 0, 4)
  .ground(20, 3).frenchie(7, 10, 13).gear(11.5, 6.4, [4, 0], 2.6).medal(1, 14, 4).medal(3, 9, 5)
  // 高い縦穴。登った先を歯車が横切る
  .ground(26).pillar(6, 2, 9).block(11, 4, 7).gear(16.5, 7.7, [3, 0], 2.4).medal(1, 9, 5).medal(2, 8, 9).medal(3, 13, 9)
  .ground(26).bramble(6, 3).bramble(12, 4).gear(10.5, 4.6, [0, -3], 2.2).plank(18, 2, 3).medal(2, 13, 4)
  .gap(5).ground(8).gap(7).medal(1, 3, 4).medal(3, 4, 4).ground(10)
  .gap(12).lift(3, -1, 3, [4, 2], 3.2).medal(2, 7, 4)
  .ground(30).block(9, 3, 2).gear(15, 5.6, [0, -2], 2).block(16, 2, 1)
  .build({ id: '1-4', version: 1, theme: 'clock', timeLimit: 90, goalDx: 21 });
