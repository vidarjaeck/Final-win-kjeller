import { useApp } from '../../store';
import { money, sum } from '../../lib/format';
import type { Wine } from '../../types';

type Agg = [string, { b: number; v: number; n: number }][];

const COLORS: Record<string, string> = {
  Rød: '#792f42',
  Hvit: '#c8a66a',
  Musserende: '#7c94a8',
  Rosé: '#cc8d93',
  Champagne: '#b99d55',
  Dessert: '#b4763c',
};

export function StatsTab() {
  const { wines, journal, applyFilter, applyGeoFilter } = useApp();

  const inStock = wines.filter((w) => w.qty > 0);
  const bottles = sum(wines);
  const uniqueWines = inStock.length;
  const value = wines.reduce((t, w) => t + w.price * w.qty, 0);
  const avg = bottles ? Math.round(value / bottles) : 0;
  const rated = inStock.filter((w) => w.rating > 0);
  const avgRating = rated.length
    ? Math.round(rated.reduce((t, w) => t + w.rating, 0) / rated.length)
    : 0;

  const agg = (fn: (w: Wine) => string): Agg => {
    const map: Record<string, { b: number; v: number; n: number }> = {};
    inStock.forEach((w) => {
      const k = fn(w) || 'Ukjent';
      if (!map[k]) map[k] = { b: 0, v: 0, n: 0 };
      map[k].b += w.qty;
      map[k].v += w.price * w.qty;
      map[k].n += 1;
    });
    return Object.entries(map);
  };

  const types = agg((w) => w.type).sort((a, b) => b[1].b - a[1].b);
  const countries = agg((w) => w.country).sort((a, b) => b[1].b - a[1].b);
  const regions = agg((w) => w.region).sort((a, b) => b[1].b - a[1].b);
  const vintages = agg((w) => String(w.year)).sort((a, b) => Number(b[0]) - Number(a[0]));
  const producers = agg((w) => w.producer)
    .sort((a, b) => b[1].b - a[1].b || b[1].v - a[1].v)
    .slice(0, 5);

  let acc = 0;
  const slices = types
    .map(([k, v]) => {
      const start = acc;
      acc += bottles ? (v.b / bottles) * 100 : 0;
      return `${COLORS[k] || '#8a7f76'} ${start.toFixed(1)}% ${acc.toFixed(1)}%`;
    })
    .join(',');

  const nowY = new Date().getFullYear();
  const forecast = [0, 1, 2, 3, 4].map((i) => {
    const y = nowY + i;
    const n = sum(
      inStock.filter(
        (w) => (w.drinkFrom ?? w.year) <= y && (w.drinkUntil ?? w.year + 10) >= y,
      ),
    );
    return [y, n] as [number, number];
  });
  const maxF = Math.max(1, ...forecast.map((f) => f[1]));

  const pct = (b: number) => Math.round((b / Math.max(1, bottles)) * 100);

  const geoRows = (list: Agg) => {
    const max = Math.max(1, ...list.map(([, v]) => v.b));
    return list.map(([name, v]) => (
      <button
        key={name}
        className="distRow"
        onClick={() => applyGeoFilter(name)}
        aria-label={`Vis ${name} i kjelleren`}
      >
        <span className="distName">{name}</span>
        <span className="bar">
          <i style={{ width: `${Math.round((v.b / max) * 100)}%` }} />
        </span>
        <b>{v.b} fl</b>
        <small>{pct(v.b)}%</small>
      </button>
    ));
  };

  const kpis: [string, string][] = [
    [money(value), 'Innkjøpsverdi'],
    [String(bottles), 'Flasker'],
    [String(uniqueWines), 'Unike viner'],
    [money(avg), 'Snitt per flaske'],
    [avgRating ? `${avgRating}/100` : '–', 'Snittvurdering'],
    [String(journal.length), 'Åpnet'],
  ];

  return (
    <>
      <div className="kpiRow">
        {kpis.map(([n, label]) => (
          <div className="kpi" key={label}>
            <small>{label}</small>
            <strong>{n}</strong>
          </div>
        ))}
      </div>

      <div className="dashboardGrid">
        <div className="panel">
          <h2>Fordeling per type</h2>
          <div className="donutWrap">
            <div
              className="donut"
              style={{ background: slices ? `conic-gradient(${slices})` : 'var(--line)' }}
            >
              <div>
                <b>{bottles}</b>
                <small>flasker</small>
              </div>
            </div>
            <div className="dLegend">
              {types.length ? (
                types.map(([k, v]) => (
                  <button key={k} className="distRow" onClick={() => applyFilter(k)}>
                    <span className="distName">
                      <i className="dot" style={{ background: COLORS[k] || '#8a7f76' }} />
                      {k}
                    </span>
                    <span className="bar">
                      <i style={{ width: `${pct(v.b)}%` }} />
                    </span>
                    <b>{v.b}</b>
                    <small>{pct(v.b)}%</small>
                  </button>
                ))
              ) : (
                <p className="kv">Ingen flasker på lager.</p>
              )}
            </div>
          </div>
        </div>

        <div className="panel">
          <h2>Per land</h2>
          <p className="kv" style={{ margin: '4px 0 8px' }}>
            Trykk på et land for å filtrere kjelleren.
          </p>
          <div className="topList">
            {countries.length ? geoRows(countries) : <p className="kv">Ingen data ennå.</p>}
          </div>
        </div>

        <div className="panel">
          <h2>Per region</h2>
          <p className="kv" style={{ margin: '4px 0 8px' }}>
            Trykk på en region for å filtrere kjelleren.
          </p>
          <div className="topList">
            {regions.length ? geoRows(regions) : <p className="kv">Ingen data ennå.</p>}
          </div>
        </div>

        <div className="panel">
          <h2>Drikkevindu neste fem år</h2>
          <p className="kv" style={{ margin: '4px 0 8px' }}>
            Antall flasker innenfor drikkevinduet hvert år.
          </p>
          <div className="forecast">
            {forecast.map(([y, n]) => (
              <div className="fcol" key={y}>
                <b>{n}</b>
                <span
                  className={`fbar ${n ? '' : 'zero'}`}
                  style={{ height: `${Math.max(3, Math.round((n / maxF) * 70))}%` }}
                />
                <small>{y}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h2>Topp produsenter</h2>
          <div className="topList" style={{ marginTop: 8 }}>
            {producers.length ? (
              producers.map(([name, v], i) => (
                <div className="topRow" key={name}>
                  <span className="rank">{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong>{name}</strong>
                    <small style={{ display: 'block' }}>
                      {v.n} viner · {v.b} flasker
                    </small>
                  </span>
                  <b>{money(v.v)}</b>
                </div>
              ))
            ) : (
              <p className="kv">Ingen data ennå.</p>
            )}
          </div>
        </div>

        <div className="panel">
          <h2>Årgang</h2>
          <div className="topList" style={{ marginTop: 8 }}>
            {vintages.length ? (
              vintages.map(([name, v]) => (
                <div className="distRow" key={name}>
                  <span className="distName">{name}</span>
                  <span className="bar">
                    <i style={{ width: `${pct(v.b)}%` }} />
                  </span>
                  <b>{v.b} fl</b>
                  <small>{pct(v.b)}%</small>
                </div>
              ))
            ) : (
              <p className="kv">Ingen data ennå.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
