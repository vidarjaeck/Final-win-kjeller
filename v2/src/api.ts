import type { AuthUser, ChatMessage, JournalEntry, Rack, Settings, Wine } from './types';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Forespørselen feilet (${res.status}).`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export const api = {
  me: () => request<AuthUser>('GET', '/api/auth/me'),
  signup: (email: string, password: string, displayName: string) =>
    request<AuthUser>('POST', '/api/auth/signup', { email, password, displayName }),
  login: (email: string, password: string) =>
    request<AuthUser>('POST', '/api/auth/login', { email, password }),
  logout: () => request<void>('POST', '/api/auth/logout'),

  wines: () => request<Wine[]>('GET', '/api/wines'),
  createWine: (wine: Partial<Wine>) => request<Wine>('POST', '/api/wines', wine),
  updateWine: (id: number, patch: Partial<Wine>) =>
    request<Wine>('PATCH', `/api/wines/${id}`, patch),
  deleteWine: (id: number) => request<void>('DELETE', `/api/wines/${id}`),
  openWine: (id: number) =>
    request<{ wine: Wine; journalEntry: JournalEntry }>('POST', `/api/wines/${id}/open`),

  journal: () => request<JournalEntry[]>('GET', '/api/journal'),
  addJournal: (entry: Partial<JournalEntry>) =>
    request<JournalEntry>('POST', '/api/journal', entry),

  chat: () => request<ChatMessage[]>('GET', '/api/chat'),
  addChat: (message: { role: 'user' | 'ai'; text: string; ids?: number[] }) =>
    request<ChatMessage>('POST', '/api/chat', message),
  clearChat: () => request<void>('DELETE', '/api/chat'),

  settings: () => request<Partial<Settings>>('GET', '/api/settings'),
  saveSettings: (settings: Settings) => request<Settings>('PUT', '/api/settings', settings),

  rack: () => request<Rack>('GET', '/api/rack'),
  saveRack: (rack: Rack) => request<Rack>('PUT', '/api/rack', rack),

  seedDemo: () => request<{ ok: boolean }>('POST', '/api/demo/seed'),
};
