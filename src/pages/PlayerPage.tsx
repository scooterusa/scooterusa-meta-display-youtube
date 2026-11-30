import {useEffect, useRef, useState} from 'react';
import {
  Button,
  ButtonRail,
  Page,
  Scrubber,
  TextStyle,
  TextView,
  Toast,
} from '@wearables-ui-toolkit/mrbd';
import {useParams} from 'react-router-dom';
import heartFilled from '@wearables-ui-toolkit/icons/svg/heart__filled.svg';
import mediaBackwardFilled from '@wearables-ui-toolkit/icons/svg/mediabackward__filled.svg';
import mediaForwardFilled from '@wearables-ui-toolkit/icons/svg/mediaforward__filled.svg';
import mediaPauseFilled from '@wearables-ui-toolkit/icons/svg/mediapause__filled.svg';
import mediaPlayFilled from '@wearables-ui-toolkit/icons/svg/mediaplay__filled.svg';
import mediaStopFilled from '@wearables-ui-toolkit/icons/svg/mediastop__filled.svg';
import speakerHiFilled from '@wearables-ui-toolkit/icons/svg/speakerhi__filled.svg';
import speakerLowFilled from '@wearables-ui-toolkit/icons/svg/speakerlow__filled.svg';
import {useStore} from '../store';
import {loadYouTubeApi, playerErrorMessage, type YTPlayer} from '../youtube';

const VOLUME_STEP = 10;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export default function PlayerPage() {
  const {id = ''} = useParams();
  const {
    lookup,
    isFavorite,
    isCodeFavorite,
    toggleFavorite,
    seekStep,
    volume,
    setVolume,
    captions,
  } = useStore();
  const meta = lookup(id) ?? {id, title: 'YouTube video', channel: ''};

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const captionsRef = useRef(captions);
  captionsRef.current = captions;

  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Create the YouTube player for this video; destroy it when leaving the route.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let captionsApplied = false;
    let player: YTPlayer | null = null;

    // Force captions on or off to match Settings, even if the viewer's YouTube account has them on.
    const applyCaptions = (p: YTPlayer) => {
      try {
        if (captionsRef.current) p.loadModule('captions');
        else p.unloadModule('captions');
      } catch {
        // Some videos have no caption module; nothing to do.
      }
    };
    const mount = document.createElement('div');
    host.appendChild(mount);
    setError(null);
    setPlaying(false);
    setTime(0);
    setDuration(0);

    loadYouTubeApi()
      .then(YT => {
        if (cancelled) return;
        player = new YT.Player(mount, {
          videoId: id,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            // Captions follow the Settings toggle (off by default); 0 = YouTube's default behavior.
            cc_load_policy: captionsRef.current ? 1 : 0,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled || !player) return;
              playerRef.current = player;
              player.getIframe().tabIndex = -1;
              player.setVolume(volumeRef.current);
              applyCaptions(player);
              setDuration(player.getDuration());
              player.playVideo();
            },
            onStateChange: event => {
              if (cancelled) return;
              // 1 = playing, 3 = buffering (about to play).
              setPlaying(event.data === 1 || event.data === 3);
              const p = playerRef.current;
              if (p) {
                setDuration(p.getDuration());
                setTime(p.getCurrentTime());
                if (event.data === 1 && !captionsApplied) {
                  captionsApplied = true;
                  applyCaptions(p);
                }
              }
            },
            onError: event => {
              if (!cancelled) setError(playerErrorMessage(event.data));
            },
          },
        });
      })
      .catch(err => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Player failed to load.');
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // Player may already be gone.
      }
      host.replaceChildren();
    };
  }, [id]);

  // Poll the playback position only while the video is playing.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      setTime(p.getCurrentTime());
      setDuration(p.getDuration());
    }, 500);
    return () => window.clearInterval(timer);
  }, [playing]);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (playing) p.pauseVideo();
    else p.playVideo();
  };

  const syncPosition = (p: YTPlayer) => {
    setTime(p.getCurrentTime());
    setDuration(p.getDuration());
  };

  const stop = () => {
    const p = playerRef.current;
    if (!p) return;
    p.pauseVideo();
    p.seekTo(0, true);
    syncPosition(p);
  };

  const seekBy = (delta: number) => {
    const p = playerRef.current;
    if (!p) return;
    const total = p.getDuration();
    const next = clamp(p.getCurrentTime() + delta, 0, total > 0 ? total : Infinity);
    p.seekTo(next, true);
    setTime(next);
  };

  const seekToPercent = (percentValue: number) => {
    const p = playerRef.current;
    if (!p) return;
    const total = p.getDuration() || duration;
    const next = clamp((percentValue / 100) * total, 0, total);
    p.seekTo(next, true);
    setTime(next);
  };

  const skipBack = () => seekBy(-seekStep);
  const skipForward = () => seekBy(seekStep);

  const changeVolume = (delta: number) => {
    const next = clamp(volume + delta, 0, 100);
    setVolume(next);
    playerRef.current?.setVolume(next);
    Toast.show(`Volume ${next}%`);
  };

  const favorite = isFavorite(id);
  const lockedFavorite = isCodeFavorite(id);
  const percent = duration > 0 ? clamp((time / duration) * 100, 0, 100) : 0;

  return (
    <Page headerText="Now playing" showHeader={false} enableSystemBarInset={false}>
      <div className="player-shell">
        <div className="player-stage">
          <div ref={hostRef} className="player-host" />
          {error && (
            <div className="player-error">
              <TextView as="p" textStyle={TextStyle.BODY2}>
                {error}
              </TextView>
            </div>
          )}
        </div>
        <div className="player-dock">
          <Scrubber
            value={percent}
            durationSeconds={duration}
            aria-label={`Seek ${meta.title}`}
            onValueChange={value => setTime((value / 100) * duration)}
            onValueChanged={seekToPercent}
          />
          <ButtonRail>
            <Button
              title={playing ? 'Pause' : 'Play'}
              icon={playing ? mediaPauseFilled : mediaPlayFilled}
              onClick={togglePlay}
            />
            <Button title="Stop" icon={mediaStopFilled} onClick={stop} />
            <Button
              title={`Back ${seekStep}s`}
              icon={mediaBackwardFilled}
              onClick={skipBack}
            />
            <Button
              title={`Forward ${seekStep}s`}
              icon={mediaForwardFilled}
              onClick={skipForward}
            />
            <Button
              title="Volume down"
              icon={speakerLowFilled}
              onClick={() => changeVolume(-VOLUME_STEP)}
            />
            <Button
              title="Volume up"
              icon={speakerHiFilled}
              onClick={() => changeVolume(VOLUME_STEP)}
            />
            <Button
              title={lockedFavorite ? 'Saved in code' : favorite ? 'Unfavorite' : 'Favorite'}
              icon={heartFilled}
              disabled={lockedFavorite}
              onClick={() => {
                const added = toggleFavorite(meta);
                Toast.show(added ? 'Added to favorites' : 'Removed from favorites');
              }}
            />
          </ButtonRail>
        </div>
      </div>
    </Page>
  );
}
