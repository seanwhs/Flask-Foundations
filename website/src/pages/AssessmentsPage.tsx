import { useEffect, useMemo, useState } from "react";
import { FileJson, FileSpreadsheet, Printer, RotateCcw, Download } from "lucide-react";
import { Badge, Button, Card, CardContent } from "../components/ui/primitives";
import { loadQuizBank, scoreQuiz, type QuizItem, type QuizBank } from "../lib/quizzes";
import { useMastery, downloadText } from "../context/MasteryContext";
import { cn } from "../lib/utils";

const LABS = [
  "L1 · Environment & first app", "L2 · Routing gym", "L3 · Template inheritance",
  "L4 · Form hardening", "L5 · SQL injection trap", "L6 · Blueprint refactor",
  "L7 · Auth flow", "L8 · API contract tests", "L9 · Debug-mode deployment",
];

export default function AssessmentsPage() {
  const { mastery, toggleLabDone, recordScore, exportJSON, exportCSV, importJSON, reset } = useMastery();
  const [bank, setBank] = useState<QuizBank | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadQuizBank()
      .then((b) => setBank(b))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load quiz bank."));
  }, []);

  const items = useMemo<QuizItem[]>(() => bank?.items ?? [], [bank]);
  const score = useMemo(() => (items.length ? scoreQuiz(items, answers) : 0), [items, answers]);

  const submit = () => {
    setSubmitted(true);
    recordScore("portal-quiz-bank", score);
  };

  const retake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const importFile = async (file: File) => {
    try {
      importJSON(await file.text());
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Import failed.");
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-ink">Assessments & mastery tracker</h1>
        <p className="mt-1 max-w-3xl text-sm text-slatey">
          Quizzes with per-option explanations, the nine-lab tracker, print-styled worksheets, and full
          export/import of your progress. Everything persists in this browser's localStorage — reset any time.
        </p>
      </header>

      {/* Mastery tracker */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              Mastery tracker <Badge variant="secondary">{mastery.visited.length} routes visited</Badge>
            </h2>
            <div className="no-print flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => downloadText("mastery.json", exportJSON(), "application/json")}>
                <FileJson size={14} aria-hidden /> Export JSON
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadText("mastery.csv", exportCSV(), "text/csv")}>
                <FileSpreadsheet size={14} aria-hidden /> Export CSV
              </Button>
              <label className="inline-flex items-center">
                <span className="sr-only">Import a mastery JSON export</span>
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void importFile(f);
                    e.target.value = "";
                  }}
                />
                <Button variant="outline" size="sm" onClick={(e) => {
                  const input = (e.currentTarget.parentElement as HTMLElement).querySelector('input[type="file"]') as HTMLInputElement;
                  input?.click();
                }}>
                  <Download size={14} aria-hidden /> Import
                </Button>
              </label>
              <Button variant="danger" size="sm" onClick={() => { if (window.confirm("Reset all mastery data?")) reset(); }}>
                <RotateCcw size={14} aria-hidden /> Reset
              </Button>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {LABS.map((lab) => {
              const id = lab.split("·")[0].trim();
              const done = mastery.labsCompleted.includes(id);
              return (
                <label key={id} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm", done ? "border-teal bg-teal-light" : "border-[#dbe2ea] bg-white")}>
                  <input type="checkbox" checked={done} onChange={() => toggleLabDone(id)} className="h-4 w-4 accent-[#0a5757]" />
                  <span className="font-medium text-ink">{lab}</span>
                </label>
              );
            })}
          </div>
          <p className="text-xs text-slatey">Last updated: {new Date(mastery.updatedAt).toLocaleString()}</p>
        </CardContent>
      </Card>

      {/* Quiz */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              Portal quiz bank {bank && <Badge variant="secondary">{items.length} questions</Badge>}
            </h2>
            <div className="no-print flex gap-2">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer size={14} aria-hidden /> Print worksheet
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadText("quiz-bank.json", JSON.stringify(bank, null, 2), "application/json")} disabled={!bank}>
                <FileJson size={14} aria-hidden /> Problem bank JSON
              </Button>
              <Button variant="outline" size="sm" onClick={() => {
                const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
                const lines = ["id,module,difficulty,question,options,answer,rationale"];
                for (const q of items) {
                  lines.push([q.id, q.module, q.difficulty, q.question, q.options.join(" | "), String(q.answerIndex), q.rationale].map(esc).join(","));
                }
                downloadText("quiz-bank.csv", lines.join("\n") + "\n", "text/csv");
              }} disabled={!bank}>
                <FileSpreadsheet size={14} aria-hidden /> Problem bank CSV
              </Button>
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-[#b23b3b]">{error}</p>}
          {!bank && !error && <p className="text-sm text-slatey" role="status">Loading quiz bank…</p>}

          {items.map((q, qi) => (
            <div key={q.id} className="rounded-lg border border-[#dbe2ea] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="info">Q{qi + 1}</Badge>
                <Badge variant="secondary">{q.module}</Badge>
                <Badge variant="outline">{q.difficulty}</Badge>
              </div>
              <p className="mt-2 text-sm font-semibold text-ink">{q.question}</p>
              <div className="mt-2 space-y-1.5">
                {q.options.map((opt, oi) => {
                  const chosen = answers[q.id] === oi;
                  const correct = q.answerIndex === oi;
                  return (
                    <label
                      key={oi}
                      className={cn(
                        "flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm",
                        submitted && correct && "border-teal bg-teal-light",
                        submitted && chosen && !correct && "border-[#b23b3b] bg-[#fbeaea]",
                        !submitted && chosen && "border-teal-dark bg-mist",
                        !submitted && !chosen && "border-[#dbe2ea] bg-white"
                      )}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={chosen}
                        disabled={submitted}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className="mt-1 h-3.5 w-3.5 accent-[#0a5757]"
                      />
                      <span className="text-ink">{opt}</span>
                    </label>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2 rounded-lg bg-mist px-3 py-2 text-xs leading-relaxed text-slatey">
                  <strong className="text-teal-dark">Why:</strong> {q.rationale}
                </p>
              )}
            </div>
          ))}

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              {!submitted ? (
                <Button onClick={submit} disabled={Object.keys(answers).length < items.length}>
                  Submit answers ({Object.keys(answers).length}/{items.length})
                </Button>
              ) : (
                <>
                  <Badge>{score}% correct</Badge>
                  <Button variant="outline" size="sm" onClick={retake}>Retake</Button>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
