import { useApp } from '../store';
import { isReady, money, sum } from '../lib/format';
import { Scene } from '../components/Scene';
import { Icon, type IconName } from '../components/Icon';
import { WineCards } from '../components/WineCards';

export function HomePage() {
  const { wines, openWine, applyFilter } = useApp();
  const readyWines = wines.filter(isReady);
  const value = wines.reduce((total, w) => total + w.price * w.qty, 0);

  const tiles: [string, string, IconName, string][] = [
    [String(sum(wines)), 'Flasker', 'glass', 'Alle'],
    [String(sum(readyWines)), 'Drikkeklare', 'check', 'Drikkeklare'],
    [String(sum(wines.filter((w) => w.status === 'Drikk snart'))), 'Drikk snart', 'sun', 'Drikk snart'],
    [money(value), 'Innkjøpsverdi', 'cellar', 'Alle'],
  ];

  return (
    <>
      <div className="hero">
        <Scene />
        <span className="eyebrow">Piemonte · Italia</span>
        <h1>God kveld</h1>
        <p>Til lam i kveld: Barolo Riserva 2016, fra hylle B4.</p>
        <button className="primary" onClick={() => openWine(0)}>
          Se anbefaling
          <Icon name="arrow" />
        </button>
      </div>

      <div className="stats">
        {tiles.map(([n, label, iconName, filterName]) => (
          <button key={label} className="stat" onClick={() => applyFilter(filterName)}>
            <Icon name={iconName} />
            <span>
              <span className="number">{n}</span>
              <small>{label}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="section">
        <h2>Drikkeklare nå</h2>
        <button className="link" onClick={() => applyFilter('Drikkeklare')}>
          Se alle <Icon name="arrow" />
        </button>
      </div>
      <WineCards list={readyWines.slice(0, 3)} />
    </>
  );
}
