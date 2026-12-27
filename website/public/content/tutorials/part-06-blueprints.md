# Part 6 — Blueprints & the Application Factory

> **Status:** Completed: Parts 0–5 | **Active:** Part 6 — blueprints & factory | **Next:** Part 7 — Auth & Sessions

## The Target

You can split an app into blueprints and construct it with a `create_app()`
factory. This is the structural backbone of the real TaskPilot
(`app/taskpilot/__init__.py`), and it is what makes the 48-test suite
possible — every test calls the factory with its own configuration.

## The Concept

- **What:** a *blueprint* is a bundle of routes/templates/statics registered
  on the app like a plug-in; the *factory pattern* builds configured app
  instances inside a function.
- **Why:** one growing `app.py` becomes untestable and unreviewable. Factories
  let tests swap configuration (temporary database, test secret key) without
  monkey-patching globals; blueprints let features move in separate files.
- **When:** as soon as you have two features (auth + tasks is already two) or
  any tests.
- **How:** each feature module defines `bp = Blueprint("tasks", __name__)`,
  declares routes on `bp`, and the factory registers them:

```python
def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(SECRET_KEY="dev-change-me", DATABASE=...)

    if test_config is None:
        app.config.from_pyfile("config.py", silent=True)
    else:
        app.config.from_mapping(test_config)

    from . import auth, tasks, api
    app.register_blueprint(auth.bp)                    # /auth/*
    app.register_blueprint(tasks.bp)                   # / (dashboard) and /tasks/*
    app.register_blueprint(api.bp, url_prefix="/api/v1")
    return app
```

`instance_relative_config=True` points configuration and the SQLite file at
`instance/` — a folder that is created but never committed, so real data never
mixes with source control.

**Circular-import note:** blueprints import `current_app`/`g` lazily and the
factory imports the blueprint modules *after* `app` exists — this ordering is
what avoids the classic `ImportError: cannot import name 'app'` trap.

## The Implementation

Package layout:

```text
taskpilot/
├── __init__.py     # create_app() factory
├── auth.py         # bp = Blueprint("auth", __name__, url_prefix="/auth")
├── tasks.py        # bp = Blueprint("tasks", __name__)
└── api.py          # bp = Blueprint("api", __name__)
```

A blueprint module (`tasks.py` sketch):

```python
from flask import Blueprint, render_template
from .auth import login_required

bp = Blueprint("tasks", __name__)


@bp.route("/")
@login_required
def index():
    return render_template("tasks/index.html", tasks=[])
```

A test that proves the factory is doing its job (`tests/test_factory.py`):

```python
def test_test_config_overrides_defaults(tmp_path):
    database = tmp_path / "custom.sqlite"
    app = create_app({"DATABASE": str(database)})
    assert app.config["DATABASE"] == str(database)
```

## The Verification

```bash
cd app
pytest tests/test_factory.py          # 3 passed
flask --app taskpilot routes
```

Expected `flask routes` output (abridged) — one table showing all endpoints
now coming from three blueprints:

```text
Endpoint          Methods    Rule
----------------  ---------  ----------------------
auth.login        GET, POST  /auth/login
auth.logout       POST       /auth/logout
auth.register     GET, POST  /auth/register
api.health        GET        /api/v1/health
api.list_tasks    GET        /api/v1/tasks
tasks.index       GET        /
tasks.create      GET, POST  /tasks/new
...
static            GET        /static/<path:filename>
```

1. Each blueprint appears with its prefix — visual proof of the wiring.
2. Deliberate break: rename `tasks.bp` registration order or mistype a
   prefix and re-run `flask routes` to see how the table changes. Undo it.

## Pitfalls

- **Importing the blueprint at module top of `__init__.py`** before defining
  `create_app` → circular import. Import inside the factory function.
- **Two blueprints, same endpoint name** (`index` twice) → confusing URL
  building. Name endpoints per feature (`tasks.index` vs `api.list_tasks`).
- **Forgetting `url_prefix`** on `api` → your JSON routes collide with HTML
  pages. `flask routes` reveals it instantly.

## Checkpoint

1. Why does the factory accept `test_config`?
2. What does `instance_relative_config=True` change about file locations?
3. How does `flask routes` help you debug blueprint wiring?

Answers: workbook Answer Key B.
