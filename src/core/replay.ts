export interface Replay { version: number; toggles: number[] }

/** ステップ番号から「押しているか」を返す。番号は0から順に渡す。 */
export function replayInput(r: Replay) {
  let i = 0;
  let down = false;
  return (tick: number) => {
    while (i < r.toggles.length && r.toggles[i] <= tick) { down = !down; i++; }
    return down;
  };
}
