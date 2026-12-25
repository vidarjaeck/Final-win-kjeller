import { useApp } from '../../store';
import type { Wine } from '../../types';

export function RackTab() {
  const { wines, rackMoveId, rackPicking, toggleRackMove, pickForRack, clickRackSlot } = useApp();

  const rackSlots: Record<string, Wine> = {};
  wines.forEach((w) => {
    const key = (w.slot || '').toUpperCase();
    if (/^[A-D][1-6]$/.test(key) && !(key in rackSlots)) rackSlots[key] = w;
  });

  const occupied = Object.keys(rackSlots).length;
  const moveWine = rackMoveId != null ? wines.find((w) => w.id === rackMoveId) : undefined;
  const showPicker = rackPicking || rackMoveId != null;

  return (
    <div className="panel">
      <div className="rackHead">
        <div>
          <h2>Vinstativ</h2>
          <p className="kv">{occupied} av 24 plasser i bruk · Vinskap 1 · 12 °C</p>
        </div>
        <button className="pill" onClick={toggleRackMove}>
          {showPicker ? 'Avbryt flytting' : 'Flytt en vin'}
        </button>
      </div>

      {rackMoveId != null ? (
        <p className="tag" role="status">
          Flytter {moveWine ? moveWine.name : 'vin'} – trykk på en plass i stativet. Opptatt plass
          bytter plass.
        </p>
      ) : rackPicking ? (
        <p className="tag" role="status">
          Velg vinen du vil flytte.
        </p>
      ) : null}

      {showPicker && (
        <div className="chips" style={{ margin: '6px 0 12px' }}>
          {wines.map((w) => (
            <button
              key={w.id}
              className="chip"
              aria-pressed={w.id === rackMoveId}
              onClick={() => pickForRack(w.id)}
            >
              {w.name} {w.year}
            </button>
          ))}
        </div>
      )}

      <div className="rack">
        {'ABCD'.split('').flatMap((row) =>
          [1, 2, 3, 4, 5, 6].map((col) => {
            const key = row + col;
            const w = rackSlots[key];
            const selected = !!(moveWine && w && w.id === moveWine.id);
            return (
              <button
                key={key}
                className={`rackSlot ${w ? 'filled' : 'empty'} ${selected ? 'selected' : ''}`}
                onClick={() => clickRackSlot(key)}
                aria-label={`${key}: ${w ? w.name : 'ledig'}`}
              >
                {w ? (
                  <>
                    <b>{key}</b>
                    <strong>{w.name}</strong>
                    <small>
                      {w.country} · {w.qty} fl.
                    </small>
                  </>
                ) : (
                  <>
                    <b>{key}</b>
                    <small>Ledig</small>
                  </>
                )}
              </button>
            );
          }),
        )}
      </div>

      <p className="rackHelp">
        Trykk på en vin for å åpne detaljene. Bruk «Flytt en vin», velg vin og trykk på ønsket plass –
        opptatte plasser bytter plass.
      </p>
    </div>
  );
}
