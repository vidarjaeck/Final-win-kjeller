import { useApp } from '../store';
import { isReady } from '../lib/format';
import { Icon } from '../components/Icon';
import { WineCards } from '../components/WineCards';

const FILTERS = ['Alle', 'Drikkeklare', 'Drikk snart', 'Rød', 'Hvit', 'Musserende'];

export function CellarPage() {
  const { wines, filter, geoFilter, query, applyFilter, applyGeoFilter, setQuery, seedDemo } =
    useApp();

  const terms = query.toLowerCase().trim().split(/\s+/);
  const filtered = wines.filter((w) => {
    if (geoFilter && w.country !== geoFilter && w.region !== geoFilter) return false;
    if (filter !== 'Alle' && filter !== w.type && filter !== w.status && !(filter === 'Drikkeklare' && isReady(w))) {
      return false;
    }
    const haystack = [w.name, w.producer, w.year, w.region, w.country, w.slot, w.grape]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });

  return (
    <>
      <h1>Min kjeller</h1>
      <label className="search">
        <Icon name="find" />
        <input
          type="search"
          aria-label="Søk i kjelleren"
          placeholder="Søk etter vin, årgang eller hylle"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="chips">
        {FILTERS.map((f) => (
          <button
            key={f}
            className="chip"
            aria-pressed={!geoFilter && filter === f}
            onClick={() => applyFilter(f)}
          >
            {f}
          </button>
        ))}
        {geoFilter && (
          <button
            className="chip"
            aria-pressed
            aria-label={`Fjern filter for ${geoFilter}`}
            onClick={() => applyGeoFilter('')}
          >
            {geoFilter} ✕
          </button>
        )}
      </div>
      {wines.length === 0 ? (
        <div className="panel">
          <h2>Kjelleren er tom</h2>
          <p className="kv" style={{ margin: '8px 0 14px' }}>
            Legg til din første vin, eller fyll kjelleren med eksempelviner for å utforske appen.
          </p>
          <button className="primary" onClick={() => void seedDemo()}>
            Fyll med eksempelviner
          </button>
        </div>
      ) : (
        <WineCards list={filtered} />
      )}
    </>
  );
}
