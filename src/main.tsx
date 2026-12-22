import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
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
  if (route === 'play-1-1' || route === 'demo-1-1') return <Play key={route} demo={route === 'demo-1-1'} go={go} />;
  return <Home go={go} />;
}

createRoot(document.getElementById('root')!).render(<App />);
