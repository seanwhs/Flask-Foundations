# TaskPilot — MIT License, see the repository LICENSE file.
"""Shared pytest fixtures: app factory, client, CLI runner, auth helpers."""

from __future__ import annotations

import pytest

from taskpilot import create_app
from taskpilot.db import get_db, init_db
from werkzeug.security import generate_password_hash


@pytest.fixture
def app(tmp_path):
    """An app configured against a throwaway SQLite database."""
    instance = tmp_path / "instance"
    instance.mkdir()
    app = create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "test-secret-key",
            "DATABASE": str(instance / "test.sqlite"),
        }
    )
    with app.app_context():
        init_db()
    yield app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def runner(app):
    return app.test_cli_runner()


class AuthActions:
    """Convenience wrapper around the /auth endpoints."""

    def __init__(self, client):
        self._client = client

    def register(
        self,
        username: str = "demo",
        password: str = "demo-pass-123",
        display_name: str = "Demo User",
    ):
        return self._client.post(
            "/auth/register",
            data={
                "username": username,
                "password": password,
                "display_name": display_name,
            },
        )

    def login(self, username: str = "demo", password: str = "demo-pass-123"):
        return self._client.post(
            "/auth/login",
            data={"username": username, "password": password},
        )

    def logout(self):
        return self._client.post("/auth/logout")


@pytest.fixture
def auth(client):
    return AuthActions(client)


@pytest.fixture
def seeded_user(app):
    """Insert the 'demo' user directly and return its id."""
    with app.app_context():
        db = get_db()
        cursor = db.execute(
            "INSERT INTO user (username, password_hash, display_name) VALUES (?, ?, ?)",
            ("demo", generate_password_hash("demo-pass-123"), "Demo User"),
        )
        db.commit()
        return int(cursor.lastrowid)


@pytest.fixture
def seeded_task(app, seeded_user):
    """Insert one task owned by 'demo' and return its id."""
    with app.app_context():
        db = get_db()
        cursor = db.execute(
            "INSERT INTO task (owner_id, title, details, status, priority)"
            " VALUES (?, ?, ?, ?, ?)",
            (seeded_user, "Write the release notes", "Keep it short.", "todo", 2),
        )
        db.commit()
        return int(cursor.lastrowid)
