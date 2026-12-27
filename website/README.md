# Flask Foundations Portal

The React 19 + TypeScript learning portal for the series. No plain-HTML/JS
fallbacks: the reader, downloads, embedded sandbox host, 3D concept map,
uploader, and assessments are one typed SPA with shadcn-style components,
Tailwind, and React Three Fiber.

## Stack (pinned)

React 19.3 · react-router-dom 7.18 · TypeScript 5.8 · Vite 6.3 · Tailwind 3.4 ·
@react-three/fiber 9.8 + drei 10.7 (three 0.188) · Radix dialog/tabs ·
Vitest 3.2 + Testing Library + fake-indexeddb · Playwright 1.66.
`package-lock.json` is committed and must stay in parity (`npm ci`).

## Commands

```bash
npm ci            # locked install
npm run dev       # vite dev server
npm test          # Vitest unit suite (mastery, library/IDB, quizzes, reader)
npm run build     # tsc --noEmit + vite build (+ dist/404.html copy)
npm run typecheck # tsc --noEmit
npm run e2e       # Playwright smoke (needs `npx playwright install chromium`)
npm run audit     # repository audit gate (see scripts/audit)
```

## GitHub Pages base-path verification (exact local replica of CI)

```bash
VITE_BASE=/flask-foundations/ npm run build
npx serve dist -s              # SPA fallback so deep links hit 404.html -> index.html
# or, to run the E2E suite against the base-built output:
npx vite preview --port 4173 --strictPort &
npx playwright test
```

`vite.config.ts` reads `const base = process.env.VITE_BASE ?? "/"`; the router
uses `<BrowserRouter basename={import.meta.env.BASE_URL}>`; and the build plugin
copies `dist/index.html` to `dist/404.html` for SPA fallback on Pages.

## Architecture notes

- **3D resilience** — the scene (`src/components/RequestQuestScene.tsx`) is
  lazy-loaded per route (`React.lazy` + `Suspense`); the canvas wires
  `webglcontextlost`/`webglcontextrestored`; capability detection plus an 8-second
  Suspense timeout swap in an explicit 2D fallback that carries the same content —
  never an infinite spinner. No remote fonts or HDRI fetches: labels are DOM
  overlays, lighting is plain lights.
- **Embedded app** — `public/app/` is a prebuilt Vite bundle (`app/sandbox/`,
  relative base `./`) served in a sandboxed iframe with Reset / View Source /
  Full-screen controls and an offline banner.
- **Mastery tracker** — localStorage (`flask-foundations.mastery.v1`), visited
  routes + lab toggles + quiz scores, JSON/CSV export, merge-import, reset.
- **Content library** — IndexedDB (`flask-foundations-library`), MIME/size
  validation (25 MB), manifest export/import (blob-less entries re-attachable),
  confirm-guarded removal.
- **Quizzes** — `public/content/quizzes.json` (schema-checked by the audit gate);
  scoring + per-option rationales; print-styled worksheet via `window.print()`.

## Accessibility

Keyboard-focus styles on all interactive elements (`:focus-visible`), ARIA
labels on tabs/group controls, `role="status"` on async loaders, radio groups
for quiz options, and semantic tables wrapped in `overflow-x-auto` containers.
