import { useEffect, useMemo, useState } from "react";
import { Search, BookMarked, GraduationCap, FileText } from "lucide-react";
import { Badge, Card, CardContent } from "../components/ui/primitives";
import { Markdown } from "../components/Markdown";
import { BookReader } from "../components/BookReader";
import { useRigor, type RigorLevel } from "../context/RigorContext";
import {
  TUTORIAL_PARTS, MODULE_FILTERS,
  loadTutorial, loadBookOutline, loadStudentGuide,
  type BookOutline,
} from "../lib/content";
import { cn } from "../lib/utils";

type Source = "tutorials" | "fullbook" | "workbook" | "book" | "student";

const RIGOR_BADGE: Record<RigorLevel, { label: string; variant: "default" | "info" | "warn" }> = {
  applied: { label: "Applied", variant: "default" },
  analytical: { label: "Analytical", variant: "info" },
  deep: { label: "Deep-Dive", variant: "warn" },
};

export default function ReaderPage() {
  const { rigor, visible } = useRigor();
  const [source, setSource] = useState<Source>("tutorials");
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [activeTutorial, setActiveTutorial] = useState<string>("part-00");
  const [tutorialText, setTutorialText] = useState("");
  const [book, setBook] = useState<BookOutline | null>(null);
  const [guide, setGuide] = useState<{ id: string; title: string; body: string[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        if (source === "tutorials") {
          const text = await loadTutorial(activeTutorial);
          if (!cancelled) setTutorialText(text);
        } else if (source === "book") {
          if (!book) {
            const outline = await loadBookOutline();
            if (!cancelled) setBook(outline);
          }
        } else if (source === "student") {
          if (guide.length === 0) {
            const entries = await loadStudentGuide();
            if (!cancelled) setGuide(entries);
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load content.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source, activeTutorial, book, guide.length]);

  const tutorialMatches = useMemo(() => {
    if (!query.trim()) return TUTORIAL_PARTS;
    const q = query.toLowerCase();
    return TUTORIAL_PARTS.filter((p) => p.title.toLowerCase().includes(q));
  }, [query]);

  const visibleBookChapters = useMemo(() => {
    if (!book) return [];
    return book.chapters.filter((ch) => {
      if (moduleFilter !== "all" && !ch.keyConcepts.join(" ").toLowerCase().includes(moduleFilter)) {
        return query.trim() !== "" && (ch.title + ch.keyConcepts.join(" ")).toLowerCase().includes(query.toLowerCase());
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (ch.title + ch.keyConcepts.join(" ") + ch.sections.map((s) => s.title + s.paragraphs.join(" ")).join(" ")).toLowerCase().includes(q);
      }
      return true;
    });
  }, [book, query, moduleFilter]);

  const visibleGuide = useMemo(() => {
    if (!query.trim()) return guide;
    const q = query.toLowerCase();
    return guide.filter((e) => (e.title + e.body.join(" ")).toLowerCase().includes(q));
  }, [guide, query]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Reader</h1>
          <p className="mt-1 text-sm text-slatey">
            Tutorials, the full book and workbook, a book outline, and the student guide. Sections hidden at your rigor level are grayed out —
            raise the toggle in the header to reveal Analytical and Deep-Dive material.
          </p>
        </div>
        <Badge variant="outline">Rigor: {RIGOR_BADGE[rigor].label}</Badge>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reader source">
        {([
          ["tutorials", "Tutorial series", FileText],
          ["fullbook", "Main book", BookMarked],
          ["workbook", "Workbook", FileText],
          ["book", "Book outline", BookMarked],
          ["student", "Student guide", GraduationCap],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={source === id}
            onClick={() => setSource(id)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold",
              source === id ? "bg-ink text-white" : "bg-white text-slatey hover:bg-mist"
            )}
          >
            <Icon size={15} aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">Search the reader</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slatey" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, concepts, and sections…"
            className="w-full rounded-lg border border-[#becfcc] bg-white py-2 pl-9 pr-3 text-sm"
          />
        </label>
        {source === "tutorials" && (
          <label>
            <span className="sr-only">Filter by module</span>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded-lg border border-[#becfcc] bg-white px-3 py-2 text-sm"
            >
              {MODULE_FILTERS.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {source === "tutorials" && (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <nav aria-label="Tutorial parts" className="space-y-1.5">
            {tutorialMatches
              .filter((p) => moduleFilter === "all" || p.module === moduleFilter)
              .map((part) => (
                <button
                  key={part.id}
                  onClick={() => setActiveTutorial(part.id)}
                  className={cn(
                    "block w-full rounded-lg px-3 py-2 text-left text-sm font-medium",
                    activeTutorial === part.id ? "bg-teal text-white" : "bg-white text-ink hover:bg-mist"
                  )}
                >
                  {part.title}
                </button>
              ))}
            {tutorialMatches.filter((p) => moduleFilter === "all" || p.module === moduleFilter).length === 0 && (
              <p className="rounded-lg bg-white px-3 py-2 text-sm text-slatey">No parts match this search/filter.</p>
            )}
          </nav>
          <Card>
            <CardContent className="min-h-[420px]">
              {loading && <p className="text-sm text-slatey" role="status">Loading part…</p>}
              {error && <p className="text-sm text-[#b23b3b]" role="alert">{error}</p>}
              {!loading && !error && <Markdown source={tutorialText} />}
            </CardContent>
          </Card>
        </div>
      )}

      {source === "fullbook" && <BookReader key="main" file="main-book.md" query={query} />}
      {source === "workbook" && <BookReader key="wb" file="companion-workbook.md" query={query} />}

      {source === "book" && (
        <div className="space-y-4">
          {loading && <p className="text-sm text-slatey" role="status">Loading outline…</p>}
          {visibleBookChapters.map((ch) => (
            <Card key={ch.number}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>Chapter {ch.number}</Badge>
                  <h2 className="font-display text-xl font-bold text-ink">{ch.title}</h2>
                </div>
                <div className="rounded-lg bg-teal-light/60 p-3 text-sm">
                  <p className="font-semibold text-teal-dark">Four-Question Framework</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slatey">
                    {ch.fourQuestions.map((q, i) => <li key={i}>{q}</li>)}
                  </ul>
                </div>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-slatey">
                  {ch.keyConcepts.map((k, i) => <li key={i}>{k}</li>)}
                </ul>
                {ch.sections
                  .filter((s) => visible(s.rigor))
                  .map((s) => (
                    <div key={s.id} className="rounded-lg border border-[#dbe2ea] p-3">
                      <div className="mb-1 flex items-center gap-2">
                        <Badge variant={RIGOR_BADGE[s.rigor].variant}>{RIGOR_BADGE[s.rigor].label}</Badge>
                        <h3 className="font-semibold text-ink">{s.title}</h3>
                      </div>
                      {s.paragraphs.map((p, i) => (
                        <p key={i} className={cn("text-sm leading-relaxed text-slatey", i > 0 && "mt-2")}>{p}</p>
                      ))}
                    </div>
                  ))}
                {ch.sections.some((s) => !visible(s.rigor)) && (
                  <p className="text-xs italic text-slatey/70">
                    {ch.sections.filter((s) => !visible(s.rigor)).length} section(s) hidden at the {RIGOR_BADGE[rigor].label} level — raise the rigor toggle to reveal.
                  </p>
                )}
                <div className="rounded-lg bg-mist p-3 text-sm">
                  <p className="font-semibold text-ink">Checkpoint</p>
                  <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-slatey">
                    {ch.checkpoint.map((c, i) => <li key={i}>{c}</li>)}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {source === "student" && (
        <div className="space-y-4">
          {loading && <p className="text-sm text-slatey" role="status">Loading guide…</p>}
          {visibleGuide.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="space-y-2">
                <h2 className="font-display text-lg font-bold text-ink">{entry.title}</h2>
                {entry.body.map((p, i) => <p key={i} className="text-sm leading-relaxed text-slatey">{p}</p>)}
              </CardContent>
            </Card>
          ))}
          {!loading && visibleGuide.length === 0 && (
            <p className="rounded-lg bg-white px-3 py-2 text-sm text-slatey">No guide sections match this search.</p>
          )}
        </div>
      )}
    </div>
  );
}
