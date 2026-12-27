# TaskPilot — MIT License, see the repository LICENSE file.
"""JSON API contract: /api/v1."""

from __future__ import annotations


def test_health_endpoint(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.get_json()
    assert body["status"] == "ok"
    assert body["service"] == "taskpilot"
    assert body["apiVersion"] == "v1"


def test_list_requires_auth(client):
    response = client.get("/api/v1/tasks")
    assert response.status_code == 401
    assert response.get_json()["error"]["code"] == 401


def test_create_returns_201_with_location(client, auth):
    auth.register()
    response = client.post(
        "/api/v1/tasks",
        json={"title": "Ship the audit report", "priority": 1, "status": "todo"},
    )
    assert response.status_code == 201
    assert response.headers["Location"].startswith("/api/v1/tasks/")
    body = response.get_json()
    assert body["data"]["title"] == "Ship the audit report"
    assert body["data"]["priority"] == 1


def test_create_rejects_non_json_body(client, auth):
    auth.register()
    response = client.post("/api/v1/tasks", data="not json", content_type="text/plain")
    assert response.status_code == 400
    assert "JSON object" in response.get_json()["error"]["message"]


def test_create_rejects_missing_title(client, auth):
    auth.register()
    response = client.post("/api/v1/tasks", json={"status": "todo"})
    assert response.status_code == 400
    assert "title" in response.get_json()["error"]["message"]


def test_create_rejects_bad_status(client, auth):
    auth.register()
    response = client.post("/api/v1/tasks", json={"title": "x", "status": "archived"})
    assert response.status_code == 400
    assert "todo, doing, done" in response.get_json()["error"]["message"]


def test_list_returns_only_own_tasks(client, auth, seeded_task):
    """seeded_task belongs to user 'demo'; a second user must not see it."""
    auth.register(username="other-user", password="other-pass-123")
    response = client.get("/api/v1/tasks")
    body = response.get_json()
    assert body["meta"]["count"] == 0


def test_list_with_filter(client, auth, seeded_task):
    auth.login()
    response = client.get("/api/v1/tasks?status=todo")
    assert response.get_json()["meta"]["count"] == 1
    response = client.get("/api/v1/tasks?status=done")
    assert response.get_json()["meta"]["count"] == 0
    response = client.get("/api/v1/tasks?status=bogus")
    assert response.status_code == 400


def test_patch_updates_task(client, auth, seeded_task):
    auth.login()
    response = client.patch(f"/api/v1/tasks/{seeded_task}", json={"status": "doing"})
    assert response.status_code == 200
    assert response.get_json()["data"]["status"] == "doing"


def test_patch_rejects_bad_priority(client, auth, seeded_task):
    auth.login()
    response = client.patch(f"/api/v1/tasks/{seeded_task}", json={"priority": 7})
    assert response.status_code == 400


def test_patch_missing_or_foreign_task_404s(client, auth, seeded_task):
    auth.register(username="other-user", password="other-pass-123")
    response = client.patch(f"/api/v1/tasks/{seeded_task}", json={"status": "done"})
    assert response.status_code == 404
    response = client.patch("/api/v1/tasks/999999", json={"status": "done"})
    assert response.status_code == 404


def test_delete_returns_204(client, auth, seeded_task):
    auth.login()
    response = client.delete(f"/api/v1/tasks/{seeded_task}")
    assert response.status_code == 204
    assert response.data == b""
    response = client.get("/api/v1/tasks")
    assert response.get_json()["meta"]["count"] == 0


def test_delete_missing_task_404s(client, auth):
    auth.register()
    auth.login()
    response = client.delete("/api/v1/tasks/424242")
    assert response.status_code == 404
