<p align="center">
  <img src="public/favicon.svg" alt="TypingBull logo" width="96" height="96" />
</p>

<h1 align="center">TypingBull</h1>

<p align="center">
  <strong>Free, gamified touch-typing for kids, students and adults.</strong><br />
  Structured lessons, a WPM typing test, arcade games, live multiplayer races, a classroom mode for teachers and an AI tutor, in 9 languages.
</p>

<p align="center">
  <a href="https://typingbull.com"><strong>typingbull.com</strong></a> ·
  <a href="https://typingbull.com/learn/">Learn</a> ·
  <a href="https://typingbull.com/typing-test/">Typing Test</a> ·
  <a href="https://typingbull.com/play/">Games</a> ·
  <a href="https://typingbull.com/classroom/">Classroom</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Cloudflare-Pages_%26_Durable_Objects-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare" />
  <img src="https://img.shields.io/badge/i18n-9_languages-blue" alt="9 languages" />
</p>

---

## Contents

- [Why TypingBull](#why-typingbull)
- [Features](#features)
- [Languages](#languages)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Testing](#testing)
- [Architecture](#architecture)
- [SEO and pre-rendering](#seo-and-pre-rendering)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Why TypingBull

- **Free, no sign-up.** Progress is saved in the browser. A progress code lets you move it to another device.
- **Learn, then prove it.** Guided lessons build the habit; the typing test and games measure it.
- **Made for classrooms.** Teachers start a room with a 6-character code. Students join with a name only: no accounts, no emails, no analytics.
- **Runs in the browser.** Lessons, the test and games need no server. The AI tutor, races and classrooms are optional extras.

## Features

### Learn: structured touch-typing path
- 12 progressive practice levels: home row, top and bottom rows, numbers, symbols, punctuation and capitals.
- Interactive train map with stations, star ratings and achievements.
- On-screen keyboard and hand overlay show which finger presses each key.
- Weak-key panel spots your most-missed keys and starts a targeted drill.

### Typing test
- Timed tests from 30 seconds to 5 minutes.
- Net WPM and accuracy shown the moment the timer ends.
- Shareable score card (X, WhatsApp, LinkedIn, Web Share API, image download).

### Arcade games
- **Lilypad Leap:** hop a frog across lily pads by typing words. Built for young and new typists.
- **Neon Velocity:** a synthwave highway runner. Type fast to dodge traffic.

### Practice Ground: live multiplayer races
- Race other typists or AI bots in quick-match or private rooms (`?room=CODE` invite links).
- Real-time sync over WebSockets on Cloudflare Durable Objects.
- Anti-cheat: paste blocking, server-side pace checks and result validation.
- Live progress bars, WPM feed and a podium at the finish.

### Classroom mode
- **Teacher:** create a room, pick a curated passage or paste your own, start a synchronized countdown, watch live WPM, accuracy and errors per student, and review end-of-session results.
- **Student:** join with the room code and a display name, pick an animal avatar, type in a distraction-free view, see a scorecard at the end.

### BullBot AI tutor
- Powered by Google Gemini through a server-side endpoint (`functions/api/chat.ts`). The key never reaches the browser.
- Reads your typing stats to find slow keys and hesitation, then suggests drills.
- Falls back across Gemini models and to local heuristics when no key is set.

### Also included
- Dashboard with streaks, history and progress backup.
- In-app feedback form, delivered by email through Resend (`functions/api/feedback.ts`).
- Light and dark themes, keystroke sounds, reduced-motion friendly UI.

## Languages

The whole interface, lessons, game words and FAQ are translated into 9 languages. Each has its own localized home page at `/<code>/`.

| Code | Language | Code | Language | Code | Language |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `en` | English | `de` | German | `ja` | Japanese |
| `es` | Spanish | `pt` | Portuguese | `ko` | Korean |
| `fr` | French | `it` | Italian | `hi` | Hindi |

## Tech stack

| Area | Tools |
| :--- | :--- |
| App | React 19, TypeScript 6, Vite 8, React Router 7 |
| Styling and motion | Tailwind CSS v4, Framer Motion, GSAP |
| 3D, games, audio | Three.js, Phaser 4, Howler.js |
| Real-time | Cloudflare Workers + Durable Objects, Node.js `ws` for local servers |
| AI | Google Gemini (`@google/generative-ai`) |
| Serverless and email | Cloudflare Pages Functions, Resend |
| Quality | Oxlint, TypeScript strict mode, Node's built-in test runner |

## Getting started

### Requirements
- **Node.js 22.6 or newer.** The test runner and local servers use `--experimental-strip-types`.
- npm
- Optional: a free [Google Gemini API key](https://aistudio.google.com/app/apikey) for the AI tutor.

### Install and run

```bash
git clone https://github.com/RishabhDev817/TypingBull.git
```

```bash
cd TypingBull && npm install
```

```bash
npm run dev
```

Open <http://localhost:5173>. The Vite dev server also serves the multiplayer and classroom WebSockets (`/practice-ground-ws` and `/classroom-ws`), so races and classrooms work locally with no extra setup.

### Environment variables

Create a `.env` file in the project root. It is git-ignored. Every variable is optional for local development.

```env
# AI tutor. Without it, BullBot uses local heuristics.
GEMINI_API_KEY=your_gemini_api_key

# Feedback emails (Cloudflare Pages Functions)
RESEND_API_KEY=re_xxxxxxxx
FEEDBACK_TO_EMAIL=you@example.com

# Ports for the standalone Node servers
MULTIPLAYER_PORT=3001
CLASSROOM_PORT=3002
```

In production, set `GEMINI_API_KEY`, `RESEND_API_KEY` and `FEEDBACK_TO_EMAIL` as Cloudflare Pages secrets, not in the repo.

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Vite dev server with built-in WebSocket servers |
| `npm run build` | Type-check, build to `dist/`, then pre-render SEO pages |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests in `tests/` |
| `npm run lint` | Lint with Oxlint |
| `npm run multiplayer` | Standalone multiplayer server on port 3001 |
| `npm run classroom` | Standalone classroom server on port 3002 |
| `npm run deploy` | Build and deploy to Cloudflare Pages |
| `npm run deploy:worker` | Deploy the multiplayer and classroom Worker |

## Testing

```bash
npm test
```

Tests use Node's built-in runner and cover anti-cheat, matchmaking, API security, typing stats and events, drill words, key labels, progress codes, classroom i18n, and SEO canonical and metadata rules.

Run `npm run lint` and `npm run build` before opening a pull request.

## Architecture

```text
Browser (React SPA)
  ├─ static pages ─────────────► Cloudflare Pages (dist/, pre-rendered HTML per route and locale)
  ├─ /api/chat, /api/feedback ─► Pages Functions ─► Gemini API / Resend
  └─ WebSocket ────────────────► Cloudflare Worker ─► Durable Object (races and classrooms)
```

- **Frontend:** single-page app with route-level code splitting (`React.lazy` + `Suspense`).
- **Real-time:** one Worker (`workers/multiplayer/`) hosts races and classrooms in a Durable Object. The same room logic in `server/` runs under Node for local development.
- **Privacy:** typing data stays in the browser unless you use the AI tutor, multiplayer or classroom. Classroom pages never load analytics.

## SEO and pre-rendering

`scripts/prerender-seo.mjs` runs after `vite build`. For every indexable route and every locale it writes static HTML with:

- a localized `<title>`, meta description, H1, intro and FAQ, visible to crawlers before JavaScript runs;
- canonical URLs and full `hreflang` clusters;
- FAQPage and Breadcrumb JSON-LD;
- `sitemap.xml`.

React replaces this content when the app mounts. Metadata sources:

| File | Holds |
| :--- | :--- |
| `src/seo/routeMeta.ts` | Title, description, H1 and intro per route |
| `src/seo/localizedMeta.ts` | Localized home-page titles and descriptions |
| `src/seo/homeContent.ts` | Localized home-page body text and link labels |
| `src/hooks/usePageSEO.ts` | Client-side title, canonical and `hreflang` tags |

Keep titles at 60 characters or fewer and descriptions at 160 or fewer. `tests/seoCanonical.test.ts` enforces this.

## Deployment

The site runs on Cloudflare Pages. The real-time server runs on a Cloudflare Worker.

```bash
npm run deploy
```

```bash
npm run deploy:worker
```

`public/_redirects` and `public/_headers` set routing and security headers. Files in `functions/` deploy as API endpoints.

When deploying from a branch other than `main`, add `--branch=main` to the `wrangler pages deploy` command. Otherwise Cloudflare creates a preview deployment, not production.

## Project structure

```text
TypingBull/
├── functions/api/          # Pages Functions: chat.ts (Gemini), feedback.ts (Resend)
├── public/                 # Static assets, favicons, _headers, _redirects, robots.txt
├── scripts/
│   └── prerender-seo.mjs   # Post-build static HTML, hreflang and sitemap
├── server/
│   ├── classroom/          # Classroom rooms, state and cleanup
│   ├── multiplayer/        # Races, matchmaking, anti-cheat validation
│   ├── apiSecurity.ts      # Origin checks, CORS, rate limits
│   └── geminiChat.ts       # Gemini request handling and sanitizing
├── src/
│   ├── components/         # UI: classroom, game, keyboard, navigation, practice-ground, social
│   ├── context/            # i18n, theme, audio, stats
│   ├── data/               # Lessons, practice levels, passages, game words
│   ├── engine/             # WPM, accuracy and keystroke analysis
│   ├── hooks/              # Sockets, SEO, audio, timers
│   ├── i18n/               # Dictionaries for 9 languages
│   ├── pages/              # Lazy-loaded routes
│   └── seo/                # Route and localized SEO metadata
├── tests/                  # Node test runner suites
└── workers/multiplayer/    # Cloudflare Worker + Durable Object
```

## Contributing

Contributions are welcome: new games, lessons and passages, translations, accessibility fixes and bug reports.

1. Fork the repo and create a branch: `git checkout -b feat/your-change`.
2. Make the change. Run `npm test`, `npm run lint` and `npm run build`.
3. Commit with a [Conventional Commits](https://www.conventionalcommits.org/) message, for example `feat: add Dvorak lessons`.
4. Push and open a pull request that explains what changed and why.

Found a bug or have an idea? Open an [issue](https://github.com/RishabhDev817/TypingBull/issues) or use the feedback button on [typingbull.com](https://typingbull.com).

## License

Released under the MIT License.

---

<p align="center">
  Built by <a href="https://github.com/RishabhDev817">Rishabh</a> and contributors.
</p>
