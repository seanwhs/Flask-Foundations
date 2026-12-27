# TaskPilot — MIT License, see the repository LICENSE file.
"""Response hardening: security headers and error contracts."""

from __future__ import annotations


def test_security_headers_present(client):
    response = client.get("/auth/login")
    headers = response.headers
    assert headers["X-Content-Type-Options"] == "nosniff"
    assert headers["X-Frame-Options"] == "DENY"
    assert headers["Referrer-Policy"] == "same-origin"
    assert "default-src 'self'" in headers["Content-Security-Policy"]


def test_api_404_returns_json_error(client, auth):
    auth.register()
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    assert response.is_json
    assert response.get_json()["error"]["code"] == 404


def test_web_404_returns_html(client):
    response = client.get("/definitely/not/here")
    assert response.status_code == 404
    assert response.content_type.startswith("text/html")
    assert b"404" in response.data


def test_method_not_allowed_on_api_is_json(client):
    response = client.put("/api/v1/health")
    assert response.status_code == 405
    assert response.is_json


def test_passwords_excluded_from_api_payloads(client, auth):
    auth.register()
    response = client.get("/api/v1/tasks")
    raw = response.get_data(as_text=True)
    assert "password" not in raw.lower()
