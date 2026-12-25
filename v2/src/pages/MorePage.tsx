import { useApp } from '../store';
import type { MoreTab } from '../types';
import { StatsTab } from './tabs/StatsTab';
import { RackTab } from './tabs/RackTab';
import { JournalTab } from './tabs/JournalTab';
import { FavoritesTab } from './tabs/FavoritesTab';
import { SettingsTab } from './tabs/SettingsTab';

const TABS: [MoreTab, string][] = [
  ['stats', 'Statistikk'],
  ['rack', 'Vinstativ'],
  ['journal', 'Smaksdagbok'],
  ['favorites', 'Favoritter'],
  ['settings', 'Innstillinger'],
];

export function MorePage() {
  const { moreTab, goMore } = useApp();

  return (
    <>
      <h1>Mer</h1>
      <div className="chips" style={{ marginTop: 10 }}>
        {TABS.map(([id, label]) => (
          <button
            key={id}
            className="chip"
            aria-pressed={moreTab === id}
            onClick={() => goMore(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {moreTab === 'stats' && <StatsTab />}
      {moreTab === 'rack' && <RackTab />}
      {moreTab === 'journal' && <JournalTab />}
      {moreTab === 'favorites' && <FavoritesTab />}
      {moreTab === 'settings' && <SettingsTab />}
    </>
  );
}
