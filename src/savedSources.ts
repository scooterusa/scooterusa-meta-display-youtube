/**
 * ============================================================================
 *  SAVED SOURCES + FAVORITES  (edit this file to add YouTube content)
 * ============================================================================
 *
 *  These lists are plain data, safe to commit to GitHub. NEVER put an API key
 *  or token in this file. The key is supplied at runtime instead:
 *    - add  ?key=YOUR_YOUTUBE_API_KEY  to the app URL (it is saved on the
 *      device and removed from the address bar), or
 *    - Settings > API key inside the app.
 *
 *  ----------------------------------------------------------------------------
 *  WHERE TO SAVE A CHANNEL / PLAYLIST / SUBSCRIPTION  ->  SAVED_SOURCES below
 *  ----------------------------------------------------------------------------
 *  Each entry is one object: { type, id, title }
 *
 *    type: 'handle'   id: the channel @handle (easiest)      e.g. '@NASA'
 *    type: 'channel'  id: the channel ID, starts with "UC"   e.g. 'UCxxxxxxxxxxxxxxxxxxxxxx'
 *    type: 'playlist' id: the playlist ID, starts with "PL"  e.g. 'PLxxxxxxxxxxxxxxxxxxxxxxxx'
 *                          (the part after  list=  in a playlist URL)
 *    type: 'search'   id: a search phrase to run each time   e.g. 'lofi hip hop radio'
 *    type: 'video'    id: one video ID (the part after  v=  in a watch URL)
 *
 *    title: the name shown on the glasses (keep it short).
 *
 *  Example entries (copy a line, change the values, keep the trailing comma):
 *    { type: 'handle',   id: '@kurzgesagt',          title: 'Kurzgesagt' },
 *    { type: 'channel',  id: 'UCxxxxxxxxxxxxxxxxxxxxxx', title: 'My channel' },
 *    { type: 'playlist', id: 'PLxxxxxxxxxxxxxxxxxxxxxxxx', title: 'Workouts' },
 *    { type: 'search',   id: 'lofi hip hop radio',    title: 'Lofi' },
 *    { type: 'video',    id: 'dQw4w9WgXcQ',            title: 'One video' },
 *
 *  Note: this app cannot read your personal YouTube "Subscriptions" feed
 *  (that needs a Google sign-in). List the channels you follow here instead.
 *  Handles, channels, playlists and searches need the API key. Entries of
 *  type 'video' play without a key.
 */

export type SavedSource = {
  type: 'handle' | 'channel' | 'playlist' | 'search' | 'video';
  id: string;
  title: string;
};

// >>> ADD CHANNELS / PLAYLISTS / SUBSCRIPTIONS HERE <<<
export const SAVED_SOURCES: SavedSource[] = [
  {type: 'handle', id: '@NASA', title: 'NASA'},
  {type: 'handle', id: '@veritasium', title: 'Veritasium'},
  {type: 'handle', id: '@kurzgesagt', title: 'Kurzgesagt'},
];

/**
 * ----------------------------------------------------------------------------
 *  WHERE TO SAVE A FAVORITE VIDEO IN CODE  ->  FAVORITE_VIDEOS below
 * ----------------------------------------------------------------------------
 *  Each entry: { id, title, channel }
 *    id:      the video ID (the part after  v=  in a watch URL)
 *    title:   name shown in the list
 *    channel: channel name shown under the title (use '' if unknown)
 *
 *  Example:  { id: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', channel: 'Rick Astley' },
 *
 *  You can also favorite any video from the player (Favorite button). Those
 *  are stored on the device and can be removed in the app; entries listed
 *  here are permanent and can only be removed by editing this file.
 */
export type FavoriteVideo = {id: string; title: string; channel: string};

// >>> ADD FAVORITE VIDEOS HERE <<<
export const FAVORITE_VIDEOS: FavoriteVideo[] = [];
