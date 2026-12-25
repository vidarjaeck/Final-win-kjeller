import { useState, type ChangeEvent } from 'react';
import { useApp } from '../store';
import { resolveBottle } from '../lib/bottle';
import { CAPSULES, GLASSES, SHAPES, TYPE_TINT, WINE_TYPES } from '../data/wines';
import { Bottle, type BottleInfo } from '../components/Bottle';
import { Icon } from '../components/Icon';

export function AddPage() {
  const {
    addType,
    addPhoto,
    addAnalyzed,
    addError,
    addForm,
    addSelection,
    setAddType,
    setAddPhoto,
    clearAddPhoto,
    analyzeAddPhoto,
    setAddField,
    setAddSelection,
    resetAddSelection,
    saveNewWine,
  } = useApp();
  const [fileError, setFileError] = useState('');

  const style = resolveBottle(addType, addSelection);
  const previewWine: BottleInfo = {
    type: addType,
    tint: TYPE_TINT[addType] || '#e9d8c6',
    style,
    photo: addPhoto,
    name: addForm.name || 'Din vin',
    producer: addForm.producer || 'Produsent',
    year: addForm.year || new Date().getFullYear(),
    region: 'Ukjent',
  };

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setFileError('Velg en bildefil.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (!result.startsWith('data:image/')) {
        setFileError('Kunne ikke lese bildet.');
        return;
      }
      setFileError('');
      setAddPhoto(result);
    };
    reader.onerror = () => setFileError('Kunne ikke lese bildet.');
    reader.readAsDataURL(file);
  }

  const message = fileError || addError;

  return (
    <>
      <h1>Legg til vin</h1>
      <p className="sub">
        Guidet registrering: etikettfoto → vintype → flaske → lager. Alt er demo og lagres bare i
        nettleserens minne.
      </p>

      <div className="split">
        <div className="panel">
          <h2>1) Etikettfoto</h2>
          <p className="kv" style={{ margin: '6px 0 12px' }}>
            Ta bilde av etiketten eller velg et bilde. Originalbildet beholdes uendret, og etiketten
            legges over på en generert flaske.
          </p>
          <input
            type="file"
            id="labelFile"
            accept="image/*"
            className="srOnly"
            onChange={handleFile}
          />
          {addPhoto ? (
            <div className="uploadRow">
              <img className="uploadThumb" src={addPhoto} alt="Valgt etikettfoto" />
              <div style={{ display: 'grid', gap: 8 }}>
                <label className="pill" htmlFor="labelFile" style={{ cursor: 'pointer' }}>
                  Bytt bilde
                </label>
                <button className="pill" onClick={clearAddPhoto}>
                  Fjern bilde
                </button>
              </div>
            </div>
          ) : (
            <label className="uploadBox" htmlFor="labelFile">
              <Icon name="add" />
              <span>
                <strong>Ta bilde eller velg etikettfoto</strong>
                <small>JPG, PNG eller WebP · originalbildet beholdes</small>
              </span>
            </label>
          )}
          {addPhoto && !addAnalyzed && (
            <button className="pill" style={{ marginTop: 12 }} onClick={analyzeAddPhoto}>
              Analyser etikett (demo)
            </button>
          )}
          {addAnalyzed && (
            <p className="tag" role="status">
              AI-forslag (demo): {addType}. Juster gjerne.
            </p>
          )}

          <h2 style={{ marginTop: 22 }}>2) Vintype og detaljer</h2>
          <div className="chips" style={{ marginTop: 10 }}>
            {WINE_TYPES.map((type) => (
              <button
                key={type}
                className="chip"
                aria-pressed={addType === type}
                onClick={() => setAddType(type)}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="fieldGrid">
            <label className="field">
              <span>Vinnavn *</span>
              <input
                value={addForm.name}
                onChange={(e) => setAddField('name', e.target.value)}
                placeholder="f.eks. Barolo Riserva"
              />
            </label>
            <label className="field">
              <span>Produsent</span>
              <input
                value={addForm.producer}
                onChange={(e) => setAddField('producer', e.target.value)}
                placeholder="f.eks. Casa Aurea"
              />
            </label>
            <label className="field">
              <span>Årgang</span>
              <input
                type="number"
                value={addForm.year}
                onChange={(e) => setAddField('year', e.target.value)}
                placeholder="2022"
              />
            </label>
            <label className="field">
              <span>Drue(r)</span>
              <input
                value={addForm.grape}
                onChange={(e) => setAddField('grape', e.target.value)}
                placeholder="f.eks. Nebbiolo"
              />
            </label>
          </div>
        </div>

        <div>
          <div className="panel">
            <h2>3) Flaske og etikett</h2>
            <p className="kv" style={{ margin: '6px 0 12px' }}>
              Form, glass og kapsel foreslås ut fra vintypen. Du kan overstyre alt manuelt.
            </p>
            <article className="card">
              <div className="open" style={{ cursor: 'default' }}>
                <Bottle wine={previewWine} />
                <div className="info">
                  <span className="eyebrow">Forhåndsvisning</span>
                  <h3>{previewWine.name}</h3>
                  <span className="sub">
                    {previewWine.producer} · {previewWine.year}
                  </span>
                  <span className="sub">Form: {style.shape}</span>
                  <span className="sub">Glass: {style.glass}</span>
                  <span className="sub">Kapsel: {style.capsule}</span>
                  <span className="tag">{addType}</span>
                </div>
              </div>
            </article>
            <div className="chips" style={{ margin: '14px 0 6px' }}>
              {SHAPES.map((value) => (
                <button
                  key={value}
                  className="chip"
                  aria-pressed={style.shape === value}
                  onClick={() => setAddSelection({ shape: value })}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="chips" style={{ margin: '6px 0' }}>
              {GLASSES.map((value) => (
                <button
                  key={value}
                  className="chip"
                  aria-pressed={style.glass === value}
                  onClick={() => setAddSelection({ glass: value })}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="chips" style={{ margin: '6px 0' }}>
              {CAPSULES.map((value) => (
                <button
                  key={value}
                  className="chip"
                  aria-pressed={style.capsule === value}
                  onClick={() => setAddSelection({ capsule: value })}
                >
                  {value}
                </button>
              ))}
            </div>
            <button className="pill" onClick={resetAddSelection}>
              Nullstill til auto
            </button>
          </div>

          <div className="panel" style={{ marginTop: 14 }}>
            <h2>4) Lager</h2>
            <div className="fieldGrid">
              <label className="field">
                <span>Antall</span>
                <input
                  type="number"
                  value={addForm.qty}
                  onChange={(e) => setAddField('qty', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Hylle</span>
                <input
                  value={addForm.slot}
                  onChange={(e) => setAddField('slot', e.target.value)}
                  placeholder="A5"
                />
              </label>
              <label className="field">
                <span>Pris per flaske (kr)</span>
                <input
                  type="number"
                  value={addForm.price}
                  onChange={(e) => setAddField('price', e.target.value)}
                  placeholder="499"
                />
              </label>
            </div>
            {message && (
              <p className="tag" role="alert">
                {message}
              </p>
            )}
            <button className="primary" style={{ marginTop: 10 }} onClick={saveNewWine}>
              <Icon name="check" />
              Legg til i kjelleren
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
