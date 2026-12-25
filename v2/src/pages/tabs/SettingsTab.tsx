import { useApp } from '../../store';
import type { Settings, ThemeMode } from '../../types';

const THEMES: [ThemeMode, string][] = [
  ['auto', 'Auto'],
  ['light', 'Lys'],
  ['dark', 'Mørk'],
];

export function SettingsTab() {
  const { settings, updateSettings, resetSettings, user, logout } = useApp();

  const toggle = (key: 'notifyDrink' | 'notifySoon' | 'autoBottle' | 'compact') => {
    updateSettings({ [key]: !settings[key] } as Partial<Settings>);
  };

  return (
    <div className="setGrid">
      <div className="setCard">
        <h3>Utseende</h3>
        <div className="setRow">
          <span>
            <strong>Tema</strong>
            <small>Auto bruker Château-standard (lys)</small>
          </span>
          <div className="seg">
            {THEMES.map(([value, label]) => (
              <button
                key={value}
                aria-pressed={settings.theme === value}
                onClick={() => updateSettings({ theme: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="setRow">
          <span>
            <strong>Design</strong>
            <small>Fast i V2</small>
          </span>
          <strong>Château</strong>
        </div>
        <div className="setRow">
          <span>
            <strong>Kompakte vin kort</strong>
            <small>Mindre vinlister i kjelleren</small>
          </span>
          <button
            className="toggle"
            aria-pressed={settings.compact}
            aria-label="Kompakte vin kort"
            onClick={() => toggle('compact')}
          />
        </div>
      </div>

      <div className="setCard">
        <h3>Språk og enheter</h3>
        <div className="setRow">
          <span>
            <strong>Språk</strong>
            <small>Flere språk kommer i den ekte appen</small>
          </span>
          <div className="seg">
            <button
              aria-pressed={settings.language === 'nb'}
              onClick={() => updateSettings({ language: 'nb' })}
            >
              Norsk
            </button>
            <button
              aria-pressed={settings.language === 'en'}
              onClick={() => updateSettings({ language: 'en' })}
            >
              English
            </button>
          </div>
        </div>
        <div className="setRow">
          <span>
            <strong>Valuta</strong>
          </span>
          <strong>NOK</strong>
        </div>
        <div className="setRow">
          <span>
            <strong>Volum</strong>
          </span>
          <strong>0,75 L / ml</strong>
        </div>
      </div>

      <div className="setCard">
        <h3>Varsler</h3>
        <div className="setRow">
          <span>
            <strong>Drikkeklare viner</strong>
            <small>Varsel når en vin er klar til å drikkes</small>
          </span>
          <button
            className="toggle"
            aria-pressed={settings.notifyDrink}
            aria-label="Drikkeklare viner"
            onClick={() => toggle('notifyDrink')}
          />
        </div>
        <div className="setRow">
          <span>
            <strong>Drikkevindu snart slutt</strong>
            <small>Varsel 12 måneder før vinduet stenger</small>
          </span>
          <button
            className="toggle"
            aria-pressed={settings.notifySoon}
            aria-label="Drikkevindu slutt"
            onClick={() => toggle('notifySoon')}
          />
        </div>
      </div>

      <div className="setCard">
        <h3>Flaskegenerering</h3>
        <div className="setRow">
          <span>
            <strong>Generer flaske automatisk</strong>
            <small>Legger etikettfotoet på en foreslått flaske</small>
          </span>
          <button
            className="toggle"
            aria-pressed={settings.autoBottle}
            aria-label="Generer flaske automatisk"
            onClick={() => toggle('autoBottle')}
          />
        </div>
        <div className="setRow">
          <span>
            <strong>Behold originalbilde</strong>
            <small>Alltid tilgjengelig for zoom</small>
          </span>
          <strong>Alltid</strong>
        </div>
        <div className="setRow">
          <span>
            <strong>AI-etikettanalyse</strong>
            <small>Demo – ekte analyse i senere versjon</small>
          </span>
          <strong>Demo</strong>
        </div>
      </div>

      <div className="setCard">
        <h3>Deling og samarbeid</h3>
        <div className="setRow">
          <span>
            <strong>Del kjelleren</strong>
            <small>Lesetilgang for familie og venner</small>
          </span>
          <button className="pill">Kommer snart</button>
        </div>
        <div className="setRow">
          <span>
            <strong>Eksport / import</strong>
            <small>CSV og JSON – kommer i produksjonsappen</small>
          </span>
          <strong>Planlagt</strong>
        </div>
      </div>

      <div className="setCard">
        <h3>Konto og data</h3>
        <div className="setRow">
          <span>
            <strong>Innlogget som</strong>
            <small>{user?.email}</small>
          </span>
          <button className="pill" onClick={() => void logout()}>
            Logg ut
          </button>
        </div>
        <div className="setRow">
          <span>
            <strong>Lagring</strong>
            <small>Viner, dagbok og innstillinger lagres på din egen server</small>
          </span>
          <strong>SQLite</strong>
        </div>
        <div className="setRow">
          <span>
            <strong>Tilbakestill innstillinger</strong>
          </span>
          <button className="pill danger" onClick={resetSettings}>
            Nullstill
          </button>
        </div>
      </div>
    </div>
  );
}
