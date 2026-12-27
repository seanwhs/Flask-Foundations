// Reader content types + loaders (MIT License).
// Tutorials are fetched as raw markdown; book/student-guide content ships as JSON.

export interface BookSection {
  id: string;
  chapter: number;
  title: string;
  rigor: "applied" | "analytical" | "deep";
  paragraphs: string[];
  checkpoint?: string[];
}

export interface BookOutline {
  kind: string;
  chapters: {
    number: number;
    title: string;
    fourQuestions: string[];
    keyConcepts: string[];
    sections: BookSection[];
    checkpoint: string[];
  }[];
}

export interface GuideEntry {
  id: string;
  title: string;
  body: string[];
}

export const TUTORIAL_PARTS = [
  { id: "part-00", file: "tutorials/part-00-introduction.md", title: "Part 0 · Introduction & Setup", module: "start" },
  { id: "part-01", file: "tutorials/part-01-first-app.md", title: "Part 1 · Your First Flask App", module: "basics" },
  { id: "part-02", file: "tutorials/part-02-routing.md", title: "Part 2 · Routing & URLs", module: "basics" },
  { id: "part-03", file: "tutorials/part-03-templates.md", title: "Part 3 · Templates with Jinja", module: "views" },
  { id: "part-04", file: "tutorials/part-04-forms.md", title: "Part 4 · Forms & Input", module: "views" },
  { id: "part-05", file: "tutorials/part-05-sqlite.md", title: "Part 5 · Data with SQLite", module: "data" },
  { id: "part-06", file: "tutorials/part-06-blueprints.md", title: "Part 6 · Blueprints & Factory", module: "structure" },
  { id: "part-07", file: "tutorials/part-07-auth.md", title: "Part 7 · Auth & Sessions", module: "security" },
  { id: "part-08", file: "tutorials/part-08-api-tests-deployment.md", title: "Part 8 · API, Tests & Deployment", module: "ship" },
];

export async function loadTutorial(id: string): Promise<string> {
  const part = TUTORIAL_PARTS.find((p) => p.id === id);
  if (!part) throw new Error(`Unknown tutorial ${id}`);
  const res = await fetch(`${import.meta.env.BASE_URL}content/${part.file}`);
  if (!res.ok) throw new Error(`Failed to load ${part.file}`);
  return res.text();
}

export async function loadBookOutline(): Promise<BookOutline> {
  const res = await fetch(`${import.meta.env.BASE_URL}content/book-outline.json`);
  if (!res.ok) throw new Error("Failed to load book outline");
  return (await res.json()) as BookOutline;
}

export async function loadStudentGuide(): Promise<GuideEntry[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}content/student-guide.json`);
  if (!res.ok) throw new Error("Failed to load student guide");
  const data = (await res.json()) as { entries: GuideEntry[] };
  return data.entries;
}

export const MODULE_FILTERS = [
  { id: "all", label: "All modules" },
  { id: "start", label: "Getting started" },
  { id: "basics", label: "Basics" },
  { id: "views", label: "Views & templates" },
  { id: "data", label: "Data" },
  { id: "structure", label: "Structure" },
  { id: "security", label: "Security" },
  { id: "ship", label: "Ship" },
];
