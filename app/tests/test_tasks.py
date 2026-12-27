# TaskPilot — MIT License, see the repository LICENSE file.
"""Dashboard and CRUD behaviour for HTML routes."""

from __future__ import annotations

from taskpilot.db import get_db


def _create_task(client, **overrides):
    payload = {
        "title": "Prepare the sprint demo",
        "details": "Two slides plus a live query.",
        "status": "todo",
        "priority": "2",
        "due_date": "2026-02-01",
    }
    payload.update(overrides)
    return client.post("/tasks/new", data=payload)


def test_create_requires_login(client):
    response = client.post("/tasks/new", data={"title": "nope"})
    assert response.status_code == 302
    assert "/auth/login" in response.headers["Location"]


def test_create_and_list_task(client, auth):
    auth.register()
    response = _create_task(client)
    assert response.status_code == 302

    dashboard = client.get("/")
    assert b"Prepare the sprint demo" in dashboard.data

    with client.application.app_context():
        row = get_db().execute(
            "SELECT title, status, priority FROM task WHERE title = ?",
            ("Prepare the sprint demo",),
        ).fetchone()
        assert row["status"] == "todo"
        assert row["priority"] == 2


def test_create_rejects_blank_title(client, auth):
    auth.register()
    response = _create_task(client, title="   ")
    assert b"A task title is required" in response.data


def test_create_rejects_bad_status(client, auth):
    auth.register()
    response = _create_task(client, status="someday")
    assert b"todo, doing, or done" in response.data


def test_create_rejects_bad_priority(client, auth):
    auth.register()
    response = _create_task(client, priority="9")
    assert b"Priority must be 1" in response.data


def test_create_rejects_bad_due_date(client, auth):
    auth.register()
    response = _create_task(client, due_date="01-02-2026")
    assert b"YYYY-MM-DD" in response.data


def test_status_filter_shows_only_matching_tasks(client, auth):
    auth.register()
    _create_task(client, title="Task A")
    _create_task(client, title="Task B", status="done")
    response = client.get("/?status=done")
    assert b"Task B" in response.data
    assert b"Task A" not in response.data


def test_update_status(client, auth):
    auth.register()
    _create_task(client)
    with client.application.app_context():
        task_id = get_db().execute("SELECT id FROM task").fetchone()["id"]

    response = client.post(f"/tasks/{task_id}/status", data={"status": "doing"})
    assert response.status_code == 302
    with client.application.app_context():
        status = get_db().execute(
            "SELECT status FROM task WHERE id = ?", (task_id,)
        ).fetchone()["status"]
        assert status == "doing"


def test_update_status_rejects_invalid_value(client, auth):
    auth.register()
    _create_task(client)
    with client.application.app_context():
        task_id = get_db().execute("SELECT id FROM task").fetchone()["id"]
    response = client.post(f"/tasks/{task_id}/status", data={"status": "paused"})
    assert response.status_code == 400


def test_delete_task(client, auth):
    auth.register()
    _create_task(client)
    with client.application.app_context():
        task_id = get_db().execute("SELECT id FROM task").fetchone()["id"]

    response = client.post(f"/tasks/{task_id}/delete")
    assert response.status_code == 302
    with client.application.app_context():
        count = get_db().execute("SELECT COUNT(*) AS n FROM task").fetchone()["n"]
        assert count == 0


def test_foreign_task_is_not_visible(client, auth, seeded_task):
    """A task owned by someone else must 404, not 403 (no existence leak)."""
    auth.register(username="mallory", password="mallory-pass-123")
    for path in (f"/tasks/{seeded_task}/edit",):
        assert client.get(path).status_code == 404
    response = client.post(f"/tasks/{seeded_task}/status", data={"status": "done"})
    assert response.status_code == 404


def test_edit_updates_fields(client, auth):
    auth.register()
    _create_task(client)
    with client.application.app_context():
        task_id = get_db().execute("SELECT id FROM task").fetchone()["id"]
    response = client.post(
        f"/tasks/{task_id}/edit",
        data={
            "title": "Prepare the sprint demo (revised)",
            "details": "One slide only.",
            "status": "doing",
            "priority": "1",
            "due_date": "",
        },
    )
    assert response.status_code == 302
    with client.application.app_context():
        row = get_db().execute("SELECT title, priority FROM task WHERE id = ?", (task_id,)).fetchone()
        assert row["title"] == "Prepare the sprint demo (revised)"
        assert row["priority"] == 1
