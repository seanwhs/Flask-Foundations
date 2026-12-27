# TaskPilot — MIT License, see the repository LICENSE file.
"""Dashboard and task CRUD routes (HTML for people).

- Every view is protected with ``@login_required``.
- Ownership is enforced by filtering on ``owner_id``; foreign tasks 404 so we
  never confirm that a task ID exists for someone else.
- All SQL is parameterised — user input never reaches the query string itself.
"""

from __future__ import annotations

from datetime import datetime

from flask import (
    Blueprint,
    abort,
    flash,
    g,
    redirect,
    render_template,
    request,
    url_for,
)

from .auth import login_required
from .db import get_db

bp = Blueprint("tasks", __name__)

VALID_STATUSES = ("todo", "doing", "done")
VALID_PRIORITIES = (1, 2, 3)
PRIORITY_LABELS = {1: "High", 2: "Normal", 3: "Low"}
MAX_TITLE_LENGTH = 120


@bp.route("/")
@login_required
def index():
    """Dashboard: the signed-in user's tasks with optional filters."""
    status = request.args.get("status", "all")
    if status not in {"all", *VALID_STATUSES}:
        abort(400, description="Unknown status filter.")

    priority_raw = request.args.get("priority", "all")
    if priority_raw != "all" and priority_raw not in {"1", "2", "3"}:
        abort(400, description="Unknown priority filter.")
    show_priority = None if priority_raw == "all" else int(priority_raw)

    db = get_db()
    query = (
        "SELECT id, title, details, status, priority, due_date, created_at, updated_at"
        " FROM task WHERE owner_id = ?"
    )
    params: list[object] = [g.user["id"]]
    if status != "all":
        query += " AND status = ?"
        params.append(status)
    if show_priority is not None:
        query += " AND priority = ?"
        params.append(show_priority)
    query += " ORDER BY priority ASC, due_date ASC, created_at DESC"

    rows = db.execute(query, params).fetchall()
    return render_template(
        "tasks/index.html",
        tasks=[dict(row) for row in rows],
        status_filter=status,
        priority_filter=priority_raw,
        priority_labels=PRIORITY_LABELS,
    )


def _validate_task_form() -> tuple[dict, list[str]]:
    """Parse and validate the shared create/edit form; returns (data, errors)."""
    errors: list[str] = []
    data: dict[str, object] = {}

    title = (request.form.get("title") or "").strip()
    if not title:
        errors.append("A task title is required.")
    elif len(title) > MAX_TITLE_LENGTH:
        errors.append(f"Keep the title under {MAX_TITLE_LENGTH} characters.")
    data["title"] = title

    data["details"] = (request.form.get("details") or "").strip()

    status = request.form.get("status", "todo")
    if status not in VALID_STATUSES:
        errors.append("Status must be todo, doing, or done.")
    data["status"] = status

    try:
        priority = int(request.form.get("priority", "2"))
    except ValueError:
        priority = -1
    if priority not in VALID_PRIORITIES:
        errors.append("Priority must be 1 (High), 2 (Normal), or 3 (Low).")
    data["priority"] = priority

    due_date = (request.form.get("due_date") or "").strip()
    if due_date:
        try:
            datetime.strptime(due_date, "%Y-%m-%d")
        except ValueError:
            errors.append("Due date must use the YYYY-MM-DD format.")
    data["due_date"] = due_date or None

    return data, errors


@bp.route("/tasks/new", methods=["GET", "POST"])
@login_required
def create():
    """Show the new-task form and handle its submission."""
    if request.method == "POST":
        data, errors = _validate_task_form()
        if errors:
            for message in errors:
                flash(message, "error")
            return render_template("tasks/form.html", mode="create", task=data)

        db = get_db()
        db.execute(
            "INSERT INTO task (owner_id, title, details, status, priority, due_date)"
            " VALUES (?, ?, ?, ?, ?, ?)",
            (
                g.user["id"],
                data["title"],
                data["details"],
                data["status"],
                data["priority"],
                data["due_date"],
            ),
        )
        db.commit()
        flash("Task created.", "success")
        return redirect(url_for("tasks.index"))

    return render_template("tasks/form.html", mode="create", task={})


def _load_owned_task(task_id: int) -> dict:
    """Fetch a task owned by the current user or abort with 404."""
    row = get_db().execute(
        "SELECT id, owner_id, title, details, status, priority, due_date"
        " FROM task WHERE id = ? AND owner_id = ?",
        (task_id, g.user["id"]),
    ).fetchone()
    if row is None:
        abort(404)
    return dict(row)


@bp.route("/tasks/<int:task_id>/edit", methods=["GET", "POST"])
@login_required
def edit(task_id: int):
    """Show the edit form and apply changes for an owned task."""
    task = _load_owned_task(task_id)
    if request.method == "POST":
        data, errors = _validate_task_form()
        if errors:
            for message in errors:
                flash(message, "error")
            data["id"] = task_id
            return render_template("tasks/form.html", mode="edit", task=data)

        db = get_db()
        db.execute(
            "UPDATE task SET title = ?, details = ?, status = ?, priority = ?,"
            " due_date = ?, updated_at = datetime('now') WHERE id = ?",
            (
                data["title"],
                data["details"],
                data["status"],
                data["priority"],
                data["due_date"],
                task_id,
            ),
        )
        db.commit()
        flash("Task updated.", "success")
        return redirect(url_for("tasks.index"))

    return render_template("tasks/form.html", mode="edit", task=task)


@bp.route("/tasks/<int:task_id>/status", methods=["POST"])
@login_required
def update_status(task_id: int):
    """Move a task between todo/doing/done (used by dashboard buttons)."""
    new_status = request.form.get("status", "")
    if new_status not in VALID_STATUSES:
        abort(400, description="Invalid status value.")
    _load_owned_task(task_id)

    db = get_db()
    db.execute(
        "UPDATE task SET status = ?, updated_at = datetime('now') WHERE id = ?",
        (new_status, task_id),
    )
    db.commit()
    flash(f"Task moved to “{new_status}”.", "success")
    return redirect(request.referrer or url_for("tasks.index"))


@bp.route("/tasks/<int:task_id>/delete", methods=["POST"])
@login_required
def delete(task_id: int):
    """Delete an owned task (POST only, so crawlers/links can't destroy data)."""
    _load_owned_task(task_id)
    db = get_db()
    db.execute("DELETE FROM task WHERE id = ?", (task_id,))
    db.commit()
    flash("Task deleted.", "info")
    return redirect(url_for("tasks.index"))
