import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../store';
import { resolveBottle } from '../lib/bottle';
import { currentYear, displayStatus, money } from '../lib/format';
import type { DetailView } from '../types';
import { Bottle } from './Bottle';
import { Icon } from './Icon';

export function WineDetail() {
  const {
    detailWineId,
    detailNotice,
    wines,
    favorites,
    closeWine,
    openWine,
    go,
    rateWine,
    adjustQty,
    openBottle,
    toggleFavorite,
  } = useApp();
  const [view, setView] = useState<DetailView>('bottle');
  const [zoom, setZoom] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  // Switching to a similar wine keeps the dialog open but resets the image view.
  useEffect(() => {
    setView('bottle');
    setZoom(false);
  }, [detailWineId]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
  }, [detailWineId]);

  const wine = wines.find((w) => w.id === detailWineId);
  if (!wine) return null;

  const s = wine.style ?? resolveBottle(wine.type);
  const nowY = currentYear();
  const from = wine.drinkFrom ?? wine.year;
  const until = wine.drinkUntil ?? wine.year + 10;
  const lo = Math.min(from, nowY);
  const hi = Math.max(until, nowY);
  const span = Math.max(1, hi - lo);
  const isFavorite = favorites.includes(wine.id);
  const profile: [string, number | undefined][] = [
    ['Fylde', wine.body],
    ['Syre', wine.acidity],
    ['Tannin', wine.tannin],
    ['Sødme', wine.sweetness],
  ];
  const similar = wines
    .filter((x) => x.id !== wine.id && x.qty > 0 && (x.type === wine.type || x.country === wine.country))
    .slice(0, 3);

  const labelView = wine.photo ? (
    <button
      className={`labelPhoto ${zoom ? 'zoom' : ''}`}
      onClick={() => setZoom((z) => !z)}
      aria-label="Forstørr eller tilbakestill etikettfoto"
    >
      <img className="labelImg" src={wine.photo} alt={`Original etikett: ${wine.producer} ${wine.name}`} />
    </button>
  ) : (
    <button
      className={`labelPhoto ${zoom ? 'zoom' : ''}`}
      onClick={() => setZoom((z) => !z)}
      aria-label="Forstørr eller tilbakestill etikettfoto"
    >
      <span className="labelCard">
        <span>{wine.year}</span>
        <b>{wine.producer.toUpperCase()}</b>
        <span className="lname">{wine.name.toUpperCase()}</span>
        <span style={{ fontSize: 8, fontStyle: 'normal' }}>
          {wine.region.toUpperCase()} · {wine.country.toUpperCase()}
        </span>
      </span>
    </button>
  );

  return (
    <dialog ref={ref} aria-label="Detaljer" onClose={closeWine}>
      <button className="circle" aria-label="Lukk" onClick={closeWine}>
        <Icon name="close" />
      </button>
      <div className="wdetail" style={{ '--tint': wine.tint } as CSSProperties}>
        <div className="stageCol">
          <div className="viewSwitch" role="group" aria-label="Bildefremvisning">
            <button
              aria-pressed={view === 'bottle'}
              onClick={() => {
                setView('bottle');
                setZoom(false);
              }}
            >
              Generert flaske
            </button>
            <button
              aria-pressed={view === 'label'}
              onClick={() => {
                setView('label');
                setZoom(false);
              }}
            >
              Etikettfoto
            </button>
          </div>
          {view === 'label' ? labelView : <Bottle wine={wine} />}
          <span className="kv" style={{ fontSize: 12, color: '#5c4636' }}>
            {view === 'label'
              ? zoom
                ? 'Trykk for å forminske'
                : 'Trykk for å forstørre originalfoto'
              : `Automatisk form: ${s.shape} · ${s.glass}`}
          </span>
        </div>

        <div className="detailBody">
          <span className="eyebrow">
            {wine.region} · {wine.country}
          </span>
          <h2>{wine.name}</h2>
          <p className="detailSub">
            {wine.producer} · {wine.year} · {wine.grape}
          </p>

          <div className="starsWrap">
            <b>{wine.rating || 0}/100</b>
            <div className="stars" role="group" aria-label="Din vurdering">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className={n <= Math.round((wine.rating || 0) / 20) ? 'on' : ''}
                  onClick={() => rateWine(wine.id, n * 20)}
                  aria-label={`${n} av 5 stjerner`}
                >
                  ★
                </button>
              ))}
            </div>
            <span className="tag">{displayStatus(wine)}</span>
          </div>

          <div className="facts">
            {(
              [
                ['Årgang', wine.year],
                ['Region', wine.region],
                ['Drue', wine.grape],
                ['Alkohol', `${wine.alcohol ?? '–'} %`],
                ['Volum', '0,75 L'],
                ['Plassering', `Hylle ${wine.slot}`],
                ['Pris', `${money(wine.price)} / stk`],
                ['Type', wine.type],
              ] as [string, string | number][]
            ).map(([k, v]) => (
              <div className="fact" key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>

          <div>
            <div className="pair">
              <h3>Drikkevindu</h3>
              <b>
                {from}–{until}
              </b>
            </div>
            <div className="windowBar">
              <span
                className="windowRange"
                style={
                  {
                    '--s': `${(((from - lo) / span) * 100).toFixed(1)}%`,
                    '--w': `${(((until - from) / span) * 100).toFixed(1)}%`,
                  } as CSSProperties
                }
              />
              <span
                className="windowNow"
                style={{ '--n': `${(((nowY - lo) / span) * 100).toFixed(1)}%` } as CSSProperties}
              />
            </div>
            <div className="windowYears">
              <span>{lo}</span>
              <span>
                {nowY} · {displayStatus(wine)}
              </span>
              <span>{hi}</span>
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: 10 }}>Smaksprofil</h3>
            <div className="profile">
              {profile.map(([k, v]) => (
                <div className="profileRow" key={k}>
                  <span>{k}</span>
                  <div className="bar">
                    <i style={{ width: `${Math.max(0, Math.min(100, (v || 0) * 20))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: 8 }}>Passer til</h3>
            <div className="chips" style={{ margin: 0 }}>
              <span className="chip" style={{ cursor: 'default' }}>
                {wine.food}
              </span>
              <button
                className="chip"
                onClick={() => {
                  closeWine();
                  go('ai');
                }}
              >
                Spør sommelieren
              </button>
            </div>
          </div>

          <p className="detailSub">
            <strong>Smaksnotater:</strong> {wine.notes || 'Ingen notater ennå.'}
          </p>

          <div className="divider" />

          <div className="pair">
            <span>
              <strong>Antall på lager</strong>
              <small style={{ display: 'block' }}>{wine.qty > 0 ? 'Klar for åpning' : 'Utsolgt'}</small>
            </span>
            <div className="stepper">
              <button onClick={() => adjustQty(wine.id, -1)} aria-label="Fjern én flaske">
                −
              </button>
              <b>{wine.qty}</b>
              <button onClick={() => adjustQty(wine.id, 1)} aria-label="Legg til én flaske">
                +
              </button>
            </div>
          </div>

          <div className="detailActions">
            <button className="primary" onClick={() => openBottle(wine.id)} disabled={wine.qty <= 0}>
              <Icon name="glass" />
              Åpne en flaske
            </button>
            <button className="pill" onClick={() => toggleFavorite(wine.id)} aria-pressed={isFavorite}>
              <Icon name="heart" />
              {isFavorite ? 'Favoritt' : 'Legg til favoritt'}
            </button>
          </div>

          {detailNotice && (
            <p className="tag" role="status" style={{ justifySelf: 'start' }}>
              {detailNotice}
            </p>
          )}

          {similar.length > 0 && (
            <>
              <div className="divider" />
              <div>
                <h3 style={{ marginBottom: 8 }}>Lignende i kjelleren</h3>
                <div className="chips" style={{ margin: 0 }}>
                  {similar.map((x) => (
                    <button key={x.id} className="chip" onClick={() => openWine(x.id)}>
                      {x.name} {x.year}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="note" style={{ padding: '4px 0' }}>
            Demo · Originaletiketten er simulert til visningen
          </div>
        </div>
      </div>
    </dialog>
  );
}
