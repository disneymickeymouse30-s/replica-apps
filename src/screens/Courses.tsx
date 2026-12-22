import { useState } from 'react';
import { TIERS, type Tier } from '../core/course.ts';
import { COURSES, type CourseInfo } from '../courses/index.ts';
import { allOpen, canStore, isOpen, load, maxTier, openAll } from '../progress/save.ts';
import { MedalIcon, SoundToggles, TIER_NAME } from './ui.tsx';

type Go = (hash: string) => void;

function Card({ info, go }: { info: CourseInfo; go: Go }) {
  const open = isOpen(info.id);
  const saved = load().courses[info.id];
  const top = maxTier(info.id);
  const [picked, setPicked] = useState<Tier | null>(null);
  const tier = picked ?? (allOpen() ? 1 : top);
  const number = COURSES.indexOf(info);
  if (!open)
    return (
      <li className="locked">
        <h2>{info.id} ？？？</h2>
        <p>{COURSES[number - 1].id} をゴールするとひらくよ。</p>
      </li>
    );
  return (
    <li>
      <h2>{info.id} {info.name}</h2>
      <p>{saved ? `最高記録 ${saved.bestCoins}` : 'まだゴールしていないよ'}</p>
      <fieldset>
        <legend>さがすメダル</legend>
        {TIERS.map((t) => (
          <label key={t} className="tier">
            <input type="radio" name={info.id} checked={t === tier} disabled={t > top} onChange={() => setPicked(t)} />
            <MedalIcon tier={t} on={(saved?.tiersDone ?? 0) >= t} />
            {TIER_NAME[t]}
            <span>{(saved?.tiersDone ?? 0) >= t ? '達成' : t > top ? '未開放' : '挑戦中'}</span>
          </label>
        ))}
      </fieldset>
      <div className="row">
        <button className="main" onClick={() => go(`play-${info.id}-${tier}`)}>走る</button>
        <button onClick={() => go(`demo-${info.id}-${tier}`)}>お手本</button>
      </div>
    </li>
  );
}

export function Courses({ go }: { go: Go }) {
  const [, redraw] = useState(0);
  return (
    <main className="courses">
      <header>
        <h1>どこを走る？</h1>
        <div className="toggles">
          <button onClick={() => go('practice')}>れんしゅう</button>
          <button onClick={() => go('')}>タイトルへ</button>
        </div>
      </header>
      <ul>{COURSES.map((c) => <Card key={c.id} info={c} go={go} />)}</ul>
      <footer>
        <SoundToggles />
        <p>1回の走りでメダルを5枚集めてゴールすると、次の色がひらくよ。</p>
        {!canStore() && <p role="status">この端末には記録が保存されません。</p>}
        {allOpen() ? <p role="status">テスト用に全部ひらいています（読み込み直すと戻ります）</p>
          : <button onClick={() => { openAll(); redraw((n) => n + 1); }}>テスト用: 全部ひらく</button>}
      </footer>
    </main>
  );
}
