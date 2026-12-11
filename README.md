# Maxmudjon Raximjonov — macOS-style portfolio

An interactive portfolio that looks and behaves like a macOS desktop: open the **Finder** to browse projects,
**Safari** for the live demos, the **Terminal** for the tech stack, **Contacts** to get in touch and **Preview**
for the résumé. On phones it turns into an iOS-style home screen.

**Live:** https://r-m-r-macos-folio.netlify.app

## Features

- **Desktop** — menu bar with a live clock, appearance switch (light / dark / auto) and seasonal effects
  toggle; animated greeting whose letters change weight under the cursor; featured projects as draggable folders.
- **Dock** — macOS magnification, tooltips, “running” dots; minimized documents get their own tiles.
- **Windows** — drag by the title bar, close / minimize (into the dock) / zoom, double-click the title bar to zoom,
  click to bring to front. State survives closing.
- **Finder** — every project, job, school and photo as files and folders; back / forward, colour tags,
  path bar and search through the whole portfolio.
- **Safari** — the live projects, plus a GitHub tab with live stats (public API, cached for 30 min).
- **Gallery** — portraits and project screenshots in albums; Preview with ← / → navigation.
- **Terminal** — the tech stack plus a small shell: `help`, `projects`, `open <name>`, `skills`, `contact`,
  `theme dark`, `sudo hire-me`… with history (↑ / ↓) and Tab completion.
- **Resume** — generated from the same data; “Save as PDF” prints a clean A4 version.
- **Spotlight** (⌘K / Ctrl+K), **lock screen**, **About This Portfolio**, boot screen.
- Snow / petals / light / leaves depending on the season (off with *prefers-reduced-motion*).

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · GSAP (+ Draggable) · Zustand · lucide-react

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
npm run lint
```

Node.js 20.19+ or 22.12+ is required (Vite 8).

## Editing the content

Everything personal lives in `src/data/` — components never hard-code facts:

| File | What it holds |
| --- | --- |
| `profile.ts` | name, role, location, GitHub, CV link, quote |
| `about.ts` | about-me paragraphs (`{age}` is calculated from the birth date) |
| `projects.ts` | projects: description, features, stack, demo and repo links, featured flag |
| `experience.ts`, `education.ts` | jobs and schools (durations are calculated automatically) |
| `skills.ts` | technologies and skill groups (Terminal, résumé) |
| `contacts.ts` | Telegram, phone, e-mail |
| `photos.ts`, `gallery.ts` | portraits and gallery albums |

The Finder, Spotlight, Terminal, résumé and gallery are all generated from these files — add a project and it
appears everywhere.

- **Screenshots**: `src/assets/images/projects/<slug>.webp` (1200×750) and `<slug>-640.webp` are picked up by slug.
- **CV as a PDF**: put the file into `public/cv/` and set `profile.cv.url` (e.g. `'/cv/Maxmudjon-Raximjonov-CV.pdf'`).
  While it is `null`, the download button prints the generated résumé (Save as PDF).

## Project structure

```
src/
  components/      menu bar, dock, desktop, window frame, Spotlight, lock screen, résumé…
  windows/         Finder, Safari, Gallery, Contacts, Terminal, Resume, TextEdit, Preview, About
  data/            all content (see above) + the generated file system
  store/           Zustand stores: windows, Finder history, theme, UI
  features/seasonal/  canvas particle engine (from the original portfolio)
  assets/          icons, wallpapers, photos, screenshots, logos
```

## Deploy

Hosted on Netlify at https://r-m-r-macos-folio.netlify.app. The build settings live in `netlify.toml`:
build command `npm run build`, publish directory `dist`, Node 22.
Any static host works — it is a single-page app without a backend.

## Credits

The idea and the overall look follow the JavaScript Mastery tutorial
“Build and Deploy a macOS-style Portfolio with React, GSAP & Tailwind”. The code here was written from scratch,
and the app icons and wallpapers are original (generated for this project) — no Apple assets are used.
macOS is a trademark of Apple Inc.; this project is not affiliated with Apple.
