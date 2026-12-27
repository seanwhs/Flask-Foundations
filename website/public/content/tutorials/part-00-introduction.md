# Part 0 — Introduction, Architecture & Setup

> **Status:** Completed: nothing yet | **Active:** Part 0 (you are here) | **Next:** Part 1 — Your First Flask App

Welcome to **Flask Foundations**, the hands-on series behind the book *Flask
Foundations: Build Production-Ready Web Apps with Python*. By the final part
you will have built **TaskPilot**, a small but production-shaped team task
tracker with authentication, a JSON API, tests, and hardened responses — the
same app that ships in the repository's `app/` folder and runs inside the
portal's client-side sandbox.

## Who this is for

You are comfortable with basic Python (functions, dictionaries, imports) and
have written a little HTML. You do **not** need prior web-framework
experience. Every term is defined when it first appears, in the book and
again inline here. If you get stuck at any point, the companion workbook's
Pitfall Trap Labs cover the most common failure modes — mismatched
virtualenvs, the "circular import" trap, forgetting `POST` on forms, and
SQLite connection mistakes.

## The learning system (how the pieces fit)

| Piece | Location | Role |
| --- | --- | --- |
| Main book | `books/main-book.pdf` / `.docx` | Full theory, Four-Question Framework, architecture chapters |
| Companion workbook | `books/companion-workbook.pdf` / `.docx` | Labs, worksheets, debugging challenges, answer keys |
| Tutorial series | `tutorials/part-00` … `part-08` | This series: build TaskPilot step by step |
| Reference app | `app/` | The finished TaskPilot source your build converges on |
| Web portal | `website/` | Reader, downloads, embedded sandbox, 3D concept map, mastery tracker |
| Slide deck & guides | `training/` | Two-day workshop delivery kit |

The Four-Question Framework (**What? Why? When? How?**) opens every chapter
and every tutorial part. The portal's rigor toggles — *Applied*,
*Analytical*, *Deep-Dive* — let you control how much theory you see; the book
marks sections with the same badges.

## What you will build (the target)

TaskPilot final architecture:

```text
Browser (HTML + forms)          Programs (JSON clients, tests)
        │                                │
        ▼                                ▼
  /auth/*  /tasks/*  (HTML)        /api/v1/*  (JSON)
        └──────────────┬───────────────────┘
                       ▼
        Flask app  =  create_app()  factory
        ├─ auth.py        register / login / logout (session cookies)
        ├─ tasks.py       dashboard + CRUD (Jinja templates)
        └─ api.py         REST contract, JSON errors
                       │
                       ▼
        db.py  →  SQLite (taskpilot.sqlite)  ← schema.sql
```

- **Factory pattern** (`create_app`): one function that builds a configured
  app, so tests, CLI commands, and the dev server all get consistent
  configuration.
- **Blueprints**: `auth`, `tasks`, and `api` are registered like plug-ins,
  keeping route files small and testable.
- **SQLite via stdlib**: no ORM magic yet — you see every query, which is
  exactly what makes the SQL-injection Pitfall Trap Lab land.
- **Security headers** (`X-Frame-Options`, CSP, `nosniff`) added in one
  `after_request` hook.

## Prerequisites & environment setup

1. **Python 3.10+** (examples verified on 3.12): `python3 --version`.
2. **A terminal** and **Git** (any recent version).
3. **A code editor** — VS Code with the Python extension is what the labs
   assume, but anything works.
4. The repository itself: clone or download it, then `cd app`.

### Create the virtual environment

A *virtual environment* is a private, per-project Python installation so
dependencies cannot collide between projects.

```bash
cd app
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
```

### The verification loop you will use in every part

```bash
pytest                             # 48 tests must pass on the finished app
flask --app taskpilot init-db --seed
flask --app taskpilot run --debug  # http://127.0.0.1:5000
```

Log in with the sample account `demo` / `demo-pass-123` (fictional sample
data, bundled for teaching).

## Repository map

```text
flask-foundations/
├── README.md                  LICENSE              THIRD_PARTY_NOTICES.md
├── .github/workflows/         deploy-pages.yml (CI: audits → tests → build → deploy)
├── scripts/audit/             FOSS, artifact, schema and link audits
├── app/                       TaskPilot (this series) + tests + client sandbox
├── books/                     main-book, companion-workbook (docx + pdf)
├── training/                  slide deck, trainer guide, student guide
├── tutorials/                 part-00 … part-08 (this series)
└── website/                   React 19 + TypeScript portal (R3F 3D portal game)
```

## How to work through the series

1. Read **The Target** (what exists at the end of the part).
2. Read **The Concept** (the mental model — Four-Question Framework).
3. Type **The Implementation** yourself. Typing beats copy-paste: muscle
   memory is a real part of retention.
4. Run **The Verification** commands. Green output is the exit gate.
5. Log the part in the portal's **Mastery Tracker** (it persists in
   `localStorage` and exports to JSON/CSV), and take the matching quiz.

Every part ends with a **Checkpoint**: three questions you should be able to
answer without looking. The answers are in the workbook's answer key.

**Ready?** Part 1 gets Flask running on your machine in under ten minutes.
