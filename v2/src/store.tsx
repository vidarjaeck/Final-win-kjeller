import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createDemoWines,
  DEFAULT_SETTINGS,
  INITIAL_FAVORITES,
  INITIAL_JOURNAL,
  TYPE_TINT,
  WINE_TYPES,
} from './data/wines';
import { resolveBottle } from './lib/bottle';
import { sommelierReply } from './lib/sommelier';
import type {
  AddForm,
  BottleSelection,
  ChatMessage,
  JournalEntry,
  JournalForm,
  MoreTab,
  NewWineInput,
  Page,
  Settings,
  Wine,
  WineType,
} from './types';

const todayInput = () => new Date().toISOString().slice(0, 10);

const emptyAddForm = (): AddForm => ({
  name: '',
  producer: '',
  year: '',
  grape: '',
  qty: '1',
  slot: 'A5',
  price: '',
});

const emptyJournalForm = (wineId: number): JournalForm => ({
  wineId: String(wineId),
  date: todayInput(),
  rating: 0,
  pairing: '',
  notes: '',
  occasion: '',
});

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem('wineStudioSettings');
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...(parsed as Partial<Settings>) };
      }
    }
  } catch {
    // Ignore unavailable or invalid local storage.
  }
  return DEFAULT_SETTINGS;
}

function formatJournalDate(value: string): string {
  const parts = value.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString('nb-NO');
  }
  return new Date().toLocaleDateString('nb-NO');
}

interface AppContextValue {
  wines: Wine[];
  favorites: number[];
  journal: JournalEntry[];
  chat: ChatMessage[];
  settings: Settings;
  activeMode: 'light' | 'dark';
  page: Page;
  moreTab: MoreTab;
  filter: string;
  geoFilter: string;
  query: string;
  detailWineId: number | null;
  detailNotice: string;
  addType: WineType;
  addPhoto: string;
  addAnalyzed: boolean;
  addError: string;
  addForm: AddForm;
  addSelection: BottleSelection;
  journalForm: JournalForm;
  journalError: string;
  rackMoveId: number | null;
  rackPicking: boolean;

  go: (page: Page) => void;
  goMore: (tab: MoreTab) => void;
  applyFilter: (filter: string) => void;
  applyGeoFilter: (geo: string) => void;
  setQuery: (q: string) => void;
  openWine: (id: number, notice?: string) => void;
  closeWine: () => void;
  openWineById: (id: number) => void;

  adjustQty: (id: number, delta: number) => void;
  rateWine: (id: number, score: number) => void;
  openBottle: (id: number) => void;
  toggleFavorite: (id: number) => void;
  moveWineToSlot: (wineId: number, key: string) => void;

  addJournalEntry: () => void;
  setJournalField: <K extends keyof JournalForm>(key: K, value: JournalForm[K]) => void;
  setJournalRating: (rating: number) => void;

  sendMessage: (text: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  toggleTheme: () => void;

  setAddType: (type: WineType) => void;
  setAddPhoto: (photo: string) => void;
  clearAddPhoto: () => void;
  analyzeAddPhoto: () => void;
  setAddField: (key: keyof AddForm, value: string) => void;
  setAddSelection: (patch: BottleSelection) => void;
  resetAddSelection: () => void;
  saveNewWine: () => void;

  toggleRackMove: () => void;
  pickForRack: (id: number) => void;
  clickRackSlot: (key: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [wines, setWines] = useState<Wine[]>(createDemoWines);
  const [favorites, setFavorites] = useState<number[]>(INITIAL_FAVORITES);
  const [journal, setJournal] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [nextJournalId, setNextJournalId] = useState(4);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [page, setPage] = useState<Page>('home');
  const [moreTab, setMoreTab] = useState<MoreTab>('stats');
  const [filter, setFilter] = useState('Alle');
  const [geoFilter, setGeoFilter] = useState('');
  const [query, setQuery] = useState('');
  const [detailWineId, setDetailWineId] = useState<number | null>(null);
  const [detailNotice, setDetailNotice] = useState('');

  const [addType, setAddTypeState] = useState<WineType>('Rød');
  const [addPhoto, setAddPhotoState] = useState('');
  const [addAnalyzed, setAddAnalyzed] = useState(false);
  const [addError, setAddError] = useState('');
  const [addForm, setAddForm] = useState<AddForm>(emptyAddForm);
  const [addSelection, setAddSelectionState] = useState<BottleSelection>({});

  const [journalForm, setJournalForm] = useState<JournalForm>(() => emptyJournalForm(0));
  const [journalError, setJournalError] = useState('');
  const [rackMoveId, setRackMoveId] = useState<number | null>(null);
  const [rackPicking, setRackPicking] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('wineStudioSettings', JSON.stringify(settings));
    } catch {
      // Ignore unavailable local storage.
    }
  }, [settings]);

  const activeMode: 'light' | 'dark' =
    settings.theme === 'dark' ? 'dark' : settings.theme === 'light' ? 'light' : 'light';

  const go = useCallback((next: Page) => {
    setPage(next);
    setFilter('Alle');
    setGeoFilter('');
    setQuery('');
    if (next === 'more') setMoreTab('stats');
    window.scrollTo({ top: 0 });
  }, []);

  const goMore = useCallback((tab: MoreTab) => {
    setPage('more');
    setMoreTab(tab);
    setFilter('Alle');
    setGeoFilter('');
    setQuery('');
    window.scrollTo({ top: 0 });
  }, []);

  const applyFilter = useCallback((next: string) => {
    setPage('cellar');
    setFilter(next || 'Alle');
    setGeoFilter('');
    setQuery('');
    window.scrollTo({ top: 0 });
  }, []);

  const applyGeoFilter = useCallback((geo: string) => {
    setPage('cellar');
    setFilter('Alle');
    setGeoFilter(geo);
    setQuery('');
    window.scrollTo({ top: 0 });
  }, []);

  const openWine = useCallback((id: number, notice = '') => {
    setDetailNotice(notice);
    setDetailWineId(id);
  }, []);

  const openWineById = useCallback((id: number) => {
    setDetailNotice('');
    setDetailWineId(id);
  }, []);

  const closeWine = useCallback(() => {
    setDetailWineId(null);
    setDetailNotice('');
  }, []);

  const adjustQty = useCallback((id: number, delta: number) => {
    setWines((list) =>
      list.map((w) => (w.id === id ? { ...w, qty: Math.max(0, w.qty + delta) } : w)),
    );
  }, []);

  const rateWine = useCallback((id: number, score: number) => {
    setWines((list) => list.map((w) => (w.id === id ? { ...w, rating: score } : w)));
  }, []);

  const openBottle = useCallback(
    (id: number) => {
      const wine = wines.find((w) => w.id === id);
      if (!wine || wine.qty <= 0) return;
      setWines((list) => list.map((w) => (w.id === id ? { ...w, qty: w.qty - 1 } : w)));
      setJournal((entries) => [
        {
          id: nextJournalId,
          date: new Date().toLocaleDateString('nb-NO'),
          wineId: wine.id,
          wine: `${wine.name} ${wine.year}`,
          rating: wine.rating || 0,
          pairing: wine.food || '',
          notes: 'Åpnet en flaske.',
          occasion: '',
        },
        ...entries,
      ]);
      setNextJournalId((n) => n + 1);
      setDetailNotice('Åpnet en flaske. Loggført i smaksdagboken.');
    },
    [wines, nextJournalId],
  );

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }, []);

  const moveWineToSlot = useCallback((wineId: number, key: string) => {
    setWines((list) => {
      const wine = list.find((w) => w.id === wineId);
      if (!wine) return list;
      const current = (wine.slot || '').toUpperCase();
      const other = list.find((w) => w.id !== wine.id && (w.slot || '').toUpperCase() === key);
      return list.map((w) => {
        if (w.id === wine.id) return { ...w, slot: key };
        if (other && w.id === other.id) return { ...w, slot: current };
        return w;
      });
    });
  }, []);

  const addJournalEntry = useCallback(() => {
    const wine = wines.find((w) => w.id === Number(journalForm.wineId));
    if (!wine) {
      setJournalError('Velg en vin.');
      return;
    }
    if (!journalForm.rating) {
      setJournalError('Gi en vurdering fra 1 til 5 stjerner.');
      return;
    }
    setJournal((entries) => [
      {
        id: nextJournalId,
        date: formatJournalDate(journalForm.date),
        wineId: wine.id,
        wine: `${wine.name} ${wine.year}`,
        rating: journalForm.rating * 20,
        pairing: journalForm.pairing.trim(),
        notes: journalForm.notes.trim(),
        occasion: journalForm.occasion.trim(),
      },
      ...entries,
    ]);
    setNextJournalId((n) => n + 1);
    setJournalForm(emptyJournalForm(wines[0]?.id ?? 0));
    setJournalError('');
  }, [journalForm, nextJournalId, wines]);

  const setJournalField = useCallback(
    <K extends keyof JournalForm>(key: K, value: JournalForm[K]) => {
      setJournalForm((form) => ({ ...form, [key]: value }));
      setJournalError('');
    },
    [],
  );

  const setJournalRating = useCallback((rating: number) => {
    setJournalForm((form) => ({ ...form, rating }));
    setJournalError('');
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const reply = sommelierReply(clean, wines);
      setChat((list) => [
        ...list,
        { role: 'user', text: clean },
        { role: 'ai', text: reply.text, ids: reply.ids },
      ]);
    },
    [wines],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Header theme button flips relative to the current active mode (auto resolves to light).
  const isDark = activeMode === 'dark';
  const toggleTheme = useCallback(() => {
    setSettings((s) => ({ ...s, theme: isDark ? 'light' : 'dark' }));
  }, [isDark]);

  const setAddType = useCallback((type: WineType) => {
    setAddTypeState(type);
    setAddSelectionState({});
    setAddError('');
  }, []);

  const setAddPhoto = useCallback((photo: string) => {
    setAddPhotoState(photo);
    setAddAnalyzed(false);
    setAddError('');
  }, []);

  const clearAddPhoto = useCallback(() => {
    setAddPhotoState('');
    setAddAnalyzed(false);
    setAddError('');
  }, []);

  const analyzeAddPhoto = useCallback(() => {
    if (!addPhoto) return;
    // Simulated demo analysis – cycles deterministic suggestions.
    setAddTypeState(WINE_TYPES[addPhoto.length % WINE_TYPES.length]);
    setAddSelectionState({});
    setAddAnalyzed(true);
    setAddError('');
  }, [addPhoto]);

  const setAddField = useCallback((key: keyof AddForm, value: string) => {
    setAddForm((form) => ({ ...form, [key]: value }));
    setAddError('');
  }, []);

  const setAddSelection = useCallback((patch: BottleSelection) => {
    setAddSelectionState((sel) => ({ ...sel, ...patch }));
  }, []);

  const resetAddSelection = useCallback(() => {
    setAddSelectionState({});
  }, []);

  const saveNewWine = useCallback(() => {
    const name = addForm.name.trim();
    if (!name) {
      setAddError('Vinnavn kreves.');
      return;
    }
    const style = resolveBottle(addType, addSelection);
    const year = parseInt(addForm.year, 10) || new Date().getFullYear();
    const qty = Math.max(1, parseInt(addForm.qty, 10) || 1);
    const price = Math.max(0, parseInt(String(addForm.price).replace(/[^0-9]/g, ''), 10) || 0);
    const id = wines.reduce((m, w) => Math.max(m, w.id), -1) + 1;
    const wine: NewWineInput & { id: number } = {
      id,
      name,
      producer: addForm.producer.trim() || 'Ukjent produsent',
      year,
      grape: addForm.grape.trim() || 'Ukjent',
      qty,
      slot: ((addForm.slot || 'A5').trim().toUpperCase() || 'A5').slice(0, 4),
      price,
      type: addType,
      photo: addPhoto,
      style,
    };
    const created: Wine = {
      ...wine,
      region: 'Ukjent',
      country: 'Ukjent',
      status: 'Klar',
      food: 'Ikke vurdert',
      tint: TYPE_TINT[addType] || '#e9d8c6',
      foil: style.foil,
      drinkFrom: year,
      drinkUntil: year + 10,
      alcohol: 13,
      body: 3,
      acidity: 3,
      tannin: 3,
      sweetness: 1,
      rating: 0,
      notes: 'Ingen smaksnotater ennå.',
    };
    setWines((list) => [created, ...list]);
    setAddTypeState('Rød');
    setAddPhotoState('');
    setAddAnalyzed(false);
    setAddError('');
    setAddForm(emptyAddForm());
    setAddSelectionState({});
    setPage('cellar');
    setFilter('Alle');
    setGeoFilter('');
    setQuery('');
    openWine(created.id, 'Lagt til i kjelleren.');
  }, [addForm, addPhoto, addSelection, addType, openWine, wines]);

  const toggleRackMove = useCallback(() => {
    setRackPicking((p) => !p);
    setRackMoveId(null);
  }, []);

  const pickForRack = useCallback((id: number) => {
    setRackMoveId((current) => (current === id ? null : id));
    setRackPicking(true);
  }, []);

  const clickRackSlot = useCallback(
    (key: string) => {
      if (rackMoveId != null) {
        moveWineToSlot(rackMoveId, key);
        setRackMoveId(null);
        setRackPicking(false);
        return;
      }
      const holder = wines.find((w) => (w.slot || '').toUpperCase() === key);
      if (holder) openWine(holder.id);
    },
    [moveWineToSlot, openWine, rackMoveId, wines],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      wines,
      favorites,
      journal,
      chat,
      settings,
      activeMode,
      page,
      moreTab,
      filter,
      geoFilter,
      query,
      detailWineId,
      detailNotice,
      addType,
      addPhoto,
      addAnalyzed,
      addError,
      addForm,
      addSelection,
      journalForm,
      journalError,
      rackMoveId,
      rackPicking,
      go,
      goMore,
      applyFilter,
      applyGeoFilter,
      setQuery,
      openWine,
      closeWine,
      openWineById,
      adjustQty,
      rateWine,
      openBottle,
      toggleFavorite,
      moveWineToSlot,
      addJournalEntry,
      setJournalField,
      setJournalRating,
      sendMessage,
      updateSettings,
      resetSettings,
      toggleTheme,
      setAddType,
      setAddPhoto,
      clearAddPhoto,
      analyzeAddPhoto,
      setAddField,
      setAddSelection,
      resetAddSelection,
      saveNewWine,
      toggleRackMove,
      pickForRack,
      clickRackSlot,
    }),
    [
      wines, favorites, journal, chat, settings, activeMode, page, moreTab, filter, geoFilter,
      query, detailWineId, detailNotice, addType, addPhoto, addAnalyzed, addError, addForm,
      addSelection, journalForm, journalError, rackMoveId, rackPicking, go, goMore,
      applyFilter, applyGeoFilter, openWine, closeWine, openWineById, adjustQty, rateWine,
      openBottle, toggleFavorite, moveWineToSlot, addJournalEntry, setJournalField,
      setJournalRating, sendMessage, updateSettings, resetSettings, toggleTheme,
      setAddType, setAddPhoto, clearAddPhoto, analyzeAddPhoto, setAddField, setAddSelection,
      resetAddSelection, saveNewWine, toggleRackMove, pickForRack, clickRackSlot,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
