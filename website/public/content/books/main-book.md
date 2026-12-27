# About This Book

This is the main book of the Flask Foundations series: a complete, unabridged guide to building production-shaped web applications with Python and Flask. It teaches by construction. Across twelve chapters you build TaskPilot, a team task tracker with authentication, a JSON API, a test suite, and a hardened deployment path — the same application that ships in this repository under `app/`, runs inside the web portal's client-side sandbox, and is exercised line by line by the nine-part tutorial series.

The book is marked Draft Edition on the cover, in the running headers, and in the footers. That label describes its publication status, not its completeness: every chapter is finished, every code listing runs, and every figure is real. What “draft” means here is that the text is released for open review alongside the rest of the repository, under a free license, so that it can improve the way open-source software does.

## Who this book is for

You are a working adult or a developer switching into web backend work. You know basic Python — functions, dictionaries, imports — and you have seen some HTML. You do not need prior experience with any web framework. If you are an experienced engineer, the *Deep-Dive* sections marked with the DD badge give you the formal depth the rest of the text intentionally holds back.

The series was designed around a Singapore-based, ACTA-certified training practice, and the examples assume a professional learner: someone fitting study around a job, who wants every hour spent to produce something real. The six-week cohort plan in Chapter 1 assumes roughly ten to fourteen hours per week; self-paced readers can compress or stretch it freely.

## The Four-Question Framework

Every chapter, every tutorial part, and every lab in this series is organised around four questions: What is this concept, in one plain sentence? Why does it exist — what problem would you have without it? When do you actually reach for it, and when do you not? How does it work, mechanically, in code you can run? Reciting definitions is easy; being able to answer all four questions about a tool is what separates recall from understanding. When you finish a chapter, close the book and answer the four questions out loud. If one of them stalls you, you have found the exact section to reread.

## Rigor levels and how to use the badges

Sections are marked with three rigor badges. Applied sections are the default: hands-on, example-driven, and sufficient for building the course application. Analytical sections slow down to examine *why* something behaves the way it does — the session-signing mechanism, or what exactly `sqlite3.Row` does to your rows. Deep-Dive (DD) sections go formal: they connect Flask's behavior to the WSGI specification, to HTTP protocol details, or to security engineering practice. You can skip every DD section and still finish the course; the portal's rigor toggle remembers which levels you want to see in the online reader.

## The learning system around this book

Table 0.1 — The five components of the series and how they interlock

| Component | Where | How it fits with this book |
|---|---|---|
| Companion workbook | `books/companion-workbook.pdf` | Nine labs, three debugging challenges, architecture worksheets, rubrics, and the answer keys for every checkpoint in this book |
| Tutorial series | `tutorials/part-00` … `part-08` | The same build as this book, distilled into step-by-step units with verification gates |
| Reference application | `app/` | The finished TaskPilot source, with the 48-test pytest suite that defines “done” |
| Training kit | `training/` | A two-day workshop version: slide deck with speaker notes, trainer guide, and student guide |
| Web portal | `website/` | Online reader, downloads, the client-side sandbox, a 3D concept map, quizzes, and the mastery tracker |

## About the companion workbook (and why labs come with rubrics)

The companion workbook is this book's practice partner, and it is deliberately different in texture: where the book explains, the workbook makes you act, and then grades the action. Each of its nine labs follows the same anatomy — the goal stated as observable behavior, the steps as commands and code, the verification as a checklist you can prove, and a rubric that converts the checklist into a score with criteria rather than vibes. Three labs are Pitfall Trap Labs, in which a working application is deliberately broken (SQL injection, XSS, debug-mode deployment) so that your first meeting with each failure mode happens in a lab, not in production. The workbook also carries the answer keys for every checkpoint in this book, three debugging challenges with symptom-first presentation, and the architecture worksheets the capstone exercises reference. Read the book for understanding; schedule the workbook like a practical; grade yourself with the rubrics honestly — the rubrics exist so that self-assessment is a measurement, not a mood.

## Conventions used in this book

- Commands you type in a terminal appear in code blocks beginning with `$`. Their output follows.
- Python code listings show complete, runnable files unless the surrounding text says otherwise. Imports matter: if a listing shows `from flask import g`, it is because the code genuinely needs it.
- The words route (URL pattern bound to a function), view (the function), and endpoint (the name Flask uses to refer to that binding) are defined in Chapter 1 and used consistently afterwards.
- All sample users, tasks, and organisations in the text and in the bundled seed data are fictional sample data created for teaching. Any resemblance to real persons or companies is coincidental.
- Figures marked *illustrative sample data* chart plausible teaching numbers, not measured industry statistics; the figure caption repeats this so the chart can never masquerade as sourced data.

> A note on honesty in the text

> Where the book states a number — a hashing cost, a recommended worker count, a cache header lifetime — it either comes from the documentation of the tool in question or is explicitly labelled as a starting point to verify against your own workload. Where Flask's behavior changed across versions, the text pins the version it was verified against: Flask 3.1.x on Python 3.12.

## A note for instructors adopting this book

The series was designed to be adopted, not just read. The two-day workshop in `training/` (slide deck with speaker notes, a timed facilitator guide, and a per-learner student guide) is this book compressed into classroom rhythm: morning one covers Chapters 1–5 with Labs 1–4, afternoon one covers Chapters 6–8 with Labs 5–7, morning two covers Chapters 9–11 with Labs 8–9, and afternoon two is the capstone build with the readiness-ladder review. Every lab's rubric and every checkpoint's answer key are in the companion workbook, so assessment is ready on day one. If you teach in Singapore and need the ACTA-aligned session plan — timing, checks for understanding, and the misconception remediation table — the trainer guide's first section is exactly that document. Adapt freely under the license: the whole point of releasing a course as FOSS is that your classroom can improve it.

# About the Author

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.

That background explains the shape of this course. Flask is small enough to see whole — every request, every query, every header — which makes it the ideal vehicle for teaching the judgment that production work actually requires: how to validate input you cannot trust, how to structure code so tests can reach it, and how to ship without shipping the development server. The AI-augmentation angle appears where it belongs, in Chapter 12: using coding agents productively against a codebase that has tests, boundaries, and a clear contract.

# Chapter 1 · Why Flask — and the Web's One Big Idea

> Four-Question Framework: the web application

> What? A program that receives HTTP requests and returns HTTP responses. Why? Because HTTP is the one protocol every client — browser, phone, test suite, another server, an AI agent — already speaks. When? Whenever two processes must exchange structured information across a network. How? A listening socket, a router that maps paths to code, and your code producing bytes with a status code.

## 1.1 The one big idea: request in, response out

Every web framework — Flask, Django, Express, Rails, ASP.NET — is an elaboration of a single idea. A program sits on a port. A client sends a request: a method, a path, some headers, sometimes a body. The program decides what that request means, does some work, and sends back a response: a status code, some headers, and almost always some content. That is the entire contract. Everything else in this book — templates, databases, sessions, blueprints, deployment — exists to make one specific slice of that loop easier, safer, or more structured.

It is worth refusing to move on until this feels boring. A browser asks for `GET /tasks`; Flask finds the Python function bound to that path; the function returns a string, or a template rendered to a string, or a JSON structure; Flask wraps it in an HTTP response with status `200` and hands it to the browser. When the same user submits a form, the browser sends `POST /tasks/new` with the form fields in the body, and the loop runs again with a different method and path. There is no magic left after you have seen both directions, which is precisely why we start there.

![Figure 1](main-book-1.png)

Figure 1.1 — The request/response cycle. Five stages; the third is where your code lives.

## 1.2 What Flask is — and deliberately is not

Flask calls itself a *microframework*, and the adjective is about scope, not capability. Micro means the core ships with exactly three jobs done: URL routing (deciding which function handles which path), request and response objects (typed containers for the HTTP conversation), and template rendering through Jinja (turning data into HTML safely). Deliberately absent: a database layer, a user system, an admin generator, a form builder, an asset pipeline. Flask gives you the loop and stays out of the rest.

The consequence is that Flask has almost no opinions about the parts it does not ship. Your database can be SQLite through the standard library, PostgreSQL through an ORM, or a CSV file. Your users can be cookie sessions, OAuth tokens, or none. This is a genuine advantage in teaching: you will touch every layer yourself in the next eleven chapters, and by the end you will know precisely what a “framework with batteries included” is doing for you when you use one.

The other consequence is responsibility. Nothing stops you from building your SQL query by string concatenation, storing passwords in plaintext, or shipping the development server to production. Flask's community conventions — the factory pattern, blueprint structure, configuration classes — exist because thousands of developers learned the same lessons the hard way, and this book transfers those lessons to you on purpose rather than by scar tissue.

![Figure 2](main-book-2.png)

Figure 1.2 — The courier's round trip: requests leave, responses return, and someone at the gate checks both.

## 1.3 The words, precisely

Table 1.1 — Six terms used constantly in this book

| Term | Definition | Example from TaskPilot |
|---|---|---|
| Request | The complete HTTP message a client sends: method, path, headers, optional body | `POST /tasks/new` with form fields in the body |
| Response | The complete HTTP message the server sends back: status, headers, body | `302 Found` redirecting to the dashboard after a task is created |
| Route | A declared binding between a URL pattern (+ method) and a function | `@bp.route("/tasks/<int:task_id>/edit")` |
| View | The function a route calls; returns a response or a value Flask converts to one | `def edit(task_id): ...` in `tasks.py` |
| Endpoint | The name Flask uses for a route binding; `url_for` builds URLs from it | `url_for("tasks.edit", task_id=7)` → `/tasks/7/edit` |
| Middleware / hooks | Code that runs around the view: before, after, or on teardown | `@app.after_request` adds security headers |

## 1.4 Why learn Flask first, in 2026 and after

The honest answer has three parts. First, transfer: because Flask is minimal, everything you learn is portable — the HTTP knowledge, the SQL, the testing discipline, the deployment checklist apply unchanged to Django, FastAPI, or any stack. Second, prevalence in exactly the places the author trains: internal tools, operational dashboards, ML model endpoints, security automation — Flask and its siblings dominate that space because small services need small frameworks. Third, the AI-assisted era rewards legible systems: when a coding agent can see the whole app in a few files with a test suite defining behavior, the agent can be genuinely useful. Flask's compactness makes your codebase legible to tools and to the next human.

> Misconception to retire early

> “Microframeworks are for toys; real teams use big frameworks.” In regulated and operations-heavy environments — the author's home territory — the opposite pattern is common: many small, auditable services over one monolith. A microframework with a real test suite and a real deployment path *is* production architecture. The capstone chapter shows the full path.

## 1.5 The course map

The series is paced as a six-week cohort, roughly ten to fourteen hours a week, split between reading (this book), building (the tutorials), lab work (the workbook), and assessment (the portal's quizzes and mastery tracker). Self-paced learners should treat the hour targets as a planning aid, not a gate: the sequence is what matters, because every chapter assumes the ones before it.

![Figure 3](main-book-3.png)

Figure 1.3 — The six-week plan. Hours per lane are illustrative sample data for planning, not a measured average.

Chapters 2 through 5 get a working, form-driven application with templates and validation. Chapters 6 through 8 add the data layer, real structure, and authentication — the point at which the application becomes *yours* rather than a tutorial's. Chapters 9 through 11 add the JSON API, the test suite, and the production path. Chapter 12 closes the loop: the client-side sandbox in the portal, the architecture review, and how to keep building with AI assistance after the course.

## 1.6 Where beginners actually lose time

One more figure before the hands-on chapters, because it shaped how the labs were designed. Ask any trainer what consumes beginner hours and the answers cluster: environment and virtualenv confusion first by a wide margin, then routing surprises, template errors, and the long tail of database and deployment mistakes. The workbook's Pitfall Trap Labs aim directly at the top of this list — you break a working app on purpose, diagnose it from the error, and fix it, so the first time it happens on your own machine is the second time, not the first.

![Figure 4](main-book-4.png)

Figure 1.4 — Where beginners lose debugging time. Illustrative sample data gathered for course design; your distribution will differ.

## Checkpoint

Answer before continuing: (1) State the request/response cycle in one sentence, naming all five stages. (2) What three jobs does Flask's core actually do, and name two jobs it deliberately leaves out. (3) Distinguish route, view, and endpoint — one line each. The workbook's Answer Key A has model answers.

# Chapter 2 · Setting Up Like a Professional

> Four-Question Framework: the environment

> What? An isolated Python installation per project (a virtual environment) plus a running Flask process you can reach from a browser. Why? Because projects need different package versions, and because a reproducible setup is the difference between “works on my machine” and “works”. When? Before the first `pip install`, every project, no exceptions. How? `python3 -m venv .venv`, activate it, install pinned versions, run `flask run --debug`.

## 2.1 Why isolation is non-negotiable

Python imports packages from directories listed on its module search path. Install Flask globally and every project on the machine shares one Flask version — and one day a project needs the new API while another breaks against it. A virtual environment is a directory containing its own Python interpreter symlink and its own `site-packages`, so each project resolves its own dependencies. It costs one command and saves entire evenings; it is also the number-one entry in Figure 1.4's “where beginners lose time” list, usually as `ModuleNotFoundError` caused by installing into the wrong environment.

The professional habit this chapter builds: the terminal prompt tells you which environment you are in (the activated venv prefixes it), and the first debugging step for any import error is “which environment is active, and is the package installed there?” The workbook's Lab 1 drills exactly this loop, including the two classic failure modes: forgetting to activate, and activating a different project's venv.

```
# Create and activate a virtual environment for the course
$ cd ~/flask-foundations-lab
$ python3 -m venv .venv
$ source .venv/bin/activate          # Windows: .venv\Scripts\Activate.ps1
(.venv) $ pip install flask==3.1.3
(.venv) $ python -c "import flask; print(flask.__version__)"
3.1.3
```

## 2.2 Pinning dependencies

`pip install flask` fetches the newest version today and a different one next month. A requirements file with pinned versions — `flask==3.1.3` — makes your setup reproducible on a teammate's laptop, on the training room's machines, and in the CI pipeline that will later run your tests. The reference application in `app/` ships `requirements.txt` (runtime) and `requirements-dev.txt` (runtime plus pytest), and every tutorial part assumes those pins. Unpinned requirements are the second entry in the debugging-time list; they fail slowly, weeks later, in front of a demo.

A note on honesty: this book pins Flask 3.1.x and verifies against Python 3.12. Flask 3's release notes are the authoritative source for behavior changes between minor versions; when you upgrade a real project, read them and run your test suite — which Chapter 10 will have made worth running.

## 2.3 The smallest useful Flask app

```
"""hello.py — the smallest useful Flask app."""
from flask import Flask
 
app = Flask(__name__)
 
 
@app.route("/")
def index():
    """Handle GET / with a minimal HTML page."""
    return "<h1>Hello, Flask Foundations!</h1>"
 
 
if __name__ == "__main__":
    app.run(debug=True)
```

Line by line: `Flask(__name__)` creates the application object; the string argument tells Flask where to find relative paths (templates and static files — the reason this matters arrives in Chapter 4). The `@app.route("/")` decorator registers the function below it as the view for `GET /`. Returning a string from a view is shorthand for a full response: Flask adds status `200` and an HTML content type. The `if __name__` block runs the built-in development server when you execute the file directly.

## 2.4 The development server and what --debug really does

```
(.venv) $ python hello.py
 * Serving Flask app 'hello'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

`127.0.0.1` is the loopback address: only your machine can connect. The debugger you just enabled with `debug=True` does three things, and the third is why this flag is radioactive in production: it reloads the server when source files change; it shows a full interactive traceback in the browser on unhandled errors; and that traceback page includes a console where *anyone who can reach the page can execute arbitrary code on your machine*. Flask 3 shows a PIN-protected console by default, and the PIN is printed to the terminal — which helps on your laptop and means nothing on a shared server. Development only. Chapter 11 and Lab 9 return to this with the production replacements.

> Pitfall: port 5000 already in use

> The previous run is still alive. Find it with `lsof -i :5000` (macOS/Linux) and stop it, or run on another port with `app.run(debug=True, port=5001)`. On macOS, AirPlay Receiver also binds port 5000 — either disable it in System Settings or use a different port consistently.

## 2.5 The two-run loop: terminal and browser

Web development is a two-window discipline. The terminal runs the server and prints your `print()` statements, tracebacks, and access logs; the browser sends requests and renders responses. When something breaks, the terminal usually knows first — a traceback there is the ground truth, while the browser may be showing a cached page. The course's verification habit — run the command, read the output, compare to the expected output in the tutorial — exists to make the terminal your first instinct rather than your last resort.

## 2.6 The repository, the app, and where you will work

Two directories matter. `app/` holds the finished TaskPilot — read it like a map of where you are going, and run its pytest suite whenever you want ground truth: `cd app && pytest` prints `48 passed` on a healthy checkout. Your own build, from Part 1 onward, lives in a separate lab directory; the tutorials say which files to create there. Keeping your in-progress build separate from the finished reference means you can always diff the two to find a discrepancy — the single most effective self-rescue technique in the whole course.

## Checkpoint

(1) What does a virtual environment isolate, and what command creates one? (2) Name the three things `debug=True` does and the reason one of them is dangerous beyond your laptop. (3) Why pin dependency versions, and where do the pins live in this repository? Answer Key A has the model answers.

Table of Contents

Note: This Table of Contents is generated via field codes. To refresh page numbers after editing, right-click the TOC and choose “Update Field”.

# Chapter 3 · Routing: The Front Door

> Four-Question Framework: routing

> What? The mapping from URL pattern and HTTP method to a Python function. Why? Something must decide what `GET /tasks/7` means before any code runs. When? Every request; declared once at startup, consulted on every hit. How? Decorators register rules into a route map; converters constrain segments; `url_for` reverses the map from endpoints back to URLs.

## 3.1 Rules, converters, and what 404 really means

A route rule has three parts: the URL pattern, the HTTP methods it accepts, and the view it calls. The pattern can contain converters — `<int:task_id>` matches digits and hands your function an `int`, `<string:slug>` (the default) matches text without slashes, `<path:sub>` allows slashes, and `<uuid:code>` matches UUID shapes. When a request arrives, Flask matches the path against the map *before* your code runs; a path that matches no rule, or a converter that rejects its segment, produces a 404 Not Found without your function ever being invoked. That is why a typo in a converter can look identical to a missing record from the outside — and why good error pages (Chapter 5's flash system, and the custom 404 template in TaskPilot) matter for diagnosis.

```
@bp.route("/tasks/<int:task_id>/edit", methods=["GET", "POST"])
@login_required
def edit(task_id: int):
    # task_id is guaranteed to be an int here — "/tasks/abc/edit" never reaches
    # this function; Flask answered 404 at the router.
```

## 3.2 Methods: the verb half of the contract

By default a rule accepts GET (and, for historical reasons, HEAD). Writing `methods=["GET", "POST"]` on a form-handling route is the normal case: GET renders the form, POST processes it — the pattern Chapter 5 systematises. Destructive actions in TaskPilot are POST-only: `update_status` and `delete` accept nothing else. The reason is the web's oldest efficiency: GET requests are safe to prefetch, cache, and trigger from links; web crawlers, link previewers, and aggressive browser extensions all fire GETs at every URL they see. A delete endpoint reachable by GET is a delete endpoint that will eventually destroy data by accident — or by a forged link in someone else's page (the CSRF family; Chapter 5 and the workbook's forms lab cover the defense in depth). A request to a valid path with a disallowed method earns 405 Method Not Allowed, and `flask routes` (next section) is the fastest way to see which verbs each path accepts.

## 3.3 url_for: build URLs from endpoints, never from strings

Flask names every binding an endpoint — by default the function's name inside its blueprint's namespace. `url_for("tasks.edit", task_id=7)` walks the route map backwards and produces `/tasks/7/edit`. Why insist on this over `f"/tasks/{task_id}/edit"`? Because the string version breaks the moment the application moves under a mount prefix, because `url_for` URL-escapes its arguments so special characters cannot corrupt the link, and because renaming a route in Flask is then a compile-time-discoverable change: a stale endpoint name raises an exception during the request instead of quietly producing a dead link. TaskPilot's templates all use `url_for`; grep the reference app for hand-built URLs and you will find none.

## 3.4 Redirects and the status codes that matter

Table 3.1 — The status code vocabulary this book uses

| Code | Meaning | Typical use in this course |
|---|---|---|
| 200 | OK — the request succeeded, body attached | Dashboard render, JSON reads |
| 201 | Created — a new resource exists; include a `Location` header | API task creation (Chapter 9) |
| 204 | No Content — success with an empty body | API deletion (Chapter 9) |
| 302 | Found — temporary redirect; browsers turn POST-then-302 into GET | Post/Redirect/Get after every HTML form success |
| 400 | Bad Request — the client sent something invalid | Validation failures (forms and API) |
| 401 | Unauthorized — you must authenticate | Anonymous API access |
| 404 | Not Found — no rule matched, or the resource (yours) does not exist | Unknown paths; foreign task IDs (Chapter 7 explains the choice) |
| 405 | Method Not Allowed — path exists, verb does not | GET against a POST-only endpoint |
| 500 | Internal Server Error — your code raised; the handler decides what to show | Any unhandled exception |

One subtlety earns a DD badge. DD — 302 vs 308: a `302` does not promise the client will preserve the method, and browsers re-issue redirects of a POST as GET — which is exactly the Post/Redirect/Get behavior Chapter 5 exploits. A `308 Permanent Redirect` *does* preserve the method, making it correct for permanently moved API endpoints. `redirect(url_for("index"), code=308)` in Flask sets it. Default to 302 for user flows and reach for 308 when the client is a program that must keep its verb.

## 3.5 Inspecting the map: flask routes

```
(.venv) $ flask --app taskpilot routes
Endpoint          Methods    Rule
----------------  ---------  -------------------------
auth.login        GET, POST  /auth/login
auth.logout       POST       /auth/logout
auth.register     GET, POST  /auth/register
api.health        GET        /api/v1/health
api.list_tasks    GET        /api/v1/tasks
tasks.index       GET        /
tasks.create      GET, POST  /tasks/new
tasks.edit        GET, POST  /tasks/<int:task_id>/edit
tasks.update_status  POST    /tasks/<int:task_id>/status
tasks.delete      POST       /tasks/<int:task_id>/delete
static            GET        /static/<path:filename>
```

This table is the app's front door made visible, and it is the first diagnostic to reach for when a URL misbehaves: is the rule registered, under which prefix, with which methods? During the blueprint refactor (Chapter 7) it becomes a living test of your wiring — the tutorial part asks you to predict the table, run the command, and reconcile the difference.

## 3.6 DD — The anatomy of an HTTP exchange

Because every later chapter leans on the vocabulary, here is a full exchange, verbatim. A browser opens a TCP connection to port 5000 and writes a request: a request line (`GET /tasks/7 HTTP/1.1`), a set of headers (`Host: 127.0.0.1:5000`, `Cookie: session=...`, `Accept: text/html`), and — for POST — a blank line followed by the body. The server replies with a response: a status line (`HTTP/1.1 200 OK`), headers (`Content-Type: text/html; charset=utf-8`, `Content-Length: ...`), and the body. Flask's `request` object is the parsed request; your return value is wrapped into the parsed response. This is why the security headers of Chapter 11 are “just headers” — they are ordinary response fields the browser chooses to honor.

Two header facts matter in practice. First, `Content-Type` governs interpretation more than file extensions do: the `nosniff` header exists precisely to stop browsers from second-guessing a missing type. Second, cookies travel on *every* matching request, which is why cookie attributes (`HttpOnly` so JavaScript cannot read the session, `SameSite` limiting cross-site sends, `Secure` for HTTPS-only) are security decisions, not configuration trivia. Flask sets `HttpOnly` on the session cookie by default — the kind of default worth knowing rather than assuming.

## 3.7 Route behaviors that surprise people exactly once

- Trailing slashes: a rule defined without a slash answers only the slash-less path; a request for the slashed variant is redirected. Pick one convention (this book: no trailing slash) and let the redirect absorb the rest.
- Rule ordering: when two rules could match, Flask prefers the more specific — a static rule beats a converter rule for the same prefix. When in doubt, `flask routes` and a five-second curl settles it.
- HEAD and OPTIONS are automatic: HEAD proxies GET without a body (link previewers use it), and OPTIONS returns the allowed methods — which is also how CORS preflights work when APIs go cross-origin.
- Unicode paths work through converters, but keep identifiers boring: TaskPilot's URLs are ASCII ints, which is one reason they survive logging, sharing, and QR codes unscathed.

## 3.8 URLs are an interface: designing paths for humans

URLs outlive the pages they point to. They get written on whiteboards, pasted into tickets, read aloud on calls, and crawled into search indexes — so their design is an interface decision, not a routing detail. The conventions this book follows are the ones that survived twenty years of web practice: nouns for resources (`/tasks/7`), verbs only in the method, plural collections (`/tasks`, not `/task`), one level of nesting maximum (`/tasks/7/edit`, never `/users/3/tasks/7/status/history/edit`), and lowercase-with-dashes for anything textual. Consistency here is a form of kindness: a user who can predict `DELETE` maps to a delete button, and a reviewer who can predict the route table spends their attention on logic instead of spelling.

The corollary is versioning your *language*, not just your API. Renaming `/tasks/7/edit` to `/tasks/7/edit-view` breaks bookmarks, muscle memory, and every message in which the old URL appears. When a route must change, keep the old pattern temporarily and redirect (Chapter 3's 308 discussion), announce the change in release notes, and give the old URL a sunset date. The tutorial series never renames a route mid-course for exactly this reason; the workbook's architecture worksheet asks you to design a URL scheme for a new feature *before* writing the first route — because the scheme is cheaper to change than the code that follows it.

## 3.9 curl as a power tool (and the flags that matter)

Throughout the tutorials you have met `curl` in its most useful five flags, and one paragraph of explanation makes them permanent. `-i` shows response headers above the body — the fastest way to see status codes and security headers as Chapter 11's verification does. `-X POST -d "a=b"` sends a form-encoded POST, which is exactly what a browser form produces, letting you test validation without a browser (Chapter 5's server-side proof). `-H "Content-Type: application/json"` plus `-d` switches the dialect for API testing. `-s -D - -o /dev/null` prints only the headers — the header-audit incantation. And `-b "session=..."` replays a cookie so you can walk an authenticated session from the terminal, which is how Chapter 9's contract walk authenticates without a browser. Five flags, no GUI, every route in the app testable from the terminal — which is also precisely how the pytest suite tests them, just with better assertions.

## Checkpoint

(1) What does the `<int:task_id>` converter guarantee about the value your view receives, and what happens for `/tasks/abc`? (2) Why are TaskPilot's delete and status endpoints POST-only? (3) What does `url_for` gain you over f-string URLs — name two properties. Answer Key A.

# Chapter 4 · Templates with Jinja

> Four-Question Framework: templating

> What? Jinja turns data plus an HTML template into a finished HTML page, escaping everything untrusted by default. Why? Hand-built HTML strings are unreadable and are how XSS vulnerabilities happen. When? Any HTML response beyond a trivial greeting. How? `render_template("tasks/index.html", tasks=rows)`; templates extend a base layout and loop over your data with `{{ }}` and `{% %}`.

## 4.1 The two delimiters and one habit

Jinja's syntax is small. `{{ expression }}` prints a value into the page; `{% statement %}` controls flow — loops, conditionals, blocks; `{# comment #}` disappears entirely. The habit that makes templates safe is automatic escaping: every `{{ }}` output passes through an HTML-escaper that turns `<` into `&lt;`, `>` into `&gt;`, `&` into `&amp;`, and quotes into entities. A task titled `<script>alert(1)</script>` therefore renders as harmless visible text. Disable it only with `| safe`, and only on markup you constructed yourself from trusted parts — the workbook's XSS lab makes you disable it on user data and watch the alert fire, which is a lesson that does not need repeating twice.

## 4.2 Inheritance: one skeleton, many pages

TaskPilot has one `templates/base.html` that owns the `<head>`, the top navigation bar, the flash-message area, and the footer. Every page extends it and fills named blocks:

```
{% extends "base.html" %}
{% block title %}Your tasks{% endblock %}
{% block content %}
  <h1>Your tasks</h1>
  {% for task in tasks %}
    <span class="badge badge-{{ task['status'] }}">{{ task['status'] }}</span>
    <strong>{{ task['title'] }}</strong>
  {% endfor %}
{% endblock %}
```

The payoff is structural: change the navigation once, and every page follows. The layout also defines the flash area (next section) and links the stylesheet through `url_for('static', filename='style.css')` — note that even static URLs go through `url_for`. Compare this to the alternative — fifteen hand-copied HTML shells — and you have the reason every serious framework ships a template engine.

## 4.3 Flashes: one-shot messages across a redirect

The flash system stores messages in the (signed) session so they survive the redirect that follows a form success, and are consumed on first display. `flash("Task created.", "success")` in the view; `get_flashed_messages(with_categories=true)` in `base.html`; a CSS class per category (`flash-success`, `flash-error`, `flash-info`) styles them. The one-shot semantics matter: refresh after a successful action and the success banner is gone rather than nagging forever — combined with Post/Redirect/Get (Chapter 5) this is what makes form flows feel finished.

## 4.4 What Jinja does for you that Python strings cannot

Table 4.1 — The case for a template engine in one table

| Need | Python string building | Jinja |
|---|---|---|
| Output user data safely | You remember `html.escape()` every time | Automatic escaping, opt-out only via `/ safe` |
| Loop over rows | `"".join(...)` of fragments | `{% for task in tasks %}` |
| Conditional sections | Nested f-strings, unreadable at three levels | `{% if %}` blocks, whitespace control |
| Shared layout | Copy-paste shells or string splicing | Template inheritance with blocks |
| URLs | Hand-built, escape manually | `url_for` available in templates |

## 4.5 Filters and the ones you will actually use

Filters transform values inside an expression: `{{ task.due_date or '—' }}` uses `or` for defaults; `{{ details | default('') }}`, `{{ value | length }}`, `{{ date | format_datetime }}`-style formatting filters, and `| trim` round out the daily set. Two deserve care: `| safe` (discussed above — think twice) and `| default(x, true)` which also replaces *falsey* values, not just undefined ones. Filters compose left to right, and a filter that does not exist raises at render time in Jinja's default configuration — which is the right failure mode: loud, with a traceback naming the template and line.

> Pitfall: TemplateNotFound and silent wrong-folder rendering

> `render_template("tasks.html")` resolves against the app's `templates/` root — `render_template("tasks/index.html")` for subfolders. The error to memorise is `TemplateNotFound`; its usual causes are a misspelled path, a template folder not named `templates`, or calling `render_template` from a module the app factory does not know about. The tutorial's verification steps render every template once before you move on.

> Misconception: “escaping is about quotes”

> Escaping is about *context*. HTML entity escaping makes data safe inside HTML text and quoted attributes, which is what Jinja gives you. It does not make data safe inside a JavaScript string literal or a CSS url(). Those need context-appropriate handling — or, better, keeping data out of script bodies entirely and passing it via `data-*` attributes or fetched JSON, which is what TaskPilot does.

## 4.6 Context processors: template-wide data without passing it everywhere

The base layout shows the logged-in user's name on every page — but no view wants to pass `user=` on every `render_template` call. Flask's context processor solves this: a function registered with `@app.context_processor` returns a dictionary merged into every template's context. TaskPilot relies on `g.user` being available directly in Jinja (Flask injects `g` automatically); a custom processor is the tool for anything beyond that — a copyright year, a feature flag, a CSRF token. The rule of thumb: view-specific data goes through `render_template` arguments; genuinely global data goes through a processor. When a processor starts querying the database on every request, that is the signal the data was view-specific all along.

## 4.7 Designing the error experience deliberately

The flash banner is the minimum viable error UX. Three refinements cost little and read professionally. Anchor the message to the field: render the error under the offending input, not only at the top of the page, so the fix is visible without scrolling. Preserve everything else: re-render with the submitted values (TaskPilot passes the parsed `data` back into the form template) so a single typo does not erase a paragraph of work. Keep the tone boring and specific: “Due date must use the YYYY-MM-DD format” outperforms “Invalid input” because it says what *to do*, not what went wrong. The workbook's forms lab has you grade three error messages against these rules — including one that leaks a stack trace into a user-facing banner, which is the anti-pattern this section exists to prevent.

## 4.8 Static files and cache-busting, briefly but honestly

Templates reference `style.css` through `url_for('static', filename='style.css')`, and the browser caches the result — which is usually what you want and occasionally a bug factory: ship a new stylesheet and users still see the old one until the cache expires. The standard fix is cache-busting: make the URL unique per version, traditionally via a query parameter (`style.css?v=2026.1`) or, better, via hashed filenames that a build tool emits (`style.a3f9c1.css`). For this course the manual `?v=` parameter is enough, and the workbook's deployment lab includes bumping it as a release step; the portal's build pipeline demonstrates the hashed-filename version, where the hash comes free from Vite. The underlying principle is the same in both: immutable content gets permanent cache headers; mutable HTML gets short-lived ones — and you decide which is which deliberately rather than by default.

One more static-files decision deserves a paragraph: what *never* goes there. Secrets, per-user data, and anything requiring authorization must stay behind routes, because `/static/` is served verbatim to anyone with the URL — it is the web's public shelf. The reference app's static folder contains exactly one stylesheet and zero surprises, which is the audit result you want.

## 4.9 Why the template sandbox matters

Jinja's auto-escaping is one layer of its safety story; the other is that template *authors* cannot accidentally turn a page into an execution environment. Jinja templates run inside a restricted sandbox in which the expression language can iterate, filter, and format — but cannot import modules, execute arbitrary Python, or reach objects the context did not provide. This is why the `{{ ... }}` surface you learned in Chapter 4 is deliberately small, and why passing complex objects into templates should stay deliberate: whatever you expose in the context, the template can traverse. The practical rules that fall out: pass plain dicts and lists to templates, not live database connections; keep logic in views (or explicitly registered helpers), and treat a template that needs “just one import” as a code smell moving to the view layer. The Deep-Dive interest here is real: sandbox escapes are a documented vulnerability class in template engines, and the defense is the same as this chapter's others — keep the trusted/untrusted boundary visible.

## Checkpoint

(1) What does auto-escaping protect, and what is the only sanctioned way to bypass it? (2) How do flash messages survive a redirect, and what happens on the second render? (3) Name three things template inheritance centralises. Answer Key A.

# Chapter 5 · Forms: Reading Users Without Trusting Them

> Four-Question Framework: forms and validation

> What? HTML forms POST fields to a route; Flask exposes them on `request.form`; your code validates everything before use. Why? Input is the border of your system — client-side hints are advisory, the server re-checks everything. When? Every write; reads use query strings (`request.args`) instead. How? Validate → on error re-render with messages, on success save, flash, redirect (Post/Redirect/Get).

## 5.1 request.form, request.args, and the JSON case

Flask splits incoming data by where it travelled: fields from an HTML form body land in `request.form`; query-string parameters land in `request.args`; a JSON request body parses through `request.get_json()`. Two API details prevent a class of bugs: `request.form["title"]` raises if the field is absent, while `request.form.get("title")` returns `None` you can handle; and `get_json(silent=True)` returns `None` on missing or malformed JSON instead of raising, which lets the API in Chapter 9 return a *contract-shaped* error rather than a framework traceback. TaskPilot's `_validate_task_form()` reads every field with `.get()`, strips whitespace, and returns `(data, errors)` — the shape both the create and edit views consume.

## 5.2 Validation rules that earn their keep

TaskPilot enforces five rules on task input, each chosen because it prevents a concrete failure: title non-empty and at most 120 characters (empty titles render as unclickable rows; unbounded titles break table layouts and can carry junk at scale); status restricted to the `todo`/`doing`/`done` whitelist (free-text status silently corrupts every filter and report); priority an integer 1–3; due date either empty or strictly `YYYY-MM-DD` via `datetime.strptime`; and whitespace trimmed before any rule runs. Notice what is absent: no rule trusts the browser. `maxlength`, `required`, and `type="date"` improve the experience; the server re-checks because the network carries arbitrary bytes — curl, scripts, and proxies do not obey HTML attributes.

```
def _validate_task_form():
    errors, data = [], {}
    title = (request.form.get("title") or "").strip()
    if not title:
        errors.append("A task title is required.")
    elif len(title) > MAX_TITLE_LENGTH:
        errors.append(f"Keep the title under {MAX_TITLE_LENGTH} characters.")
    data["title"] = title
    status = request.form.get("status", "todo")
    if status not in VALID_STATUSES:
        errors.append("Status must be todo, doing, or done.")
    data["status"] = status
    # ... priority and due_date follow the same pattern ...
    return data, errors
```

## 5.3 Post/Redirect/Get, precisely

The classic beginner flow — render a success page directly from the POST handler — has a flaw built into the browser's refresh button: the browser replays the last request, which was a POST, and you create a duplicate task. Post/Redirect/Get fixes it by making the POST handler's success path end in `redirect(url_for("tasks.index"))`. The browser receives a 302, re-requests the dashboard as a GET, and the history stack now contains GET requests only — refresh and back become harmless. The flash message shown after the redirect is the user's confirmation. This three-line habit eliminates an entire category of support tickets.

## 5.4 CSRF and the honest baseline

Cross-Site Request Forgery is the attack where another site's page causes your browser to send a request to your app *with your session attached* — your browser sends cookies automatically, so a crafted form auto-submitted from evil.example can move a task, or worse. The complete defense uses a per-session token embedded in forms and verified on POST, plus cookies marked `SameSite=Lax` (modern browsers' default), which blocks cross-site POSTs from third-party pages. Flask's session cookie is `SameSite=Lax` by default, which is a meaningful baseline; adding explicit CSRF tokens is the right next step and is wired into the workbook's forms lab as an extension exercise. Treat this section as the *why*; the *how* is a lab, because hands-on beats hand-waving.

> Pitfall: GET forms that write

> A `<form method="get">` puts field values into the URL — visible in history, logs, and link previews, and replayable by prefetchers. The rule is absolute: reads may be GET (TaskPilot's dashboard filters are a GET form), writes are POST. If a write must be triggered from a link-shaped control, wrap it in a small POST form styled as a button, exactly as `tasks/index.html` does for status moves.

## 5.5 Server-side proof

The verification step for this chapter is satisfying because it needs no browser: `curl -X POST -d "title=&status=archived" http://127.0.0.1:5000/tasks/new -i` returns the form page with both error messages — proof that validation lives on the server, and that the client is a convenience, not a gate. The same request with a valid payload produces `302` with `Location: /`, and a second GET shows the flash banner exactly once.

## 5.5 Validation as data: the whitelist pattern

Notice the shape of every rule in this chapter: an *allow-list* (`status in VALID_STATUSES`, priority between 1 and 3, dates matching one strict format), never a block-list (“anything except X”). Allow-lists fail closed: a new, unanticipated value is rejected until you deliberately accept it — which is exactly the review you want when someone proposes a new status. Block-lists fail open. This is the same reasoning behind CSP headers (deny by default, allow specific sources) and behind TaskPilot's `_safe_next` (only `/*` passes, everything else falls back). When you design the next validation rule, write the list of acceptable values first and implement from it; the code becomes almost mechanical.

## 5.6 What the test suite will hold you to

The forms chapter's behavior is pinned by `tests/test_tasks.py`: blank title rejected; unknown status rejected; bad priority rejected; malformed date rejected; a valid submission redirects and the row exists afterwards; and a foreign task ID answers 404. Two of those deserve a second look. The 404 test encodes the ownership rule — another user's task is *not found*, not merely forbidden — and the validation tests each assert both the status (these re-render, so it is 200 with the message) and the message text. Asserting the message is not pedantry: it is what stops a refactor from quietly replacing a helpful sentence with “Error”.

## 5.7 File uploads: the one form type this book defers

You will eventually need uploads — profile images, CSV imports — and it is worth knowing now why this course defers them. An upload changes the validation problem from “check these fields” to “check this file,” and files are checked in four layers, each of which has failed real deployments: the extension (which the client controls and you can ignore), the MIME type from the request headers (also client-controlled), the *content* (parse it and see), and the size/quantity budget (enforce at the server and, ideally, the proxy before the bytes even arrive). TaskPilot's schema stores no files precisely so that the course's one data-layer chapter stays coherent; the workbook's extension exercise adds a CSV import with the first three layers implemented and the fourth discussed, so you meet the problem with a map rather than in production.

If you add uploads before working through that lab, keep the floor rules: store files outside the web root with random names; serve them through a route that checks authorization; cap size at the proxy; and re-encode images server-side so a “JPEG” that is really a script never reaches a browser. Those four lines encode the majority of upload incident reports — the same pattern as everything in this chapter: the client is a suggestion, the server is the law.

## 5.8 What happens after the redirect: retries, back, and double submits

Post/Redirect/Get solves refresh, but two adjacent behaviors deserve their paragraph. The back button after an error re-GETs the form page — your errors were rendered from the POST and are now gone; re-rendering with values requires storing them, which is why TaskPilot's create/edit views re-render on error *within the POST* rather than redirecting on error. Errors belong to the POST response; successes belong to the redirect. The double-submit problem (impatient users clicking “create” twice) is reduced but not eliminated by PRG — the second click fires before the first POST returns. The standard defenses are a disabled-button-while-submitting hint (UX, not security) and an idempotency key server-side (Chapter 9's DD discussion) — for a task tracker, the hint suffices; for a payment, the key is mandatory. Knowing which level each application needs is the judgment the workbook's worksheet drills.

## Checkpoint

(1) Where do Flask's form fields, query parameters, and JSON bodies each surface? (2) Explain Post/Redirect/Get to a colleague in three sentences. (3) Why is server-side validation still required when the HTML has `required` and `maxlength`? Answer Key B.

# Chapter 6 · Data: SQLite and the Per-Request Connection

> Four-Question Framework: the data layer

> What? A relational database — here, SQLite — accessed through Python's standard `sqlite3` module, one connection per request. Why? Real applications need durable, queried, constrained data; SQLite provides it with zero server setup. When? Single-server apps and everything you build until concurrency across machines becomes the bottleneck. How? `schema.sql` defines tables; `get_db()` stores a connection on `flask.g`; teardown closes it; every query is parameterised.

## 6.1 Why SQLite is the right teacher

SQLite is not a toy: it is the most deployed database engine on earth, running inside phones, browsers, and operating systems. For this course it removes the install-a-server step while keeping everything that makes SQL worth learning — real types, real constraints, real transactions. The schema you write in `schema.sql` would port to PostgreSQL nearly verbatim; the connection lifecycle you build around `g` is the same pattern production apps use with heavier drivers. When the day comes to graduate, Chapter 11 sketches the migration; nothing you learned here is thrown away.

## 6.2 The schema and what the constraints are for

```
CREATE TABLE IF NOT EXISTS task (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id   INTEGER NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    details    TEXT    NOT NULL DEFAULT '',
    status     TEXT    NOT NULL DEFAULT 'todo'
               CHECK (status IN ('todo', 'doing', 'done')),
    priority   INTEGER NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
    due_date   TEXT,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_task_owner ON task (owner_id, status);
```

Read the constraints as an engineering argument. `CHECK (status IN (...))` makes an invalid status a *database* error, so even a future code path that skips application validation cannot corrupt the enum. `NOT NULL` on `title` encodes the same rule the form enforces — defense in depth means the same invariant enforced at several layers, cheaply. The foreign key with `ON DELETE CASCADE` keeps tasks from surviving their owner, and the two-field index `(owner_id, status)` matches the dashboard's hottest query exactly — filter by owner, then status. Constraints are the cheapest tests you will ever write: they run in production, on every row, forever.

## 6.3 One connection per request

The lifecycle rule: open lazily, share within the request, close on teardown. `get_db()` creates the connection the first time anything in the request needs it and stores it on `g` — Flask's per-request namespace. `close_db` is registered through `teardown_appcontext`, so *every* request end (successful or exceptional) closes the connection. Shared global connections break under concurrent requests; per-query connections waste setup; the `g` pattern is the idiom Flask's own tutorial established and the one you will meet in every professional Flask codebase.

```
def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row     # dict-like rows
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db
 
 
def close_db(_exc=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()
```

Two small lines carry big weight. `row_factory = sqlite3.Row` makes rows behave like dictionaries — `row["title"]`, `dict(row)` — instead of bare tuples; the template chapter's `task['title']` syntax depends on it. `PRAGMA foreign_keys = ON` matters because SQLite disables foreign-key enforcement by default *per connection*; without the pragma your `ON DELETE CASCADE` silently does nothing. These are the details that turn “it worked in the tutorial” into “it works under review”.

## 6.4 Parameterised queries: the line you never cross

Every query in this book uses placeholders:

```
# Safe — data travels separately from the statement
db.execute("SELECT * FROM task WHERE owner_id = ? AND status = ?",
           (user_id, status))
 
# Broken by construction — never write this
db.execute(f"SELECT * FROM task WHERE owner_id = {user_id}")
```

SQL injection is the name for what happens when input becomes code: `1 OR 1=1` in a string-built query changes the predicate; a well-formed payload can read another user's rows or destroy tables. The placeholder form is not an alternative style — it is the boundary that makes the data channel unable to carry logic. The workbook's Lab 5 (Pitfall Trap) has you build the vulnerable version deliberately, exploit it against a seeded database, then fix it in one line; the point is that the safe form costs *less* effort, forever, from then on.

![Figure 5](main-book-5.png)

Figure 6.1 — The mail-slot intruder and the gate that inspects every letter: parameterisation is the bouncer, not a formality.

## 6.5 Transactions: commit is part of the write

SQLite opens an implicit transaction on your first write and holds it until `db.commit()`. Forget the commit and the row vanishes when the connection closes — the bug looks like “the insert works but the list does not show it” and wastes an hour the first time. TaskPilot commits immediately after each write in the view, and its tests (Chapter 10) would catch the omission because they assert against the database after the request completes. Rollback matters too: the teardown hook can close on error paths, and for multi-statement operations `try/except` with `db.rollback()` keeps partial writes from landing half-applied.

## 6.6 Seeding: the init-db command

The CLI command `flask --app taskpilot init-db --seed` applies `schema.sql` and loads `seed.py`'s fictional users and tasks. Seeding is a development fixture, not a deployment step — production schemas migrate (Chapter 11 discusses the difference), and production data comes from users. The `--seed` flag is also what makes tests self-contained: the CLI command, the fixture insertion in `conftest.py`, and the sample data file are three faces of one idea — *deterministic data in, deterministic assertions out*.

> Misconception: “SQLite can't be production”

> SQLite powers production systems at enormous scale wherever writes are modest and reads are many — which describes a large share of internal tools. What it does not fit is multi-machine write concurrency. Knowing *why* (file-level write locking) beats remembering *that*; Chapter 11's deployment chapter returns to the decision criteria.

## 6.7 Reading the dashboard query like an engineer

```
query = (
    "SELECT id, title, details, status, priority, due_date, created_at, updated_at"
    " FROM task WHERE owner_id = ?"
)
params = [g.user["id"]]
if status != "all":
    query += " AND status = ?"
    params.append(status)
if show_priority is not None:
    query += " AND priority = ?"
    params.append(show_priority)
query += " ORDER BY priority ASC, due_date ASC, created_at DESC"
```

This is the dynamic-filter pattern done safely: the SQL text is assembled only from *code-authored* fragments, while every runtime value travels through the `params` list into placeholders. The `ORDER BY` encodes a product decision — urgent work first (priority), then soonest deadline, then newest — and the `(owner_id, status)` index serves the filter. When a colleague asks “why is the dashboard slow?”, the diagnosis order is: check the query, check the index, check the data volume — in that order, because the first two are free and the third is usually wrong.

## 6.8 Dates, times, and the timezone trap

TaskPilot stores two kinds of time values and the difference is deliberate. `created_at`/`updated_at` come from SQLite's `datetime('now')` — UTC, second precision — because machine timestamps should be absolute and comparable. `due_date` is a bare calendar date string (`YYYY-MM-DD`) because a deadline is a *calendar* fact, not an instant: “due 2026-01-16” means the same thing in every timezone the user might wake up in. Mixing the two — storing a user's local midnight as a UTC instant — is the classic timezone bug; the fix is deciding per field whether it is an instant or a date, and this chapter's schema shows the choice in the column names. When you later render timestamps for humans, convert UTC to the viewer's zone at the *display* layer, never in storage.

## 6.9 Aggregates you will actually run

```
# The manager's question: how much work is open, by priority?
SELECT priority, COUNT(*) AS n
FROM task
WHERE owner_id = ? AND status != 'done'
GROUP BY priority
ORDER BY priority;
```

`GROUP BY` plus `COUNT` turns the task list into a report with one query, and the API in Chapter 9 could expose it as `/api/v1/tasks/summary` without touching the schema. The teaching point is architectural: the *same* parameterised-query discipline applies to aggregates, and the *same* index serves the filter. If this query becomes frequent on a large table, the composite index already covers it — check with SQLite's `EXPLAIN QUERY PLAN` before reaching for more indexes; measurement beats decoration.

## 6.10 Schema evolution: how the database changes after day one

`init-db` creates the schema; it does not *change* it. The moment real data exists, `CREATE TABLE` is replaced by migrations — versioned scripts that move the schema forward without destroying data. The discipline this course plants: every schema change is a small, named, forward-only step (`001_add_comments.sql`, `002_index_due_dates.sql`), applied by a command that records which steps have run, and rehearsed against a copy of production data before it touches production. SQLite makes this unusually friendly — `ALTER TABLE` supports the common operations, and the database is a single file you can back up before each step — which is precisely why it is the right teacher: you practice migration thinking on a system where rehearsal is trivial, and the habit transfers intact to PostgreSQL where it is not.

The workbook's capstone worksheet walks the first real migration (adding a `comments` table): write the script, write the test that fails before and passes after, run it against the seeded sample database, *and* against a copy with realistic data volume. The last step catches the class of bug — a migration that works on empty tables and times out on full ones — that no amount of careful reading finds. Schema evolution is where “I tested it” and “I tested it on production-shaped data” diverge; make the second phrase your standard.

## 6.11 Backing up SQLite: the copy problem done right

SQLite's storage is a single file, and the tempting backup — `cp taskpilot.sqlite backup.sqlite` — is wrong exactly when it matters, because copying mid-write can produce a torn snapshot (some pages from before the transaction, some after). The safe options, in ascending sophistication: perform the copy when no writer is active (fine for a course app with human-paced writes); use SQLite's `VACUUM INTO 'backup.sqlite'` command, which produces a consistent snapshot from inside the database; or the online backup API, which handles concurrent writers. Whatever the method, the drill from Chapter 11 applies verbatim: schedule it, then *restore into a scratch directory and run the test suite against the restored file* — the restore is the backup. For the course app, a cron-style job calling `VACUUM INTO` with a dated filename plus a weekly restore rehearsal is the entire, honest backup story.

## Checkpoint

(1) What does `sqlite3.Row` change about query results, and what depended on it in Chapter 4? (2) Why is `PRAGMA foreign_keys = ON` required per connection? (3) Describe the one-line fix for string-built SQL and the vulnerability it removes. Answer Key B.

# Chapter 7 · Structure: Blueprints and the Application Factory

> Four-Question Framework: app structure

> What? A factory function (`create_app`) builds configured app instances; blueprints bundle feature routes that register onto any instance. Why? Tests need different configuration per run, and one growing `app.py` defeats review, reuse, and testing. When? From the moment you have two features or one test. How? Modules define `bp = Blueprint(...)`, the factory imports and registers them, configuration flows through `app.config`.

## 7.1 The factory pattern, demonstrated by tests

The factory earns its keep the day you write the first test. A module-level `app = Flask(__name__)` gives the entire process one configuration; a test that wants a temporary database, a known secret key, or a disabled debugger must mutate a shared global — and test order starts to matter. `create_app(test_config=None)` instead returns a fresh instance per call:

```
def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY="dev-change-me",
        DATABASE=os.path.join(app.instance_path, "taskpilot.sqlite"),
    )
    if test_config is None:
        app.config.from_pyfile("config.py", silent=True)   # optional file
    else:
        app.config.from_mapping(test_config)               # tests override
    os.makedirs(app.instance_path, exist_ok=True)
    # ... register db, blueprints, error handlers, security headers ...
    return app
```

Every pytest fixture in Chapter 10 calls this with its own dictionary — temporary database path included — and throws both away afterwards. The pattern is named in Flask's own documentation and appears unchanged in production codebases; learning it here means the structure of every Flask codebase you open later will already be familiar.

## 7.2 instance_relative_config and the instance folder

`instance_relative_config=True` redirects instance-specific paths to the `instance/` folder: configuration that overrides defaults (`config.py`, created locally, never committed) and the SQLite database file. The discipline is separation of *code* from *state*: the repository holds code, `instance/` holds what the running app writes. The `.gitignore` in the reference repo excludes it, which prevents the classic accident of committing a database full of test users — and the init-db command exists precisely to recreate that state on demand.

## 7.3 Blueprints as plug-ins

A blueprint is a namespace: routes, templates, static files, and error handlers grouped under one name and mounted at a prefix. TaskPilot registers three:

```
from . import auth, tasks, api
app.register_blueprint(auth.bp)                      # /auth/*
app.register_blueprint(tasks.bp)                     # / and /tasks/*
app.register_blueprint(api.bp, url_prefix="/api/v1") # /api/v1/*
```

The benefits are concrete rather than aesthetic. Route files stay short enough to review in one sitting. Endpoint names gain a namespace (`tasks.index` vs `api.list_tasks`) so `url_for` never collides. Features can move between projects as folders. And the route table (`flask routes`) becomes a readable diagram of the whole application — the tutorial for this part asks you to predict that table before running it.

![Figure 6](main-book-6.png)

Figure 7.1 — The factory registers each blueprint at its prefix; the route table is the proof.

![Figure 7](main-book-7.png)

Figure 7.2 — The full TaskPilot architecture once the refactor lands: three feature blueprints over one connection-lifecycle module.

## 7.4 Circular imports: why the imports live inside the factory

The classic beginner crash is `ImportError: cannot import name 'app'`: `views.py` imports `app` from the package root while the package root imports `views` to register routes — Python is mid-way through the first import when the second begins. The factory pattern dissolves the cycle: blueprint modules import only `flask` pieces (`current_app`, `g`) and their siblings; the factory imports *them*, inside the function body, after `app` exists. The ordering rule to internalise: dependencies point from feature modules toward infrastructure, never sideways or back up. When you feel the urge to import one blueprint from another, the answer is usually a shared helper module or a function argument.

> Pitfall: two blueprints, one endpoint name

> Blueprint endpoint names are namespaced, so `index` may exist in two blueprints — but `url_for("index")` is now ambiguous and raises `BuildError`. Always call with the namespace: `url_for("tasks.index")`. `flask routes` shows the fully qualified names; scan the Endpoint column first when a `BuildError` appears.

## 7.5 Configuration as environment, not constants

The factory reads configuration from (in order): built-in defaults, an optional `instance/config.py`, and the `test_config` argument. Production deployments add the environment layer — `SECRET_KEY` and database paths arrive as environment variables set by the deployment platform — and the factory reads them with sensible fallbacks so a fresh checkout still boots. The rule that keeps this sane: defaults are for developers, environment is for operators, tests override everything. Configuration classes (a common Flask pattern) formalize this with per-environment subclasses; TaskPilot keeps the mapping inline because three environments fit in ten lines, and the workbook's structure challenge asks you to extract them when the count grows.

## 7.6 What belongs where: the placement rubric

Table 7.1 — Placement decisions stop being debates when you write them down

| You are adding… | It belongs in… | Because |
|---|---|---|
| A URL + page | The owning blueprint | Features stay self-contained and reviewable |
| A shared query used by two blueprints | db.py or a queries module | Dependencies point toward infrastructure, never sideways |
| A validation rule for task fields | The validators next to the consumers | Rules live where they are exercised and tested |
| A security header or cookie flag | The factory's after_request/config | Cross-cutting policy is applied once, verified by tests |
| A CLI maintenance command | db.py or a cli.py module | Operators find commands next to the code they operate on |

## 7.7 Request hooks in order: before, after, teardown

The factory installs three kinds of hooks, and their order is worth a diagram in your head. Before-request hooks run first, in registration order — TaskPilot's `load_logged_in_user` lives here, so every view starts with `g.user` decided. The view runs. After-request hooks run in reverse registration order with the response in hand — security headers go here, stamped onto *every* response including errors. Teardown functions run last, even when an exception unwound everything — `close_db` relies on this guarantee, which is why a crashing request still releases its connection.

Two placement rules follow. Anything that must hold for every response — headers, a request ID, a timing footer — belongs in after-request, never in individual views, or the first new view silently omits it. Anything that must happen even on failure — closing connections, deleting temp files — belongs in teardown, never in after-request, which is skipped when an exception occurs. The tests pin this: `test_security_headers_present` passes even on the error-page response, because the hook is structural, not incidental. When you review someone else's Flask app, read the hooks first; they are the app's real middleware, and the bugs that appear “sometimes” usually live in their ordering.

## 7.8 Signals: hooks between features without imports

One structural question the blueprint refactor deliberately defers: how should one feature react to another's events — audit-logging every login, say — without `auth.py` importing an `audit.py` (and recreating the sideways dependency Chapter 7 forbade)? Flask's answer is signals (`blinker`): the emitter fires `user_logged_in.send(current_app, user=user)` and any interested module connects a receiver. The pattern keeps dependencies pointing at a neutral bus instead of sideways, and it is the same idea as the event hooks in larger frameworks. For TaskPilot, signals remain an optional exercise (the workbook's structure lab offers the audit-logger as the worked extension) because two features do not yet justify a bus — the placement rubric again: introduce the abstraction when the second listener appears, not the first.

## Checkpoint

(1) What problem does `create_app(test_config)` solve that a module-level app cannot? (2) What belongs in `instance/` and what must never go there? (3) Why do blueprint imports sit inside the factory function? Answer Key B.

# Chapter 8 · Sessions, Passwords, and the Auth Flow

> Four-Question Framework: authentication

> What? Proving identity once (login) and carrying the proof across requests (a signed session cookie). Why? Everything user-specific — ownership, personalization, audit — needs a known actor. When? Before building any owned resource; you cannot scope a dashboard to its owner without an owner. How? Werkzeug hashes passwords; Flask signs the session cookie with `SECRET_KEY`; a `before_app_request` hook loads `g.user` on every request.

## 8.1 Password storage: hashing, not encryption

A password hash is a one-way transformation with a per-password salt, tuned to be slow. `generate_password_hash(password)` (Werkzeug's default scheme has been scrypt/PBKDF2 variants across versions; the reference app pins the version) produces a string like `pbkdf2:sha256:600000$salt$hash` that is stored in `user.password_hash`. Verification re-derives the hash from the submitted password with `check_password_hash(stored, submitted)` and compares in constant time. Encryption is reversible by design; hashing is not — a database leak yields hashes an attacker must brute-force at the configured cost, buying time for rotation and detection. The tests assert the plaintext never lands in the table, and the seed file's demo passwords exist to be hashed at insert time, never stored raw.

## 8.2 The session cookie, signed

Flask's `session` is a dictionary serialized, signed with `SECRET_KEY` using itsdangerous, and handed to the browser as a cookie. The user can *read* it (it is base64, not encrypted) but cannot *modify* it: any change invalidates the signature and Flask treats the session as empty. TaskPilot stores exactly one field — `user_id` — on login; everything else about the user is re-fetched from the database on each request. Resisting the temptation to stash roles and flags in the cookie keeps a single source of truth and makes permission changes take effect immediately.

## 8.3 The request lifecycle of identity

![Figure 8](main-book-8.png)

Figure 8.1 — Login creates a fresh signed session; every later request re-derives `g.user` from it.

Three pieces cooperate. The `before_app_request` hook reads `session.get("user_id")`, fetches the row, and assigns `g.user` — or clears the session entirely if the user row vanished (the stale-cookie-after-database-reset case, which otherwise produces confusing half-authenticated states). The `login_required` decorator redirects anonymous users to the login page, carrying `next=request.path` so login can return them. The login and logout handlers both call `session.clear()` *before* establishing state — the session-fixation defense: an attacker who preset a session identifier gains nothing when login starts a fresh one.

## 8.4 The open-redirect guard, because `next` is attacker-controlled

A login URL like `/auth/login?next=//evil.example` looks harmless until login succeeds and the app helpfully redirects there — phishing with your own login page as the lure. The guard accepts only same-site absolute paths:

```
def _safe_next(target):
    if target and target.startswith("/") and not target.startswith("//"):
        return target
    return url_for("tasks.index")
```

The double-slash check matters because `//host` is protocol-relative — the browser reads it as a different origin. The test suite pins this behavior (`test_login_redirect_rejects_open_redirect` posts a crafted `next` and asserts the redirect target is `/`), which is the general lesson: any redirect target derived from request data gets a validator and a test. Login, logout-after-post, and referrer-based returns all qualify; TaskPilot falls back to `url_for("tasks.index")` when `request.referrer` is absent or suspicious.

## 8.5 Registration errors and enumeration honesty

Login reports one generic message — “Incorrect username or password” — whether the username exists or not, so the endpoint cannot be used to enumerate accounts. Registration necessarily reveals duplicates (the UNIQUE constraint fires), which is an accepted trade-off; reducing it means email-based flows and rate limits, both out of scope but named here so the choice is visible. The registration validator enforces the username charset and length and the minimum password length of 8 — a floor for teaching, not a policy for a real deployment; password rules belong in a measured policy (NIST's current guidance favors length and breach-list checks over composition rules), and Chapter 11's checklist includes where such policy lives.

> Pitfall: logout by GET

> `<a href="/auth/logout">` lets any page — or a link preview bot — log the user out by fetching a URL. TaskPilot's logout is POST-only, invoked by a small form styled as a button. The same reasoning as Chapter 3's delete endpoints: state changes never ride on GET.

## 8.6 DD — Cookie attributes you should be able to recite

Four attributes govern a session cookie's exposure. HttpOnly hides the cookie from JavaScript, blinding the simplest XSS exfiltration paths (Flask sets it by default). Secure restricts transmission to HTTPS — set it at the proxy-deployed stage, never before, or local HTTP logins break. SameSite=Lax is the CSRF baseline: cookies ride normal top-level navigations but not cross-site form posts from other origins, which is the vector Chapter 5 described. Max-Age/Expires decide persistence; a session cookie without them dies with the browser, which for a work tool is usually the right privacy default. Flask exposes these via session cookie configuration in the factory; the tests that pin behavior are the same ones that will warn you if a future refactor drops a flag.

## 8.7 Logout as a first-class flow

Logout looks trivial and deserves engineering anyway. It is POST-only (Chapter 3's rule about state changes). It clears the session server-side — nothing needs to be “removed” from the cookie beyond overwriting it with an empty session, because the signature protects the server's interpretation, not the client's storage. And the redirect lands on the login page with a calm flash message, not a bare page, because the user should *see* that the state change happened. Multi-tab realism: another open tab still shows cached pages until its next request, which is cosmetic (its next action will bounce to login) — worth explaining to users precisely because it looks alarming once and never again.

## 8.8 Authentication vs authorization: two different questions

Authentication answers *who are you*; authorization answers *what may you do*. This course builds the first completely and the second minimally — a single, hard rule: you may only touch your own rows, enforced by including `owner_id` in every query (`WHERE id = ? AND owner_id = ?`). That one predicate is a real authorization system, and its design generalizes: permissions are data compared against the request's identity, in the database query, not in the template. Hiding the delete button for other people's tasks is cosmetic; the query is the enforcement. The 404-instead-of-403 choice adds deniability for resources that do not belong to the caller.

The moment a second role exists (say, “manager can reassign tasks”), the predicate grows a condition and the tests grow a case for each role — this is exactly how the workbook's capstone extension exercises it. What the exercise is really teaching is the review question that every authz change deserves: *for each endpoint, for each role, what is allowed and what test proves it?* A permission matrix table in the repo's docs costs ten minutes and prevents the classic drift where code and intentions diverge silently. Chapter 12's readiness ladder places this at rung three: no secrets in code, and no rule enforced only in the UI.

## 8.9 Failed logins, lockouts, and the honest minimum

This chapter's auth is complete for teaching and incomplete for the open internet, and the gap has a name: brute-force resistance. The floor for anything exposed beyond localhost: rate limit failed logins per account and per source IP (a counter in SQLite suffices at small scale; a rate-limiter library or the proxy's facilities at larger scale), return the same generic error whether the limit tripped or the password was wrong (no oracle for the attacker), and log the failures with enough context to alert on an online-guessing campaign. Account lockout policies are a genuine trade — they stop guessing and enable denial-of-service against a chosen victim — which is why the modern default leans on rate limits plus (for user-facing apps) second factors rather than permanent lockouts. The workbook's auth lab implements the per-account counter with tests; the point is the pattern: every credential endpoint deserves a throttle and a log line.

## Checkpoint

(1) Why hash rather than encrypt passwords, and what does the salt accomplish? (2) What can a user do to their session cookie, and what happens? (3) Recite the two-line rule for validating a `next` redirect target. Answer Key C.

# Chapter 9 · Building the JSON API

> Four-Question Framework: the API

> What? The same task data, exposed as `/api/v1/...` endpoints that exchange JSON with programs instead of HTML with people. Why? Test suites, dashboards, cron jobs, and AI agents consume data through contracts, not by scraping HTML. When? As soon as a second client exists — which includes your own test suite. How? Versioned prefix, one error shape, correct status codes, session auth reused, Location headers on creation.

## 9.1 The contract, in one table

Table 9.1 — The /api/v1 contract; every error is {"error": {"code", "message"}}

| Method + Path | Auth | Success | Client errors |
|---|---|---|---|
| GET /api/v1/health | none | 200 `{status, service, apiVersion}` | — |
| GET /api/v1/tasks | session | 200 `{data: [...], meta: {count}}` | 400 unknown filter |
| POST /api/v1/tasks | session | 201 + `Location` + created task | 401 auth; 400 bad JSON or field |
| PATCH /api/v1/tasks/<id> | session | 200 updated task | 401; 404 not-yours; 400 bad fields |
| DELETE /api/v1/tasks/<id> | session | 204 empty body | 401; 404 not-yours |

Three design decisions deserve their paragraphs. First, the versioned prefix means the contract can evolve — v2 fields can be added — without silently breaking clients; the health endpoint advertises its version so clients can check compatibility programmatically. Second, the single error shape means client code parses one structure; the global HTTPException handler in the factory converts even framework-level 404s on `/api/*` paths into that shape, so the contract holds at the edges where frameworks would otherwise leak their own formats. Third, status codes carry meaning: `201` with a `Location` header tells the client where the new resource lives; `204` tells the client there is nothing to parse; `404` on a foreign ID (rather than `403`) avoids confirming that someone else's task exists.

![Figure 9](main-book-9.png)

Figure 9.1 — One happy path, three guarded branches; all rejections speak the same JSON dialect.

## 9.2 Validation: the same rules, a different voice

The API validates exactly the fields the HTML form does — non-empty title, status whitelist, integer priority, `YYYY-MM-DD` due date — because the rules describe the *data*, not the client. The voice differs: forms flash human sentences and re-render; the API returns machine-readable errors naming the offending field. `_validate_payload(payload, partial)` handles both create (all required fields present) and patch (partial update) from one function; the workbook's API lab asks you to extend it with a field and add the matching tests, which is the fastest way to internalize contract thinking. One deliberate duplication: form and API validators are separate functions rather than a shared abstraction — a teaching simplification the workbook's refactoring challenge reunifies.

## 9.3 Authentication for programs

The v1 API reuses the session cookie, which makes the test suite trivial (`client.post("/auth/login", ...)` then call the API) and keeps the teaching focus on the contract. A public deployment adds token auth — a signed token header verified in the same `_auth_guard` — and that upgrade path is exactly why auth was centralized in one function instead of being sprinkled through views. Chapter 11 names the production considerations (token lifetime, revocation, HTTPS) without pretending this course implements them.

## 9.4 The API is tested the way clients will use it

```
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

Flask's test client speaks the contract natively — `json=` serializes and sets the content type, `get_json()` parses the reply — so the tests read like the documentation they double as. Each contract row in Table 9.1 maps to at least one test in `tests/test_api.py`; that correspondence is the point. When someone proposes changing the API, the diff that breaks a test is the discussion starter, and the tests are why the discussion is short.

## 9.5 Pagination and filtering for grown-up clients

The v1 API returns everything matching the filter; the first real client that grows past a hundred tasks will ask for pagination, so the contract anticipates it. The design that survives contact: `GET /api/v1/tasks?limit=20&offset=0` with the response's `meta` echoing `limit`, `offset`, and `count` so clients can page without guessing; a hard `limit` ceiling (say 100) keeps any single request cheap; and stable ordering (`ORDER BY id`) makes pages overlap-free. Offsets are fine for dashboard-sized data; cursor-based pagination (`?after=<id>`) is the upgrade for high-volume feeds because it avoids re-scanning skipped rows. The API lab's extension exercise adds limit/offset plus the test asserting the meta block — small change, contract-shaped, exactly like the real world.

## 9.6 DD — Idempotency: why PATCH/DELETE can be retried and POST cannot

An operation is idempotent when repeating it produces the same state as doing it once. `GET` is idempotent by definition. `DELETE /api/v1/tasks/7` is idempotent in effect — the second call answers 404, not a double deletion. `PATCH` setting a field is idempotent; `PATCH` incrementing a counter is not. `POST /api/v1/tasks` is fundamentally non-idempotent: two identical submissions create two tasks. Clients therefore retry GET/PATCH/DELETE freely after timeouts but need care around POST — request IDs or a client-generated task key turn POST into a effectively-idempotent upsert when that matters (an order form, not a task tracker). Designing the retry story *before* the outage, and encoding it in the tests, is what separates a contract from a wish.

## 9.7 Consuming the contract: what a robust client does

Every API has two sides, and teaching the server side without the client's obligations produces integrations that work in demos and fail at 2 a.m. A robust consumer of `/api/v1` does five things. It checks the content type before parsing (`response.is_json`) and treats non-JSON as an infrastructure error, not a data error. It reads the error shape — `{'error': {'code', 'message'}}` — and routes 401 to re-authentication, 400 to its own bug, 404 to a stale-reference cleanup, and 5xx to a retry with backoff. It respects the Location header on 201 instead of reconstructing URLs. It times out every request (a missing timeout turns a slow server into a hung client). And it logs the request ID from responses when one exists, so a support ticket can be matched to a server-side event in seconds. The workbook's API lab includes writing a small Python client with `urllib` that implements all five — thirty lines that will save you an evening the first time a downstream team reports “your API hangs.”

## 9.8 Errors are part of the product

The single error shape in this chapter was chosen over several tempting alternatives, and the reasoning generalizes to any API you design. Human-readable messages in errors are for *developers* reading logs at the scene; stable machine codes are for *programs* deciding what to do next. TaskPilot's messages never expose internals (no SQL fragments, no stack traces) and never leak existence (foreign IDs are 404 with the same generic text as missing ones). Validation errors say which field failed and what the accepted values are, because the most common consumer of a 400 is your own teammate's client three weeks later. Write your API's error table before your first endpoint — status code, trigger, message template — and keep it next to the route table; the workbook's worksheet has the template. Contracts people can read are contracts people can keep.

## 9.9 Documenting the contract where clients can read it

Table 9.1 is documentation, and documentation next to code rots. The industrial-strength answer is a machine-readable contract — OpenAPI (Swagger) — written first and used three ways: humans read the rendered reference; tools generate typed clients; and tests can validate responses against the schema, which turns “the docs say 400 has a message” into an assertion. Flask integrates via community extensions that derive an OpenAPI document from route metadata. For this course the markdown table and the tests suffice — two clients (your suite and the portal sandbox) — but the workbook's API lab includes drafting a minimal OpenAPI file for three endpoints, because writing the contract twice (once for machines, once for humans) is the fastest way to discover ambiguities in it.

## Checkpoint

(1) Why version the API prefix, and where do clients check compatibility? (2) Why does a foreign task return 404 rather than 403? (3) What must accompany a 201, and why? Answer Key C.

# Chapter 10 · Testing: From Hope to Proof

> Four-Question Framework: the test suite

> What? Automated checks that run the app in-process and assert behavior — 48 of them in TaskPilot, finishing in about three seconds. Why? Because “it seems to work” is not a deploy gate, and because tests are the specification future-you and your tools read first. When? Every feature: test alongside, not “later”. How? pytest fixtures build a fresh app + temporary database per test; the test client plays the browser; assertions play the reviewer.

## 10.1 The shape of the suite

![Figure 10](main-book-10.png)

Figure 10.1 — The pyramid in this course: a few unit tests, a broad integration layer, an end-to-end smoke layer in CI.

TaskPilot's suite concentrates on the integration band: real Flask dispatch, real templates, real SQLite — against a throwaway database. That band catches the overwhelming majority of regressions for web apps at a fraction of end-to-end cost. The unit band covers pieces with no HTTP (the factory's configuration logic, database helpers). The top band — full browser automation — exists in the portal's Playwright suite and runs in CI as a smoke gate rather than on every save. The pyramid is a budget, not a religion: put each test at the cheapest layer that can catch its failure.

## 10.2 Fixtures: deterministic setup, automatic teardown

```
@pytest.fixture
def app(tmp_path):
    instance = tmp_path / "instance"
    instance.mkdir()
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-secret-key",
        "DATABASE": str(instance / "test.sqlite"),
    })
    with app.app_context():
        init_db()
    yield app                    # the test runs here
    # tmp_path is deleted by pytest: deterministic teardown
 
@pytest.fixture
def client(app):
    return app.test_client()
 
@pytest.fixture
def auth(client):
    return AuthActions(client)   # register/login/logout helpers
```

Three properties make this suite trustworthy. Isolation: every test gets a fresh app and a database in a pytest-managed temporary directory, so no test can see another's writes and order cannot create false passes. Determinism: seeded data comes from fixed lists; timestamps in assertions come from the database's clock or are not asserted. Speed: three seconds total is what keeps the suite in the inner loop — you run it after every change, not at day's end. The suite found real bugs while building this course (a missing `g` import, an open-redirect test that needed a logout, a Flask 3.1 CLI context change) — which is the suite doing precisely its job.

## 10.3 What to test, concretely

Table 10.1 — TaskPilot's six test files and what each pins down

| Area | Representative tests | Why this layer |
|---|---|---|
| Factory | test config override; instance dir created | Pure logic, no HTTP needed |
| Database | init-db creates tables; --seed loads 3 users/7 tasks; connection reuse per context | CLI + lifecycle behavior |
| Auth | hash never plaintext; wrong password rejected; open redirect blocked; stale cookie cleared | Security invariants must be pinned |
| Tasks (HTML) | login required; validation errors; filters; ownership 404 | Full request cycle through templates |
| API | 201+Location; error shape; patch/delete; filter 400 | The contract, executed |
| Headers | security headers on responses; JSON errors on /api/* 404s | Hardening is behavior, not intent |

## 10.4 Writing the next test (the habit)

The working loop for every feature in the remaining chapters is: write the test that expresses the missing behavior, watch it fail for the expected reason, implement the smallest code that passes it, then refactor with the suite green. When a bug appears — as one did in Flask 3.1's CLI context handling during this course's own development — the fix is accompanied by the test that reproduces it, so the regression can never return unnoticed. That discipline is also what makes AI-assisted development safe (Chapter 12): an agent editing a codebase with this suite has an unambiguous oracle, and so do you.

```
(.venv) $ pytest
................................................            [100%]
48 passed in 3.06s
```

> Misconception: “tests slow you down”

> Measured honestly, this suite pays for itself the first morning it catches a regression you would otherwise have shipped and debugged in a staging environment. The relevant number is not seconds spent writing tests but hours spent not re-diagnosing fixed bugs. Start with the six files in Table 10.1; grow the suite where the app grows risky.

## 10.5 Parametrized tests: one test, many cases

```
import pytest
 
@pytest.mark.parametrize("bad_status", ["", "someday", "DONE", "archived"])
def test_create_rejects_unknown_statuses(client, auth, bad_status):
    auth.register()
    response = client.post("/tasks/new", data={
        "title": "t", "status": bad_status, "priority": "2", "due_date": ""})
    assert b"todo, doing, or done" in response.data
```

`parametrize` turns one assertion into a table of cases — and note the deliberate trap inside it: `"DONE"` is rejected because the whitelist is exact; case-insensitivity is a product decision, not an accident of implementation. The same technique covers the priority and date rules. The cost is seconds; the benefit is that boundary cases stop depending on whoever remembered to type them.

## 10.6 Coverage: a smoke detector, not a goal

Coverage tools answer one question — which lines did the suite never execute — and that question is worth asking exactly because unexecuted code is untested code. But 100% line coverage is achievable while asserting nothing (`assert True` on every branch), so the honest metric hierarchy is: does the suite fail when behavior breaks? That is what the parametrized cases and the contract tests deliver. Use coverage to find the dark corners (TaskPilot's report shows the error templates and the referrer fallback among the dimmer paths — each got a test once noticed), and treat the percentage itself as a smell meter, not a scoreboard.

## 10.7 Testing the parts people forget: templates, headers, and errors

The suite's least glamorous files earn their keep in the least glamorous failures. Template tests assert *content that must exist* (`b"Prepare the sprint demo"` on the dashboard) and *content that must not* (another user's task title never appears) — the pair catches both regressions and leaks. Header tests assert the security posture survives refactors: drop the CSP line in a cleanup and `test_security_headers_present` fails before anything bad ships. Error-path tests assert the 404 template actually renders for browsers and JSON actually renders for API paths — the exact seam where framework defaults would otherwise leak through. None of these tests prevent the first bug; they prevent the *second* occurrence of each bug, which is the one that lands in production because everyone remembered the fix and nobody wrote it down.

## 10.8 Wiring the suite into CI

A suite that runs only on your laptop protects nobody but you. The repository's GitHub Actions workflow runs, on every push: the audit scripts (licenses, hygiene, schema), the Python suite for `app/`, the Vitest suite for the portal, and both builds — with the embedded sandbox bundle landing in `website/public/app/` so the deploy artifact is self-contained. The rules that make CI trustworthy are few: the pipeline is the *only* path to deploy (no manual overrides); it runs the same commands as the README (copy-paste, no divergent incantations); and it fails loudly on flakiness — a test that fails twice in a week gets fixed or deleted, because a red pipeline everyone ignores is worse than none. The workflow file is short enough to read in one sitting; do so, since it doubles as the deployment documentation for the portal.

## 10.9 Test doubles: when to fake the outside world

TaskPilot's suite needs no stubs because it has no external services — SQLite in a temp dir is real enough to assert against. The general rule for when to fake: fake network (HTTP calls, email sending, third-party APIs), never fake the things you own (your database, your routes — faking those just tests your fakes). Python's standard toolkit is the `unittest.mock` patch, and the discipline that keeps doubles honest is asserting *interactions that matter* (the email module was called with the right recipient) rather than *call counts nobody cares about*. The workbook's testing lab adds one realistic case — an email-on-task-assignment feature, tested with a fake sender — so you meet mocking in exactly the shape production uses it: a small, named fake at the boundary, with the suite still green and the boundary behavior pinned.

## Checkpoint

(1) Why does every test need its own app instance and database? (2) What does `yield` in a fixture accomplish, and who runs the teardown? (3) Name the three bands of the pyramid and one example of each from this course. Answer Key C.

# Chapter 11 · Deploying Without Fear

> Four-Question Framework: deployment

> What? Moving the application from your laptop's dev server to a WSGI server behind HTTPS, with real secrets and logging. Why? The dev server is single-threaded, unencrypted, and its debugger is a remote-code-execution risk. When? The moment anyone besides you depends on the app. How? `gunicorn "taskpilot:create_app()"` behind an HTTPS proxy, `SECRET_KEY` from the environment, security headers verified, backups scheduled and restored.

## 11.1 The same app, different guards

![Figure 11](main-book-11.png)

Figure 11.1 — Development and production run the same factory; the surrounding guards change.

Nothing about TaskPilot changes between your laptop and the server: `create_app()` is the same function. What changes is everything *around* it. The table below is the checklist this chapter walks through; workbook Lab 9 (the Pitfall Trap) hands you a configuration that ships `debug=True` with a committed secret key and asks you to find and fix every line before a simulated release — because finding them in a lab is how you find them in a real launch review.

Table 11.1 — The dev/prod divide as a checklist

| Concern | Development | Production |
|---|---|---|
| Server | Flask dev server (`flask run --debug`) | gunicorn (Linux) or waitress (Windows), 2–4 workers |
| Debugger | On: live reload + interactive traceback | Off. Always. The traceback console executes code |
| SECRET_KEY | `dev-change-me` default | Secret from environment or secret store, rotated on incident |
| TLS | None (loopback) | HTTPS terminated at the proxy, HSTS enabled |
| Errors | Browser tracebacks | Logged server-side with IDs; users see the 500 page |
| Database | `instance/` SQLite, recreated freely | Disk on persistent storage or PostgreSQL; backups + restore drill |
| Changes | Save + reload | CI runs audits + tests → build artifact → deploy → smoke check |

## 11.2 The launch command and why the factory shines

```
(.venv) $ pip install gunicorn          # BSD/MIT-licensed WSGI server
(.venv) $ export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"
(.venv) $ gunicorn -w 4 -b 127.0.0.1:8000 "taskpilot:create_app()"
```

The string `"taskpilot:create_app()"` is the factory pattern paying a final dividend: the WSGI server imports the package, calls the factory, and receives a fully configured app — no module-level `app` global needed, no test configuration leakage, and worker count (`-w 4`) becomes a tunable rather than a restructure. gunicorn binds a *private* port; the HTTPS proxy in front of it handles certificates and HSTS. On Windows, waitress fills the same role (gunicorn's model relies on Unix process semantics). The worker count is a starting point to measure against your workload, not a law: the honest guidance is “2–4 workers for small apps, then measure CPU and memory under realistic traffic”.

## 11.3 Secrets, headers, and the last mile

`SECRET_KEY` signs sessions; anyone holding it can forge any user's cookie, which is why it moves from source code to the environment (or a secret store) and rotates on any suspicion of leakage. The security headers from the factory's `after_request` hook — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, a conservative Content-Security-Policy, `Referrer-Policy: same-origin` — deploy with the app for free, and `tests/test_security.py` verifies they are present on real responses, so a refactor that silently drops them fails CI rather than silently widening the attack surface. The last mile is boring and vital: error logs landing somewhere durable, a 5xx-rate alert, and a backup job whose restore you have *actually performed* — an untested backup is a rumor, not a backup.

## 11.4 SQLite or PostgreSQL: the honest decision criteria

Stay on SQLite while: one server runs the app; writes are modest (human-paced, not machine storms); and the file lives on persistent storage with backups. Move to PostgreSQL when: multiple application servers must write concurrently (SQLite locks the whole file per write transaction); you need server-side job queues, advanced types, or point-in-time recovery; or compliance demands server-level access control. The migration is mostly mechanical because the queries are standard SQL and parameterised; the connection lifecycle swaps `sqlite3.connect` for the new driver's pool, and the tests — this is why they were worth writing — tell you whether the port told the truth.

![Figure 12](main-book-12.png)

Figure 11.2 — The sputtering debug-mode launch versus the checklisted flight: same rocket, different discipline.

## 11.5 Logging and monitoring, minimally but genuinely

The factory's 500 handler already logs the exception with a traceback (`app.logger.exception`) — that line is the difference between “users say it's broken” and a file containing the stack, the request path, and a timestamp. Raise the bar in three steps: log one line per request with status and duration (gunicorn's access log does this for free); give unhandled errors a request ID that appears both in the log and on the user-facing 500 page, so a support ticket maps to an exact event; and alert on the 5xx rate, not individual errors — one user hitting a bug twice is noise, fifty requests erroring in a minute is an incident. Everything beyond that is tuning; those three are the floor.

## 11.6 DD — Behind the proxy: what changes in your code

Production deployments terminate TLS and buffer at a reverse proxy (nginx, Caddy, or a cloud load balancer), and that changes a few truths. The proxy speaks HTTP to your app on a private port, so Flask's `url_for(_external=True)` needs `ProxyFix` (or equivalent configuration) to keep building https URLs from the forwarded headers. Client IPs now arrive as `X-Forwarded-For` — trust it only from your own proxy, or log-forgery becomes an attack. WebSockets and large uploads have proxy timeouts to respect. None of this touches TaskPilot's logic — which is the point of the architecture: the app factory stays deployment-agnostic, and the surrounding platform carries the environment-specific truth.

## 11.7 Environment parity: the twelve-factor mapping

The dev/prod divide in Table 11.1 is an instance of a general principle the twelve-factor methodology named: keep environments as similar as possible, and move the differences into configuration. TaskPilot already complies on the important axes: the codebase is one repository (factor 4), configuration lives in the environment (factor 3), backing services (the database) are attached resources addressed by config (factor 5), logs are an event stream written to stdout/files the platform collects (factor 11), and build/release/run are separated steps (factor 5's cousin — the CI workflow). The remaining gaps for a real deployment are process management (gunicorn supervisors the workers; a systemd unit or container supervisor keeps it alive) and disposability (the app starts in under a second because the factory does no eager work — which is why startup-time discipline is a feature, not an optimization).

The practical payoff of parity is rehearsal quality: if staging differs from production only in scale and secrets, then the Lab 9 checklist you run in staging is *the* checklist, and the launch review is boring — which is the highest compliment an operations process can earn. Where parity is impossible (real TLS certificates, real alert routing), document the difference next to the checklist item so the exception is visible rather than tribal knowledge.

## 11.8 A release day, narrated

The checklist compresses into a rhythm worth rehearsing verbatim, because rehearsed release days are boring and boring is the goal. Freeze and verify: CI is green on the release commit — audits, Python suite, portal suite, both builds. Stage: deploy the artifact to staging with production configuration minus real traffic; run Lab 9's checklist against it; exercise the smoke path (login, create task, API health). Release: deploy to production during a quiet window; the proxy checks green; hit `/api/v1/health` and the login page from outside. Verify and watch: watch the 5xx rate and the error log for fifteen minutes — the time window in which config mistakes reveal themselves. Record: a one-line release note (what changed, evidence it was verified) in the changelog. Every step is either automated already in the repository's workflow or is one line of typing; the discipline is that none of the steps is optional, and the same rhythm works for the smallest personal deploy and the team one — only the stakes differ.

## Checkpoint

(1) Name the three functions of `debug=True` and the one that is fatal in production. (2) Why does `"taskpilot:create_app()"` work with gunicorn, and what does it demonstrate about the factory? (3) Give two criteria that say “move off SQLite now”. Answer Key C.

# Chapter 12 · Capstone: From Sandbox to Production

> Four-Question Framework: the capstone

> What? A review of the finished system — and of the judgment you built while making it. Why? Courses end; engineering does not; the point was never the task tracker. When? Now, and again after every future project ships. How? Architecture review, the client-side sandbox mapping, the AI-augmented working style, and a concrete next-steps plan.

## 12.1 The whole system, reviewed

![Figure 13](main-book-13.png)

Figure 12.1 — One domain model, two runtimes: the server reference app and the portal's client-side sandbox.

Step back and read the architecture you built. A factory assembles configured app instances; three blueprints own authentication, the HTML workflows, and the JSON contract; a connection-lifecycle module guards the single data layer; a 48-test suite defines correct behavior; security headers and a disciplined error shape protect every response. Each piece was introduced by a problem — tests needed config isolation, so the factory; two clients needed the same data, so the API; writes needed protection, so POST-only routes and validation; identity needed carrying, so sessions. That pattern — *structure appears when a problem demands it* — is the transferable skill. Apply it to your next codebase and the decisions will make themselves, with this book as the worked example to imitate.

## 12.2 The client-side sandbox: the same idea, one more runtime

The web portal that ships with this course embeds TaskPilot Sandbox — a React + TypeScript build of the same domain model that runs entirely in your browser, persisting tasks to IndexedDB and showing a “running in client-side sandbox mode” banner with a reset control. It exists for two reasons. Pedagogically, it lets you *use* the finished product and break it (the reset button restores state) with zero setup — the portal's lab controls link each sandbox feature to the tutorial part that builds it. Architecturally, it demonstrates a claim this book has repeated: when the domain model is clean — a task is title, details, status, priority, due date, owner — the storage backend is a swappable detail. SQLite behind Flask; IndexedDB behind React. The routes, validation, and state names match the reference app, which is why the sandbox doubles as a living glossary of the API.

## 12.3 Working with AI agents on a codebase like this

The author's day job is building AI-augmented systems for high-stakes environments, and the honest summary of what that changes for a Flask developer is narrower than the headlines suggest — and more useful. An agent is genuinely strong at: writing the repetitive test you know you should write; drafting a migration plan from this book's SQLite chapter to PostgreSQL; explaining an unfamiliar traceback; producing the first draft of a CRUD endpoint that matches existing patterns. An agent is dangerous where the book spent its chapters: it will plausibly *invent* a validation rule you never had, hallucinate a library API, or happily string-concatenate SQL if the surrounding file tempted it. The defenses are exactly the ones you now own: the test suite is the oracle (an agent's change that breaks 48 tests is wrong, no matter how fluent the diff); the route table and the API contract table are the ground truth for what exists; and review — human, line by line — remains non-negotiable for anything touching auth, SQL, or secrets. Codebase clarity is what makes agents reliable; you have spent twelve chapters building a maximally clear one.

> Key Concept: the production-readiness ladder

> Rank any web app by five rungs: (1) runs locally, (2) tests define behavior, (3) secrets and errors handled, (4) hardened headers + backups + logging, (5) CI gate deploys only what passes. TaskPilot ends this course on rung five. Most “finished” projects you will inherit sit on rung one — and the fastest way to raise one is to bring this book's sequence to it, chapter by chapter.

## 12.4 Where to go next

- Deepen Flask: read the official docs' patterns section with the TaskPilot source open; the factory, blueprints, and testing chapters will read as review — which is the point.
- Add a real dependency, deliberately: Flask-WTF brings CSRF tokens and form classes; add it, migrate one form, keep the suite green. One dependency per lesson, with tests.
- Grow the domain: add task comments or tags; the workbook's capstone worksheet walks the full loop — schema, migration, API fields, tests, UI.
- Ship something small: a status page or an internal dashboard at work; rung-five discipline on a small app beats rung-one ambition on a big one.
- Teach it: the ACTA-certified answer to retention. Walk a colleague through Parts 1–3; the questions they ask will show you exactly which chapter to reread.

The repository stays with you: the audits, the CI workflow, and the portal are working code, licensed for reuse. Fork them, rename the repo, and start your next build from a structure you already trust. That is what “from sandbox to production” was always about.

## 12.5 Three fictional production stories (sample scenarios)

The following scenarios are fictional sample cases written for teaching, each mapped to the chapter that prevents it. They read like the war stories trainers swap; the mapping is what makes them useful.

Story one — the demo that deleted a database. A team demoed a new internal tool with `debug=True` behind a load balancer; a curious attendee hit the interactive console and, exploring, cleared the session store. *The chapters:* Chapter 2 (debug mode's meaning), Chapter 11 (the dev/prod table, Lab 9's pitfall). *The one-line lesson:* the debugger is a remote shell; it never ships.

Story two — the report that trusted the URL. A dashboard query embedded its filter straight into SQL because it was “internal only”; a penetration test (and later, a bored intern) demonstrated `1 OR 1=1` exporting every row. *The chapters:* Chapter 6 (parameterisation as a boundary), Chapter 10 (the test that would have failed). *The lesson:* “internal” is not a threat model.

Story three — the migration that held its breath. A team ported TaskPilot-shaped code from SQLite to PostgreSQL for multi-server writes and finished in an afternoon: parameterised queries ported verbatim, the tests told them which two date strings needed format fixes, and the factory made the connection swap a config change. *The chapters:* all of them, but especially 6, 7, and 10. *The lesson:* structure you build for tests is structure you build for change.

## 12.6 Your 30-day continuation plan

- Week one: rebuild TaskPilot from Part 0 without the tutorials open, consulting only the reference app when stuck. What you can rebuild, you own.
- Week two: extend the domain (comments or tags) through the full loop — schema, validation, API fields, tests, UI — using the workbook's capstone worksheet.
- Week three: deploy to a small free-tier host behind HTTPS, run Lab 9's checklist against it for real, and perform one restore from backup.
- Week four: introduce one dependency deliberately (Flask-WTF for CSRF tokens), migrate one form, keep the suite green, and write a short PR description explaining the change to your future self.

Then teach it. Walk a colleague through Parts 1–3, or run the two-day workshop with the training kit in a study group. The ACTA-certified premise of this series is that the last 10% of learning happens when you are accountable for someone else's — and the repository, being FOSS, is licensed for exactly that reuse.

## 12.7 The review rubric: how to critique code like this book does

The final skill this book models is the one it used on itself: structured critique. The series' review rubric has six questions, applied to any Flask (or Django, or Express) codebase. Identity: where does authentication happen, and is it centralized? Ownership: does every owned query carry its predicate, and does a test prove it? Contract: for the API — is there an error shape, a route table, and tests per contract row? Lifecycle: are connections opened per-request and closed on teardown, even on exceptions? Boundaries: is every input validated server-side from an allow-list? Proof: does the suite fail if behavior regresses, and does CI gate deploys on it? Six questions, ten minutes, and the readiness rung of any app is visible — this is the same rubric the workbook's review lab uses, graded, and the same one to run on your own code before calling it done.

Run it on TaskPilot now, with the book closed and the repo open. Every question has a specific answer with a file and a test behind it — that is what “production-ready” concretely means in this series, and it is the standard to carry to whatever you build next.

## 12.8 What week seven looks like: the maintenance mindset

Courses end on “done”; software lives in “almost done.” The week after shipping, real life arrives: a dependency posts a security advisory (Chapter 14's audit rhythm answers it); a teammate asks for a CSV export (Chapter 6's aggregates become an endpoint; Chapter 10's tests grow a row); the dashboard feels slow at real data volume (Chapter 15's measurement order prevents premature tuning); a new engineer joins and asks “where does auth happen?” (Chapter 7's placement rubric and the route table answer in one file each). None of these is a crisis, because the structure absorbs them — and that is the final, practical definition of what you built in this course: not an app, but an app that *accepts change*. The 30-day plan in Section 12.6 schedules exactly this exposure; treat the first incoming change request after the course as the true final exam.

## Checkpoint

(1) Name the five rungs of the production-readiness ladder and TaskPilot's position on it. (2) What makes AI agents reliable on a codebase like this one — and what makes them dangerous? (3) What single property of the domain model made the client-side sandbox cheap to build? Answer Key C.

# Chapter 13 · Debugging as a Discipline

> Four-Question Framework: debugging

> What? A repeatable method for turning “it's broken” into a passing test. Why? Debugging consumes more beginner hours than any other activity (Figure 1.4), and a method beats luck every time. When? Any error, any environment — but practiced deliberately, on purpose, before you need it. How? Read the traceback first, form one hypothesis, change one thing, observe; repeat. Then write the test that makes it stay fixed.

## 13.1 The traceback is a map, not an insult

Beginners scroll past the traceback to “see what happened”; professionals read it from the bottom up. The last line states the exception type and message — often the whole diagnosis (`sqlite3.OperationalError: no such table: task` needs no further research). The lines above it are the call stack: the chain of functions that led here, each with file, line, and source text. Read three frames: the innermost (where it blew up), the one that called it (what data arrived), and the first frame in *your* code (where the wrong input came from). Framework frames between them are noise on first pass. This habit alone converts the scariest-looking terminal wall into a two-minute fix — and it is why every tutorial part in the series ends by reading expected output, so that unexpected output looks *wrong* rather than *ominous*.

## 13.2 The method: one hypothesis, one change, one observation

Debugging is science on a deadline, and the scientific habits are the same. State the failure precisely — “the dashboard shows no rows while the database has seven” beats “it's broken”, because precision already eliminates half the possibilities. Form one hypothesis (“the query filters by owner_id and my session user is the wrong row”). Change one thing to test it — a `print(g.user)` by the query, not a shotgun of edits. Observe, and let the result eliminate the hypothesis or confirm it. The discipline that separates this from flailing is refusing to change a second thing before observing the first: multi-change debugging creates *new* bugs at the exact moment you believed you fixed one, and the workbook's debugging challenges grade you on precisely this rule.

Three tools, in escalating cost order: `print()` with a labeled prefix (`print("g.user:", g.user)`) is fast, honest, and disposable; the interactive debugger (`debug=True` in dev, or your editor's breakpoints) lets you freeze execution and inspect everything in place; and the test client with a minimal reproduction (`client.post(...)` inside a test) turns the bug into an artifact you can share, rerun, and finally pin as a regression test. Reach for the cheapest tool that answers the current hypothesis — most bugs die at the first.

## 13.3 A case study from this course's own development

During the writing of this course, the first full pytest run failed 13 of 48 tests. The tracebacks said one thing: `NameError: name 'g' is not defined` inside `tasks.py` — the module used `g.user["id"]` without importing `g` from Flask. Every failing test was one symptom of one cause, which is the most important structural insight in debugging: clusters of failures usually share a root. The fix was one import; thirteen tests turned green; and the episode became a teaching point in Part 1's verification notes. The second finding was subtler: the duplicate-username test kept “passing” incorrectly because the client stayed logged in from the first registration — a logic bug invisible to the browser and obvious to a test that asserted the error message. That is the suite's real value: it notices what eyes skip.

## 13.4 The environment sanity check, every time

Before any hypothesis about *code*, spend thirty seconds on hypotheses about the *environment*, because Figure 1.4's largest bar says you should. Which interpreter is running (`which python`)? Which virtualenv is active (the prompt)? Is the server actually running the file you just saved (`--debug` reload, or restart)? Is the database the one you think it is (`ls instance/`)? Are you hitting the port you think (`curl -i http://127.0.0.1:5000/`)? These checks feel almost embarrassingly basic, and they end roughly a third of beginner debugging sessions in under a minute — which is exactly why Appendix B is a table of environment symptoms first and code symptoms second.

## 13.5 When to stop, ask, and write down

Set a timer: forty-five minutes of unproductive debugging is the threshold to change mode. Write the failing state down (the precise symptom, the hypothesis list you have eliminated) — writing alone resolves a striking fraction of blocks because it forces the precision of Section 13.2. Then ask a colleague, a search engine, or — increasingly realistically — an AI assistant, with the traceback and the minimal reproduction in hand; Chapter 12 covers what such tools do well (explaining an unfamiliar traceback) and what they do dangerously (inventing plausible fixes that do not apply to your version). Whichever external help resolves it, the epilogue is non-negotiable: write the test, and if the lesson was general, add a line to your team's troubleshooting table — Appendix B began exactly that way.

## 13.6 A debugging session, narrated end to end

The method reads differently when you watch it happen, so here is a complete session from this course's development, with the reasoning exposed. The symptom: “the seeded dashboard renders no tasks for user demo, but the database contains rows with owner_id 1.” Not “nothing works” — the symptom names a specific page, a specific user, and an expectation with evidence. The environment sanity check: the server is running the right file (fresh restart), the right database (`ls instance/` shows the seeded file), the right virtualenv — thirty seconds spent, two hypotheses eliminated before any code is read.

Hypothesis one: the query is wrong. Cheapest test first — print the exact SQL and parameters at execution time. The output shows `SELECT ... WHERE owner_id = ? AND status = ?` with `(1, 'all')`. Spotted: the string `'all'` is being passed as the *status filter* instead of being expanded to the no-filter case. One change: the view code that appends the status clause checks the filter correctly, but the *default* filter value read from `request.args` was left as the literal `'all'` where the code expected it to have been normalized earlier. Fix: normalize at the boundary (`status = request.args.get("status", "all")` then branch). Observe: the dashboard now renders the seeded rows. Confirm with the suite: the filter tests — written in Chapter 10's style — now fail, because they had pinned the *correct* behavior all along and my manual testing had been hitting a different code path (a logged-out request that redirected before the query).

Two lessons worth lifting out. First, the test suite was *right* and the manual session was *wrong*: the failing tests were not noise but the fastest available statement of intended behavior — which is why Chapter 10's habit of writing the test first pays its dividends precisely in moments like this. Second, the print-based hypothesis test took one minute and named the bug exactly; the interactive debugger would have found it too, but the cheap tool was sufficient, and reaching for it first kept the session short. The epilogue: the boundary-normalization was extracted into a small helper used by both the dashboard and the API list endpoint (Chapter 9's filter had the same latent flaw), a test for the `'all'` default was added, and the troubleshooting table gained a line: *“Filters show nothing despite data — check which parameter value actually reaches the query, not which one you meant to send.”* The session, end to end: eleven minutes, one code change, one helper extraction, one test, one documentation line. That is what the discipline buys.

## Checkpoint

(1) In which order do you read a traceback, and which three frames matter first? (2) State the one-hypothesis/one-change rule and the failure mode it prevents. (3) What are the three debugging tools in escalating cost order, and when do you reach for each? Answer Key C.

# Chapter 14 · The Ecosystem: Choosing and Using Dependencies

> Four-Question Framework: dependencies

> What? Packages other people maintain that you install into your app — Flask's extension ecosystem being unusually clean. Why? Because solved problems (forms with CSRF, migrations, ORM) should not be re-solved badly. When? When the problem is real, the package is healthy, and your test suite can hold it accountable. How? Adopt deliberately: pinned versions, license check, upstream URL recorded, tests green after integration.

## 14.1 The Flask extension landscape, honestly mapped

Table 14.1 — The extensions this book names, and the adoption trigger for each

| Package | What it gives you | Adopt when… |
|---|---|---|
| Flask-WTF | Form classes, CSRF tokens, reCAPTCHA glue | You want CSRF protection beyond SameSite and declarative forms |
| Flask-SQLAlchemy | SQLAlchemy ORM wired to Flask config/lifecycles | Your queries outgrow raw SQL's maintainability (not your first week) |
| Flask-Login | Session plumbing for logged-in users | You are tired of hand-rolling `login_required` variants |
| Flask-Migrate | Alembic migrations via CLI | The day Chapter 6's forward-only scripts feel homemade |
| Flask-Caching | Cache backends (memory/Redis) behind one decorator | A measured slow endpoint, not a speculative one |
| waitress / gunicorn | Production WSGI servers | Always, before shipping (Chapter 11) |

Notice what the table's third column encodes: every adoption has a *trigger*, phrased as an observed condition, never as fashion. This is the ecosystem's healthiest habit and the one this chapter teaches. Flask's minimalism made extensions a marketplace rather than a bundle, which puts adoption decisions in your hands — an extra responsibility, and the reason this chapter exists.

## 14.2 The five questions before `pip install`

- Is the problem real yet? “Might need caching someday” is not a trigger; a measured slow endpoint is.
- Is it maintained? Recent release history, an open-source license (checked against `THIRD_PARTY_NOTICES.md`), a real changelog, and issue traffic that shows humans home.
- Does it fit the framework's grain? Extensions built on Flask's own idioms (config, blueprints, `g`) integrate cleanly; those fighting them cost more than they save.
- What does it add to the attack surface? Every dependency is code you did not review executing in your process; read the README's security notes and check for a maintenance team you could email.
- Can my tests hold it accountable? After integration, `pytest` must stay green — the suite is the leash that keeps any dependency honest.

The repository models the answers: TaskPilot's runtime depends on Flask alone (everything else is the standard library), which is a *decision* — the data layer is deliberately raw SQL for teaching — and the `requirements.txt` pins exactly one runtime line plus its transitive companions recorded in the notices file. The portal's `package-lock.json` plays the same role for the Node toolchain: the lockfile is the dependency inventory turned into a build artifact.

## 14.3 Supply-chain hygiene without paranoia

Three habits cover the sensible floor. Pin and lock: `==` pins for Python, the committed lockfile for Node, so builds are reproducible and an upstream surprise cannot walk into production silently. Audit on schedule: `pip-audit` (Python) and `npm audit` (Node) compare your inventory against vulnerability databases — the repository's audit scripts run the Node side in CI, and the workflow is designed for the Python audit to join it the day dependencies grow. Upgrade on purpose: bump versions in a dedicated change, read the changelog, run the suite, ship — never “just reinstall and hope”. The headline supply-chain incidents of recent years share a profile (a new “helpful” package, a typosquatted name, a hijacked maintainer); the defense is boring and effective: few dependencies, known sources, pinned versions, and no new package introduced outside a reviewed change.

## 14.4 Writing it yourself: the escape hatch that is also a trap

Sometimes the right dependency is ten lines in your own code — TaskPilot's `_safe_next` is exactly that, and no CSRF-toting framework-in-a-box was invited to provide it. The rule of thumb this book applies: own the code when it is small, boring, and core to your domain (the ownership predicate, the redirect guard); adopt a package when it is large, fiddly, and peripheral (migrations, form parsing, a Redis client). The trap is inverting the rule — hand-rolling a session mechanism (fiddly, peripheral *and* security-critical) while installing a “simple” ORM wrapper for three queries (small, core, and better as SQL). When you cannot decide, write the two-line version of your problem down: if the two-line version solves it, you have your answer.

## Checkpoint

(1) What does the adoption trigger column of Table 14.1 teach, and why phrase triggers as observed conditions? (2) Name the five pre-install questions. (3) What are the three supply-chain hygiene habits, and where does the repository demonstrate each? Answer Key C.

# Chapter 15 · The Framework Behind the Framework

> Four-Question Framework: how Flask works inside

> What? The machinery under your app: WSGI, Werkzeug, the request/application context system, and the roles of Jinja and itsdangerous. Why? Because “it works” and “I know why it works” diverge the first time something breaks in production at 3 a.m. When? Deep-Dive throughout; read fully once, return after any mysterious behavior. How? Follow one request from the socket to your view and back — everything in this book sits somewhere on that path.

## 15.1 WSGI: the contract that makes servers boring

The Web Server Gateway Interface is the Python standard that lets any conforming server run any conforming application. In its smallest form the contract is one callable: the server invokes `application(environ, start_response)` per request — `environ` a dictionary of CGI-style variables (path, method, headers), `start_response` a callback to declare status and headers, and the return value an iterable of body bytes. Every server you met in Chapter 11 — gunicorn, waitress, the dev server — implements the server side; every Flask app implements the application side. This is why the gunicorn launch string was `"taskpilot:create_app()"`: the server needs *an application callable*, and the factory hands it one. WSGI is also the boundary of this book's depth: async servers and the ASGI world (FastAPI's home) are a different contract with different trade-offs, and the honest summary is that WSGI's synchronous model remains the right default for the request/response services this book targets.

## 15.2 One request's full journey through Flask

Trace it. gunicorn's worker accepts the connection, parses HTTP, builds `environ`, and calls Flask's WSGI callable. Flask pushes an application context (making `current_app` work) and a request context (making `request` work) — these are the thread-adjacent structures behind the `flask.g` you have used since Chapter 6; they are popped on completion, which is precisely the teardown guarantee `close_db` relies on. The router matches the rule, before-request hooks run (identity loaded), the view executes, after-request hooks stamp headers, and the response travels back through WSGI to the socket. Every concept in this book now has an address on that timeline: sessions are a cookie parsed in the request context; `flash` writes to it; templates render inside the app context; the API's error handlers sit at the dispatch layer. The value of the map is diagnostic: when something misbehaves, you can name the layer where it lives before you open a file.

Table 15.1 — The request's layers and where each of this book's ideas lives

| Layer | Resident concepts from this book | Typical failure when wrong |
|---|---|---|
| Server / WSGI | gunicorn workers, `-w 4`, environment hand-off | Blocked workers under slow clients; timeout mismatch with the proxy |
| Contexts | `current_app`, `request`, `g`, teardown | “Working outside application context” (Appendix B) |
| Dispatch | Route map, converters, error handlers | 404/405 surprises; HTML errors leaking to API paths |
| Hooks | before-request identity, after-request headers | Missing security headers on error responses |
| Your views | Validation, ownership predicates, commits | Everything Chapter 5's rules exist for |

## 15.3 The supporting cast: Werkzeug, Jinja, itsdangerous, click

Flask's dependencies are not ballast; each owns a chapter of your app's behavior. Werkzeug is the HTTP toolkit — the request/response objects, the router's matching engine, and the password hashing you relied on in Chapter 8. Jinja is the template language of Chapter 4, bundled with its sandboxed auto-escaping. itsdangerous signs the session cookie (and would sign API tokens in Chapter 9's production upgrade). click powers the CLI — `flask routes`, your `init-db` command — which is why the factory's `app.cli.add_command` line in Chapter 6 mattered. Knowing the cast turns changelogs into readable news: a Werkzeug security release means your password hashing and request parsing surfaces; an itsdangerous advisory means sessions. The supply-chain habit from Chapter 14 gets sharper with this map: you know *which* advisory applies to *which* of your features.

## 15.4 MVC, MTV, and what Flask calls itself

The classic pattern names help you navigate other codebases, so here is the honest translation table. Django calls its arrangement MTV (Model–Template–View) where its “view” is what this book calls a route's logic; Ruby on Rails and Laravel use MVC with controllers playing that role; Flask ships no opinion and the community's de-facto arrangement — blueprints as feature modules, `db.py` as the model layer, Jinja templates as the view — is the one this book used. The names matter less than the invariants underneath, which are universal: data access does not leak into templates; request parsing does not leak into data access; presentation does not contain policy. Check any framework's sample app against those three sentences and you will know within minutes whether it is worth imitating.

## 15.5 Performance: the notes that matter before you tune anything

First measure, then spend. The measurements that matter for an app like TaskPilot: requests per second under realistic data (a load-testing tool against a production-shaped database, never against seven sample rows); the p95 latency of the dashboard query; and worker saturation (are all four gunicorn workers busy, or is one blocked?). The findings usually point at boring fixes first — the missing composite index, an N+1 query pattern (one query per task rendered — the reason `SELECT` of joined data beats per-row lookups), or an endpoint doing work the client could cache. Caching (Chapter 14's Flask-Caching) and scaling (more workers, then a real database server, then horizontal scale behind the proxy) enter only after measurement names them. The one universal exception worth doing preemptively: keep the startup path lazy (as the factory does), because fast starts make deploys and restarts safe.

## Checkpoint

(1) State the WSGI contract in one sentence and connect it to the gunicorn launch string. (2) Name the two contexts Flask pushes per request and one hook that depends on their teardown. (3) Which dependency owns password hashing, which owns session signing, and which owns the CLI? Answer Key C.

# Appendix A · Glossary

Table A.1 — Terms as this book uses them

| Term | Meaning in this book |
|---|---|
| Blueprint | A namespace bundling routes/templates; registered on an app at a URL prefix |
| Cache-busting | Making a static file's URL unique per version so caches refresh |
| CSRF | Cross-Site Request Forgery — a foreign site causing your browser to send an authenticated request; mitigated by SameSite cookies and per-session tokens |
| Endpoint | The name Flask uses for a route binding; used by `url_for` |
| Factory pattern | `create_app(test_config)` building configured app instances per call |
| Flash | One-shot messages stored in the session, consumed on next render |
| Fixture | pytest setup that yields an object under test and tears down deterministically |
| g | Flask's per-request namespace; TaskPilot stores the DB connection and current user on it |
| Hash (password) | One-way, salted, deliberately slow transformation; verified by re-derivation |
| Idempotent | Repeating an operation leaves the same state as doing it once (GET, PATCH-in-place, DELETE) |
| Migration | A versioned, forward-only script that changes the schema without destroying data |
| Open redirect | Redirecting to an attacker-chosen target from a request-controlled value |
| Parameterised query | SQL with placeholders (`?`); data travels separately from code |
| Post/Redirect/Get | Success path of every HTML write: redirect to a GET so refresh cannot replay |
| Route / rule | URL pattern (+ methods) bound to a view function |
| Session (Flask) | Signed cookie-backed dictionary; tamper-evident via SECRET_KEY |
| Session fixation | Attack pre-setting a session id; mitigated by clearing the session at login |
| WSGI | The Python standard interface between web servers and applications; gunicorn speaks it |
| XSS | Cross-Site Scripting — injecting script via unescaped output; mitigated by auto-escaping |
| 404 by ownership | Returning Not Found for another user's resource instead of Forbidden, to avoid existence leaks |

# Appendix B · Setup Troubleshooting

Table B.1 — The errors this course's learners hit most, with fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| `ModuleNotFoundError: flask` | Wrong/no virtualenv active | Activate the course venv; `pip install -r requirements-dev.txt`; check the prompt |
| `Address already in use :5000` | Previous server alive (or macOS AirPlay) | `lsof -i :5000` and stop it, or use port 5001 consistently |
| `TemplateNotFound: tasks/index.html` | Path/folder mismatch | Path is relative to `templates/`; check spelling and nesting |
| `sqlite3.OperationalError: no such table` | Schema never applied in this environment | Run `flask --app taskpilot init-db --seed` |
| Insert “works” but row missing | Missing `db.commit()` | Commit after writes; the tests assert post-request state |
| `405 Method Not Allowed` | Form method vs route methods disagree | Cross-check `flask routes` with the form tag |
| `ImportError: cannot import name 'app'` | Circular import | Import blueprints inside `create_app`, not at module top |
| `NameError: name 'g' is not defined` | Missing `from flask import g` | Add the import; see the case study in Chapter 13 |
| Flask CLI: “working outside application context” in tests | Flask ≥2.3 test CLI runner does not push context | Wrap `runner.invoke(...)` in `with app.app_context():` (see `tests/test_db.py`) |

# Appendix C · Licenses, Credits, and Sample Data Statement

The code in this repository is released under the MIT License; the books, guides, diagrams, and illustrations are released under Creative Commons Attribution-ShareAlike 4.0 (`CC BY-SA 4.0`). The `THIRD_PARTY_NOTICES.md` file inventories every direct dependency with its SPDX identifier and upstream source, and `website/public/content/attributions.json` is the per-asset manifest for figures and media. Runtime dependencies are exclusively free and open-source software: Flask and Werkzeug (BSD-3-Clause), pytest (MIT), gunicorn (MIT), and the React/Vite/Three.js toolchain of the portal (MIT) — see the notices file for the complete, version-pinned list.

All named users, tasks, organisations, and metrics in this book are fictional sample data created for teaching. The figures labelled *illustrative sample data* chart teaching magnitudes, not measured industry statistics. The course's reference application, tutorial series, and this book were authored for the Flask Foundations series by Sean Wong; the sample web portal referenced during course design contributed layout inspiration only and contributed no code or content to this repository.

# Appendix D · Where to Read Next (Verified Sources)

These are the primary, official sources this book draws on — bookmark them; all were consulted during the writing of the series.

- Flask documentation — flask.palletsprojects.com — the authoritative reference for every behavior in this book; the “User's Guide” and “Patterns” sections complement Chapters 2, 7, and 8 directly.
- Werkzeug documentation — werkzeug.palletsprojects.com — the HTTP toolkit beneath Flask; read the security notes for password hashing (Chapter 8).
- Jinja documentation — jinja.palletsprojects.com — template syntax and the sandbox model (Chapters 4 and 15).
- Python `sqlite3` module docs — docs.python.org/3/library/sqlite3.html — transactions, row factories, and the connection lifecycle (Chapter 6).
- SQLite documentation — sqlite.org/docs.html — the `VACUUM INTO` backup command and `EXPLAIN QUERY PLAN` (Chapters 6 and 15).
- pytest documentation — docs.pytest.org — fixtures and parametrize (Chapter 10).
- MDN HTTP guides — developer.mozilla.org/en-US/docs/Web/HTTP/Overview — status codes, headers, and methods (Chapter 3).
- OWASP Cheat Sheet Series — cheatsheetseries.owasp.org — SQL Injection Prevention and Session Management sheets align with Chapters 6 and 8.
- NIST SP 800-63B (Digital Identity Guidelines, Authenticator Assurance) — pages.nist.gov/800-63-3/sp800-63b.html — the password-policy guidance referenced in Chapter 8.
- The Twelve-Factor App — 12factor.net — the configuration and environment-parity principles of Chapter 11.
- gunicorn documentation — docs.gunicorn.org — worker models, the `-w` flag, and deployment notes behind Chapter 11's launch command; the same page explains why Windows deployments reach for waitress instead.

# Appendix E · Practice Exam (15 Questions, Answers at the End)

Attempt all questions closed-book; the answer key with rationales follows. The portal's quiz section serves the same bank interactively with scoring, and the workbook's assessment rubric grades the short-answer questions.

## Section 1 — Multiple choice

- Which HTTP method should a task-deletion endpoint accept, and why? (a) GET, for linkability; (b) POST, because it changes state and GETs are triggered by crawlers; (c) DELETE only, browsers cannot send it; (d) PUT, for idempotency.
- A request for `/tasks/abc` against a route declared `@bp.route("/tasks/<int:task_id>")` returns: (a) 500 with a ValueError; (b) 404, because the converter rejected the segment at the router; (c) 400 from the converter; (d) 200 with task_id as a string.
- Auto-escaping in Jinja primarily protects against: (a) SQL injection; (b) cross-site request forgery; (c) stored cross-site scripting from template output; (d) session fixation.
- Post/Redirect/Get exists mainly to prevent: (a) CSRF; (b) duplicate writes from refresh/back; (c) 404 errors; (d) session fixation.
- The safest way to run a query with a user-supplied status filter is: (a) an f-string after stripping quotes; (b) concatenation with a whitelist check; (c) a parameterised query, ideally with the value validated against a whitelist first; (d) stored procedures only.
- Why does TaskPilot return 404 (not 403) for another user's task? (a) 403 is not a valid HTTP status; (b) to avoid confirming the resource's existence to the requester; (c) Flask cannot return 403; (d) 404 is faster to compute.
- In `conftest.py`, the `yield` inside the `app` fixture marks: (a) where assertions run; (b) the point after which teardown occurs when the test finishes; (c) the setup phase; (d) a generator for test data.
- A 201 response from `POST /api/v1/tasks` must include: (a) an empty body; (b) a `Location` header pointing at the new resource; (c) a `Retry-After` header; (d) a redirect to the login page.
- Flask's session cookie is protected from client tampering by: (a) encryption with SECRET_KEY; (b) a signature that invalidates modified content; (c) HttpOnly alone; (d) SameSite alone.
- `debug=True` must never run in production primarily because: (a) it is slower; (b) its interactive console allows code execution by anyone who can reach the page; (c) it disables logging; (d) it conflicts with gunicorn.

## Section 2 — Short answer

- Explain the application factory pattern's benefit in exactly two sentences, one for tests and one for deployment.
- State the ownership predicate used in TaskPilot's queries and explain why the template hiding of buttons is not the enforcement layer.
- Give the four-layer validation approach for a hypothetical file upload, in order.
- What is the difference between authentication and authorization? Give TaskPilot's mechanism for each.
- Why is `session.clear()` called before setting `user_id` on login, and what attack does this mitigate?
- Name two criteria that indicate it is time to move from SQLite to PostgreSQL, and the reason each matters.
- Describe the one-hypothesis/one-change debugging rule and the failure mode it prevents.
- State the WSGI contract in one sentence and connect it to the gunicorn launch string `"taskpilot:create_app()"`.

## Answer key with rationales

Table E.1 — Multiple-choice answers

| Q | Answer | Rationale |
|---|---|---|
| 1 | b | State changes are POST-only; GETs are fired by crawlers, previews, and prefetchers (Ch. 3, 5) |
| 2 | b | Converters reject at the router — the view never runs; that is a 404 (Ch. 3) |
| 3 | c | Auto-escaping HTML-escapes output, neutralizing injected markup (Ch. 4) |
| 4 | b | PRG moves success to a GET redirect so refresh/back cannot replay the POST (Ch. 5) |
| 5 | c | Placeholders keep data out of the code channel; the whitelist is the allow-list habit (Ch. 5, 6) |
| 6 | b | Existence leaks aid enumeration; 404 answers uniformly (Ch. 8, 9) |
| 7 | b | Everything after `yield` is teardown, run when the test completes (Ch. 10) |
| 8 | b | 201 Created carries a Location header naming the created resource (Ch. 9) |
| 9 | b | itsdangerous signing with SECRET_KEY — readable but tamper-evident (Ch. 8) |
| 10 | b | The debugger's console is a remote shell; Werkzeug PIN protection is not a boundary (Ch. 2, 11) |

Short answers are graded against these points (workbook rubric): (11) Tests get per-test configuration and isolation; deployment hands gunicorn a fresh, fully configured app (Ch. 7, 11). (12) Every query filters by `owner_id = g.user["id"]` alongside the task id; templates only *display* the button, the query is the enforcement (Ch. 8). (13) Extension claim → content parse → MIME check (advisory) → size/quantity budget, plus storage outside the web root with re-encoding (Ch. 5's 5.7). (14) Authentication proves identity (hash-verified login, signed session); authorization limits actions (the ownership predicate; role checks extend it) (Ch. 8). (15) Clearing first prevents session fixation — an attacker-preset session id is discarded before identity is attached (Ch. 8). (16) Multi-machine concurrent writes (file-level write locking) and server-side features like access control/point-in-time recovery; both state the workload change that makes migration worth its cost (Ch. 6, 11). (17) Exactly one hypothesis is tested with exactly one change before observing, preventing “shotgun edits” that introduce new bugs mid-diagnosis and destroy your ability to attribute the fix (Ch. 13). (18) WSGI says a server calls the application with `(environ, start_response)` per request; the gunicorn string names the module and factory call whose returned object satisfies that callable contract (Ch. 15).

How to use this appendix well: sit the exam once now, before rereading anything, and once after the 30-day continuation plan's first rebuild. The multiple-choice items map one-to-one to the portal's interactive quiz bank, where the same questions are served with per-option explanations and your score is recorded in the mastery tracker; the short-answer items are graded with the workbook's rubric, so a study group can peer-assess them in under fifteen minutes. A score below nine on the multiple choice, or two or more incomplete short answers, is not a failure — it is a routing table: the rationales above name the chapter, and rereading that chapter is the fastest path back. That is the exam's entire purpose: precise, honest feedback about which two or three sections deserve one more pass before you teach or ship.
