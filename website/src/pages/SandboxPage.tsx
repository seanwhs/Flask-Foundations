import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Maximize, Minimize, Code2, ExternalLink } from "lucide-react";
import { Badge, Button, Card, CardContent } from "../components/ui/primitives";

/**
 * Embedded Live Application (TaskPilot Sandbox).
 *
 * The sandbox is a static client-side bundle (React + TS) built into
 * website/public/app/ with a relative base, so this iframe works on any
 * deployment path. Controls: Reset / Sandbox State, View Source / Open
 * Tutorial Step, Full-Screen toggle. The sandbox itself renders a
 * "Running in client-side sandbox mode" banner and persists to IndexedDB.
 */
export default function SandboxPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const resetSandbox = () => {
    // Full reload of the iframe restarts the client-side app; the sandbox's
    // own Reset button clears its IndexedDB store.
    setReloadKey((k) => k + 1);
  };

  const toggleFullscreen = async () => {
    const frame = frameRef.current;
    if (!frame) return;
    try {
      if (!fullscreen && frame.requestFullscreen) {
        await frame.requestFullscreen();
        setFullscreen(true);
      } else if (fullscreen && document.exitFullscreen) {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      // Fullscreen can be denied (e.g. embedded contexts) — state stays honest.
      setFullscreen(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Embedded live app</h1>
          <p className="mt-1 max-w-3xl text-sm text-slatey">
            <strong>TaskPilot Sandbox</strong> — the same domain model as the reference Flask app (title, status,
            priority, due date), running entirely in your browser with IndexedDB persistence. The server-side
            original lives in <code className="font-mono text-xs">app/</code>; this build is{" "}
            <code className="font-mono text-xs">website/public/app/</code>.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={resetSandbox}>
            <RefreshCw size={14} aria-hidden /> Reset / Sandbox State
          </Button>
          <a
            href={`${import.meta.env.BASE_URL}tutorials/part-08-api-tests-deployment.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#becfcc] bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-mist"
          >
            <Code2 size={14} aria-hidden /> View Source / Open Tutorial Step
          </a>
          <a
            href="app/index.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#becfcc] bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-mist"
          >
            <ExternalLink size={14} aria-hidden /> Open standalone
          </a>
          <Button variant="dark" size="sm" onClick={toggleFullscreen}>
            {fullscreen ? <Minimize size={14} aria-hidden /> : <Maximize size={14} aria-hidden />}
            {fullscreen ? "Exit full screen" : "Full screen"}
          </Button>
        </div>
      </header>

      {offline && (
        <div role="status" className="rounded-lg border border-[#b45309] bg-[#fdf1e0] px-4 py-2 text-sm font-semibold text-[#b45309]">
          You are offline — running in client-side sandbox mode. All data stays in this browser's IndexedDB;
          use Reset / Sandbox State to restore the sample data.
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#dbe2ea] bg-mist px-4 py-2">
          <Badge variant="info">Running in client-side sandbox mode</Badge>
          <span className="text-xs text-slatey">Reset clears IndexedDB · reload restores sample data</span>
        </div>
        <iframe
          key={reloadKey}
          ref={frameRef}
          src="app/index.html"
          title="TaskPilot Sandbox — embedded live application"
          className="h-[560px] w-full bg-white"
        />
      </Card>

      <p className="text-sm text-slatey">
        Study path: build the server original with{" "}
        <Link to="/reader" className="font-semibold text-teal-dark hover:underline">tutorials Parts 1–8</Link>, then
        compare the sandbox's validation and state names against <code className="font-mono text-xs">app/taskpilot/</code> —
        they match by design, which is what makes the sandbox a living glossary of the API.
      </p>
    </div>
  );
}
