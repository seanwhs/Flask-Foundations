import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import type { WebGLRenderer } from "three";
import { Badge, Button, Card, CardContent } from "../components/ui/primitives";

// Lazy-loaded per route so three.js stays out of the initial bundle.
// The dynamic import is the ONLY import of the heavy scene module here.
const Scene = lazy(() => import("../components/RequestQuestScene"));

const STAGES = [
  { id: 1, title: "1 · Request", detail: "Method + path + headers (+ body). curl -i shows it verbatim." },
  { id: 2, title: "2 · Router", detail: "Converters reject bad segments — /tasks/abc 404s before your code runs." },
  { id: 3, title: "3 · View", detail: "Auth (g.user), validation (allow-lists), ownership predicate, parameterised SQL." },
  { id: 4, title: "4 · Template / JSON", detail: "Jinja auto-escapes HTML; the API speaks one error shape." },
  { id: 5, title: "5 · Response", detail: "Status + headers (security stamps) + body. Then teardown closes the DB." },
];

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

// Pull the camera back far enough that all five gates fit the canvas width.
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const halfRow = 10.2; // outermost gate (x = ±8), its enlarged ring and a margin
    const halfFov = (45 * Math.PI) / 360;
    camera.position.setLength(Math.max(10, halfRow / (Math.tan(halfFov) * (width / height))));
  }, [camera, width, height]);
  return null;
}

export default function Game3DPage() {
  const supported = useRef<boolean>(hasWebGL());
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [active, setActive] = useState(1);
  const [slowLoad, setSlowLoad] = useState(false);

  // Never leave a spinner spinning: after 8s of Suspense, show the fallback.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!ready) setSlowLoad(true);
    }, 8000);
    return () => window.clearTimeout(t);
  }, [ready, active]);

  const stage = STAGES.find((s) => s.id === active)!;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Request-Response Quest</h1>
          <p className="mt-1 max-w-3xl text-sm text-slatey">
            Walk the request lifecycle in 3D: five gates, one journey. Click a gate (or use the buttons) to focus it
            and read the rule that lives at that stage. Drag to orbit, scroll to zoom.
          </p>
        </div>
        <Badge variant={supported.current ? "default" : "warn"}>
          {supported.current ? (recovered ? "WebGL recovered" : "WebGL ready") : "3D unavailable — fallback active"}
        </Badge>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <div className="relative h-[460px] bg-ink">
            {!supported.current || failed || slowLoad ? (
              <FallbackDiagram active={active} onSelect={setActive} />
            ) : (
              <Suspense fallback={<div className="grid h-full place-items-center text-sm text-white/70" role="status">Loading 3D scene…</div>}>
                <Canvas
                  camera={{ position: [0, 4.5, 9], fov: 45 }}
                  onCreated={({ gl }) => {
                    setReady(true);
                    const renderer = gl as WebGLRenderer;
                    const canvas = renderer.domElement;
                    canvas.addEventListener("webglcontextlost", (e) => {
                      e.preventDefault();
                      setFailed(true);
                    });
                    canvas.addEventListener("webglcontextrestored", () => {
                      setFailed(false);
                      setRecovered(true);
                    });
                  }}
                >
                  <color attach="background" args={["#0b1c2c"]} />
                  <ambientLight intensity={0.7} />
                  <directionalLight position={[6, 8, 4]} intensity={1.2} />
                  <FitCamera />
                  <Scene active={active} onSelect={setActive} />
                  <OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={45} />
                </Canvas>
              </Suspense>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-2">
              <Badge>{stage.title}</Badge>
              <p className="text-sm leading-relaxed text-slatey">{stage.detail}</p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Focus a lifecycle stage">
            {STAGES.map((s) => (
              <Button key={s.id} variant={s.id === active ? "default" : "outline"} size="sm" onClick={() => setActive(s.id)} aria-pressed={s.id === active}>
                {s.id}
              </Button>
            ))}
          </div>
          <Card>
            <CardContent className="text-xs leading-relaxed text-slatey">
              <p className="font-semibold text-ink">Why a 3D map?</p>
              <p className="mt-1">
                Spatial memory beats bullet lists: after walking the corridor once, “where does validation live?”
                becomes “at gate 3”. Every gate's rule links to a tutorial part — the map doubles as revision.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/** Explicit non-crashing fallback: a 2D corridor diagram with the same content. */
function FallbackDiagram({ active, onSelect }: { active: number; onSelect: (id: number) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-white" role="img" aria-label="2D fallback of the request lifecycle corridor">
      <p className="text-xs font-semibold uppercase tracking-widest text-teal">3D unavailable — showing the 2D map</p>
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-2">
        {STAGES.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={
              "rounded-lg px-3 py-2 text-sm font-semibold transition-colors " +
              (s.id === active ? "bg-teal text-white" : "bg-white/10 text-white/80 hover:bg-white/20")
            }
          >
            {s.title}
          </button>
        ))}
      </div>
      <p className="max-w-xl text-center text-sm text-white/70">
        The WebGL context could not start (or failed and did not recover). The learning content is identical —
        pick a stage above; the scene returns automatically if the context is restored.
      </p>
    </div>
  );
}
