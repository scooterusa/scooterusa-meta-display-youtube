import {useCallback, useEffect, useRef, useState} from 'react';
import {ListItem, Page, VerticalList} from '@wearables-ui-toolkit/mrbd';
import {useNavigate, useParams, useSearchParams} from 'react-router-dom';
import mediaPlayFilled from '@wearables-ui-toolkit/icons/svg/mediaplay__filled.svg';
import keyFilled from '@wearables-ui-toolkit/icons/svg/key__filled.svg';
import {SAVED_SOURCES} from '../savedSources';
import StatusPage from './StatusPage';
import {useStore} from '../store';
import {loadSource, searchVideos, type VideoMeta} from '../youtube';

type LoadState =
  | {status: 'loading'}
  | {status: 'error'; message: string}
  | {status: 'ready'; videos: VideoMeta[]};

type Props = {
  headerText: string;
  load: (key: string, signal: AbortSignal) => Promise<VideoMeta[]>;
  loadKey: string;
  needsKey: boolean;
};

/** One uninterrupted collection of selectable videos. */
function VideoRows({headerText, videos}: {headerText: string; videos: VideoMeta[]}) {
  const navigate = useNavigate();
  return (
    <Page headerText={headerText} enableSystemBarInset={false}>
      <VerticalList insetForHeader ariaLabel={headerText}>
        {videos.map(video => (
          <ListItem
            key={video.id}
            title={video.title}
            subtitle={video.channel || undefined}
            icon={mediaPlayFilled}
            onClick={() => navigate(`/play/${video.id}`)}
          />
        ))}
      </VerticalList>
    </Page>
  );
}

/** Loads a list of videos (search results or one saved source) and picks the right view. */
function VideoListPage({headerText, load, loadKey, needsKey}: Props) {
  const navigate = useNavigate();
  const {apiKey, remember} = useStore();
  const [state, setState] = useState<LoadState>({status: 'loading'});
  const loadRef = useRef(load);
  loadRef.current = load;
  const abortRef = useRef<AbortController | null>(null);

  const fetchVideos = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({status: 'loading'});
    loadRef
      .current(apiKey, controller.signal)
      .then(videos => {
        if (controller.signal.aborted) return;
        remember(videos);
        setState({status: 'ready', videos});
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Could not load videos.',
        });
      });
  }, [apiKey, remember]);

  useEffect(() => {
    if (needsKey && !apiKey) return;
    fetchVideos();
    return () => abortRef.current?.abort();
  }, [fetchVideos, loadKey, needsKey, apiKey]);

  if (needsKey && !apiKey) {
    return (
      <StatusPage
        headerText={headerText}
        message="This needs a YouTube API key."
        action={{title: 'Add API key', icon: keyFilled, onClick: () => navigate('/key')}}
      />
    );
  }
  if (state.status === 'loading') {
    return <StatusPage headerText={headerText} message="Loading videos" loading />;
  }
  if (state.status === 'error') {
    return (
      <StatusPage
        headerText={headerText}
        message={state.message}
        action={{title: 'Try again', onClick: fetchVideos}}
      />
    );
  }
  if (state.videos.length === 0) {
    return <StatusPage headerText={headerText} message="No videos found." />;
  }
  return <VideoRows headerText={headerText} videos={state.videos} />;
}

export function ResultsPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  return (
    <VideoListPage
      headerText="Results"
      loadKey={`search:${q}`}
      needsKey
      load={(key, signal) => searchVideos(q, key, signal)}
    />
  );
}

const TYPE_HEADER = {
  handle: 'Channel',
  channel: 'Channel',
  playlist: 'Playlist',
  search: 'Search',
  video: 'Video',
} as const;

export function SourcePage() {
  const {index} = useParams();
  const source = SAVED_SOURCES[Number(index)];
  const headerText = !source
    ? 'Channel'
    : source.title.split(/\s+/).length <= 2
      ? source.title
      : TYPE_HEADER[source.type];

  if (!source) {
    return <StatusPage headerText={headerText} message="That saved entry no longer exists." />;
  }

  return (
    <VideoListPage
      headerText={headerText}
      loadKey={`${source.type}:${source.id}`}
      needsKey={source.type !== 'video'}
      load={(key, signal) => loadSource(source, key, signal)}
    />
  );
}
