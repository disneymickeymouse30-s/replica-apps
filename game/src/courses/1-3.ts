import { CourseBuilder } from '../core/course.ts';

// 雲海。空中でもう一度タップするとふわっと浮く。動く足場は待つか、早めに跳ぶか。
export const course13 = new CourseBuilder()
  .ground(20).biscuits(9, 0, 5)
  .gap(4).arc(0, [2, 3, 3, 2]).ground(12)
  // 普通のジャンプではぎりぎり、次の幅7はスピンがないと届かない
  .gap(6).arc(0, [2, 3, 4, 4, 3, 2]).medal(3, 3, 4).ground(12).medal(1, 6, 4)
  .gap(7).medal(2, 3, 4).ground(12).biscuits(4, 0, 4)
  // 上下する足場
  .gap(9).lift(3, -1, 3, [0, 3], 3).medal(1, 4, 4).medal(3, 5, 6).ground(12)
  .gap(16).plank(1, 1, 2).plank(6, 2, 2).plank(11, 3, 3).biscuits(6, 2, 2).medal(2, 9, 5)
  .ground(10, 6).biscuits(3, 0, 4)
  // 左右に動く足場
  .gap(12).lift(2, -1, 3, [5, 0], 3.4).medal(1, 7, 2).medal(3, 9, 3).ground(16, 4).frenchie(8, 11).medal(2, 10, 5)
  // スピンの連続
  .gap(6).medal(1, 3, 4).ground(6).gap(6).medal(2, 4, 4).ground(6).gap(7).medal(3, 4, 4).ground(12, 3).biscuits(4, 0, 4)
  // 互い違いに動く2枚
  .gap(16).lift(2, 0, 3, [0, 3], 2.8).lift(9, 0, 3, [0, 3], 2.8, 0.5).medal(1, 7, 4).medal(2, 10, 6).medal(3, 3, 7)
  .ground(28).block(9, 3, 1).block(12, 2, 2)
  .build({ id: '1-3', version: 1, theme: 'cloud', timeLimit: 80, goalDx: 18 });
