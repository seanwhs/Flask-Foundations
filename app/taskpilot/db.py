# TaskPilot — MIT License, see the repository LICENSE file.
"""Database helpers: connection handling, schema bootstrap, and CLI commands.

Teaching notes (see tutorials/part-05 and book chapter 6):

- One connection per request, stored on ``flask.g`` and closed on teardown.
- Schema is versioned in ``schema.sql`` and applied by ``init-db``.
- ``--seed`` loads *sample data* (illustrative, fictional) so learners and the
  embedded sandbox have realistic content on first run.
"""

from __future__ import annotations

import sqlite3

import click
from flask import current_app, g

from .seed import SAMPLE_TASKS, SAMPLE_USERS, hash_password


def get_db() -> sqlite3.Connection:
    """Return the request-scoped SQLite connection, creating it if needed."""
    if "db" not in g:
        g.db = sqlite3.connect(
            current_app.config["DATABASE"],
            detect_types=sqlite3.PARSE_DECLTYPES,
        )
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def close_db(_exc: BaseException | None = None) -> None:
    """Close the connection at request/CLI teardown."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db() -> None:
    """Apply schema.sql to the configured database."""
    db = get_db()
    with current_app.open_resource("schema.sql") as schema_file:
        db.executescript(schema_file.read().decode("utf-8"))


def load_sample_data() -> None:
    """Insert the bundled fictional sample users and tasks.

    All names, emails, and task titles are synthetic sample data created for
    teaching purposes; any resemblance to real people is coincidental.
    """
    db = get_db()
    user_ids: dict[str, int] = {}
    for sample_user in SAMPLE_USERS:
        cursor = db.execute(
            "INSERT INTO user (username, password_hash, display_name) VALUES (?, ?, ?)",
            (
                sample_user["username"],
                hash_password(sample_user["password"]),
                sample_user["display_name"],
            ),
        )
        user_ids[sample_user["username"]] = int(cursor.lastrowid)
    for sample_task in SAMPLE_TASKS:
        db.execute(
            "INSERT INTO task (owner_id, title, details, status, priority, due_date)"
            " VALUES (?, ?, ?, ?, ?, ?)",
            (
                user_ids[sample_task["owner"]],
                sample_task["title"],
                sample_task["details"],
                sample_task["status"],
                sample_task["priority"],
                sample_task["due_date"],
            ),
        )
    db.commit()


@click.command("init-db")
@click.option("--seed", is_flag=True, help="Also load the bundled sample data.")
def init_db_command(seed: bool) -> None:
    """Create the schema, optionally loading fictional sample data."""
    init_db()
    if seed:
        load_sample_data()
        click.echo("Initialized the database and loaded sample data.")
    else:
        click.echo("Initialized the database.")


def init_app(app) -> None:
    """Register teardown and CLI hooks with the application."""
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
