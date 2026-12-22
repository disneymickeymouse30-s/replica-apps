import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { music, sfx } from '../audio/audio.ts';
import { DT, ticks } from '../core/constants.ts';
import { replayInput } from '../core/replay.ts';
import { medalCount, newState, score, step, timeLeft, type State } from '../core/step.ts';
import { TIERS, type Tier } from '../core/course.ts';
import { COURSES, type CourseInfo } from '../courses/index.ts';
import replays from '../courses/replays.json';
import { maxTier, record, type Outcome } from '../progress/save.ts';
import { change as setSetting } from '../progress/settings.ts';
import { trackHold } from '../input/hold.ts';
import { drawScene, type Pop } from '../render/scene.ts';
import { Overlay, Paws, SoundToggles, TIER_NAME } from './ui.tsx';

type Mode = 'run' | 'paused' | 'count' | 'end';

export function Play({ info, tier, demo, go }: { info: CourseInfo; tier: Tier; demo: boolean; go: (hash: string) => void }) {
  const course = useMemo(() => info.build(tier), [info, tier]);
  const practice = course.practice === true;
  const [tip, setTip] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const biscuits = useRef<HTMLElement>(null);
  const mode = useRef<Mode>('run');
  const [shown, setShown] = useState<Mode>('run');
  const [run, setRun] = useState(0); // 増やすと最初から走り直す
  const [count, setCount] = useState(3);
  const [medals, setMedals] = useState<boolean[]>(course.medals.map(() => false));
  const [balloons, setBalloons] = useState(0);
  const [end, setEnd] = useState<State | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const change = useCallback((m: Mode) => { mode.current = m; setShown(m); }, []);
  const retry = useCallback(() => { setEnd(null); change('run'); setRun((n) => n + 1); }, [change]);
  const pause = useCallback(() => { if (mode.current === 'run' || mode.current === 'count') change('paused'); }, [change]);
  const resume = () => { setCount(3); change('count'); };
  const list = () => { if (practice) setSetting({ practiced: true }); go('courses'); };

  // 走っている間だけ曲を流す。一時停止と結果では止める
  useEffect(() => {
    if (shown === 'run' || shown === 'count') music(practice ? 'menu' : course.theme);
    else music(null);
  }, [shown, course, practice]);

  useEffect(() => {
    if (shown !== 'count') return;
    const id = setTimeout(() => (count > 1 ? setCount(count - 1) : change('run')), 600);
    return () => clearTimeout(id);
  }, [shown, count, change]);

  useEffect(() => {
    const hide = () => { if (document.hidden) pause(); };
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape' || e.code === 'KeyP') pause(); };
    document.addEventListener('visibilitychange', hide);
    addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', hide); removeEventListener('keydown', key); };
  }, [pause]);

  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext('2d')!;
    const hold = trackHold(el);
    const input = demo ? replayInput(replays[`${info.id}-${tier}` as keyof typeof replays]) : null;
    const s = newState(course);
    const pops: Pop[] = [];
    let prev = { x: s.x, y: s.y };
    let last = performance.now();
    let lag = 0;
    let id = 0;
    setMedals([...s.medals]);
    setBalloons(s.balloons);
    let said = '';
    const say = (text: string) => { if (text !== said) setTip((said = text)); };

    const advance = () => {
      prev = { x: s.x, y: s.y };
      step(s, input ? input(s.tick) : hold.read(), course);
      for (const e of s.events) {
        if (e.type !== 'land') sfx(e.type, e.type === 'medal' ? medalCount(s) - 1 : 0);
        if (e.type === 'stomp') pops.push({ x: e.x, y: e.y, text: `+${e.gain}`, age: 0 });
        if (e.type === 'medal') { pops.push({ x: e.x, y: e.y, text: 'メダル！', age: 0 }); setMedals([...s.medals]); }
        if (e.type === 'hurt') { pops.push({ x: e.x, y: e.y, text: 'わふっ', age: 0 }); setBalloons(s.balloons); }
      }
      if (s.phase !== 'run') {
        sfx(s.phase);
        if (practice) setSetting({ practiced: true });
        else if (s.phase === 'cleared' && !demo) setOutcome(record(info.id, tier, score(s), medalCount(s) === s.medals.length));
        setEnd({ ...s });
        change('end');
      }
    };
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (mode.current === 'run') {
        lag += dt;
        while (lag >= DT && s.phase === 'run') { lag -= DT; advance(); }
        for (const p of pops) p.age += dt * 1.3;
        while (pops[0]?.age >= 1) pops.shift();
      } else hold.clear();
      if (info.tips) say(s.float ? '落ちても風船が助けるよ。タップで降りよう' : info.tips.filter(([x]) => s.x >= x).at(-1)![1]);
      const cssW = el.clientWidth;
      const cssH = el.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (el.width !== Math.round(cssW * dpr) || el.height !== Math.round(cssH * dpr)) {
        el.width = Math.round(cssW * dpr);
        el.height = Math.round(cssH * dpr);
      }
      const a = s.phase === 'run' ? Math.min(1, lag / DT) : 1;
      drawScene(g, { cssW, cssH, dpr }, course, s, prev.x + (s.x - prev.x) * a, prev.y + (s.y - prev.y) * a, s.tick / ticks(1), pops);
      const left = Math.ceil(timeLeft(s, course));
      time.current!.textContent = practice ? 'れんしゅう' : `のこり ${left}`;
      time.current!.classList.toggle('low', left <= 10);
      biscuits.current!.textContent = String(s.biscuits);
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(id); hold.dispose(); };
  }, [run, demo, change, course, info, tier, practice]);

  const cleared = end?.phase === 'cleared';
  const next = COURSES[COURSES.indexOf(info) + 1];
  const nextTier = TIERS.find((t) => t > tier && t <= maxTier(info.id));
  const again: [string, () => void] = ['もう1回走る', retry];
  const toList: [string, () => void] = ['コースを選ぶ', list];
  const toNext: [string, () => void][] = next ? [[`次のコースへ`, () => go(`play-${next.id}-${maxTier(next.id)}`)]] : [];
  const full = end !== null && medalCount(end) === end.medals.length;
  return (
    <main className="play">
      <canvas ref={canvas} aria-label="ゲーム画面。タップまたはスペースキーでジャンプ" />
      <div className="hud">
        <span ref={time} />
        <span><em>ビスケット</em><b ref={biscuits} /></span>
        <button aria-label="一時停止" onClick={pause}>Ⅱ</button>
        {practice ? <button className="skip" onClick={list}>とばす</button> : <>
          <span><Paws got={medals} tier={tier} /></span>
          <span><em>風船</em>{balloons}</span>
        </>}
      </div>
      {practice && shown === 'run' && <p className="tip" role="status">{tip}</p>}
      {!practice && shown === 'run' && <p key={run} className={`hint ${course.theme}`}>{demo ? 'お手本プレイ中' : info.hint}</p>}
      {shown === 'count' && <div className="count" role="status">{count}</div>}
      {shown === 'paused' && (
        <Overlay label="一時停止中" main="つづける" onMain={resume} others={[['最初から走る', retry], toList]}>
          <h2>さきち、ひとやすみ中</h2>
          <SoundToggles />
        </Overlay>
      )}
      {shown === 'end' && end && (practice ? (
        <Overlay label="練習おわり" main="コースへ行く" onMain={list} others={[['もう1回練習', retry]]}>
          <h2>練習おわり！</h2>
          <p>これでさきちと、どこでも走れるね。</p>
        </Overlay>
      ) : cleared ? (
        <Overlay label="結果"
          {...(demo ? { main: '自分で走る', onMain: () => go(`play-${info.id}-${tier}`), others: [toList] }
            : full && nextTier ? { main: `${TIER_NAME[nextTier]}メダルに挑戦`, onMain: () => go(`play-${info.id}-${nextTier}`), others: [again, ...toNext, toList] }
            : full && next ? { main: toNext[0][0], onMain: toNext[0][1], others: [again, toList] }
            : { main: again[0], onMain: retry, others: [...toNext, toList] })}>
          <h2>さきち、おうちに着いた！</h2>
          <Paws got={end.medals} tier={tier} />
          <p>{full ? `${TIER_NAME[tier]}メダルを全部見つけたね。` : `${TIER_NAME[tier]}メダルはあと${end.medals.length - medalCount(end)}枚。`}</p>
          <dl>
            <dt>ビスケット</dt><dd>{end.biscuits}</dd>
            <dt>メダル</dt><dd>+{medalCount(end) * 10}</dd>
            <dt>ゴールの高さ</dt><dd>+{end.goalBonus}</dd>
            <dt className="total">ごうけい</dt><dd className="total">{score(end)}</dd>
            {outcome && !demo && <><dt>最高記録</dt><dd>{outcome.isBest ? '更新！' : outcome.best}</dd></>}
          </dl>
        </Overlay>
      ) : (
        <Overlay label="失敗" main="もう1回走る" onMain={retry} others={[toList]}>
          <h2>{end.failReason === 'time' ? '日が暮れちゃった' : '風船がもうないよ'}</h2>
          <p>おうちまで あと{Math.max(1, Math.ceil(course.goalX - end.x))}歩。</p>
        </Overlay>
      ))}
    </main>
  );
}
