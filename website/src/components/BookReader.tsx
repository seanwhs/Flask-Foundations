// Full-text reader for the book and workbook, one chapter at a time. MIT License.
import { useEffect, useState } from "react";
import { Card, CardContent } from "./ui/primitives";
import { Markdown } from "./Markdown";
import { cn } from "../lib/utils";

/** Split at top-level headings, ignoring "#" comment lines inside code fences. */
export function splitChapters(md: string) {
  const chapters: { title: string; text: string }[] = [];
  let inCode = false;
  for (const line of md.split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    if (!inCode && line.startsWith("# ")) chapters.push({ title: line.slice(2), text: "" });
    const current = chapters[chapters.length - 1];
    if (current) current.text += line + "\n";
  }
  return chapters;
}

export function BookReader({ file, query }: { file: string; query: string }) {
  const [chapters, setChapters] = useState<{ title: string; text: string }[]>([]);
  const [active, setActive] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}content/books/${file}`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.statusText))))
      .then((md) => !cancelled && setChapters(splitChapters(md)))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [file]);

  const q = query.trim().toLowerCase();
  const matches = chapters.filter((c) => c.text.toLowerCase().includes(q));
  const current = matches.find((c) => c.title === active) ?? matches[0];

  if (error) return <p role="alert" className="text-sm">Could not load this document.</p>;
  if (!chapters.length) return <p role="status" className="text-sm text-slatey">Loading…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <nav aria-label="Chapters" className="space-y-1.5">
        {matches.map((c) => (
          <button key={c.title} onClick={() => setActive(c.title)} className={cn("block w-full rounded-lg px-3 py-2 text-left text-sm font-medium", c === current ? "bg-teal text-white" : "bg-white text-ink hover:bg-mist")}>
            {c.title}
          </button>
        ))}
        {!current && <p className="text-sm text-slatey">No chapters match this search.</p>}
      </nav>
      <Card className="min-w-0">
        <CardContent>{current && <Markdown source={current.text} />}</CardContent>
      </Card>
    </div>
  );
}
