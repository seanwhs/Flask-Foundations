# TaskPilot — MIT License, see the repository LICENSE file.
"""Authentication routes: register, log in, log out.

Security rules demonstrated here:

- Passwords are stored only as Werkzeug hashes (never plaintext).
- Sessions are signed cookies; ``session.clear()`` on login/logout prevents
  session fixation.
- The ``next`` redirect is validated to stop open-redirect attacks.
- ``login_required`` is a decorator so views declare their own rules.
"""

from __future__ import annotations

import functools
import re
import sqlite3

from flask import (
    Blueprint,
    flash,
    g,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

from .db import get_db

bp = Blueprint("auth", __name__, url_prefix="/auth")

USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9_.-]{3,32}$")
MIN_PASSWORD_LENGTH = 8


def _safe_next(target: str | None) -> str:
    """Return a same-site relative redirect target, or the dashboard."""
    if target and target.startswith("/") and not target.startswith("//"):
        return target
    return url_for("tasks.index")


@bp.before_app_request
def load_logged_in_user() -> None:
    """Attach the current user (dict or None) to flask.g for every request."""
    user_id = session.get("user_id")
    g.user = None
    if user_id is None:
        return
    row = get_db().execute("SELECT * FROM user WHERE id = ?", (user_id,)).fetchone()
    if row is None:
        # The account vanished (e.g. fresh database); drop the stale session.
        session.clear()
        return
    g.user = dict(row)


def login_required(view):
    """Decorator: redirect anonymous users to the login page."""

    @functools.wraps(view)
    def wrapped_view(**kwargs):
        if g.user is None:
            return redirect(url_for("auth.login", next=request.path))
        return view(**kwargs)

    return wrapped_view


@bp.route("/register", methods=["GET", "POST"])
def register():
    """Create a new account."""
    if g.user is not None:
        return redirect(url_for("tasks.index"))

    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        display_name = (request.form.get("display_name") or "").strip()
        password = request.form.get("password") or ""
        error = _validate_registration(username, password)

        if error is None:
            db = get_db()
            try:
                cursor = db.execute(
                    "INSERT INTO user (username, password_hash, display_name)"
                    " VALUES (?, ?, ?)",
                    (username, generate_password_hash(password), display_name),
                )
                db.commit()
            except sqlite3.IntegrityError:
                error = f"Username “{username}” is already registered."
            else:
                session.clear()
                session["user_id"] = int(cursor.lastrowid)
                flash("Welcome to TaskPilot! Your account is ready.", "success")
                return redirect(_safe_next(request.args.get("next")))

        flash(error, "error")

    return render_template("auth/register.html")


def _validate_registration(username: str, password: str) -> str | None:
    """Return an error message for invalid input, or None when valid."""
    if not USERNAME_PATTERN.match(username):
        return (
            "Usernames need 3-32 characters and may only contain letters, "
            "numbers, dots, dashes, and underscores."
        )
    if len(password) < MIN_PASSWORD_LENGTH:
        return f"Passwords must be at least {MIN_PASSWORD_LENGTH} characters long."
    return None


@bp.route("/login", methods=["GET", "POST"])
def login():
    """Verify credentials and start a fresh session."""
    if g.user is not None:
        return redirect(url_for("tasks.index"))

    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""
        db = get_db()
        row = db.execute(
            "SELECT * FROM user WHERE username = ?", (username,)
        ).fetchone()
        error = None
        if row is None or not check_password_hash(row["password_hash"], password):
            error = "Incorrect username or password."
        if error is None:
            session.clear()
            session["user_id"] = int(row["id"])
            flash("Logged in successfully.", "success")
            return redirect(_safe_next(request.args.get("next")))
        flash(error, "error")

    return render_template("auth/login.html")


@bp.route("/logout", methods=["POST"])
def logout():
    """End the session (POST only so links/CSRF can't log users out)."""
    session.clear()
    flash("You have been logged out.", "info")
    return redirect(url_for("auth.login"))
