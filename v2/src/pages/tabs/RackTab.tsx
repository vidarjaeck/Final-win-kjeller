import { useState, type CSSProperties, type FormEvent } from 'react';
import { useApp } from '../../store';
import type { Wine } from '../../types';

const ROW_LETTERS = 'ABCDEFGHIJKL';
const MIN_SIZE = 1;
const MAX_SIZE = 12;

function slotPosition(slot: string): { row: number; col: number } | null {
  const match = /^([A-Z])(\d+)$/.exec((slot || '').toUpperCase());
  if (!match) return null;
  const row = match[1].charCodeAt(0) - 65;
  const col = parseInt(match[2], 10);
  if (row < 0 || col < 1) return null;
  return { row, col };
}

function fits(slot: string, rows: number, cols: number): boolean {
  const pos = slotPosition(slot);
  return !!pos && pos.row < rows && pos.col <= cols;
}

export function RackTab() {
  const {
    wines,
    rack,
    updateRack,
    rackMoveId,
    rackPicking,
    toggleRackMove,
    pickForRack,
    clickRackSlot,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(rack.name);
  const [rows, setRows] = useState(String(rack.rows));
  const [cols, setCols] = useState(String(rack.cols));

  const clamp = (value: string) =>
    Math.min(MAX_SIZE, Math.max(MIN_SIZE, parseInt(value, 10) || MIN_SIZE));
  const draftRows = clamp(rows);
  const draftCols = clamp(cols);

  function openEditor() {
    setName(rack.name);
    setRows(String(rack.rows));
    setCols(String(rack.cols));
    setEditing(true);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateRack({
      name: name.trim() || rack.name || 'Vinskap 1',
      rows: draftRows,
      cols: draftCols,
    });
    setEditing(false);
  }

  const rackSlots: Record<string, Wine> = {};
  wines.forEach((w) => {
    const key = (w.slot || '').toUpperCase();
    if (key && !(key in rackSlots)) rackSlots[key] = w;
  });

  const letters = ROW_LETTERS.slice(0, rack.rows).split('');
  const keys = letters.flatMap((row) =>
    Array.from({ length: rack.cols }, (_, i) => row + (i + 1)),
  );
  const visible = keys.filter((key) => rackSlots[key]);
  const occupied = visible.length;
  const outsideRack = wines.filter((w) => !fits(w.slot, rack.rows, rack.cols));
  const outsideDraft = editing ? wines.filter((w) => !fits(w.slot, draftRows, draftCols)) : [];

  const moveWine = rackMoveId != null ? wines.find((w) => w.id === rackMoveId) : undefined;
  const showPicker = rackPicking || rackMoveId != null;

  return (
    <div className="panel">
      <div className="rackHead">
        <div>
          <h2>Vinstativ</h2>
          <p className="kv">
            {occupied} av {rack.rows * rack.cols} plasser i bruk · {rack.name}
          </p>
        </div>
        <div className="chips" style={{ margin: 0 }}>
          <button className="pill" onClick={editing ? () => setEditing(false) : openEditor}>
            {editing ? 'Lukk tilpasning' : 'Tilpass stativ'}
          </button>
          <button className="pill" onClick={toggleRackMove}>
            {showPicker ? 'Avbryt flytting' : 'Flytt en vin'}
          </button>
        </div>
      </div>

      {editing && (
        <form className="rackForm" onSubmit={save}>
          <p className="kv" style={{ margin: '0 0 10px' }}>
            1–12 rader (høyde) og 1–12 kolonner (bredde). Radene får bokstaver A, B, C … og
            kolonnene tall 1, 2, 3 …
          </p>
          <div className="fieldGrid">
            <label className="field" style={{ gridColumn: '1 / -1' }}>
              <span>Navn på stativet</span>
              <input
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                placeholder="f.eks. Vinskap 1"
              />
            </label>
            <label className="field">
              <span>Høyde (rader)</span>
              <input
                type="number"
                min={MIN_SIZE}
                max={MAX_SIZE}
                value={rows}
                onChange={(e) => setRows(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Bredde (kolonner)</span>
              <input
                type="number"
                min={MIN_SIZE}
                max={MAX_SIZE}
                value={cols}
                onChange={(e) => setCols(e.target.value)}
              />
            </label>
          </div>
          {outsideDraft.length > 0 && (
            <p className="tag" role="alert">
              Merk: {outsideDraft.length} vin{outsideDraft.length === 1 ? '' : 'er'} får plass utenfor
              det nye stativet og vises ikke før du flytter dem:{' '}
              {outsideDraft.map((w) => `${w.name} (${w.slot})`).join(', ')}.
            </p>
          )}
          <div className="chips" style={{ margin: '10px 0 0' }}>
            <button className="primary" type="submit">
              Lagre stativ
            </button>
            <button className="pill" type="button" onClick={() => setEditing(false)}>
              Avbryt
            </button>
          </div>
        </form>
      )}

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

      <div className="rack" style={{ '--cols': rack.cols } as CSSProperties}>
        {keys.map((key) => {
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
        })}
      </div>

      {outsideRack.length > 0 && (
        <p className="tag" role="status" style={{ marginTop: 12 }}>
          {outsideRack.length} vin{outsideRack.length === 1 ? '' : 'er'} står utenfor dette stativet:{' '}
          {outsideRack.map((w) => `${w.name} (${w.slot})`).join(', ')}. Bruk «Tilpass stativ» eller
          «Flytt en vin» for å gi dem en plass.
        </p>
      )}

      <p className="rackHelp">
        Trykk på en vin for å åpne detaljene. Bruk «Flytt en vin», velg vin og trykk på ønsket plass –
        opptatte plasser bytter plass.
      </p>
    </div>
  );
}
