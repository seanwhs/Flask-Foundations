# TaskPilot — MIT License, see the repository LICENSE file.
"""Authentication flows: register, login, logout, protected routes."""

from __future__ import annotations

from taskpilot.db import get_db


def test_register_login_logout_roundtrip(auth, client):
    response = auth.register()
    assert response.status_code == 302
    assert client.get("/").status_code == 200  # logged in after register

    auth.logout()
    dashboard = client.get("/")
    assert dashboard.status_code == 302  # redirected to login
    assert "/auth/login" in dashboard.headers["Location"]


def test_register_rejects_short_username(auth, client):
    response = auth.register(username="ab")
    assert response.status_code == 200
    assert b"3-32 characters" in response.data
    with client.application.app_context():
        count = get_db().execute("SELECT COUNT(*) AS n FROM user").fetchone()["n"]
        assert count == 0


def test_register_rejects_bad_characters(auth, client):
    response = auth.register(username="bad name!")
    assert b"3-32 characters" in response.data


def test_register_rejects_short_password(auth):
    response = auth.register(password="short")
    assert b"at least 8 characters" in response.data


def test_register_rejects_duplicate_username(auth):
    auth.register(username="demo")
    auth.logout()  # the register view bounces logged-in users to the dashboard
    client_response = auth.register(username="demo")
    assert "already registered".encode() in client_response.data


def test_password_is_never_stored_in_plaintext(app, auth):
    auth.register(username="demo", password="demo-pass-123")
    with app.app_context():
        row = get_db().execute(
            "SELECT password_hash FROM user WHERE username = 'demo'"
        ).fetchone()
        assert row["password_hash"] != "demo-pass-123"
        assert row["password_hash"].startswith(("pbkdf2:", "scrypt:", "argon2:"))


def test_login_with_wrong_password(client, auth):
    auth.register(username="demo", password="demo-pass-123")
    auth.logout()
    response = auth.login(password="wrong-password")
    assert b"Incorrect username or password" in response.data


def test_login_with_unknown_user(auth):
    response = auth.login(username="ghost", password="whatever-123")
    assert b"Incorrect username or password" in response.data


def test_dashboard_requires_login(client):
    response = client.get("/")
    assert response.status_code == 302
    location = response.headers["Location"]
    assert location.startswith("/auth/login")
    assert "next=/" in location  # Flask keeps '/' unencoded in query params


def test_login_redirect_rejects_open_redirect(client, auth):
    """A cross-site `next` target must never leave the application."""
    auth.register(username="demo", password="demo-pass-123")
    auth.logout()
    response = client.post(
        "/auth/login?next=//evil.example",
        data={"username": "demo", "password": "demo-pass-123"},
    )
    assert response.status_code == 302
    assert response.headers["Location"] == "/"
