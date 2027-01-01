# Undertone

A listening room for this playlist's artists and albums, built with React 19.
The interface takes the colour of whatever record you are on.

## Run it

```bash
cd client && npm install && npm run dev      # demo data, saved in your browser
```

With MongoDB running on localhost:

```bash
npm install            # repo root: mongoose
npm run seed           # demo artists, only if the collection is empty
npm run api            # http://127.0.0.1:4000, uses database/queries
cd client && VITE_DATA_SOURCE=api npm run dev
```

`MONGODB_URI` overrides the default `mongodb://127.0.0.1:27017/playlist`.

## Design principles

| Principle | What it looks like |
| --- | --- |
| The record sets the room | One hue per record drives every colour, in light and dark. |
| Undo, don't ask | Deletes happen at once and commit when the Undo toast closes. A discarded form can be restored. |
| Say what you want | `⌘K` understands "retired jazz", "over 1m copies" or "1970s", and shows what it understood. Parsed locally, no AI. |
| Continuity | Sleeves morph between screens (`<ViewTransition>`); the player never leaves. |
| Any hand, any screen | Full keyboard control, swipe gestures on phones, reduced-motion, reduced-transparency and high-contrast support. |

Press `?` in the app for the keyboard shortcuts.

## What is generated

The schema stores no audio, track names or (usually) pictures, so:

- **Music** is composed in the browser with Web Audio from each track's name and the artist's genre. It is synth music, not recordings. The waveform is that song's real energy.
- **Track titles** are generated from `numberTracks` (up to 30).
- **Sleeves and portraits** are generated when `image` is empty. An image URL replaces them.
- **Demo artists** are fictional.

Likes, the queue and the theme are kept in the browser, not in MongoDB.

## Layout

```
client/src/
  components/  player, Now Playing, command bar, editor sheet
  views/       Home, Library, Artists, Artist, Album, Liked
  audio/       composer, synth engine, player state
  data/        repositories (browser or API), optimistic library store
  search/      plain-language query parser
server/        JSON API over database/queries
```

`cd client && npm test` runs the unit tests.

## Before putting this online

The API has no authentication and listens on localhost only. Upgrade Mongoose first:
the locked 5.11 release has published security advisories (`npm audit`).
