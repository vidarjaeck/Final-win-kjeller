import { useEffect } from 'react';
import { useApp } from './store';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { SvgDefs } from './components/SvgDefs';
import { WineDetail } from './components/WineDetail';
import { HomePage } from './pages/HomePage';
import { CellarPage } from './pages/CellarPage';
import { AddPage } from './pages/AddPage';
import { SommelierPage } from './pages/SommelierPage';
import { MorePage } from './pages/MorePage';

export default function App() {
  const { user, authReady, page, activeMode, settings, detailWineId } = useApp();

  useEffect(() => {
    document.body.className = activeMode + (settings.compact ? ' compact' : '');
    document.documentElement.lang = 'nb';
  }, [activeMode, settings.compact]);

  if (!authReady) {
    return (
      <div id="app">
        <div className="authWrap">
          <p className="kv">Laster …</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div id="app">
        <SvgDefs />
        <AuthScreen />
      </div>
    );
  }

  return (
    <div id="app">
      <SvgDefs />
      <Header />
      <main>
        {page === 'home' && <HomePage />}
        {page === 'cellar' && <CellarPage />}
        {page === 'add' && <AddPage />}
        {page === 'ai' && <SommelierPage />}
        {page === 'more' && <MorePage />}
        <div className="note">Château V2 · Lagret på din egen server</div>
      </main>
      {detailWineId != null && <WineDetail />}
    </div>
  );
}
