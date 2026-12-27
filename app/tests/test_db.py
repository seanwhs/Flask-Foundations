# TaskPilot — MIT License, see the repository LICENSE file.
"""Database lifecycle: schema bootstrap, sample data, teardown."""

from __future__ import annotations

import sqlite3

from taskpilot.db import close_db, get_db, init_db


def test_init_db_command(runner, app):
    # Flask ≥ 2.3 test CLI runners no longer push an app context for you.
    with app.app_context():
        result = runner.invoke(args=["init-db"])
    assert "Initialized the database" in result.output


def test_init_db_command_with_seed(runner, app):
    with app.app_context():
        result = runner.invoke(args=["init-db", "--seed"])
    assert "loaded sample data" in result.output
    with app.app_context():
        db = get_db()
        users = db.execute("SELECT COUNT(*) AS n FROM user").fetchone()["n"]
        tasks = db.execute("SELECT COUNT(*) AS n FROM task").fetchone()["n"]
        assert users == 3  # SAMPLE_USERS
        assert tasks == 7  # SAMPLE_TASKS


def test_get_db_returns_same_connection_within_context(app):
    with app.app_context():
        assert get_db() is get_db()


def test_close_db_pops_connection(app):
    from flask import g

    with app.app_context():
        first = get_db()
        assert isinstance(first, sqlite3.Connection)
        close_db()
        assert "db" not in g
    # A new context creates a fresh connection instead of the closed one.
    with app.app_context():
        assert get_db() is not first


def test_init_db_creates_tables(app):
    with app.app_context():
        init_db()
        names = {
            row["name"]
            for row in get_db().execute(
                "SELECT name FROM sqlite_master WHERE type = 'table'"
            ).fetchall()
        }
        assert {"user", "task"} <= names
