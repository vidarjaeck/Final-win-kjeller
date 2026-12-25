import { useApp } from '../store';
import { displayStatus } from '../lib/format';
import type { Wine } from '../types';
import { Bottle } from './Bottle';
import { Icon } from './Icon';

function WineCard({ wine }: { wine: Wine }) {
  const { favorites, openWine, toggleFavorite } = useApp();
  const isFavorite = favorites.includes(wine.id);

  return (
    <article className="card">
      <button className="open" onClick={() => openWine(wine.id)}>
        <Bottle wine={wine} />
        <div className="info">
          <span className="eyebrow">
            {wine.year} · {wine.country}
          </span>
          <h3>{wine.name}</h3>
          <span className="sub">{wine.producer}</span>
          <span className="sub">
            {wine.qty} flasker · Hylle {wine.slot}
          </span>
          <span className="tag">{displayStatus(wine)}</span>
        </div>
      </button>
      <button
        className="heart"
        aria-label={`Favoritt: ${wine.name}`}
        aria-pressed={isFavorite}
        onClick={() => toggleFavorite(wine.id)}
      >
        <Icon name="heart" />
      </button>
    </article>
  );
}

export function WineCards({ list, empty }: { list: Wine[]; empty?: string }) {
  if (!list.length) return <p className="panel">{empty ?? 'Ingen viner her ennå.'}</p>;
  return (
    <div className="grid">
      {list.map((w) => (
        <WineCard key={w.id} wine={w} />
      ))}
    </div>
  );
}
