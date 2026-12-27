# Part 2 — Routing, Dynamic URLs & Redirection

> **Status:** Completed: Parts 0–1 | **Active:** Part 2 — routing | **Next:** Part 3 — Templates with Jinja

## The Target

You can declare static and dynamic routes, use URL converters, redirect users,
and generate URLs safely with `url_for`. TaskPilot leans on this everywhere:
`/tasks/<int:task_id>/edit`, `/tasks/<int:task_id>/status`, and redirects
after every successful write.

## The Concept

- **What:** a *route* is the binding between a URL pattern and a Python
  function. Flask re-checks the pattern whenever the app starts (which is why
  the dev server restarts on save).
- **Why:** routing is the app's front door — everything else (auth, data,
  templates) hangs off it.
- **When:** dynamic segments appear whenever the URL identifies a resource:
  `/tasks/42/edit` rather than `/edit-task?id=42`. Clean, guessable URLs are
  also better for users and logs.
- **How:** converters constrain the type: `<int:task_id>` only matches digits,
  `<string:slug>` (default) matches text without slashes, `<path:...>` allows
  slashes, `<uuid:...>` and `<float:...>` also exist. If the converter fails,
  Flask answers **404** before your function runs.

`url_for(endpoint, **values)` builds URLs from endpoint names, so renaming a
route never breaks your links. It also handles URL-escaping — never
hand-concatenate user data into URLs.

## The Implementation

Extend `app.py` from Part 1:

```python
"""Part 2: static routes, converters, redirects."""
from flask import Flask, redirect, url_for

app = Flask(__name__)


@app.route("/")
def index():
    return "<h1>Routing gym</h1><ul><li><a href='/tasks/7'>/tasks/7</a></li>"
    "</ul>"


@app.route("/tasks/<int:task_id>")
def show_task(task_id: int):
    return f"<h1>Task #{task_id}</h1><p>Loaded with the int converter.</p>"


@app.route("/tasks/<int:task_id>/edit")
def edit_task(task_id: int):
    # Pretend we edited; now go back to the task page — the real app does this
    # after every successful POST (see tasks.py update_status in app/).
    return redirect(url_for("show_task", task_id=task_id))


@app.route("/old-home")
def old_home():
    """Permanent redirect pattern for renamed pages."""
    return redirect(url_for("index"), code=308)


if __name__ == "__main__":
    app.run(debug=True)
```

> The string split inside the list above is a typo-trap on purpose: write the
> `return` as a single line in your file. (This is what the workbook's
> debugging challenges look like.)

Corrected `index`:

```python
@app.route("/")
def index():
    return "<h1>Routing gym</h1><p><a href='/tasks/7'>/tasks/7</a></p>"
```

## The Verification

```bash
python app.py
```

1. `http://127.0.0.1:5000/tasks/7` → "Task #7".
2. `http://127.0.0.1:5000/tasks/abc` → **404** (the `<int:` converter refused
   non-digits — before your function ever ran).
3. `curl -i http://127.0.0.1:5000/old-home` → `308 Permanent Redirect` with
   `Location: /`.
4. `curl -i http://127.0.0.1:5000/tasks/7/edit` → `302` with `Location: /tasks/7`.

## Route rules in the real app

Compare with `app/taskpilot/tasks.py` in the repository:

| Rule | Purpose |
| --- | --- |
| `@bp.route("/")` | Dashboard |
| `@bp.route("/tasks/new", methods=["GET", "POST"])` | Create form + submit |
| `@bp.route("/tasks/<int:task_id>/edit", methods=["GET", "POST"])` | Edit |
| `@bp.route("/tasks/<int:task_id>/status", methods=["POST"])` | Status moves |
| `@bp.route("/tasks/<int:task_id>/delete", methods=["POST"])` | Delete |

Note that destructive endpoints are **POST-only**. A GET link that deletes
would be triggered by web crawlers, link previews, and CSRF attacks; the POST
requirement is your first line of defense.

## Pitfalls

- **Trailing slashes:** `/tasks/7/` redirects to `/tasks/7` (Flask normalises
  it) — but a route defined *with* a slash and requested *without* it 404s.
  Pick one convention: no trailing slash.
- **Forgetting `methods=["POST"]`** produces `405 Method Not Allowed` —
  usually the form's `method` attribute and the route disagree.
- **Building URLs by string fiddling** (`f"/tasks/{task_id}"`) breaks when the
  app moves under a prefix; always use `url_for`.

## Checkpoint

1. What status code does `/tasks/abc` return for a `<int:task_id>` route, and
   why?
2. Why do delete endpoints accept POST only?
3. What does `redirect(url_for(...))` return — a page, or something else?

Answers: workbook Answer Key A.
