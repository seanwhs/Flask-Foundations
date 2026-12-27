# Part 3 — Templates with Jinja

> **Status:** Completed: Parts 0–2 | **Active:** Part 3 — Jinja templates | **Next:** Part 4 — Forms & User Input

## The Target

You can render templates with data, build a page skeleton with **template
inheritance**, auto-escape output, and iterate over Python data in HTML.
TaskPilot's dashboard (`app/taskpilot/templates/tasks/index.html`) is exactly
this: a base layout extended by a page that loops over tasks and badges.

## The Concept

- **What:** Jinja is Flask's templating language — HTML files with
  placeholders (`{{ ... }}`) and control blocks (`{% ... %}`).
- **Why:** string concatenation in Python does not scale and is an XSS hazard;
  templates keep markup in markup files and auto-escape everything.
- **When:** any HTML response beyond a trivial greeting.
- **How:** `render_template("tasks/index.html", tasks=tasks)` looks the file
  up in the app's `templates/` folder and substitutes your variables.

Three Jinja constructs cover 90% of usage:

| Construct | Example | Meaning |
| --- | --- | --- |
| Expression | `{{ task.title }}` | Output a value (auto-escaped) |
| Statement | `{% for t in tasks %}…{% endfor %}` | Control flow |
| Comment | `{# internal note #}` | Stripped from output |

**Auto-escaping** converts `<`, `>`, `&` in *your data* to safe entities, so a
task titled `<script>alert(1)</script>` renders as text, not code. This is
the single most important security behavior in templating — the workbook's
XSS Pitfall Trap Lab walks through it.

**Inheritance**: `base.html` defines the skeleton (top bar, flashes, footer);
pages extend it and fill named `{% block %}`s. One place to fix the nav, one
CSS link, one footer.

## The Implementation

Folder layout:

```text
lab/
├── app.py
└── templates/
    ├── base.html
    └── tasks.html
```

`templates/base.html` (abridged; the real one is `app/taskpilot/templates/base.html`):

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Lab{% endblock %}</title>
</head>
<body>
  {% with messages = get_flashed_messages(with_categories=true) %}
    <ul class="flashes">
      {% for category, message in messages %}
        <li class="flash flash-{{ category }}">{{ message }}</li>
      {% endfor %}
    </ul>
  {% endwith %}
  {% block content %}{% endblock %}
</body>
</html>
```

`templates/tasks.html`:

```html
{% extends "base.html" %}
{% block title %}Tasks{% endblock %}
{% block content %}
<h1>Tasks for {{ owner }}</h1>
{% if tasks %}
<ul>
  {% for task in tasks %}
  <li>
    <strong>{{ task['title'] }}</strong>
    <span class="badge badge-{{ task['status'] }}">{{ task['status'] }}</span>
    {% if task['priority'] == 1 %}<em>high priority</em>{% endif %}
  </li>
  {% endfor %}
</ul>
{% else %}
<p>No tasks yet — create your first one.</p>
{% endif %}
{% endblock %}
```

`app.py`:

```python
"""Part 3: render_template with inheritance and iteration."""
from flask import Flask, flash, redirect, render_template, url_for

app = Flask(__name__)
app.secret_key = "lab-secret-key"

SAMPLE_TASKS = [  # fictional sample data for teaching
    {"title": "Draft the onboarding checklist", "status": "doing", "priority": 1},
    {"title": "Review the backup runbook", "status": "todo", "priority": 2},
]


@app.route("/seed-flash")
def seed_flash():
    flash("Welcome back!", "success")
    flash("This is how error banners start.", "error")
    return redirect(url_for("tasks"))


@app.route("/")
@app.route("/tasks")
def tasks():
    return render_template("tasks.html", owner="Demo User", tasks=SAMPLE_TASKS)


if __name__ == "__main__":
    app.run(debug=True)
```

## The Verification

1. `http://127.0.0.1:5000/tasks` shows both tasks; the high-priority one is
   italic.
2. `http://127.0.0.1:5000/seed-flash` redirects and then renders both flash
   banners exactly once (flashes are consumed on read).
3. Add a sample task with `{"title": "<script>alert(1)</script>", ...}` to
   `SAMPLE_TASKS` — it renders as harmless text. Check the page source: you
   will see `&lt;script&gt;`.
4. Filter exercise: change the loop to skip `done` tasks with
   `{% for task in tasks if task['status'] != 'done' %}` and confirm it works.

## Pitfalls

- **`TemplateNotFound`** — wrong subfolder. `render_template("tasks.html")`
  looks in `templates/`, not `templates/tasks/`.
- **Disabling auto-escape** (`| safe`) on user data — this is the classic XSS
  hole. Use `| safe` only on markup *you* generated and understand.
- **Undefined surprises** — `{{ task['tilte'] }}` (typo) renders nothing on
  Jinja's default undefined; strict checking in the workbook shows how to
  surface these at development time.

## Checkpoint

1. What is the difference between `{{ }}` and `{% %}`?
2. What does auto-escaping protect against, and when would `| safe` be
   acceptable?
3. Why did the flash message disappear after one render?

Answers: workbook Answer Key A.
