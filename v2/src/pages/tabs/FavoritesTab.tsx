import { useApp } from '../../store';
import { WineCards } from '../../components/WineCards';

export function FavoritesTab() {
  const { wines, favorites } = useApp();
  const list = wines.filter((w) => favorites.includes(w.id));
  return (
    <>
      <div className="section">
        <h2>Favoritter</h2>
      </div>
      <WineCards list={list} />
    </>
  );
}
