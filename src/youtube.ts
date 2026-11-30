import type {SavedSource} from './savedSources';

export type VideoMeta = {id: string; title: string; channel: string};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const API = 'https://www.googleapis.com/youtube/v3';

function decode(text: string): string {
  const el = document.createElement('textarea');
  el.innerHTML = text;
  return el.value;
}

async function call(
  path: string,
  params: Record<string, string>,
  key: string,
  signal?: AbortSignal,
) {
  const url = new URL(`${API}/${path}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  url.searchParams.set('key', key);
  const res = await fetch(url, {signal});
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(json?.error?.message ?? `YouTube returned HTTP ${res.status}`, res.status);
  }
  return json;
}

export async function searchVideos(q: string, key: string, signal?: AbortSignal) {
  const json = await call(
    'search',
    {part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '20', q},
    key,
    signal,
  );
  const videos: VideoMeta[] = [];
  for (const item of json.items ?? []) {
    const id = item?.id?.videoId;
    if (!id) continue;
    videos.push({
      id,
      title: decode(item.snippet?.title ?? 'Untitled'),
      channel: decode(item.snippet?.channelTitle ?? ''),
    });
  }
  return videos;
}

async function playlistVideos(playlistId: string, key: string, signal?: AbortSignal) {
  const json = await call(
    'playlistItems',
    {part: 'snippet', maxResults: '30', playlistId},
    key,
    signal,
  );
  const videos: VideoMeta[] = [];
  for (const item of json.items ?? []) {
    const id = item?.snippet?.resourceId?.videoId;
    const title: string = item?.snippet?.title ?? '';
    if (!id || title === 'Private video' || title === 'Deleted video') continue;
    videos.push({
      id,
      title: decode(title),
      channel: decode(item.snippet?.videoOwnerChannelTitle ?? item.snippet?.channelTitle ?? ''),
    });
  }
  return videos;
}

const uploadsByHandle = new Map<string, string>();

async function uploadsPlaylistForHandle(handle: string, key: string, signal?: AbortSignal) {
  const cached = uploadsByHandle.get(handle);
  if (cached) return cached;
  const json = await call(
    'channels',
    {part: 'contentDetails', forHandle: handle},
    key,
    signal,
  );
  const uploads: string | undefined = json.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new ApiError(`No channel found for ${handle}`, 404);
  uploadsByHandle.set(handle, uploads);
  return uploads;
}

/** Load the list of videos for one saved source. */
export async function loadSource(source: SavedSource, key: string, signal?: AbortSignal) {
  switch (source.type) {
    case 'search':
      return searchVideos(source.id, key, signal);
    case 'playlist':
      return playlistVideos(source.id, key, signal);
    case 'channel':
      // A channel's uploads playlist ID is its channel ID with "UC" -> "UU".
      return playlistVideos(`UU${source.id.slice(2)}`, key, signal);
    case 'handle':
      return playlistVideos(await uploadsPlaylistForHandle(source.id, key, signal), key, signal);
    case 'video':
      return [{id: source.id, title: source.title, channel: ''}];
  }
}

/* ---------------------------- IFrame Player API --------------------------- */

export type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setVolume(volume: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  getIframe(): HTMLIFrameElement;
  loadModule(name: string): void;
  unloadModule(name: string): void;
  destroy(): void;
};

type YTPlayerOptions = {
  videoId: string;
  width: string;
  height: string;
  playerVars: Record<string, number | string>;
  events: {
    onReady: () => void;
    onStateChange: (event: {data: number}) => void;
    onError: (event: {data: number}) => void;
  };
};

export type YTNamespace = {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

export function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise<YTNamespace>((resolve, reject) => {
      window.onYouTubeIframeAPIReady = () => {
        if (window.YT) resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        apiPromise = null;
        reject(new Error('Could not load the YouTube player.'));
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

export function playerErrorMessage(code: number): string {
  if (code === 101 || code === 150) return 'The owner does not allow this video to play here.';
  if (code === 100) return 'This video was removed or is private.';
  return 'This video could not be played.';
}
