# Jukebox — antonocik

Static one-page 3D jukebox (three.js from `vendor/`), served with any static server.

## Run

```
python3 -m http.server 12000 --bind 0.0.0.0
```

## Layout

- `index.html` — shell: canvas stage + code-panel `aside`; importmap maps `three`.
- `scene.js` — the room: turntable, wall sleeves, city on the platter; raycast picking.
- `audio.js` — WebAudio synth per record (no sample files).
- `app.js` — playlist, transport, code pane, tooltip, keyboard (`space`, arrows, `f`), plus the last row that swaps the sleeve for the SoundCloud embed of the single track "Lirik Dikit Pose" (`SC_TRACK_URL` opens it in a tab on narrow screens).
- `share.jpg`, `icon-180.png`, `site.webmanifest` — social card (1200×630), touch icon, PWA manifest; `index.html` points at them with absolute `antonocik.github.io/jukebox` URLs.
- `tracks.js` / `art.js` — six records and the canvas-drawn cover art.

## Conventions

- Pointer → NDC conversion lives in `Room.ndcOf`; NDC y is +1 at the top (never invert it twice).
- All art and textures are drawn on canvases at runtime; only `three` is vendored.
