# Part 5 — Data with SQLite

> **Status:** Completed: Parts 0–4 | **Active:** Part 5 — SQLite data layer | **Next:** Part 6 — Blueprints & App Factory

## The Target

You can design a schema, connect per-request, run parameterised queries, and
seed data from a CLI command. In TaskPilot this is `app/taskpilot/db.py`,
`schema.sql`, and `seed.py`; the tests in `tests/test_db.py` are the gate.

## The Concept

- **What:** SQLite is a file-backed relational database in the Python
  standard library — zero setup, real SQL, real constraints.
- **Why:** for learning (and for many real internal tools) it removes the
  server-installation step so you focus on SQL mechanics: schema, foreign
  keys, transactions.
- **When:** single-server apps, prototypes, embedded storage. When you need
  concurrent writers across machines, graduate to PostgreSQL (chapter 11
  discusses the migration path; the SQL you write stays portable).
- **How — the per-request pattern:** open the connection lazily on
  `flask.g` (a per-request namespace), and register a teardown to close it.
  One connection per request avoids SQLite locking surprises.

**Parameterised queries** are non-negotiable:

```python
db.execute("SELECT * FROM task WHERE owner_id = ?", (user_id,))   # safe
db.execute(f"SELECT * FROM task WHERE owner_id = {user_id}")      # injection!
```

The `?` placeholder sends data separately from code, so `1 OR 1=1` stays a
string, never logic. Workbook Lab 5 makes you *break* this on purpose and
watch the injection succeed — then fix it once and for all.

## The Implementation

`schema.sql` (TaskPilot's real schema, abridged):

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS user (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    display_name  TEXT    NOT NULL DEFAULT '',
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS task (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id   INTEGER NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    details    TEXT    NOT NULL DEFAULT '',
    status     TEXT    NOT NULL DEFAULT 'todo'
               CHECK (status IN ('todo', 'doing', 'done')),
    priority   INTEGER NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    due_date   TEXT,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_task_owner ON task (owner_id, status);
```

`db.py` (abridged):

```python
import sqlite3
import click
from flask import current_app, g


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row   # dict-like rows
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def close_db(_exc=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    db = get_db()
    with current_app.open_resource("schema.sql") as f:
        db.executescript(f.read().decode("utf-8"))


@click.command("init-db")
@click.option("--seed", is_flag=True, help="Also load the bundled sample data.")
def init_db_command(seed):
    init_db()
    if seed:
        from .seed import load_sample_data
        load_sample_data()
        click.echo("Initialized the database and loaded sample data.")
    else:
        click.echo("Initialized the database.")


def init_app(app):
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
```

Queries in views (from `tasks.py`):

```python
rows = db.execute(
    "SELECT id, title, status, priority, due_date FROM task"
    " WHERE owner_id = ? AND status = ?"
    " ORDER BY priority ASC, due_date ASC",
    (g.user["id"], status),
).fetchall()
```

## The Verification

```bash
flask --app taskpilot init-db --seed
```

1. `instance/taskpilot.sqlite` now exists.
2. Inspect it:

```bash
sqlite3 instance/taskpilot.sqlite "SELECT username FROM user;"
sqlite3 instance/taskpilot.sqlite "SELECT title, status FROM task ORDER BY id LIMIT 3;"
```

Expected: the three sample users (`demo`, `priya`, `weilong`) and the seeded
tasks (fictional sample data).

3. Prove the constraint layer works:

```bash
sqlite3 instance/taskpilot.sqlite \
  "INSERT INTO task (owner_id, title, status) VALUES (1, 'x', 'archived');"
```

Expected: `CHECK constraint failed` — the database itself rejects bad status
values even if application code changes later. Defense in depth.

4. `pytest tests/test_db.py` → 5 passed.

## Pitfalls

- **Sharing one connection between requests** → locking errors under load.
  Open per request on `g`.
- **String-built SQL** → SQL injection. Always placeholders.
- **Forgetting `db.commit()`** after writes → your INSERT vanishes when the
  request ends.
- **`row_factory` missing** → you get tuples, then blame Jinja. With
  `sqlite3.Row`, `row["title"]` and `dict(row)` both work.

## Checkpoint

1. Why one connection per request instead of a global connection?
2. What does `sqlite3.Row` buy you over default tuples?
3. Which three defense layers reject an invalid status value?

Answers: workbook Answer Key B.
