# Part 4 — Forms & User Input

> **Status:** Completed: Parts 0–3 | **Active:** Part 4 — forms | **Next:** Part 5 — Data with SQLite

## The Target

You can read form data from `request.form`, validate it server-side, show
error messages with `flash()`, and redirect after success
(**Post/Redirect/Get**). TaskPilot's create/edit form
(`app/taskpilot/templates/tasks/form.html` + `_validate_task_form()` in
`tasks.py`) is the production version of everything here.

## The Concept

- **What:** an HTML `<form>` POSTs fields to a route; Flask exposes them on
  `request.form`.
- **Why:** input is the border of your system. Everything a user submits is
  untrusted until validated — this is where title lengths, status enums, and
  date formats get enforced (the browser can only *advise*; never trust
  client-side validation alone).
- **When:** every write operation. Reads use query strings
  (`request.args`) instead.
- **How:** the pattern is always:

```text
GET  → render empty form
POST → validate
        ├─ errors  → re-render form with errors + previous input
        └─ success → save, flash, redirect (Post/Redirect/Get)
```

**Post/Redirect/Get** prevents the "resubmit the payment" problem: after a
successful POST, redirecting to a GET page means refresh and back buttons
cannot replay the write.

Validation lives in one function so create and edit share the same rules —
in TaskPilot that is `_validate_task_form()` returning `(data, errors)`.

## The Implementation

Add to the Part 3 lab (or start fresh):

```python
"""Part 4: forms, validation, Post/Redirect/Get."""
from flask import Flask, flash, redirect, render_template, request, url_for

app = Flask(__name__)
app.secret_key = "lab-secret-key"

VALID_STATUSES = ("todo", "doing", "done")
MAX_TITLE_LENGTH = 120


@app.route("/new", methods=["GET", "POST"])
def new_task():
    if request.method == "POST":
        title = (request.form.get("title") or "").strip()
        status = request.form.get("status", "todo")

        errors = []
        if not title:
            errors.append("A task title is required.")
        elif len(title) > MAX_TITLE_LENGTH:
            errors.append(f"Keep the title under {MAX_TITLE_LENGTH} characters.")
        if status not in VALID_STATUSES:
            errors.append("Status must be todo, doing, or done.")

        if errors:
            for message in errors:
                flash(message, "error")
            # Re-render with the user's input so nothing is lost:
            return render_template("new.html", title=title, status=status)

        flash("Task created.", "success")
        return redirect(url_for("tasks"))  # Post/Redirect/Get

    return render_template("new.html", title="", status="todo")
```

`templates/new.html`:

```html
{% extends "base.html" %}
{% block content %}
<h1>New task</h1>
<form method="post">
  <label for="title">Title</label>
  <input id="title" name="title" maxlength="120" value="{{ title }}">
  <label for="status">Status</label>
  <select id="status" name="status">
    {% for value in ['todo', 'doing', 'done'] %}
    <option value="{{ value }}" {% if status == value %}selected{% endif %}>{{ value }}</option>
    {% endfor %}
  </select>
  <button type="submit">Create</button>
</form>
{% endblock %}
```

## The Verification

1. Submit an empty form → "A task title is required." appears, and your
   (empty) title selection is preserved.
2. Submit `status: archived` → status error appears.
3. Submit a valid task → redirect to the list with a success flash; refresh
   the page (F5) **twice** — no duplicate task, because the redirect broke the
   POST replay.
4. `curl -X POST -d "title=&status=archived" http://127.0.0.1:5000/new -i`
   returns the form page with both errors — validation is server-side, not
   JavaScript.

## Pitfalls

- **GET forms that write** — a `<form method="get">` puts data in the URL and
  lets caches replay it. Writes are POST.
- **`request.form["title"]` KeyError** — a field missing from the submit
  raises; `request.form.get("title")` returns `None` you can handle.
- **Trusting the `maxlength` attribute** — it is a UI hint; the server re-checks
  everything (TaskPilot does in `_validate_task_form`).
- **Redirecting to `request.referrer` blindly** — referrers can be forged;
  TaskPilot falls back to `url_for("tasks.index")`.

## Checkpoint

1. Why redirect after a successful POST?
2. Where does Flask put query-string data vs. form data?
3. Your edit form shows stale values after validation failure. What went
   wrong?

Answers: workbook Answer Key B.
