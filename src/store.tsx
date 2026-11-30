import {createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode} from 'react';
import {FAVORITE_VIDEOS} from './savedSources';
import type {VideoMeta} from './youtube';

const KEY_STORE = 'yt-glasses:apiKey';
const FAVORITES_STORE = 'yt-glasses:favorites';
const SEEK_STORE = 'yt-glasses:seekStep';
const VOLUME_STORE = 'yt-glasses:volume';
const CAPTIONS_STORE = 'yt-glasses:captions';

function readStore(name: string): string | null {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}

function writeStore(name: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(name);
    else window.localStorage.setItem(name, value);
  } catch {
    // Storage can be unavailable; the app keeps working for this session.
  }
}

/**
 * The API key is never stored in code. If the app is opened with ?key=XXXX it is
 * saved on this device and removed from the address bar. Runs once at load.
 */
function bootApiKey(): string {
  try {
    const url = new URL(window.location.href);
    const fromUrl = url.searchParams.get('key')?.trim();
    if (fromUrl) {
      writeStore(KEY_STORE, fromUrl);
      url.searchParams.delete('key');
      window.history.replaceState(window.history.state, '', url.toString());
      return fromUrl;
    }
  } catch {
    // Fall through to the stored key.
  }
  return readStore(KEY_STORE) ?? '';
}

const initialApiKey = bootApiKey();

function readFavorites(): VideoMeta[] {
  try {
    const parsed = JSON.parse(readStore(FAVORITES_STORE) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter(v => v && typeof v.id === 'string' && typeof v.title === 'string')
      : [];
  } catch {
    return [];
  }
}

function readNumber(name: string, fallback: number): number {
  const value = Number(readStore(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

type Store = {
  apiKey: string;
  setApiKey: (key: string) => void;
  favorites: VideoMeta[];
  isFavorite: (id: string) => boolean;
  isCodeFavorite: (id: string) => boolean;
  toggleFavorite: (video: VideoMeta) => boolean;
  seekStep: number;
  setSeekStep: (seconds: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  captions: boolean;
  setCaptions: (on: boolean) => void;
  tabIndex: number;
  setTabIndex: (index: number) => void;
  query: string;
  setQuery: (query: string) => void;
  remember: (videos: VideoMeta[]) => void;
  lookup: (id: string) => VideoMeta | undefined;
};

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}

export function StoreProvider({children}: {children: ReactNode}) {
  const [apiKey, setApiKeyState] = useState(initialApiKey);
  const [stored, setStored] = useState<VideoMeta[]>(readFavorites);
  const [seekStep, setSeekStepState] = useState(() => readNumber(SEEK_STORE, 10));
  const [volume, setVolumeState] = useState(() => readNumber(VOLUME_STORE, 60));
  // Closed captions are OFF unless the user turns them on in Settings.
  const [captions, setCaptionsState] = useState(() => readStore(CAPTIONS_STORE) === '1');
  const [tabIndex, setTabIndex] = useState(0);
  const [query, setQuery] = useState('');
  const seen = useRef(new Map<string, VideoMeta>());

  const codeIds = useMemo(() => new Set(FAVORITE_VIDEOS.map(v => v.id)), []);
  const favorites = useMemo(
    () => [...FAVORITE_VIDEOS, ...stored.filter(v => !codeIds.has(v.id))],
    [stored, codeIds],
  );

  const setApiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    writeStore(KEY_STORE, trimmed || null);
    setApiKeyState(trimmed);
  }, []);

  const toggleFavorite = useCallback(
    (video: VideoMeta) => {
      if (codeIds.has(video.id)) return true;
      const exists = stored.some(v => v.id === video.id);
      const next = exists ? stored.filter(v => v.id !== video.id) : [...stored, video];
      writeStore(FAVORITES_STORE, JSON.stringify(next));
      setStored(next);
      return !exists;
    },
    [stored, codeIds],
  );

  const setSeekStep = useCallback((seconds: number) => {
    writeStore(SEEK_STORE, String(seconds));
    setSeekStepState(seconds);
  }, []);

  const setVolume = useCallback((next: number) => {
    writeStore(VOLUME_STORE, String(next));
    setVolumeState(next);
  }, []);

  const setCaptions = useCallback((on: boolean) => {
    writeStore(CAPTIONS_STORE, on ? '1' : '0');
    setCaptionsState(on);
  }, []);

  const remember = useCallback((videos: VideoMeta[]) => {
    for (const video of videos) seen.current.set(video.id, video);
  }, []);

  const lookup = useCallback(
    (id: string) => seen.current.get(id) ?? favorites.find(v => v.id === id),
    [favorites],
  );

  const value: Store = {
    apiKey,
    setApiKey,
    favorites,
    isFavorite: id => favorites.some(v => v.id === id),
    isCodeFavorite: id => codeIds.has(id),
    toggleFavorite,
    seekStep,
    setSeekStep,
    volume,
    setVolume,
    captions,
    setCaptions,
    tabIndex,
    setTabIndex,
    query,
    setQuery,
    remember,
    lookup,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
