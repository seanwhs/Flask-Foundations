# Part 7 — Auth & Sessions

> **Status:** Completed: Parts 0–6 | **Active:** Part 7 — auth & sessions | **Next:** Part 8 — REST API, Tests & Deployment

## The Target

You can implement registration, login, and logout with hashed passwords and
signed session cookies, protect views with `login_required`, and shut down
the two classic auth bugs: **open redirects** and **session fixation**.
TaskPilot's `app/taskpilot/auth.py` and `tests/test_auth.py` (10 tests) are
the reference.

## The Concept

- **What:** authentication = proving who a user is. Sessions = remembering
  the proof across requests.
- **Why:** almost every app needs it, and hand-rolled versions go wrong in
  famous ways (plaintext passwords, predictable cookies, redirect hijacks).
- **When:** before anything user-specific exists — you cannot build an
  owner-scoped dashboard without an owner.
- **How:**
  - Passwords: `generate_password_hash()` (Werkzeug, salted PBKDF2/scrypt by
    default) at registration; `check_password_hash()` at login. Plaintext
    passwords are never stored, logged, or emailed.
  - Sessions: Flask's `session` is a cookie signed with `SECRET_KEY` — the
    browser can read it but cannot tamper with it without invalidating the
    signature.
  - Login/logout both call `session.clear()` first — a fresh session per
    login prevents fixation (an attacker pre-setting a known session id).
  - `g.user` is loaded in a `before_app_request` hook on every request.

The `next` redirect must be validated. `?next=//evil.example` is a
cross-site trap; TaskPilot's guard:

```python
def _safe_next(target):
    if target and target.startswith("/") and not target.startswith("//"):
        return target
    return url_for("tasks.index")
```

Only same-site absolute paths pass; everything else falls back to the
dashboard. Test: `tests/test_auth.py::test_login_redirect_rejects_open_redirect`.

## The Implementation

Core of `auth.py` (full file in `app/taskpilot/auth.py`):

```python
bp = Blueprint("auth", __name__, url_prefix="/auth")
USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9_.-]{3,32}$")
MIN_PASSWORD_LENGTH = 8


@bp.before_app_request
def load_logged_in_user():
    user_id = session.get("user_id")
    g.user = None
    if user_id is not None:
        row = get_db().execute(
            "SELECT * FROM user WHERE id = ?", (user_id,)
        ).fetchone()
        if row is None:
            session.clear()          # stale cookie after a DB reset
        else:
            g.user = dict(row)


@bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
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
                return redirect(url_for("tasks.index"))
        flash(error, "error")
    return render_template("auth/register.html")
```

Protecting a view (from `tasks.py`):

```python
@bp.route("/")
@login_required
def index():
    ...
```

## The Verification

```bash
flask --app taskpilot init-db --seed
flask --app taskpilot run --debug
```

1. Register a new user → you land on the dashboard, logged in.
2. Log out, then log in with the seeded `demo` / `demo-pass-123`.
3. `curl -i http://127.0.0.1:5000/` (anonymous) → `302` to
   `/auth/login?next=/`.
4. Inspect your session cookie in DevTools → it is `session=…` with a
   tamper-proof signature. Edit one character in DevTools and refresh: Flask
   treats you as logged out (signature mismatch).
5. `pytest tests/test_auth.py` → 10 passed — including the open-redirect
   guard and a test proving the stored `password_hash` is never the
   plaintext.

## Pitfalls

- **Storing the raw password** "just for the password-reset email" — never.
  Reset works by *replacing* the hash with a new one.
- **`SECRET_KEY` committed to git** — load it from config/env in production
  (Part 8). The `"dev-change-me"` default exists only so a fresh clone boots.
- **Logging out with GET** — a link `<a href="/auth/logout">` lets any
  page/log/preview log users out. TaskPilot's logout is POST-only.
- **Duplicate-username confusion** — the early-return redirect for
  logged-in users bit even our own test suite (see
  `test_register_rejects_duplicate_username`); log out before re-registering
  in your manual tests too.

## Checkpoint

1. What does the `session` cookie contain, and what keeps it tamper-proof?
2. Why does login call `session.clear()` *before* setting `user_id`?
3. Which two characters at the start of `next=//host` trigger the open-redirect
   guard?

Answers: workbook Answer Key C.
