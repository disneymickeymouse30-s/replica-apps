/** 画面とスペースキーを「押している / 離した」にまとめる。短いタップも必ず1回は伝わる。 */
export function trackHold(el: HTMLElement) {
  let held = false;
  let queued = false;
  const press = () => { held = queued = true; };
  const release = () => { held = false; };
  const isJump = (e: KeyboardEvent) => e.code === 'Space' || e.code === 'ArrowUp';
  const down = (e: PointerEvent) => { if (e.button === 0) { e.preventDefault(); press(); } };
  const keydown = (e: KeyboardEvent) => {
    if (!isJump(e) || e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    if (!e.repeat) press();
  };
  const keyup = (e: KeyboardEvent) => { if (isJump(e)) release(); };
  const menu = (e: Event) => e.preventDefault();
  el.addEventListener('pointerdown', down);
  el.addEventListener('contextmenu', menu);
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('blur', release);
  addEventListener('keydown', keydown);
  addEventListener('keyup', keyup);
  return {
    read() { const now = held || queued; queued = false; return now; },
    clear() { held = queued = false; },
    dispose() {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('contextmenu', menu);
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
      removeEventListener('blur', release);
      removeEventListener('keydown', keydown);
      removeEventListener('keyup', keyup);
    },
  };
}
