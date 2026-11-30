import {
  InputTextView,
  ListItem,
  ScrollView,
  SubNavigationPager,
  TextColor,
  TextStyle,
  TextView,
  VerticalList,
} from '@wearables-ui-toolkit/mrbd';
import {useNavigate} from 'react-router-dom';
import circleSearchFilled from '@wearables-ui-toolkit/icons/svg/circlesearch__filled.svg';
import heartFilled from '@wearables-ui-toolkit/icons/svg/heart__filled.svg';
import mediaPlayerStackFilled from '@wearables-ui-toolkit/icons/svg/mediaplayerstack__filled.svg';
import mediaPlayFilled from '@wearables-ui-toolkit/icons/svg/mediaplay__filled.svg';
import sliders2HorizontalFilled from '@wearables-ui-toolkit/icons/svg/sliders2horizontal__filled.svg';
import keyFilled from '@wearables-ui-toolkit/icons/svg/key__filled.svg';
import trashFilled from '@wearables-ui-toolkit/icons/svg/trash__filled.svg';
import {SAVED_SOURCES, type SavedSource} from '../savedSources';
import {useStore} from '../store';

const TABS = [
  {label: 'Channels', icon: mediaPlayerStackFilled},
  {label: 'Search', icon: circleSearchFilled},
  {label: 'Favorites', icon: heartFilled},
  {label: 'Settings', icon: sliders2HorizontalFilled},
];

const SOURCE_LABEL: Record<SavedSource['type'], string> = {
  handle: 'Channel',
  channel: 'Channel',
  playlist: 'Playlist',
  search: 'Search',
  video: 'Video',
};

function SearchTab() {
  const navigate = useNavigate();
  const {apiKey, query, setQuery} = useStore();

  return (
    <ScrollView insetForHeader ariaLabel="Search YouTube">
      <div className="content-inset">
        <InputTextView
          text={query}
          hint="Search YouTube"
          actionLabel="Search"
          onTextChange={setQuery}
          onSend={submitted => {
            const q = submitted.trim();
            if (q) navigate(`/results?q=${encodeURIComponent(q)}`);
          }}
          inputProps={{'aria-label': 'Search YouTube'}}
        />
        {!apiKey && (
          <TextView as="p" textStyle={TextStyle.BODY2} textColor={TextColor.SECONDARY}>
            Search needs a YouTube API key. Add it in Settings.
          </TextView>
        )}
      </div>
    </ScrollView>
  );
}

function FavoritesTab() {
  const navigate = useNavigate();
  const {favorites} = useStore();

  if (favorites.length === 0) {
    return (
      <ScrollView insetForHeader ariaLabel="Favorites" tabIndex={0}>
        <div className="content-inset">
          <TextView as="p" textStyle={TextStyle.BODY2}>
            No favorites yet. Open a video and choose Favorite.
          </TextView>
        </div>
      </ScrollView>
    );
  }

  return (
    <VerticalList insetForHeader ariaLabel="Favorite videos">
      {favorites.map(video => (
        <ListItem
          key={video.id}
          title={video.title}
          subtitle={video.channel || undefined}
          icon={heartFilled}
          onClick={() => navigate(`/play/${video.id}`)}
        />
      ))}
    </VerticalList>
  );
}

function ChannelsTab() {
  const navigate = useNavigate();
  const {remember} = useStore();

  if (SAVED_SOURCES.length === 0) {
    return (
      <ScrollView insetForHeader ariaLabel="Saved channels" tabIndex={0}>
        <div className="content-inset">
          <TextView as="p" textStyle={TextStyle.BODY2}>
            Nothing saved. Add channels and playlists in src/savedSources.ts.
          </TextView>
        </div>
      </ScrollView>
    );
  }

  return (
    <VerticalList insetForHeader ariaLabel="Saved channels and playlists">
      {SAVED_SOURCES.map((source, index) => (
        <ListItem
          key={`${source.type}:${source.id}`}
          title={source.title}
          subtitle={SOURCE_LABEL[source.type]}
          icon={source.type === 'video' ? mediaPlayFilled : mediaPlayerStackFilled}
          onClick={() => {
            if (source.type === 'video') {
              remember([{id: source.id, title: source.title, channel: ''}]);
              navigate(`/play/${source.id}`);
            } else {
              navigate(`/source/${index}`);
            }
          }}
        />
      ))}
    </VerticalList>
  );
}

function SettingsTab() {
  const navigate = useNavigate();
  const {apiKey, setApiKey, seekStep, setSeekStep, captions, setCaptions} = useStore();

  return (
    <VerticalList insetForHeader ariaLabel="Settings">
      <ListItem
        title="API key"
        subtitle={apiKey ? 'Saved on this device' : 'Not set'}
        icon={keyFilled}
        onClick={() => navigate('/key')}
      />
      <ListItem
        title="Clear API key"
        icon={trashFilled}
        disabled={!apiKey}
        onClick={() => setApiKey('')}
      />
      <ListItem
        title="Closed captions"
        subtitle="Applies to the next video"
        showSwitch
        checked={captions}
        onCheckedChange={next => setCaptions(next)}
      />
      {[5, 10, 30].map(seconds => (
        <ListItem
          key={seconds}
          title={`Skip ${seconds} seconds`}
          showRadioButton
          checked={seekStep === seconds}
          onCheckedChange={() => setSeekStep(seconds)}
        />
      ))}
    </VerticalList>
  );
}

export default function HomePage() {
  const {tabIndex, setTabIndex} = useStore();

  return (
    <SubNavigationPager
      items={TABS}
      currentPageIndex={tabIndex}
      onPageChange={setTabIndex}
      ariaLabel="YouTube">
      <ChannelsTab />
      <SearchTab />
      <FavoritesTab />
      <SettingsTab />
    </SubNavigationPager>
  );
}
