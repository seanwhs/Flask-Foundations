import { FileDown, FileText } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "../components/ui/primitives";

const DOWNLOADS = [
  { file: "books/main-book.pdf", label: "Main book (PDF)", desc: "12+3 chapters, 25,000+ words, figures, cartoons, checkpoints. Draft Edition." },
  { file: "books/main-book.docx", label: "Main book (Word)", desc: "Editable source of the main book — Word-safe formatting, TOC field included." },
  { file: "books/companion-workbook.pdf", label: "Companion workbook (PDF)", desc: "9 labs, 2 worksheets, 3 debugging challenges, rubrics, worked solutions, answer keys." },
  { file: "books/companion-workbook.docx", label: "Companion workbook (Word)", desc: "Editable workbook source." },
  { file: "training/slide-deck.pdf", label: "Training slide deck (PDF)", desc: "23 slides with speaker notes and lab cues — the two-day workshop." },
  { file: "training/slide-deck.pptx", label: "Training slide deck (PowerPoint)", desc: "Editable deck with speaker notes on every slide." },
  { file: "training/trainer-guide.pdf", label: "Trainer guide (PDF)", desc: "Timetable, facilitation cues, demo scripts, misconception remediation, troubleshooting matrix." },
  { file: "training/trainer-guide.docx", label: "Trainer guide (Word)", desc: "Editable trainer guide." },
  { file: "training/student-guide.pdf", label: "Student guide (PDF)", desc: "Prep checklist, module summaries, lab reference, glossary, 30-day plan." },
  { file: "training/student-guide.docx", label: "Student guide (Word)", desc: "Editable student guide." },
];

const SERIES = [
  { file: "tutorials/part-00-introduction.md", label: "Tutorial Part 0", desc: "Introduction, architecture & setup" },
  { file: "tutorials/part-01-first-app.md", label: "Tutorial Part 1", desc: "Your first Flask app" },
  { file: "tutorials/part-02-routing.md", label: "Tutorial Part 2", desc: "Routing, dynamic URLs & redirection" },
  { file: "tutorials/part-03-templates.md", label: "Tutorial Part 3", desc: "Templates with Jinja" },
  { file: "tutorials/part-04-forms.md", label: "Tutorial Part 4", desc: "Forms & user input" },
  { file: "tutorials/part-05-sqlite.md", label: "Tutorial Part 5", desc: "Data with SQLite" },
  { file: "tutorials/part-06-blueprints.md", label: "Tutorial Part 6", desc: "Blueprints & the application factory" },
  { file: "tutorials/part-07-auth.md", label: "Tutorial Part 7", desc: "Auth & sessions" },
  { file: "tutorials/part-08-api-tests-deployment.md", label: "Tutorial Part 8", desc: "REST API, tests & deployment" },
];

function linkHref(file: string) {
  return `${import.meta.env.BASE_URL}content/${file}`;
}

export default function LibraryPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-ink">Downloads</h1>
        <p className="mt-1 max-w-3xl text-sm text-slatey">
          Every deliverable of the series, free to reuse: MIT for code, CC BY-SA 4.0 for books, guides,
          diagrams, and illustrations. Attribution manifest: <code className="font-mono text-xs">website/public/content/attributions.json</code>.
        </p>
      </header>

      <section aria-labelledby="docs-heading">
        <h2 id="docs-heading" className="mb-3 font-display text-xl font-bold text-ink">Books & training kit</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DOWNLOADS.map((d) => (
            <Card key={d.file}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText size={17} className="text-teal-dark" aria-hidden /> {d.label}
                </CardTitle>
                <Badge variant="secondary">{d.file.split(".").pop()?.toUpperCase()}</Badge>
              </CardHeader>
              <CardContent className="flex items-end justify-between gap-3">
                <p className="text-sm text-slatey">{d.desc}</p>
                <a
                  href={linkHref(d.file)}
                  download
                  className="no-print flex shrink-0 items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark"
                >
                  <FileDown size={14} aria-hidden /> Download
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="series-heading">
        <h2 id="series-heading" className="mb-3 font-display text-xl font-bold text-ink">Tutorial series (markdown)</h2>
        <div className="overflow-x-auto rounded-xl border border-[#dbe2ea] bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-teal text-left text-white">
                <th className="px-4 py-2 font-semibold">Part</th>
                <th className="px-4 py-2 font-semibold">Topic</th>
                <th className="px-4 py-2 font-semibold">File</th>
              </tr>
            </thead>
            <tbody>
              {SERIES.map((s, i) => (
                <tr key={s.file} className={i % 2 === 0 ? "bg-white" : "bg-mist/60"}>
                  <td className="px-4 py-2 font-semibold text-ink">{s.label}</td>
                  <td className="px-4 py-2 text-slatey">{s.desc}</td>
                  <td className="px-4 py-2">
                    <a className="font-semibold text-teal-dark hover:underline" href={linkHref(s.file)} download>
                      {s.file.split("/").pop()}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
