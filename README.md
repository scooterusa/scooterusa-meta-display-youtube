# YouTube for Meta Ray-Ban Display by scooterusa

This is a web app for the meta ray-ban display glasses that lets you search and watch YouTube 
on Meta Ray-Ban Display glasses. Pick a video from a list, play it full screen, and control it 
with play / pause / stop, skip back / forward, volume and a seek bar. Favorite videos and saved 
channels / playlists are supported.

**This project was written using Claude. This project is unofficial and not affiliated with YouTube, Google, Meta, or Ray-Ban**


# Using/Copying the Code

This code is free for use and can be forked. In return it is asked that you do not paywall the code.
Aldo make sure to place in your README that the original/project code came from my repo.


# Development Notice

The code for this project was generated using Claude Code and is still a work in progress. 
There are some more changes to come, however it is useable as it is.

# To Do List
The following is a list of things to do still on this project:
- Update default saved channels/sources on main screen for use with different custom channels/sources.




# Features

## Screens

- **Channels** – your saved channels, playlists, searches and videos (set in `src/savedSources.ts`)
- **Search** – type a search, pick from the results
- **Favorites** – videos you favorited (from the player) plus any listed in code
- **Settings** – API key, skip length (5 / 10 / 30 seconds), Closed Caption toggle (read notes at bottom)
- **Player** – full-screen video, seek bar, Play/Pause, Stop, Back, Forward, Volume down/up, Favorite



# How To Use/Deploy/Build

## API key (never stored in code)

Search, channels and playlists use the YouTube Data API v3. Videos saved as `type: 'video'` play without a key.

1. In Google Cloud Console, enable **YouTube Data API v3** and create an **API key**.
2. Restrict the key: *Application restrictions → Websites* → `https://<your-user>.github.io/*`,
   and *API restrictions → YouTube Data API v3*.
3. Give the key to the app one of two ways:
   - Add it to the URL once: `https://<your-user>.github.io/<repo>/?key=YOUR_KEY`
     (it is saved on the device and removed from the address bar), or
   - Settings → API key inside the app.

Quota: the default 10,000 units/day allows about 100 searches (100 units each); channel and playlist
lists cost about 1–2 units.

## Saving channels, playlists and favorites

Edit `src/savedSources.ts`. The comments at the top show exactly how to format each entry
(`handle`, `channel`, `playlist`, `search`, `video`) and where to add favorite videos.
Your personal YouTube subscriptions feed cannot be read without a Google sign-in, so list the
channels you follow there instead.

**The code on this repo will be updated to have custom saved sources. For now, a sample selection is present.**

## Deploy on GitHub Pages

1. Fork this project to a GitHub repo (branch `main`).
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. The included workflow builds and publishes on every push.
4. On the glasses, add the Pages URL as a web app (Meta AI app / QR code flow).

## Develop locally

```sh
npm install
npm run dev        # http://localhost:5173/?key=YOUR_KEY
npm run build
```

## Notes/Limitations
- Some videos block playback outside youtube.com; the player shows a message for those.
- The player uses YouTube's official embedded player, so ads and YouTube's terms apply.
- Closed Captions should be turned off by default. In some instances they might still show. If they do just go to settings, and toggle Closed Captions on and then back off. This should make it that closed captions are turned off next time you play a video.


