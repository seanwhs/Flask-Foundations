# TaskPilot — MIT License, see the repository LICENSE file.
"""Bundled sample data for TaskPilot.

Every record below is fictional sample data created for the Flask Foundations
course. Passwords are intentionally weak-looking demo credentials and are only
used inside the local sample database; they must never be reused anywhere real.
"""

from __future__ import annotations

from werkzeug.security import generate_password_hash

SAMPLE_USERS: list[dict[str, str]] = [
    {"username": "demo", "password": "demo-pass-123", "display_name": "Demo User"},
    {"username": "priya", "password": "priya-pass-123", "display_name": "Priya Sharma"},
    {"username": "weilong", "password": "weilong-pass-123", "display_name": "Tan Wei Long"},
]

SAMPLE_TASKS: list[dict[str, object]] = [
    {
        "owner": "demo",
        "title": "Draft the onboarding checklist for new engineers",
        "details": "Cover laptop setup, repo access, and the first-week reading list.",
        "status": "doing",
        "priority": 1,
        "due_date": "2026-01-16",
    },
    {
        "owner": "demo",
        "title": "Review the staging backup restore runbook",
        "details": "Confirm the restore time budget stays under 30 minutes.",
        "status": "todo",
        "priority": 2,
        "due_date": "2026-01-23",
    },
    {
        "owner": "demo",
        "title": "File expense report for last sprint's workshop",
        "details": "",
        "status": "done",
        "priority": 3,
        "due_date": None,
    },
    {
        "owner": "priya",
        "title": "Prepare Flask Foundations lab environment",
        "details": "Virtualenvs, sample database, and the lint checklist.",
        "status": "doing",
        "priority": 1,
        "due_date": "2026-01-12",
    },
    {
        "owner": "priya",
        "title": "Summarise API error-contract feedback from reviewers",
        "details": "Group comments by theme and propose a fix list.",
        "status": "todo",
        "priority": 2,
        "due_date": "2026-01-30",
    },
    {
        "owner": "weilong",
        "title": "Rotating the staging database credentials",
        "details": "Coordinate with the ops window and update the vault entry.",
        "status": "todo",
        "priority": 1,
        "due_date": "2026-01-19",
    },
    {
        "owner": "weilong",
        "title": "Archive screenshots from the retired training portal",
        "details": "Keep only assets with a clear license note.",
        "status": "done",
        "priority": 3,
        "due_date": None,
    },
]


def hash_password(plain: str) -> str:
    """Hash a sample-data password with Werkzeug's default scheme."""
    return generate_password_hash(plain)
