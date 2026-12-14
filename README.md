# Spencer’s house

**[spencerrjenkins.github.io](https://spencerrjenkins.github.io/)** is my personal site, built as a 16-bit house you can walk around. Sit down at the computer and my code opens. Play the piano, look over the model railway, or go and say hello to the cats.

[![Check and deploy](https://github.com/spencerrjenkins/spencerrjenkins.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/spencerrjenkins/spencerrjenkins.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

![The whole house from above: study, music room, kitchen lab, living room and train room](docs/house.png)

| At the computer | After dark |
|---|---|
| ![The character sitting at a desk with the Code page open](docs/code.png) | ![The living room at night, lit by lamps and the fire](docs/night.png) |

## Looking around

| Do this | To |
|---|---|
| Click or tap anywhere | Walk there |
| Click something with an arrow over it, or use the buttons | Go to it and open its page |
| Arrow keys or WASD | Walk |
| E | Use whatever is nearest |
| Esc, or the Back button | Leave a page |

Most of the furniture does something. The light follows the time of day in San Francisco, unless you take a nap.

If you would rather just read, **Plain page** shows everything as an ordinary document. Visitors without JavaScript or WebGL get that version automatically, and so do search engines. Every page has its own address, such as [`/#transit`](https://spencerrjenkins.github.io/#transit).

## How it works

```mermaid
flowchart LR
  content[src/content] --> pages[src/site] -->|build time| html[index.html]
  plan[src/world] --> art[tools/art] -->|npm run art| png[src/assets]
  plan --> game[src/game]
  png --> game
  game <--> ui[src/ui]
  html --> ui
```

- **One copy of the content.** Pages are rendered to static HTML at build time. The game moves a page’s section into a window when you reach its station, so nothing is duplicated in JavaScript.
- **One floor plan.** [`src/world/plan.ts`](src/world/plan.ts) is an ASCII drawing of the house. The game reads it for collisions and pathfinding, and the art build reads it to paint walls and floors.
- **Art from code.** Every sprite is drawn by the scripts in [`tools/art`](tools/art), from a shared palette. CI checks that the committed images match.
- **Sound from code.** The music, the piano and the meow are all synthesized with Web Audio.

| Folder | Contents |
|---|---|
| `src/content` | Everything the site says |
| `src/site` | HTML templates for the pages |
| `src/world` | Floor plan, furniture, stations and pathfinding |
| `src/game` | Character, cats, camera, lighting and trains |
| `src/ui` | Windows, message box, piano and buttons |
| `src/audio` | Synthesizer, songs and sound effects |
| `tools` | Art build and photo importer |

### Why KAPLAY

I wanted an engine to handle sprites, animation and the camera, without making visitors download a large one. These are minimal apps bundled and minified with esbuild, in December 2026:

| Library | Version | Gzipped |
|---|---|---|
| **[KAPLAY](https://kaplayjs.com/)** | 3001.0.19 | **69 KB** |
| LittleJS | 1.31.4 | 143 KB |
| Excalibur | 1.0.1 | 152 KB |
| PixiJS (renderer only) | 8.23.0 | 174 KB |
| melonJS | 20.19.0 | 322 KB |
| Phaser | 4.3.0 | 427 KB |

Pages, buttons and messages are ordinary HTML, which keeps text sharp, selectable and readable by screen readers.

## Running it

You need Node 24 or newer.

```sh
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build into `dist` |
| `npm run check` | Lint, type-check, check the art and run unit tests |
| `npm run test:e2e` | Walk around in a real browser (first run `npx playwright install chromium`) |
| `npm run art` | Redraw the images after changing `tools/art` or `src/world` |
| `npm run photos -- <files>` | Add cat photos, with location data removed |

Every push to `main` is checked, built and deployed to GitHub Pages.

## Changing things

- **A project:** add it to a list in [`src/content/projects.ts`](src/content/projects.ts).
- **Cat photos:** run `npm run photos -- ~/Desktop/nap-time.heic`. File names become captions, and the first photo replaces the pixel portraits.
- **Music:** put a file in `public/music` and list it in [`src/content/music.ts`](src/content/music.ts).
- **Furniture:** move it in [`src/world/furniture.ts`](src/world/furniture.ts), then run `npm run art`. The tests will tell you if you have blocked a doorway.
- **A station:** name it in [`src/content/stations.ts`](src/content/stations.ts), place it in [`src/world/spots.ts`](src/world/spots.ts), and write its page in [`src/site/pages.ts`](src/site/pages.ts).

## License

The code and artwork are [MIT licensed](LICENSE). The words about me, and the project screenshots, are not for reuse. The fonts are [Jersey 15](https://fonts.google.com/specimen/Jersey+15) and [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/), both under the SIL Open Font License.
