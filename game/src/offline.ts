/** オフライン用の準備。公開先（https）と localhost でだけ働き、埋め込み表示や file:// では何もしない。 */
export function startOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !isSecureContext || window.top !== window || !location.protocol.startsWith('http')) return;
  for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icon-180.png'], ['icon', 'icon-192.png']]) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    document.head.append(link);
  }
  navigator.serviceWorker.register('sw.js').catch(() => {}); // 失敗しても、つながっていれば遊べる
}
