import { useEffect } from "react";
import { Outlet, NavLink, Link, useLocation } from "react-router-dom";
import { BookOpen, Library, PlayCircle, Boxes, UploadCloud, ClipboardCheck, Info, Home } from "lucide-react";
import { RigorProvider, useRigor, type RigorLevel } from "../context/RigorContext";
import { useMastery } from "../context/MasteryContext";
import { cn } from "../lib/utils";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/reader", label: "Reader", icon: BookOpen },
  { to: "/library", label: "Downloads", icon: Library },
  { to: "/live-demo", label: "Live Demo", icon: PlayCircle },
  { to: "/game", label: "3D Map", icon: Boxes },
  { to: "/uploader", label: "Library Upload", icon: UploadCloud },
  { to: "/assessments", label: "Assessments", icon: ClipboardCheck },
  { to: "/about", label: "About", icon: Info },
];

const RIGOR_LABELS: Record<RigorLevel, string> = {
  applied: "Applied",
  analytical: "Analytical",
  deep: "Deep-Dive",
};

function RigorSwitch() {
  const { rigor, setRigor } = useRigor();
  return (
    <div className="no-print flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-1 py-0.5" role="group" aria-label="Rigor level">
      {(Object.keys(RIGOR_LABELS) as RigorLevel[]).map((level) => (
        <button
          key={level}
          onClick={() => setRigor(level)}
          aria-pressed={rigor === level}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
            rigor === level ? "bg-teal text-white" : "text-white/70 hover:text-white"
          )}
        >
          {RIGOR_LABELS[level]}
        </button>
      ))}
    </div>
  );
}

function MasteryChip() {
  const { mastery } = useMastery();
  const done = mastery.labsCompleted.length;
  return (
    <Link
      to="/assessments"
      className="no-print rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/80 hover:text-white"
      title="Labs completed — open the mastery tracker"
    >
      Labs {done}/9
    </Link>
  );
}

export default function Layout() {
  const location = useLocation();
  const { visit } = useMastery();

  useEffect(() => {
    visit(location.pathname);
  }, [location.pathname, visit]);

  return (
    <RigorProvider>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 bg-ink text-white shadow">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal font-display text-sm">FF</span>
              Flask<span className="text-teal">Foundations</span>
            </Link>
            <nav aria-label="Primary" className="flex flex-1 flex-wrap items-center gap-1">
              {NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors",
                      isActive ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                    )
                  }
                >
                  <Icon size={15} aria-hidden />
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <RigorSwitch />
              <MasteryChip />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
          <Outlet />
        </main>

        <footer className="bg-ink py-6 text-center text-xs text-white/60">
          <p>
            Flask Foundations · <strong className="text-white/80">Draft Edition</strong> · MIT (code) · CC BY-SA 4.0 (materials)
            {" "}· Built with React, TypeScript & React Three Fiber
          </p>
        </footer>
      </div>
    </RigorProvider>
  );
}
