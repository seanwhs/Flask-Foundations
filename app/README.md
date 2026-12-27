# TaskPilot

TaskPilot is the reference application for the **Flask Foundations** course —
a compact, production-shaped team task tracker that the main book, companion
workbook, tutorials, and training kit all build, extend, and test.

All demo content (users, tasks) bundled in `taskpilot/seed.py` is fictional
**sample data** created for teaching; credentials are demo-only.

## Layout

```text
app/
├── taskpilot/
│   ├── __init__.py    # app factory, error handling, security headers
│   ├── db.py          # connection lifecycle, init-db CLI, sample loader
│   ├── schema.sql     # SQLite schema (user, task)
│   ├── seed.py        # fictional sample users/tasks
│   ├── auth.py        # register / login / logout, login_required
│   ├── tasks.py       # dashboard + task CRUD (HTML)
│   ├── api.py         # /api/v1 JSON contract
│   ├── templates/     # Jinja templates (base, auth, tasks, errors)
│   └── static/        # CSP-friendly stylesheet
├── tests/             # pytest suite (factory, db, auth, tasks, api, security)
├── requirements.txt   # runtime deps (pinned)
└── requirements-dev.txt
```

## Quickstart

```bash
cd app
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt

flask --app taskpilot init-db --seed   # schema + sample data
flask --app taskpilot run --debug      # http://127.0.0.1:5000
```

Sample login (from the seed): `demo` / `demo-pass-123`.

## Tests

```bash
pytest          # from the app/ directory
```

The suite covers the factory, database lifecycle, auth (including the
open-redirect guard and password hashing), HTML CRUD and validation, the full
`/api/v1` contract, and security headers/error shapes — mirroring the
verification steps in every tutorial part.

## Endpoint map

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Dashboard (login required) with `status`/`priority` filters |
| GET/POST | `/tasks/new` | Create a task |
| GET/POST | `/tasks/<id>/edit` | Edit a task |
| POST | `/tasks/<id>/status` | Move a task between todo/doing/done |
| POST | `/tasks/<id>/delete` | Delete a task |
| GET/POST | `/auth/register`, `/auth/login` | Account lifecycle |
| POST | `/auth/logout` | End the session |
| GET | `/api/v1/health` | Liveness probe |
| GET/POST | `/api/v1/tasks` | List (filterable) / create tasks |
| PATCH/DELETE | `/api/v1/tasks/<id>` | Update / delete an owned task |

## License

MIT — see the repository root `LICENSE`. Third-party packages are inventoried
in `THIRD_PARTY_NOTICES.md`.
