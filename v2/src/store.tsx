import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, ApiError } from './api';
import { DEFAULT_SETTINGS, TYPE_TINT, WINE_TYPES } from './data/wines';
import { resolveBottle } from './lib/bottle';
import { sommelierReply } from './lib/sommelier';
import type {
  AddForm,
  AuthUser,
  BottleSelection,
  ChatMessage,
  JournalEntry,
  JournalForm,
  MoreTab,
  Page,
  Rack,
  Settings,
  Wine,
  WineType,
} from './types';

const DEFAULT_RACK: Rack = { name: 'Vinskap 1', rows: 4, cols: 6 };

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

function formatJournalDate(value: string): string {
  const parts = value.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString('nb-NO');
  }
  return new Date().toLocaleDateString('nb-NO');
}

interface AppContextValue {
  user: AuthUser | null;
  authReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  seedDemo: () => Promise<void>;

  wines: Wine[];
  favorites: number[];
  journal: JournalEntry[];
  chat: ChatMessage[];
  settings: Settings;
  rack: Rack;
  updateRack: (patch: Partial<Rack>) => void;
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

  adjustQty: (id: number, delta: number) => Promise<void>;
  rateWine: (id: number, score: number) => Promise<void>;
  openBottle: (id: number) => Promise<void>;
  toggleFavorite: (id: number) => Promise<void>;
  moveWineToSlot: (wineId: number, key: string) => Promise<void>;

  addJournalEntry: () => Promise<void>;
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
  saveNewWine: () => Promise<void>;

  toggleRackMove: () => void;
  pickForRack: (id: number) => void;
  clickRackSlot: (key: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [wines, setWines] = useState<Wine[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [rack, setRack] = useState<Rack>(DEFAULT_RACK);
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

  const loadData = useCallback(async () => {
    const [wineList, journalList, chatList, serverSettings, serverRack] = await Promise.all([
      api.wines(),
      api.journal(),
      api.chat(),
      api.settings(),
      api.rack(),
    ]);
    setWines(wineList);
    setFavorites(wineList.filter((w) => w.favourite).map((w) => w.id));
    setJournal(journalList);
    setChat(chatList.map((m) => ({ role: m.role, text: m.text, ids: m.ids })));
    setSettings({ ...DEFAULT_SETTINGS, ...serverSettings });
    setRack({ ...DEFAULT_RACK, ...serverRack });
    setJournalForm(emptyJournalForm(wineList[0]?.id ?? 0));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await api.me();
        if (cancelled) return;
        setUser(me);
        await loadData();
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadData]);

  // Keep the journal form's selected wine valid as wines are added.
  useEffect(() => {
    setJournalForm((form) => {
      if (wines.length && !wines.some((w) => String(w.id) === String(form.wineId))) {
        return { ...form, wineId: String(wines[0].id) };
      }
      return form;
    });
  }, [wines]);

  const login = useCallback(
    async (email: string, password: string) => {
      const me = await api.login(email, password);
      setUser(me);
      await loadData();
      setPage('home');
    },
    [loadData],
  );

  const signup = useCallback(
    async (email: string, password: string, displayName: string) => {
      const me = await api.signup(email, password, displayName);
      setUser(me);
      await loadData();
      setPage('home');
    },
    [loadData],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors when logging out.
    }
    setUser(null);
    setWines([]);
    setFavorites([]);
    setJournal([]);
    setChat([]);
    setSettings(DEFAULT_SETTINGS);
    setRack(DEFAULT_RACK);
    setPage('home');
    setMoreTab('stats');
    setFilter('Alle');
    setGeoFilter('');
    setQuery('');
    setDetailWineId(null);
    setDetailNotice('');
    setAddTypeState('Rød');
    setAddPhotoState('');
    setAddAnalyzed(false);
    setAddError('');
    setAddForm(emptyAddForm());
    setAddSelectionState({});
    setJournalForm(emptyJournalForm(0));
    setJournalError('');
    setRackMoveId(null);
    setRackPicking(false);
  }, []);

  const seedDemo = useCallback(async () => {
    try {
      await api.seedDemo();
    } catch {
      return;
    }
    try {
      const [wineList, journalList] = await Promise.all([api.wines(), api.journal()]);
      setWines(wineList);
      setFavorites(wineList.filter((w) => w.favourite).map((w) => w.id));
      setJournal(journalList);
    } catch {
      // Ignore refresh errors.
    }
  }, []);

  const activeMode: 'light' | 'dark' =
    settings.theme === 'dark' ? 'dark' : settings.theme === 'light' ? 'light' : 'light';

  const saveSettingsState = useCallback((next: Settings) => {
    setSettings(next);
    void api.saveSettings(next).catch(() => undefined);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      saveSettingsState({ ...settings, ...patch });
    },
    [saveSettingsState, settings],
  );

  const resetSettings = useCallback(() => {
    saveSettingsState(DEFAULT_SETTINGS);
  }, [saveSettingsState]);

  const updateRack = useCallback(
    (patch: Partial<Rack>) => {
      const next = { ...rack, ...patch };
      setRack(next);
      void api
        .saveRack(next)
        .then((saved) => setRack(saved))
        .catch(() => undefined);
    },
    [rack],
  );

  const isDark = activeMode === 'dark';
  const toggleTheme = useCallback(() => {
    saveSettingsState({ ...settings, theme: isDark ? 'light' : 'dark' });
  }, [isDark, saveSettingsState, settings]);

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

  const adjustQty = useCallback(
    async (id: number, delta: number) => {
      const wine = wines.find((w) => w.id === id);
      if (!wine) return;
      const qty = Math.max(0, wine.qty + delta);
      if (qty === wine.qty) return;
      try {
        const updated = await api.updateWine(id, { qty });
        setWines((list) => list.map((w) => (w.id === id ? updated : w)));
      } catch {
        // Keep the current state if the request fails.
      }
    },
    [wines],
  );

  const rateWine = useCallback(async (id: number, score: number) => {
    try {
      const updated = await api.updateWine(id, { rating: score });
      setWines((list) => list.map((w) => (w.id === id ? updated : w)));
    } catch {
      // Keep the current state if the request fails.
    }
  }, []);

  const openBottle = useCallback(async (id: number) => {
    try {
      const { wine, journalEntry } = await api.openWine(id);
      setWines((list) => list.map((w) => (w.id === id ? wine : w)));
      setJournal((entries) => [journalEntry, ...entries]);
      setDetailNotice('Åpnet en flaske. Loggført i smaksdagboken.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) return;
    }
  }, []);

  const toggleFavorite = useCallback(
    async (id: number) => {
      const next = !favorites.includes(id);
      try {
        await api.updateWine(id, { favourite: next });
        setFavorites((list) => (next ? [...list, id] : list.filter((x) => x !== id)));
      } catch {
        // Keep the current state if the request fails.
      }
    },
    [favorites],
  );

  const moveWineToSlot = useCallback(
    async (wineId: number, key: string) => {
      const wine = wines.find((w) => w.id === wineId);
      if (!wine) return;
      const current = (wine.slot || '').toUpperCase();
      if (current === key) return;
      const other = wines.find((w) => w.id !== wine.id && (w.slot || '').toUpperCase() === key);
      try {
        const updated = await Promise.all([
          api.updateWine(wine.id, { slot: key }),
          ...(other ? [api.updateWine(other.id, { slot: current })] : []),
        ]);
        const map = new Map(updated.map((w) => [w.id, w]));
        setWines((list) => list.map((w) => map.get(w.id) ?? w));
      } catch {
        // Keep the current state if the request fails.
      }
    },
    [wines],
  );

  const addJournalEntry = useCallback(async () => {
    const wine = wines.find((w) => w.id === Number(journalForm.wineId));
    if (!wine) {
      setJournalError('Velg en vin.');
      return;
    }
    if (!journalForm.rating) {
      setJournalError('Gi en vurdering fra 1 til 5 stjerner.');
      return;
    }
    try {
      const entry = await api.addJournal({
        wineId: wine.id,
        wine: `${wine.name} ${wine.year}`,
        date: formatJournalDate(journalForm.date),
        rating: journalForm.rating * 20,
        pairing: journalForm.pairing.trim(),
        notes: journalForm.notes.trim(),
        occasion: journalForm.occasion.trim(),
      });
      setJournal((entries) => [entry, ...entries]);
      setJournalForm(emptyJournalForm(wines[0]?.id ?? wine.id));
      setJournalError('');
    } catch (err) {
      setJournalError(err instanceof Error ? err.message : 'Kunne ikke lagre oppføringen.');
    }
  }, [journalForm, wines]);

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
      void (async () => {
        try {
          await api.addChat({ role: 'user', text: clean });
          await api.addChat({ role: 'ai', text: reply.text, ids: reply.ids });
        } catch {
          // The local transcript still shows the conversation.
        }
      })();
    },
    [wines],
  );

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

  const saveNewWine = useCallback(async () => {
    const name = addForm.name.trim();
    if (!name) {
      setAddError('Vinnavn kreves.');
      return;
    }
    const style = resolveBottle(addType, addSelection);
    const year = parseInt(addForm.year, 10) || new Date().getFullYear();
    const qty = Math.max(1, parseInt(addForm.qty, 10) || 1);
    const price = Math.max(0, parseInt(String(addForm.price).replace(/[^0-9]/g, ''), 10) || 0);
    try {
      const created = await api.createWine({
        name,
        producer: addForm.producer.trim() || 'Ukjent produsent',
        year,
        grape: addForm.grape.trim() || 'Ukjent',
        qty,
        price,
        slot: ((addForm.slot || 'A5').trim().toUpperCase() || 'A5').slice(0, 4),
        type: addType,
        photo: addPhoto || undefined,
        style,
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
      });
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
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Kunne ikke lagre vinen.');
    }
  }, [addForm, addPhoto, addSelection, addType, openWine]);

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
        void moveWineToSlot(rackMoveId, key);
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
      user,
      authReady,
      login,
      signup,
      logout,
      seedDemo,
      wines,
      favorites,
      journal,
      chat,
      settings,
      rack,
      updateRack,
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
      user, authReady, login, signup, logout, seedDemo, wines, favorites, journal, chat,
      settings, rack, updateRack, activeMode, page, moreTab, filter, geoFilter, query, detailWineId,
      detailNotice, addType, addPhoto, addAnalyzed, addError, addForm, addSelection,
      journalForm, journalError, rackMoveId, rackPicking, go, goMore, applyFilter,
      applyGeoFilter, openWine, closeWine, openWineById, adjustQty, rateWine, openBottle,
      toggleFavorite, moveWineToSlot, addJournalEntry, setJournalField, setJournalRating,
      sendMessage, updateSettings, resetSettings, toggleTheme, setAddType, setAddPhoto,
      clearAddPhoto, analyzeAddPhoto, setAddField, setAddSelection, resetAddSelection,
      saveNewWine, toggleRackMove, pickForRack, clickRackSlot,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
