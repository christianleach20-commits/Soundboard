# 🎵 Meme Soundboard

A meme soundboard in the browser. All 31 built-in sounds (air horn, sad trombone, boom, bruh, bonk, fart, and more) are synthesized live with the Web Audio API, so there are no audio files to download.

## Features

- **31 synthesized sounds** in 5 categories: Reactions, Fails, Wins, Effects, Chaos
- **Add your own clips**: upload any audio file (up to 5 MB). Clips are saved in your browser (IndexedDB) and are never uploaded anywhere.
- **Keyboard shortcuts**: `1`–`0`, `Q`–`P`, `A`–`L`, `Z`–`M` play the sounds shown; `Space`/`Esc` stops everything; `Enter` plays a random one
- **Favorites**, search, category tabs, a master volume control, and Stop all
- Responsive layout for phones

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run lint
```

## Deploy

`.github/workflows/deploy.yml` builds the app and publishes `dist/` to GitHub Pages on every push to the default branch. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.
