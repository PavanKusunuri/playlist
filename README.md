# Undertone

**A listening room that takes the colour of the record you're playing.**

Undertone is a React 19 music player and library on top of this project's
MongoDB artist and album models.

[![Live demo](https://img.shields.io/badge/live_demo-open-ff9fd6)](https://pavankusunuri.github.io/playlist/)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff)
![Node 22.12+](https://img.shields.io/badge/Node-22.12%2B-5fa04e)
![License ISC](https://img.shields.io/badge/license-ISC-blue)

### [▶ Open the live demo](https://pavankusunuri.github.io/playlist/)

Turn your sound on and press Play. The demo has no server: whatever you change
is saved in your own browser.

![Home screen with the latest record in a spotlight and mood mixes below](docs/screenshots/home.webp)

## Contents

- [A one-minute tour](#a-one-minute-tour)
- [Screens](#screens)
- [Search in plain words](#search-in-plain-words)
- [Keyboard and gestures](#keyboard-and-gestures)
- [Run it locally](#run-it-locally)
- [API](#api)
- [Data model](#data-model)
- [How it works](#how-it-works)
- [Design principles](#design-principles)
- [Quality](#quality)
- [Deployment](#deployment)
- [What is generated](#what-is-generated)
- [Before using it for real](#before-using-it-for-real)

## A one-minute tour

1. Press **Play** on the latest record. The whole room takes its colour.
2. Click **View record**. The sleeve glides into place.
3. **Drag the vinyl** to scrub through the song.
4. Press **F** for Now Playing, then drag tracks to reorder the queue.
5. Press **⌘K** (or **Ctrl+K**) and type `retired jazz`.
6. Open an artist and press **Delete**. No "are you sure?", just **Undo**.

## Screens

| A record | Now Playing |
| :---: | :---: |
| ![Record page with sleeve, vinyl and track list with waveforms](docs/screenshots/record.webp) | ![Now Playing with a spectrum ring and the queue](docs/screenshots/now-playing.webp) |
| **Library** | **Search and commands** |
| ![Grid of record sleeves with genre filters and sorting](docs/screenshots/library.webp) | ![Command bar showing how "retired jazz" was understood](docs/screenshots/search.webp) |

**Artist page, light theme**

![Artist page with statistics and records in the light theme](docs/screenshots/artist-light.webp)

**On a phone**

<p>
  <img src="docs/screenshots/phone-home.webp" width="32%" alt="Home on a phone" />
  <img src="docs/screenshots/phone-now.webp" width="32%" alt="Now Playing on a phone" />
  <img src="docs/screenshots/phone-library.webp" width="32%" alt="Library on a phone" />
</p>

## Search in plain words

The command bar turns ordinary phrases into filters and shows what it
understood. It is a small parser that runs in your browser, not an AI model.

| Type | Meaning |
| --- | --- |
| `retired jazz` | Jazz artists who have retired |
| `active synthwave` | Synthwave artists still working |
| `over 1m copies` | Records that sold more than a million |
| `under 100k` | Records that sold fewer than 100,000 |
| `1970s`, `90s` | Records from a decade |
| `before 1984`, `after 2024`, `since 2025`, `in 2026` | Records by release year |

Anything else is matched against artist names, record titles and track titles.
Filters and text can be combined.

## Keyboard and gestures

| Key | Action |
| --- | --- |
| `⌘K` / `Ctrl+K`, or `/` | Search and commands |
| `Space` | Play or pause |
| `←` `→` | Seek 5 seconds |
| `Shift` + `←` `→` | Previous or next track |
| `M` | Mute |
| `L` | Like the current track |
| `F` | Open or close Now Playing |
| `T` | Change theme (system, light, dark) |
| `⌘Z` / `Ctrl+Z` | Undo a delete |
| `Alt` + `↑` `↓` | Move the focused queue item |
| `?` | Show this list in the app |

On a touch screen, swipe the mini player left or right to skip and up to open
it. Swipe down on Now Playing's artwork to close it.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

### Demo data, no database

```bash
git clone https://github.com/PavanKusunuri/playlist.git
cd playlist/client
npm ci
npm run dev
```

### With MongoDB

Start MongoDB on localhost, for example with Docker:

```bash
docker run -d -p 127.0.0.1:27017:27017 mongo:6
```

Then, from the repository root:

```bash
npm ci                 # Mongoose, for the API
npm run seed           # adds demo artists, only if the collection is empty
npm run api            # http://127.0.0.1:4000/api/artists
```

And in a second terminal:

```bash
cd client
npm ci
VITE_DATA_SOURCE=api npm run dev
```

| Variable | Used by | Default |
| --- | --- | --- |
| `MONGODB_URI` | API and seed script | `mongodb://127.0.0.1:27017/playlist` |
| `PORT` | API (the dev server proxies to 4000) | `4000` |
| `VITE_DATA_SOURCE` | Client: set to `api` to use MongoDB | browser storage |

## API

A small Node HTTP server over the functions in `database/queries`.

| Method | Path | Does | Success |
| --- | --- | --- | --- |
| `GET` | `/api/artists` | List artists, newest first | `200` |
| `POST` | `/api/artists` | Create an artist | `201` |
| `GET` | `/api/artists/:id` | Fetch one | `200` |
| `PUT` | `/api/artists/:id` | Update the fields you send | `200` |
| `DELETE` | `/api/artists/:id` | Delete | `204` |

```bash
curl -X POST http://127.0.0.1:4000/api/artists \
  -H 'Content-Type: application/json' \
  -d '{"name":"New Artist","genre":"Jazz","albums":[{"title":"Demo","numberTracks":8}]}'
```

`name` is required when creating and updating. Errors come back as
`{"error": "..."}` with `400` (bad input), `404` (no such artist), `413` (body
over 1 MB) or `415` (not JSON).

## Data model

An artist document holds its albums.

| Artist field | Type | | Album field | Type |
| --- | --- | --- | --- | --- |
| `name` | String | | `title` | String |
| `age` | Number | | `date` | Date |
| `yearsActive` | Number | | `copiesSold` | Number |
| `genre` | String | | `numberTracks` | Number |
| `labelName` | String | | `revenue` | Number |
| `netWorth` | Number | | `image` | String |
| `website` | String | | | |
| `image` | String | | | |
| `retired` | Boolean | | | |
| `albums` | [Album] | | | |

## How it works

```mermaid
flowchart LR
  subgraph Client["React client"]
    UI["Screens and player"] --> Store["Library store"]
    UI --> Synth["Web Audio synth"]
    Store --> Repo{"Repository"}
  end
  Repo -->|"default"| Local[("Browser storage")]
  Repo -->|"VITE_DATA_SOURCE=api"| API["server/ JSON API"]
  API --> Queries["database/queries"]
  Queries --> Mongo[("MongoDB")]
```

Both repositories offer the same five operations (list, find, create, edit,
remove), so the screens don't know which one they are using.

```
client/src/
  views/        Home, Library, Artists, Artist, Album, Liked
  components/   player, Now Playing, command bar, artist editor, chart
  audio/        composer, synth engine, player state, track list
  data/         repositories, optimistic library store, preferences, seed
  search/       plain-language query parser
  art/          generated sleeves and portraits
  lib/          router, store, formatting
  styles/       colour tokens and layouts
client/test/    unit tests
database/       Mongoose schemas and queries
server/         JSON API and seed script
scripts/        GitHub Pages deploy
```

The only runtime libraries in the client are React, React DOM and three
bundled fonts. Routing, state, animation and audio use the platform.

## Design principles

| Principle | What it looks like |
| --- | --- |
| **The record sets the room** | One hue per record drives every colour, in light and dark. |
| **Undo, don't ask** | Deletes happen at once and are committed when the Undo message closes. A discarded form can be restored. |
| **Say what you want** | Search understands phrases, and shows its reading of them. |
| **Continuity** | Sleeves move between screens with React's `<ViewTransition>`, and the player never leaves. |
| **Any hand, any screen** | Keyboard, mouse and touch are all first-class, from phone to desktop. |

## Quality

```bash
cd client && npm test
```

The unit tests cover search parsing, optimistic delete and rollback, the
repositories, form validation, the composer, the queue and routing.

**Accessibility.** Native dialogs and inputs, visible focus, screen-reader
announcements, and support for reduced motion, reduced transparency and higher
contrast. An axe-core audit (WCAG 2.2 A and AA rules) of each screen in light,
dark and phone layouts reported no violations when this was written. It is not
part of the test suite, and an automated audit does not replace testing with
real assistive technology.

**Browsers.** Built for current browsers, and so far tested only in Chromium.
Where view transitions or scroll-driven animation are missing, the app works
without them.

## Deployment

The live demo is served by GitHub Pages from the `gh-pages` branch, which holds
only the built files.

- **Automatic:** once the workflow in `.github/workflows/deploy.yml` is on
  `master`, each push there runs the tests, builds and publishes.
- **By hand:** `cd client && npm ci`, then `npm run deploy` from the repository
  root.

If the site is not showing, check **Settings → Pages**: the source should be
*Deploy from a branch*, `gh-pages`, `/ (root)`.

## What is generated

The schema stores no audio or track names, and pictures are optional, so:

- **Music** is synthesised in your browser from each track's name and the
  artist's genre. These are not recordings. Each waveform shows that song's own
  energy.
- **Track titles** are generated from `numberTracks` (up to 30).
- **Sleeves and portraits** are generated when `image` is empty. An image URL
  replaces them.
- **Demo artists and records** are fictional.

Likes, the queue and the theme stay in the browser, even when artists come from
MongoDB.

## Before using it for real

- The API has **no authentication** and listens on localhost only.
- The locked Mongoose 5.11 release has published security advisories. Run
  `npm audit` and upgrade before exposing the API.

## License

ISC, as declared in `package.json`.
