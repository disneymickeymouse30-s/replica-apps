import { useEffect, useRef, useState, type ReactNode } from 'react';

export function Paws({ got }: { got: boolean[] }) {
  return (
    <span className="paws" role="img" aria-label={`肉球メダル ${got.length}枚中${got.filter(Boolean).length}枚`}>
      {got.map((on, i) => (
        <svg key={i} viewBox="0 0 24 24" className={on ? 'on' : ''} aria-hidden="true">
          <ellipse cx="12" cy="16" rx="6" ry="5" />
          <circle cx="4.5" cy="10.5" r="2.5" /><circle cx="9.3" cy="6" r="2.5" />
          <circle cx="14.7" cy="6" r="2.5" /><circle cx="19.5" cy="10.5" r="2.5" />
        </svg>
      ))}
    </span>
  );
}

/** 重ねて出すカード。連打の勢いで誤って押さないよう、最初の0.5秒はボタンを止める。 */
export function Overlay({ label, children, main, onMain, others }: {
  label: string; children: ReactNode; main: string; onMain: () => void; others: [string, () => void][];
}) {
  const [ready, setReady] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => { if (ready) button.current?.focus(); }, [ready]);
  return (
    <div className="veil" role="dialog" aria-modal="true" aria-label={label}
      onKeyDown={(e) => { if (e.repeat && e.key !== 'Tab') e.preventDefault(); }}>
      <div className="card">
        {children}
        <div className="stack">
          <button ref={button} className="main" disabled={!ready} onClick={onMain}>{main}</button>
          {others.map(([text, run]) => <button key={text} disabled={!ready} onClick={run}>{text}</button>)}
        </div>
      </div>
    </div>
  );
}
