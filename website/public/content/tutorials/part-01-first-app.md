# Part 1 — Your First Flask App

> **Status:** Completed: Part 0 | **Active:** Part 1 — first app | **Next:** Part 2 — Routing & URLs

## The Target

At the end of this part you have a running Flask server that answers
`http://127.0.0.1:5000/` with a greeting page, and you understand the
request/response cycle that every later part builds on. In the final TaskPilot
app, this step corresponds to the factory in `app/taskpilot/__init__.py`
(reduced here to its first form).

## The Concept

**What** is Flask? A *micro web framework*: a library that maps URLs to
Python functions and hands back web responses, with only the essentials
(routing, requests, responses, templating) built in.

**Why** choose a micro framework for learning? Because the whole request
lifecycle fits in your head. Bigger frameworks pre-wire databases, auth, and
asset pipelines; Flask lets each piece appear exactly when you need it.

**When** do you use Flask in production? Small services, internal tools,
dashboards, and APIs — which is most internal software. This course's closing
chapter covers when *not* to use it (heavy async workloads, battery-included
CRUD admin needs).

**How** does a request work? Four steps, forever:

1. The browser sends an **HTTP request** (method + path + headers).
2. Flask matches the path to a **route** you declared.
3. Your **view function** runs and returns a response (HTML string, template,
   JSON…).
4. Flask wraps it in an **HTTP response** and the browser renders it.

## The Implementation

Create the tutorial workspace (keep it separate from the finished `app/`):

```bash
mkdir -p ~/flask-foundations-lab && cd ~/flask-foundations-lab
python3 -m venv .venv && source .venv/bin/activate
pip install flask==3.1.3
```

Save as `app.py`:

```python
"""Part 1: the smallest useful Flask app."""
from flask import Flask

app = Flask(__name__)


@app.route("/")
def index():
    """Handle GET / — return a minimal HTML page."""
    return "<h1>Hello, Flask Foundations!</h1><p>Request/response cycle: online.</p>"


if __name__ == "__main__":
    app.run(debug=True)
```

Run it:

```bash
python app.py
```

## The Verification

1. Visit `http://127.0.0.1:5000/` — you should see the greeting.
2. In another terminal, confirm the exact HTTP exchange:

```bash
curl -i http://127.0.0.1:5000/
```

Expected (abridged):

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<h1>Hello, Flask Foundations!</h1>...
```

3. Stop the server with `Ctrl+C`. Note in your Mastery Tracker: *Part 1
   complete*.

## Pitfalls (preview of workbook Lab 1)

- **"ModuleNotFoundError: flask"** — you activated the wrong (or no)
  virtualenv. Run `pip install flask` inside the activated one, or re-activate.
- **Port already in use** — the previous server is still running (`lsof -i :5000`
  to find it) or use `app.run(debug=True, port=5001)`.
- **`debug=True` in production** — the interactive debugger is a remote code
  execution risk. It is for development only; Part 8 and workbook Lab 9 drill
  this.

## Checkpoint

1. What are the four steps of the request/response cycle?
2. Why does `@app.route("/")` need to sit directly above a function?
3. What does `debug=True` do, and why must it never run in production?

Answers are in `books/companion-workbook.pdf`, Answer Key A.
