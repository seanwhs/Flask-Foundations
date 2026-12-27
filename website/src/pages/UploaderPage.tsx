import { useCallback, useEffect, useRef, useState } from "react";
import { UploadCloud, Trash2, Download, FileJson, FileUp, FileX } from "lucide-react";
import { Badge, Button, Card, CardContent } from "../components/ui/primitives";
import {
  ALLOWED_MIME, MAX_SIZE, validateAsset,
  putAsset, listAssets, deleteAsset, clearAssets,
  toManifestEntry, exportManifest, parseManifest, importManifest,
  type StoredAsset, type ManifestEntry,
} from "../lib/library";
import { downloadText } from "../context/MasteryContext";

const KIND_LABELS: Record<string, string> = {
  book: "Book", doc: "Document", comic: "Comic / image", video: "Video",
  slides: "Slides", guide: "Guide", story: "Story", other: "Other",
};

export default function UploaderPage() {
  const [assets, setAssets] = useState<StoredAsset[]>([]);
  const [messages, setMessages] = useState<{ ok: boolean; text: string }[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const manifestInputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      setAssets(await listAssets());
    } catch {
      setMessages([{ ok: false, text: "IndexedDB is unavailable in this browser context." }]);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleFiles = async (files: FileList | File[]) => {
    const results: { ok: boolean; text: string }[] = [];
    for (const file of Array.from(files)) {
      const check = validateAsset(file);
      if (!check.ok) {
        results.push({ ok: false, text: `${file.name}: ${check.error}` });
        continue;
      }
      const asset: StoredAsset = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name: file.name,
        mime: file.type,
        size: file.size,
        kind: check.kind!,
        addedAt: new Date().toISOString(),
        blob: file,
      };
      await putAsset(asset);
      results.push({ ok: true, text: `Added ${file.name} (${KIND_LABELS[asset.kind]}, ${(file.size / 1024).toFixed(0)} KB).` });
    }
    setMessages(results);
    await refresh();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer?.files?.length) void handleFiles(e.dataTransfer.files);
  };

  const removeAsset = async (id: string, name: string) => {
    if (!window.confirm(`Remove “${name}” from your library? This cannot be undone.`)) return;
    await deleteAsset(id);
    await refresh();
  };

  const wipeLibrary = async () => {
    if (!window.confirm("Remove ALL uploaded items from this browser's library?")) return;
    await clearAssets();
    setMessages([{ ok: true, text: "Library cleared." }]);
    await refresh();
  };

  const exportJson = () => {
    const manifest: ManifestEntry[] = assets.map(toManifestEntry);
    downloadText("flask-foundations-library-manifest.json", exportManifest(manifest), "application/json");
  };

  const importJson = async (file: File) => {
    try {
      const text = await file.text();
      const entries = parseManifest(text);
      const added = await importManifest(entries);
      setMessages([{ ok: true, text: `Manifest imported: ${added} new entr${added === 1 ? "y" : "ies"} (existing ids skipped; blob-less entries await re-attachment).` }]);
      await refresh();
    } catch (e) {
      setMessages([{ ok: false, text: e instanceof Error ? e.message : "Manifest import failed." }]);
    }
  };

  const totalBytes = assets.reduce((sum, a) => sum + a.size, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-ink">Dynamic content library</h1>
        <p className="mt-1 max-w-3xl text-sm text-slatey">
          Drag in your own books, documents, comics, videos, slides, guides, and stories. Files are validated
          (type + 25 MB size cap), persisted in this browser's IndexedDB, and exportable as a JSON manifest
          you can re-import anywhere. Removal always asks first.
        </p>
      </header>

      <div
        role="region"
        aria-label="Upload drop zone"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={
          "rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors " +
          (dragging ? "border-teal bg-teal-light" : "border-[#becfcc] bg-white")
        }
      >
        <UploadCloud size={34} className="mx-auto text-teal-dark" aria-hidden />
        <p className="mt-3 text-sm font-semibold text-ink">Drop files here, or</p>
        <Button size="sm" className="mt-2" onClick={() => inputRef.current?.click()}>
          Choose files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="sr-only"
          aria-label="Choose files to upload"
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="mt-3 text-xs text-slatey">
          Allowed: PDF, DOCX, PPTX, MD/TXT, PNG/JPG, MP4/WebM, JSON · up to {(MAX_SIZE / 1024 / 1024).toFixed(0)} MB each
        </p>
      </div>

      {messages.length > 0 && (
        <ul className="space-y-1" role="status">
          {messages.map((m, i) => (
            <li key={i} className={"rounded-lg px-3 py-2 text-sm " + (m.ok ? "bg-teal-light text-teal-dark" : "bg-[#fbeaea] text-[#b23b3b]")}>
              {m.text}
            </li>
          ))}
        </ul>
      )}

      <Card>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              Your library <Badge variant="secondary">{assets.length} items · {(totalBytes / 1024 / 1024).toFixed(2)} MB</Badge>
            </h2>
            <div className="no-print flex gap-2">
              <Button variant="outline" size="sm" onClick={exportJson} disabled={assets.length === 0}>
                <FileJson size={14} aria-hidden /> Export manifest
              </Button>
              <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} aria-label="Re-attach files">
                <FileUp size={14} aria-hidden /> Re-attach
              </Button>
              <Button variant="outline" size="sm" onClick={() => manifestInputRef.current?.click()}>
                Import manifest
              </Button>
              <input
                ref={manifestInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                aria-label="Import a manifest JSON file"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importJson(f);
                  e.target.value = "";
                }}
              />
              <Button variant="danger" size="sm" onClick={wipeLibrary} disabled={assets.length === 0}>
                <FileX size={14} aria-hidden /> Clear all
              </Button>
            </div>
          </div>

          {assets.length === 0 ? (
            <p className="rounded-lg bg-mist px-4 py-3 text-sm text-slatey">
              Your library is empty. Everything the series ships is already available under Downloads — this
              library is for <em>your</em> additions.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="bg-teal text-left text-white">
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="px-3 py-2 font-semibold">Kind</th>
                    <th className="px-3 py-2 font-semibold">Size</th>
                    <th className="px-3 py-2 font-semibold">Added</th>
                    <th className="px-3 py-2 font-semibold">Blob</th>
                    <th className="px-3 py-2 font-semibold"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a, i) => (
                    <tr key={a.id} className={i % 2 === 0 ? "bg-white" : "bg-mist/60"}>
                      <td className="px-3 py-2 font-medium text-ink">{a.name}</td>
                      <td className="px-3 py-2"><Badge variant="secondary">{KIND_LABELS[a.kind] ?? a.kind}</Badge></td>
                      <td className="px-3 py-2 text-slatey">{(a.size / 1024).toFixed(0)} KB</td>
                      <td className="px-3 py-2 text-slatey">{new Date(a.addedAt).toLocaleDateString()}</td>
                      <td className="px-3 py-2 text-slatey">{a.blob ? "stored" : "metadata only"}</td>
                      <td className="px-3 py-2 text-right">
                        <Button variant="ghost" size="sm" onClick={() => void removeAsset(a.id, a.name)} aria-label={`Remove ${a.name}`}>
                          <Trash2 size={14} aria-hidden />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-slatey">
            <Download size={11} className="mr-1 inline" aria-hidden />
            Manifest import restores metadata; blob-less entries can be re-attached from disk with the same file —
            nothing is silently lost.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
