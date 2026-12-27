// TaskPilot Sandbox — the Flask reference app's domain model running fully
// client-side (IndexedDB instead of SQLite). MIT License.
//
// Mirrors app/taskpilot: a task is title, details, status, priority, due_date,
// owner — with the same validation rules, so the sandbox doubles as a living
// glossary of the API contract (see tutorials Parts 4-8).
import { useCallback, useEffect, useState } from "react";

type Status = "todo" | "doing" | "done";
interface Task {
  id: number;
  title: string;
  details: string;
  status: Status;
  priority: 1 | 2 | 3;
  dueDate: string | null;
  createdAt: string;
}

// Fictional sample data, mirroring app/taskpilot/seed.py (demo user).
const SAMPLE_TASKS: Omit<Task, "id" | "createdAt">[] = [
  { title: "Draft the onboarding checklist for new engineers", details: "Cover laptop setup, repo access, and the first-week reading list.", status: "doing", priority: 1, dueDate: "2026-01-16" },
  { title: "Review the staging backup restore runbook", details: "Confirm the restore time budget stays under 30 minutes.", status: "todo", priority: 2, dueDate: "2026-01-23" },
  { title: "File expense report for last sprint's workshop", details: "", status: "done", priority: 3, dueDate: null },
];

const DB_NAME = "taskpilot-sandbox";
const STORE = "tasks";
const VALID_STATUSES: Status[] = ["todo", "doing", "done"];
const MAX_TITLE = 120;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadTasks(): Promise<Task[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    req.onsuccess = () => resolve((req.result as Task[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function saveTasks(tasks: Task[]): Promise<void> {
  const db = await openDB();
  const store = db.transaction(STORE, "readwrite").objectStore(STORE);
  store.clear();
  return new Promise((resolve, reject) => {
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error);
    for (const t of tasks) store.put(t);
  });
}

async function wipe(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readwrite").objectStore(STORE).clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function validate(title: string, status: string, priority: number, dueDate: string): string[] {
  const errors: string[] = [];
  if (!title.trim()) errors.push("A task title is required.");
  if (title.trim().length > MAX_TITLE) errors.push(`Keep the title under ${MAX_TITLE} characters.`);
  if (!VALID_STATUSES.includes(status as Status)) errors.push("Status must be todo, doing, or done.");
  if (![1, 2, 3].includes(priority)) errors.push("Priority must be 1 (High), 2 (Normal), or 3 (Low).");
  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) errors.push("Due date must use the YYYY-MM-DD format.");
  return errors;
}

const PRIORITY_LABELS: Record<number, string> = { 1: "High", 2: "Normal", 3: "Low" };

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<Status>("todo");
  const [priority, setPriority] = useState<1 | 2 | 3>(2);
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const rows = await loadTasks();
    setTasks(rows.sort((a, b) => a.priority - b.priority || a.id - b.id));
  }, []);

  useEffect(() => {
    (async () => {
      const rows = await loadTasks();
      if (rows.length === 0) {
        const base = Date.now();
        await saveTasks(
          SAMPLE_TASKS.map((t, i) => ({
            ...t,
            id: base + i,
            createdAt: new Date().toISOString(),
          }))
        );
      }
      await refresh();
      setReady(true);
    })();
  }, [refresh]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(title, status, priority, dueDate);
    setErrors(found);
    if (found.length) return;
    const next: Task = {
      id: Date.now(),
      title: title.trim(),
      details: details.trim(),
      status,
      priority,
      dueDate: dueDate || null,
      createdAt: new Date().toISOString(),
    };
    await saveTasks([...tasks, next]);
    setTitle("");
    setDetails("");
    setStatus("todo");
    setPriority(2);
    setDueDate("");
    setNotice("Task created.");
    await refresh();
  };

  const move = async (id: number, newStatus: Status) => {
    await saveTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
    setNotice(`Task moved to “${newStatus}”.`);
    await refresh();
  };

  const remove = async (id: number) => {
    await saveTasks(tasks.filter((t) => t.id !== id));
    setNotice("Task deleted.");
    await refresh();
  };

  const resetSandbox = async () => {
    await wipe();
    const base = Date.now();
    await saveTasks(
      SAMPLE_TASKS.map((t, i) => ({ ...t, id: base + i, createdAt: new Date().toISOString() }))
    );
    setNotice("Sandbox state reset — sample data restored.");
    await refresh();
  };

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">Task<span>Pilot</span> Sandbox</span>
        <button className="reset-btn" onClick={resetSandbox} title="Clear IndexedDB and restore the sample data">
          ↺ Reset / Sandbox State
        </button>
      </header>
      <div className="banner" role="status">
        Running in client-side sandbox mode — data persists in this browser's IndexedDB only.
        The server-side original is the Flask app in <code>app/</code>.
      </div>
      <main className="container">
        {!ready ? (
          <p className="muted">Loading sandbox…</p>
        ) : (
          <>
            {notice && <p className="notice">{notice}</p>}
            {errors.length > 0 && (
              <ul className="errors" role="alert">
                {errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            )}
            <form className="card" onSubmit={addTask}>
              <h2>New task</h2>
              <input
                value={title}
                maxLength={MAX_TITLE}
                placeholder="What needs to happen?"
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                value={details}
                rows={2}
                placeholder="Details (optional)"
                onChange={(e) => setDetails(e.target.value)}
              />
              <div className="row">
                <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                  {VALID_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={priority} onChange={(e) => setPriority(Number(e.target.value) as 1 | 2 | 3)}>
                  <option value={1}>1 · High</option>
                  <option value={2}>2 · Normal</option>
                  <option value={3}>3 · Low</option>
                </select>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <button className="primary" type="submit">Create task</button>
            </form>

            {tasks.length === 0 ? (
              <p className="empty">No tasks yet — create your first one above.</p>
            ) : (
              <table>
                <thead>
                  <tr><th>Task</th><th>Status</th><th>Priority</th><th>Due</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id}>
                      <td><strong>{t.title}</strong>{t.details && <span className="muted"> {t.details}</span>}</td>
                      <td><span className={`badge ${t.status}`}>{t.status}</span></td>
                      <td>{PRIORITY_LABELS[t.priority]}</td>
                      <td>{t.dueDate ?? "—"}</td>
                      <td className="actions">
                        {t.status !== "doing" && <button onClick={() => move(t.id, "doing")}>▶ Doing</button>}
                        {t.status !== "done" && <button className="ok" onClick={() => move(t.id, "done")}>✓ Done</button>}
                        {t.status === "done" && <button onClick={() => move(t.id, "todo")}>↺ Reopen</button>}
                        <button className="danger" onClick={() => remove(t.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </main>
      <footer className="footer">
        Flask Foundations · Draft Edition · same domain model as the server reference (title, status, priority, due) — two runtimes, one contract.
      </footer>
    </div>
  );
}
