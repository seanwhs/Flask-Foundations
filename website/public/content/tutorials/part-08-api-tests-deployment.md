# Part 8 — REST API, Tests & Deployment Hardening

> **Status:** Completed: Parts 0–7 | **Active:** Part 8 — API, tests, deployment | **Next:** Capstone — review the full app in `app/`, then the workbook's Pitfall Trap Labs

## The Target

The finished TaskPilot: a JSON API with a stable error contract, a full
pytest suite, security headers on every response, and a deployment checklist
that separates development from production. This is the state of `app/` in
the repository — 48 tests, all green.

## The Concept

**What** is a REST API here? Same app, different dialect: JSON in/out instead
of HTML, a predictable URL scheme, and status codes that mean what the
spec says (200 OK, 201 Created + `Location`, 204 No Content, 400 validation,
401 unauthenticated, 404 not-found-or-not-yours).

**Why** build it? Because programs — test suites, dashboards, cron jobs, AI
agents — consume the same data humans do, and HTML scraping is brittle. A
versioned prefix (`/api/v1/`) lets the contract evolve without breaking
clients.

**When** do the tests matter? Always, but especially before deploys: the
suite *is* the specification. `conftest.py` gives every test a fresh app and
temporary database, so nothing leaks between tests (**deterministic teardown**
— the fixture yields the app, then the temporary directory dies with the
test).

**How** does deployment differ from development?

| Concern | Development | Production |
| --- | --- | --- |
| Debugger | `--debug` (live reload, interactive traceback) | **Never** — RCE risk |
| Server | Flask dev server | A WSGI server (gunicorn/waitress) behind HTTPS |
| `SECRET_KEY` | `dev-change-me` default | Secret from environment/config, rotated |
| Errors | Tracebacks | JSON/page errors + server-side logging |
| Database | `instance/` SQLite | Managed disk or PostgreSQL; backups scheduled |

## The Implementation

### 1. The API contract (`api.py`, abridged)

```python
@bp.post("/tasks")
def create_task():
    denied = _auth_guard()          # 401 JSON when unauthenticated
    if denied is not None:
        return denied

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error={"code": 400,
                              "message": "Request body must be a JSON object."}), 400

    clean, error = _validate_payload(payload, partial=False)
    if error is not None:
        return jsonify(error={"code": 400, "message": error}), 400

    # ... insert, then:
    response = jsonify({"data": dict(row)})
    response.status_code = 201
    response.headers["Location"] = f"/api/v1/tasks/{cursor.lastrowid}"
    return response
```

Every error is `{"error": {"code": <int>, "message": <str>}}` — clients parse
one shape. The global handler in `__init__.py` converts HTTPExceptions on
`/api/*` paths to the same shape, so even framework-level 404s are
contract-true.

### 2. Security headers (`__init__.py`)

```python
@app.after_request
def apply_security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "same-origin")
    response.headers.setdefault(
        "Content-Security-Policy",
        "default-src 'self'; style-src 'self'; img-src 'self' data:",
    )
    return response
```

### 3. Testing the API (`tests/test_api.py`)

```python
def test_create_returns_201_with_location(client, auth):
    auth.register()
    response = client.post(
        "/api/v1/tasks",
        json={"title": "Ship the audit report", "priority": 1},
    )
    assert response.status_code == 201
    assert response.headers["Location"].startswith("/api/v1/tasks/")
    assert response.get_json()["data"]["title"] == "Ship the audit report"
```

### 4. Production launch (Linux example)

```bash
pip install gunicorn                 # BSD/MIT-licensed WSGI server
export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"
gunicorn -w 4 -b 127.0.0.1:8000 "taskpilot:create_app()"
```

## The Verification

```bash
cd app
pytest                        # 48 passed
flask --app taskpilot run --debug &
curl -i http://127.0.0.1:5000/api/v1/health
# {"status":"ok","service":"taskpilot","apiVersion":"v1"}
```

End-to-end contract walk (with cookies from a browser login, or via the
Flask test client):

```bash
curl -i -H "Content-Type: application/json" \
     -d '{"title":"Contract smoke test"}' \
     http://127.0.0.1:5000/api/v1/tasks
```

Expected: `401` until you log in; then `201` with a `Location` header.

Check the headers once:

```bash
curl -s -D - -o /dev/null http://127.0.0.1:5000/auth/login | grep -iE "x-frame|nosniff|policy|security"
```

Expected: all four security headers present.

### Deployment checklist (full version in book chapter 11 and Lab 9)

- [ ] `--debug` off; real WSGI server running
- [ ] `SECRET_KEY` from environment, not committed
- [ ] HTTPS terminated at the proxy; HSTS enabled
- [ ] Database backups scheduled and *restored* once to verify
- [ ] Error logging to disk/service; alerts on 5xx rate
- [ ] `pytest` green in CI before every deploy

## Pitfalls (the Lab 9 preview)

- Shipping `debug=True` — the interactive debugger lets anyone execute code
  on your server.
- One giant `app.py` — testing becomes impossible; the factory exists for
  the tests as much as for the app.
- Returning HTML errors on API paths — clients choke; keep the JSON contract
  on `/api/*` even for framework errors.
- Trusting the client to enforce anything — every rule re-checked server-side.

## Checkpoint

1. What must a 201 response include that 200s do not?
2. Why do API paths return JSON errors even for framework 404s?
3. Name four things that differ between the dev server and production.

Answers: workbook Answer Key C.

**Series complete.** Next: the companion workbook's labs (Labs 1–9), the
portal's Mastery Tracker badges, and the 3D concept map in the website to
revise the whole architecture visually.
