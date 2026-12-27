# TaskPilot — MIT License, see the repository LICENSE file.
"""Factory configuration and instance-path behaviour."""

from __future__ import annotations

import os

import flask

from taskpilot import create_app


def test_create_app_returns_flask_instance():
    app = create_app()
    assert isinstance(app, flask.Flask)
    assert app.config["SECRET_KEY"]


def test_test_config_overrides_defaults(tmp_path):
    database = tmp_path / "custom.sqlite"
    app = create_app({"DATABASE": str(database)})
    assert app.config["DATABASE"] == str(database)


def test_instance_path_created():
    app = create_app()
    assert os.path.isdir(app.instance_path)
