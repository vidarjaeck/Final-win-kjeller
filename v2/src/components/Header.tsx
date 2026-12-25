import { useApp } from '../store';
import type { Page } from '../types';
import { Icon, type IconName } from './Icon';

const NAV: [Page, string, IconName][] = [
  ['home', 'Hjem', 'home'],
  ['cellar', 'Kjeller', 'cellar'],
  ['add', 'Legg til', 'add'],
  ['ai', 'Sommelier', 'ai'],
  ['more', 'Mer', 'more'],
];

export function Header() {
  const { page, go, activeMode, toggleTheme, user } = useApp();
  const dark = activeMode === 'dark';
  const initial = (user?.displayName || user?.email || 'M')[0].toUpperCase();

  return (
    <header>
      <button className="brand" onClick={() => go('home')}>
        <Icon name="glass" />
        Min Vinkjeller
      </button>

      <nav aria-label="Hovedmeny">
        {NAV.map(([id, label, iconName]) => (
          <button
            key={id}
            data-go={id}
            aria-current={page === id ? 'page' : undefined}
            onClick={() => go(id)}
          >
            <Icon name={iconName} />
            {label}
          </button>
        ))}
      </nav>

      <div className="actions">
        <button
          className="circle"
          onClick={toggleTheme}
          aria-label="Bytt mellom lys og mørk visning"
        >
          <Icon name={dark ? 'sun' : 'moon'} />
        </button>
        <span className="avatar" title={user?.email}>
          {initial}
        </span>
      </div>
    </header>
  );
}
