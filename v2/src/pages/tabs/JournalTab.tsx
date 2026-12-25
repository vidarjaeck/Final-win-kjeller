import { useApp } from '../../store';
import { Icon } from '../../components/Icon';

export function JournalTab() {
  const {
    wines,
    journal,
    journalForm,
    journalError,
    addJournalEntry,
    setJournalField,
    setJournalRating,
    openWineById,
  } = useApp();

  const entries = [...journal].sort((a, b) => b.id - a.id);

  return (
    <div className="split">
      <div className="panel">
        <h2>Ny smaksopplevelse</h2>
        <p className="kv" style={{ margin: '6px 0 0' }}>
          Logg en vin du nettopp har smakt. Alt er valgfritt utenom vin og stjerner.
        </p>

        <div className="jForm">
          <label className="field full">
            <span>Vin</span>
            <select
              value={journalForm.wineId}
              onChange={(e) => setJournalField('wineId', e.target.value)}
            >
              {wines.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} {w.year}
                  {w.qty <= 0 ? ' (utsolgt)' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Dato</span>
            <input
              type="date"
              value={journalForm.date}
              onChange={(e) => setJournalField('date', e.target.value)}
            />
          </label>
          <div className="field">
            <span>Vurdering *</span>
            <div className="jStars" role="group" aria-label="Vurdering">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n <= journalForm.rating ? 'on' : ''}
                  onClick={() => setJournalRating(n)}
                  aria-label={`${n} av 5 stjerner`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>Passer til</span>
            <input
              value={journalForm.pairing}
              onChange={(e) => setJournalField('pairing', e.target.value)}
              placeholder="f.eks. Lammeskank"
            />
          </label>
          <label className="field">
            <span>Anledning</span>
            <input
              value={journalForm.occasion}
              onChange={(e) => setJournalField('occasion', e.target.value)}
              placeholder="f.eks. Middag med venner"
            />
          </label>
          <label className="field full">
            <span>Smaksnotater</span>
            <textarea
              value={journalForm.notes}
              onChange={(e) => setJournalField('notes', e.target.value)}
              placeholder="Aroma, smak, finish..."
            />
          </label>
        </div>

        {journalError && (
          <p className="tag" role="alert" style={{ marginTop: 10 }}>
            {journalError}
          </p>
        )}
        <button className="primary" style={{ marginTop: 12 }} onClick={addJournalEntry}>
          <Icon name="check" />
          Lagre i smaksdagboken
        </button>
      </div>

      <div className="panel" id="journalLog">
        <div className="rackHead">
          <h2>Smaksdagbok</h2>
          <span className="kv">{journal.length} oppføringer</span>
        </div>
        {entries.length ? (
          <div className="journal" style={{ marginTop: 10 }}>
            {entries.map((e) => {
              const linked = e.wineId != null && wines.some((w) => w.id === e.wineId);
              const filled = Math.min(5, Math.round((e.rating || 0) / 20));
              return (
                <article className="entry" key={e.id}>
                  <div className="entryHead">
                    <div>
                      <span className="tag">{e.date}</span>
                      {linked ? (
                        <button
                          className="link"
                          style={{ display: 'inline-flex', padding: 0, marginLeft: 8, minHeight: 0 }}
                          onClick={() => openWineById(e.wineId as number)}
                        >
                          {e.wine}
                        </button>
                      ) : (
                        <h3 style={{ display: 'inline', marginLeft: 8, fontSize: 18 }}>{e.wine}</h3>
                      )}
                    </div>
                    <span className="entryStars" aria-label={`${filled} av 5 stjerner`}>
                      {'★'.repeat(filled)}
                      {'☆'.repeat(5 - filled)}{' '}
                      <small style={{ color: 'var(--muted)', letterSpacing: 0 }}>
                        {e.rating || 0}/100
                      </small>
                    </span>
                  </div>
                  <div className="entryMeta">
                    {e.pairing ? `Passer til: ${e.pairing}` : ''}
                    {e.pairing && e.occasion ? ' · ' : ''}
                    {e.occasion}
                  </div>
                  {e.notes && <p className="entryNote">{e.notes}</p>}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="kv" style={{ marginTop: 10 }}>
            Ingen oppføringer ennå.
          </p>
        )}
      </div>
    </div>
  );
}
