# TaskPilot — MIT License, see the repository LICENSE file.
"""JSON REST API under /api/v1.

Contract highlights (chapter 9 of the book):

- Authentication reuses the session cookie; a 401 JSON error is returned when
  missing. (Production deployments would add token auth — see chapter 11.)
- Validation failures return 400 with ``{"error": {"code", "message"}}``.
- Foreign or missing resources return 404 without leaking existence.
- Successful creations return 201 with a Location header; deletions 204.
"""

from __future__ import annotations

from datetime import datetime

from flask import Blueprint, g, jsonify, request

from .db import get_db

bp = Blueprint("api", __name__)

VALID_STATUSES = ("todo", "doing", "done")
VALID_PRIORITIES = (1, 2, 3)
MAX_TITLE_LENGTH = 120


def _auth_guard():
    """Return a 401 response when unauthenticated, else None."""
    if g.user is None:
        return jsonify(
            error={
                "code": 401,
                "message": "Authentication required. Log in and retry with "
                "your session cookie.",
            }
        ), 401
    return None


def _load_owned_task(task_id: int):
    """Return the owned task row or None (never confirms foreign IDs)."""
    return get_db().execute(
        "SELECT id, owner_id, title, details, status, priority, due_date,"
        " created_at, updated_at FROM task WHERE id = ? AND owner_id = ?",
        (task_id, g.user["id"]),
    ).fetchone()


def _validate_payload(payload: dict, partial: bool) -> tuple[dict | None, str | None]:
    """Validate create/update payloads; returns (clean, error_message)."""
    clean: dict[str, object] = {}

    if "title" in payload or not partial:
        title = payload.get("title")
        if not isinstance(title, str) or not title.strip():
            return None, "“title” is required and must be a non-empty string."
        if len(title.strip()) > MAX_TITLE_LENGTH:
            return None, f"“title” must be at most {MAX_TITLE_LENGTH} characters."
        clean["title"] = title.strip()

    if "details" in payload:
        details = payload.get("details")
        if details is not None and not isinstance(details, str):
            return None, "“details” must be a string or null."
        clean["details"] = (details or "").strip()

    if "status" in payload:
        status = payload.get("status")
        if status not in VALID_STATUSES:
            return None, "“status” must be one of: todo, doing, done."
        clean["status"] = status

    if "priority" in payload:
        priority = payload.get("priority")
        if isinstance(priority, bool) or not isinstance(priority, int):
            return None, "“priority” must be an integer between 1 and 3."
        if priority not in VALID_PRIORITIES:
            return None, "“priority” must be an integer between 1 and 3."
        clean["priority"] = priority

    if "due_date" in payload:
        due_date = payload.get("due_date")
        if due_date is not None:
            if not isinstance(due_date, str):
                return None, "“due_date” must be a YYYY-MM-DD string or null."
            try:
                datetime.strptime(due_date, "%Y-%m-%d")
            except ValueError:
                return None, "“due_date” must be a YYYY-MM-DD string or null."
        clean["due_date"] = due_date

    return clean, None


@bp.get("/health")
def health():
    """Liveness probe: no authentication required."""
    return jsonify({"status": "ok", "service": "taskpilot", "apiVersion": "v1"})


@bp.get("/tasks")
def list_tasks():
    """List the caller's tasks, optionally filtered by status."""
    denied = _auth_guard()
    if denied is not None:
        return denied

    status = request.args.get("status", "all")
    if status not in {"all", *VALID_STATUSES}:
        return jsonify(
            error={"code": 400, "message": "“status” must be all, todo, doing, or done."}
        ), 400

    query = (
        "SELECT id, title, details, status, priority, due_date, created_at,"
        " updated_at FROM task WHERE owner_id = ?"
    )
    params: list[object] = [g.user["id"]]
    if status != "all":
        query += " AND status = ?"
        params.append(status)
    query += " ORDER BY priority ASC, due_date ASC, created_at DESC"

    rows = get_db().execute(query, params).fetchall()
    data = [dict(row) for row in rows]
    return jsonify({"data": data, "meta": {"count": len(data)}})


@bp.post("/tasks")
def create_task():
    """Create a task from a JSON body."""
    denied = _auth_guard()
    if denied is not None:
        return denied

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(
            error={"code": 400, "message": "Request body must be a JSON object."}
        ), 400

    clean, error = _validate_payload(payload, partial=False)
    if error is not None:
        return jsonify(error={"code": 400, "message": error}), 400

    db = get_db()
    cursor = db.execute(
        "INSERT INTO task (owner_id, title, details, status, priority, due_date)"
        " VALUES (?, ?, ?, ?, ?, ?)",
        (
            g.user["id"],
            clean["title"],
            clean.get("details", ""),
            clean.get("status", "todo"),
            clean.get("priority", 2),
            clean.get("due_date"),
        ),
    )
    db.commit()
    row = _load_owned_task(int(cursor.lastrowid))
    response = jsonify({"data": dict(row)})
    response.status_code = 201
    response.headers["Location"] = f"/api/v1/tasks/{cursor.lastrowid}"
    return response


@bp.patch("/tasks/<int:task_id>")
def update_task(task_id: int):
    """Partially update an owned task from a JSON body."""
    denied = _auth_guard()
    if denied is not None:
        return denied

    row = _load_owned_task(task_id)
    if row is None:
        return jsonify(
            error={"code": 404, "message": "The requested resource was not found."}
        ), 404

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not payload:
        return jsonify(
            error={
                "code": 400,
                "message": "Provide a JSON object with at least one updatable field.",
            }
        ), 400

    clean, error = _validate_payload(payload, partial=True)
    if error is not None:
        return jsonify(error={"code": 400, "message": error}), 400
    if not clean:
        return jsonify(
            error={"code": 400, "message": "No updatable fields were recognised."}
        ), 400

    assignments = ", ".join(f"{key} = ?" for key in clean)
    values = list(clean.values())
    db = get_db()
    db.execute(
        f"UPDATE task SET {assignments}, updated_at = datetime('now') WHERE id = ?",
        (*values, task_id),
    )
    db.commit()
    return jsonify({"data": dict(_load_owned_task(task_id))})


@bp.delete("/tasks/<int:task_id>")
def delete_task(task_id: int):
    """Delete an owned task; returns 204 with an empty body."""
    denied = _auth_guard()
    if denied is not None:
        return denied

    if _load_owned_task(task_id) is None:
        return jsonify(
            error={"code": 404, "message": "The requested resource was not found."}
        ), 404

    db = get_db()
    db.execute("DELETE FROM task WHERE id = ?", (task_id,))
    db.commit()
    return "", 204
