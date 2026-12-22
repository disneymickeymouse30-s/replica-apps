import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { music, sfx, startAudio } from './audio/audio.ts';
import type { Tier } from './core/course.ts';
import { COURSES } from './courses/index.ts';
import { PRACTICE } from './courses/practice.ts';
import { startOffline } from './offline.ts';
import { isOpen, maxTier } from './progress/save.ts';
import { Courses } from './screens/Courses.tsx';
import { Home } from './screens/Home.tsx';
import { Play } from './screens/Play.tsx';
import './styles/tokens.css';
import './styles/app.css';

const current = () => location.hash.slice(1);

function App() {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const sync = () => setRoute(current());
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  }, []);
  const go = (hash: string) => { sfx('tap'); location.hash = hash; setRoute(hash); };
  const inPlay = /^(play|demo|practice)/.test(route);
  useEffect(() => { if (!inPlay) music('menu'); }, [inPlay]);
  if (route === 'practice') return <Play info={PRACTICE} tier={1} demo={false} go={go} />;
  if (route === 'courses') return <Courses go={go} />;
  const m = /^(play|demo)-(1-[1-4])-([123])$/.exec(route);
  if (m) {
    const info = COURSES.find((c) => c.id === m[2])!;
    const tier = Number(m[3]) as Tier;
    if (!isOpen(info.id) || tier > maxTier(info.id)) return <Courses go={go} />;
    return <Play key={route} info={info} tier={tier} demo={m[1] === 'demo'} go={go} />;
  }
  return <Home go={go} />;
}

startAudio();
startOffline();
createRoot(document.getElementById('root')!).render(<App />);
