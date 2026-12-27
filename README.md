# Flask Foundations

**Build production-ready web apps with Python** — a complete, free-and-open-source
learning ecosystem: a full-length book, a lab workbook, a nine-part tutorial series,
a two-day training kit, a tested reference application, and a React 19 + TypeScript
web portal with an embedded client-side sandbox and a 3D concept map.

**Draft Edition** — complete content released for open review.

| | |
| --- | --- |
| Topic | Flask 3 / Python 3.12 web development, from first request to production hardening |
| Stack | Python 3.12 · Flask 3.1 · SQLite (stdlib) · pytest 9 — Node 22 · React 19 · TypeScript · Vite · Tailwind · React Three Fiber |
| Audience | Working adults and developers moving into backend work (Singapore/regional training context) |
| Format | 6-week self-paced cohort (10–14 h/week) · trainer kit delivers it as a 2-day workshop |
| License | **MIT** (code) · **CC BY-SA 4.0** (books, guides, diagrams, cartoons, slides) |
| Author | Sean Wong — Enterprise Architect, AI-Native Full-Stack Developer, ACTA-certified Technical Trainer (Singapore) |

## Repository layout

```text
flask-foundations/
├── README.md                        ← you are here
├── LICENSE                          MIT (code) + CC BY-SA 4.0 scope note
├── THIRD_PARTY_NOTICES.md           every dependency, version, SPDX, upstream
├── .github/workflows/deploy-pages.yml   audits → tests → builds → GitHub Pages
├── scripts/audit/                   runnable audit gate (see below)
├── app/                             TaskPilot reference app (Flask) + pytest suite
│   └── sandbox/                     client-side TaskPilot (React+TS, relative base)
├── books/                           main-book.{docx,pdf}, companion-workbook.{docx,pdf}
├── training/                        slide-deck.{pptx,pdf}, trainer-guide.{docx,pdf}, student-guide.{docx,pdf}
├── tutorials/                       part-00 … part-08 markdown series
└── website/                         React 19 + TS portal (shadcn-style UI, R3F 3D map)
    ├── public/content/              reader content, quiz bank, attributions.json
    ├── public/app/                  prebuilt embedded sandbox bundle (relative base)
    └── src/ + e2e/                  Vitest units + Playwright smoke
```

## Quickstart

### Reference application (the thing the course builds)

```bash
cd app
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt

pytest                                 # 48 tests, ~3 s
flask --app taskpilot init-db --seed   # schema + fictional sample data
flask --app taskpilot run --debug      # http://127.0.0.1:5000 (demo / demo-pass-123)
```

### Web portal

```bash
cd website
npm ci                                 # locked dependency tree
npm test                               # Vitest unit suite (29 tests)
npm run build                          # tsc --noEmit + vite build (+ 404.html copy)
npx serve dist -s                      # local static serve

# GitHub Pages path simulation (the gate CI runs):
VITE_BASE=/flask-foundations/ npm run build
npx vite preview --port 4173           # then: npx playwright test
```

The embedded live app ships prebuilt under `website/public/app/` (relative base,
client-side IndexedDB, sandbox banner). Rebuild it with:

```bash
cd app/sandbox && npm ci && npm run build && cp -r dist/* ../../website/public/app/
```

## The audit gate

```bash
node scripts/audit/audit-repo.mjs "$PWD"
```

Checks (all must pass): LICENSE + THIRD_PARTY_NOTICES completeness · no scraper
debris (`hts-cache`, `*.whtt`, `cdn-cgi`) · no unfinished-work markers ·
`website/src` TypeScript-only · no committed secrets · lockfile parity · quiz-bank
schema (4 options + answer + rationale per item) · 3D context-loss recovery and
explicit fallback markers · offline sandbox banner · relative-base embedded bundle ·
deploy workflow wiring. `THIRD_PARTY_NOTICES.md` regenerates from real installed
metadata with `node scripts/audit/gen-notices.mjs "$PWD"`.

## The learning system

1. **Main book** — 15 chapters, 25,000+ words, Four-Question Framework, rigor
   badges (Applied / Analytical / Deep-Dive), figures, cartoons, checkpoints.
2. **Companion workbook** — 9 labs (incl. the SQL-injection and debug-mode-deployment
   Pitfall Trap Labs), architecture worksheets, debugging challenges, rubrics, full
   answer keys.
3. **Tutorials** — `tutorials/part-00` … `part-08`; every step is
   *The Target → The Concept → The Implementation → The Verification*.
4. **Training kit** — 23-slide deck with speaker notes and lab cues; trainer guide
   (timetable, demo scripts, misconceptions, troubleshooting matrix); student guide.
5. **Portal** — online reader with search/filters/rigor toggles, direct downloads,
   embedded sandbox (Reset / View Source / Full-screen), Request-Response Quest 3D
   map with non-WebGL fallback, drag-and-drop content library (IndexedDB + manifest
   export/import), quizzes with explanations, and the localStorage mastery tracker
   with JSON/CSV export and import.

## Deployment (GitHub Pages)

Push to `main`: the workflow audits, tests (pytest + Vitest + Playwright), rebuilds
the sandbox, builds the portal with `VITE_BASE=/<repo-name>/`, verifies no
root-absolute asset leaks, and deploys `website/dist` to Pages. `dist/404.html`
(app copied from `index.html`) keeps SPA deep links working.

## Honesty notes

- Every named user, task, organisation, and metric in the books is **fictional
  sample data**; charts marked *illustrative sample data* are teaching magnitudes.
- The uploaded "Sample Web Site" archive informed layout ideas only (module
  groups, worksheets, a client-side sandbox pattern); its scraper artifacts were
  excluded and no code or content was copied.

## License

MIT for code; CC BY-SA 4.0 for written and visual material — see `LICENSE` and
`THIRD_PARTY_NOTICES.md`.
