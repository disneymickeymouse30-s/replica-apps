import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Tier } from './core/course.ts';
import { COURSES } from './courses/index.ts';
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
  const go = (hash: string) => { location.hash = hash; setRoute(hash); };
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

createRoot(document.getElementById('root')!).render(<App />);
