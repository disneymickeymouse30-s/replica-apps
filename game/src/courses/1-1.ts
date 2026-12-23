import { CourseBuilder } from '../core/course.ts';

// 野原。押す長さで高さが変わることを、文字ではなく地形で教える。配置はすべて新規。
export const course11 = new CourseBuilder()
  // 走るだけ → 自動で登る段差 → 自動で越える敵
  .ground(22).biscuits(11, 0, 6)
  .ground(16).arc(3, [1, 2, 2, 1]).block(11, 3, 1).biscuits(11, 1, 3).medal(2, 12, 5)
  .ground(16).frenchie(10).medal(3, 12, 5)
  // 短い穴と、長押しで届く1枚目
  .gap(2).arc(0, [2, 2]).ground(14).biscuits(3, 0, 4)
  .ground(16).block(5, 3, 2).biscuits(5, 2, 3).medal(1, 8, 5).medal(3, 6, 6)
  .gap(3).arc(0, [2, 3, 2]).ground(18).frenchie(9, 13).medal(2, 11, 5)
  // 板を渡る
  .gap(14).plank(1, 1, 3).plank(5, 2, 3).biscuits(5, 2, 3).plank(9, 4, 3).medal(1, 10, 4).medal(2, 7, 5).medal(3, 10, 7)
  .ground(12).biscuits(4, 0, 4)
  // いばら
  .ground(26).bramble(7, 2).arc(6, [1, 2, 2, 1]).bramble(17, 3).medal(1, 18, 4).medal(2, 12, 4).medal(3, 8, 4)
  // 丘を登って降りる
  .ground(8, 4).biscuits(2, 0, 4).ground(8, 5).frenchie(5).ground(12, 6).biscuits(3, 0, 4)
  // 谷の低い板。飛び越えると取れない
  .gap(9).plank(1, -2, 6).medal(1, 4, -2).ground(14, 3).biscuits(5, 0, 4)
  // 小島渡り
  .gap(3).arc(0, [2, 3, 2]).ground(6).gap(4).arc(0, [2, 3, 3, 2]).medal(3, 2, 4).ground(6).gap(3).ground(14)
  // 敵を踏んだ反動の先
  .ground(24).frenchie(10, 13, 17).medal(1, 15, 5)
  .ground(12).block(6, 2, 1).block(8, 4, 2).biscuits(8, 2, 4).medal(2, 9, 6)
  // ゴール。高く通るほどボーナス
  .ground(26).block(8, 4, 2).arc(13, [3, 4, 3])
  .build({ id: '1-1', version: 2, theme: 'meadow', timeLimit: 75, goalDx: 16 });
