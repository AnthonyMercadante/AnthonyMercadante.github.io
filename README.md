# Anthony Mercadante - Portfolio

This is the source for [Anthony Mercadante's portfolio](https://AnthonyMercadante.github.io/), a personal-brand site for software engineering, applied AI, XR development, and the work built along the way.

The site is designed as a small, narrative portfolio rather than a conventional project index. It brings together current work, professional experience, technical skills, and a long-form archive of the experiences that led back to software.

## What is here

- **Personal-brand hub** — The landing page introduces the site and points into the main portfolio sections.
- **Work and experience** — Background, professional roles, and work across AI, XR, full-stack engineering, and automation.
- **Projects** — Featured repositories and project collections covering applied AI, bots, React applications, XR simulations, games, and creative tools.
- **Skills and stack** — Languages, frameworks, AI tooling, cloud, frontend, and XR technologies.
- **Life archive** — The [`/story`](https://AnthonyMercadante.github.io/story) route tells the origin story through 11 chapters spanning 2009 onward, with 34 recovered photographs, 11 surviving tracks, and selected video clips.

The portfolio features [Nova](https://anthonymercadante.github.io/Nova), an AI lead intelligence and meeting automation platform, first on the work overview and in the project listing. Its case study covers lead qualification, real-time voice, business tools, and cloud infrastructure. All claims are based on the sanitized Nova-Portfolio `README.md`, `ARCHITECTURE.md`, and `docs/DEMO.md`; no private development source or client materials are included. Shared copy and media configuration live in `src/data/nova.ts`.

[TikRune](https://www.raethexntechnologies.com/research/tikrune), scenario-led investment research in private development at Raethexn Technologies, remains the currently-building feature. It follows developments in the world to the businesses they would change, the companies exposed, and the evidence for and against a thesis. Shared positioning lives in `src/data/tikRune.ts`.

[OpenMemory](https://github.com/Raethexn-Technologies/OpenMemory), the studio's earlier project, brings AI history across providers into a user-controlled memory layer. Its [case study](https://anthonymercadante.github.io/OpenMemory) follows local conversation imports, evidence and provenance, and the separate live-memory and research layers: MCP, retrieval, Physarum-inspired graph dynamics, and ICP ownership experiments. Implemented functionality is distinguished from the roadmap; the illustrative evidence trail uses entirely synthetic content.

The case study is based on the pushed OpenMemory implementation at [`6094a61`](https://github.com/Raethexn-Technologies/OpenMemory/tree/6094a61b4fc29fdc1bd7ad75c0238b8f91988943), reviewed September 23, 2026. Shared positioning and pinned source references live in `src/data/openMemory.ts`.

## Interactive demos

Five case studies include a demo. `src/data/demos.ts` lists each one with its link and a status label: interactive, simulated, prerecorded, or unavailable. `src/components/Demo.tsx` supplies the label, the disclosure line, and the loading and error messages.

| Page | Status | What it uses |
| --- | --- | --- |
| `/Nova#nova-demo` | Simulated | A scripted meeting in `src/data/novaReplay.ts`, with invented people and records |
| `/TikRune#tikrune-demo` | Simulated | An invented cocoa scenario in `src/data/cocoaScenario.ts` |
| `/CloudShift#cloudshift-demo` | Prerecorded | CloudShift output for synthetic samples, in `src/data/cloudShiftBundle.json` |
| `/AircraftIdentifierAI#aircraft-demo` | Prerecorded | Runs of the 2024 matcher and the current archive pipeline on an invented archive, in `src/data/aircraftRuns.json` |
| `/ProteinViewer#protein-demo` | Interactive | PDB entry [1UBQ](https://www.rcsb.org/structure/1UBQ), unmodified, in `public/projects/protein/` |

The demos need no account, key, or server, and they contact no outside service. Three.js and the protein file load only after a visitor opens the viewer. If WebGL or the file is unavailable, the page shows a still picture.

To refresh the CloudShift data, run `node scripts/trim-cloudshift-bundle.mjs <path to demo-bundle.json>`. The script stops if any sample is not marked synthetic.

To refresh the aircraft data and its review page in `public/demos/aircraft/`, run `scripts/record-aircraft-demo.py` as described at the top of that file. It draws its own invented archive and reads no museum files. The review page opens on GitHub Pages and with `npm start`, but `serve -s` sends its address to the portfolio instead.

PDB data files are available under CC0 1.0. The page credits the authors of the structure.

## Adding Nova demo assets

Below the simulated replay, the `/Nova` page shows an intentional recording-pending panel and three labelled capture slots, without media requests or inactive controls. To replace them:

1. Record the sanitized, synthetic-data walkthrough described in Nova-Portfolio's `docs/DEMO.md`. Distinguish offline tool replay from live meeting voice.
2. In `src/data/nova.ts`, set `novaMedia.demoVideo` to `{ embedUrl: 'https://www.youtube.com/embed/VIDEO_ID', title: 'Nova — lead intelligence and meeting automation' }`. Add an optional local `poster` URL. The existing player loads only after a click and uses YouTube's privacy-enhanced domain. Include accurate captions in the uploaded video.
3. Put reviewed screenshots in `public/projects/nova/`, then add `{ src: '/projects/nova/lead-detail.webp', alt: 'Describe the visible screen and relevant evidence', caption: 'Lead qualification and evidence' }` entries to `novaMedia.screenshots`. Suggested captures are lead detail, the opportunity pipeline, and the progress board. Each image links to its full-size version.

Use synthetic records only; exclude client data, tokens, private prompts, and internal identifiers. Leave `demoVideo: null` and `screenshots: []` until the real assets exist. No screenshot directory or dummy files are needed in advance.

Nova follows the existing case-study metadata pattern: React updates the document title, description, and Open Graph fields on navigation and restores the default metadata when leaving. Social crawlers that do not execute JavaScript will still see the site's default HTML metadata; route-specific static social previews would require prerendering.

## Technology

- React 18 and TypeScript
- React Router for client-side routes
- Tailwind CSS and Material UI for the visual system
- Framer Motion for page transitions and interaction
- GitHub Pages for deployment

The story archive keeps its media in `public/story/` and references those assets by URL so large photos, audio files, and video clips do not get bundled into the JavaScript application.

## Run locally

```bash
git clone https://github.com/AnthonyMercadante/AnthonyMercadante.github.io.git
cd AnthonyMercadante.github.io
npm install --legacy-peer-deps
npm start
```

The development server runs at [http://localhost:3000](http://localhost:3000).

The `--legacy-peer-deps` flag is required because one existing dependency declares an older React peer range.

## Build and deploy

Create a production build with:

```bash
npm run build
```

Run the tests once with `CI=true npm test`.

The project is configured for GitHub Pages. The package scripts also include:

```bash
npm run deploy
```

This builds the site and publishes the `build/` directory to the `gh-pages` branch.

## Project structure

```text
src/
  components/       Shared visual and interaction components
  pages/            Portfolio sections and project pages
  assets/           Images used by the application bundle
  App.tsx           Router and application shell
public/story/       Optimized photos, audio, and video for the life archive
```

The archive's chapters, captions, track catalogue, and metadata live in [`src/pages/Story/storyData.ts`](src/pages/Story/storyData.ts).

## License and contributions

This repository is the source for a personal portfolio. You are welcome to explore the code, but please open an issue before proposing changes or reusing the site's content and media.
