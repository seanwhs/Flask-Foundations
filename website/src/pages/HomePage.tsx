import { Link } from "react-router-dom";
import { BookOpen, Library, PlayCircle, Boxes, UploadCloud, ClipboardCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, Badge } from "../components/ui/primitives";

const FEATURES = [
  { to: "/reader", icon: BookOpen, title: "Online reader", desc: "Tutorials, the book outline, and the student guide — with search, module filters, and the rigor toggle that mirrors the book's badges." },
  { to: "/library", icon: Library, title: "Direct downloads", desc: "Every deliverable in one place: both books, the training deck, both guides, and the tutorial series." },
  { to: "/live-demo", icon: PlayCircle, title: "Embedded live app", desc: "TaskPilot Sandbox — the reference app's domain model running fully client-side with reset controls and an offline banner." },
  { to: "/game", icon: Boxes, title: "3D concept map", desc: "Request-Response Quest: walk the five stages of the request lifecycle in a React Three Fiber scene with a safe non-WebGL fallback." },
  { to: "/uploader", icon: UploadCloud, title: "Content uploader", desc: "Drag in your own books, docs, comics, videos, slides, guides, and stories — validated, stored in IndexedDB, exportable as a manifest." },
  { to: "/assessments", icon: ClipboardCheck, title: "Mastery & assessments", desc: "Quizzes with per-option explanations, the 9-lab tracker, print-styled worksheets, and JSON/CSV export." },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl bg-ink px-6 py-14 text-center text-white sm:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal">Flask Foundations · Draft Edition</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Build production-ready web apps with Python
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
          A complete, FOSS learning ecosystem: a 25,000-word book, a lab workbook, a nine-part tutorial series,
          a two-day training kit, and this portal — everything licensed MIT / CC BY-SA 4.0.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/reader" className="rounded-lg bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark">
            Start reading
          </Link>
          <Link to="/live-demo" className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            Try the live sandbox
          </Link>
          <Link to="/game" className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            Explore the 3D map
          </Link>
        </div>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="mb-4 font-display text-2xl font-bold text-ink">The portal at a glance</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ to, icon: Icon, title, desc }) => (
            <Link key={to} to={to} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-teal-light text-teal-dark">
                    <Icon size={18} aria-hidden />
                  </span>
                  <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-slatey">{desc}</CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="series-heading">
        <h2 id="series-heading" className="mb-4 font-display text-2xl font-bold text-ink">The learning system</h2>
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="bg-teal text-left text-white">
                  <th className="px-4 py-2 font-semibold">Component</th>
                  <th className="px-4 py-2 font-semibold">Role</th>
                  <th className="px-4 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Main book (docx + pdf)", "12+3 chapters, 25,000+ words, Four-Question Framework, checkpoints", "Draft Edition"],
                  ["Companion workbook", "9 labs incl. 2 pitfall traps, worksheets, debugging challenges, full answer keys", "Draft Edition"],
                  ["Tutorial series", "Parts 0–8: Target → Concept → Implementation → Verification", "Completed"],
                  ["Training kit", "23-slide deck with speaker notes, trainer + student guides", "Draft Edition"],
                  ["Reference app", "TaskPilot: Flask 3 + SQLite, 48 pytest tests green", "v1.0"],
                  ["This portal", "React 19 + TypeScript + Tailwind + R3F, tested with Vitest and Playwright", "v1.0"],
                ].map(([name, role, status], i) => (
                  <tr key={name} className={i % 2 === 0 ? "bg-white" : "bg-mist/60"}>
                    <td className="px-4 py-2.5 font-semibold text-ink">{name}</td>
                    <td className="px-4 py-2.5 text-slatey">{role}</td>
                    <td className="px-4 py-2.5"><Badge variant="secondary">{status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
