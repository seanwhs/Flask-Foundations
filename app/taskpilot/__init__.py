# TaskPilot — the reference application for Flask Foundations
# MIT License — see the LICENSE file at the repository root.
"""TaskPilot application factory.

TaskPilot is a small, production-shaped team task tracker used throughout the
Flask Foundations book, tutorials, and training kit. It demonstrates:

- the application-factory pattern with instance-relative configuration,
- SQLite access through ``g`` with teardown cleanup,
- authentication with Werkzeug password hashing and signed session cookies,
- blueprint-based organisation (``auth``, ``tasks``, ``api``),
- HTML routes for people and JSON routes for programs, and
- hardened responses (security headers, JSON error contracts, safe redirects).
"""

from __future__ import annotations

import os

from flask import Flask, render_template, request
from werkzeug.exceptions import HTTPException


def create_app(test_config: dict | None = None) -> Flask:
    """Create and configure the TaskPilot application.

    Args:
        test_config: Optional mapping that overrides defaults. Tests pass a
            temporary ``DATABASE`` path and ``TESTING=True`` here.

    Returns:
        A fully configured :class:`flask.Flask` application instance.
    """
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY="dev-change-me",  # overridden by config.py or test_config
        DATABASE=os.path.join(app.instance_path, "taskpilot.sqlite"),
    )

    if test_config is None:
        # Load instance/config.py when it exists; stay silent when it does not
        # so a fresh checkout runs out of the box.
        app.config.from_pyfile("config.py", silent=True)
    else:
        app.config.from_mapping(test_config)

    os.makedirs(app.instance_path, exist_ok=True)

    # Database lifecycle (schema command, teardown, connection helpers).
    from . import db

    db.init_app(app)

    # Feature blueprints.
    from . import api, auth, tasks

    app.register_blueprint(auth.bp)
    app.register_blueprint(tasks.bp)
    app.register_blueprint(api.bp, url_prefix="/api/v1")

    # ---- Error handling -------------------------------------------------
    @app.errorhandler(HTTPException)
    def handle_http_exception(error: HTTPException):
        """Render HTML errors for browsers, JSON errors for the API."""
        if _wants_json():
            return (
                _json_error(error.code or 500, error.description or ""),
                error.code or 500,
            )
        template = _error_template(error.code or 500)
        return render_template(template, error=error), error.code or 500

    @app.errorhandler(Exception)
    def handle_unexpected_error(error: Exception):
        """Last-resort handler so users never see a raw traceback."""
        app.logger.exception("Unhandled error: %s", error)
        if _wants_json():
            return (
                _json_error(500, "Something went wrong on our side. Try again shortly."),
                500,
            )
        return render_template("errors/500.html", error=None), 500

    # ---- Response hardening ---------------------------------------------
    @app.after_request
    def apply_security_headers(response):
        """Attach baseline security headers to every response."""
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; style-src 'self'; img-src 'self' data:",
        )
        return response

    return app


def _wants_json() -> bool:
    """Return True when the request targets the JSON API."""
    return request.path.startswith("/api/")


def _json_error(code: int, description: str) -> dict:
    """Build the stable JSON error contract used by /api/v1."""
    messages = {
        400: "The request payload failed validation.",
        401: "Authentication required. Log in and retry with your session cookie.",
        404: "The requested resource was not found.",
        405: "HTTP method not allowed for this endpoint.",
        500: "Something went wrong on our side. Try again shortly.",
    }
    detail = description if description and code == 400 else messages.get(code, description)
    return {"error": {"code": code, "message": detail}}


def _error_template(code: int) -> str:
    """Pick an error template, falling back to the generic one."""
    specific = f"errors/{code}.html"
    # Jinja will raise TemplateNotFound for codes without a template.
    try:
        from flask import current_app

        current_app.jinja_env.get_or_select_template(specific)
        return specific
    except Exception:
        return "errors/generic.html"
