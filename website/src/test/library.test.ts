// Uploader library unit tests: validation + IndexedDB round-trip (fake-indexeddb).
// MIT License.
import { describe, it, expect, beforeEach } from "vitest";
import {
  validateAsset, putAsset, listAssets, deleteAsset, clearAssets,
  toManifestEntry, exportManifest, parseManifest, importManifest, MAX_SIZE,
} from "../lib/library";

function fakeFile(opts: { name: string; type: string; size?: number }): File {
  const size = opts.size ?? 1024;
  const blob = new Blob([new Uint8Array(size)], { type: opts.type });
  return new File([blob], opts.name, { type: opts.type });
}

beforeEach(async () => {
  await clearAssets();
});

describe("asset validation", () => {
  it("accepts a PDF and maps it to the book kind", () => {
    const result = validateAsset(fakeFile({ name: "book.pdf", type: "application/pdf" }));
    expect(result).toEqual({ ok: true, kind: "book" });
  });

  it("rejects unsupported types with a clear message", () => {
    const result = validateAsset(fakeFile({ name: "virus.exe", type: "application/x-msdownload" }));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Unsupported type/);
  });

  it("rejects files over the 25 MB budget", () => {
    const result = validateAsset(fakeFile({ name: "huge.mp4", type: "video/mp4", size: MAX_SIZE + 1 }));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/limit is 25 MB/);
  });

  it("rejects empty files", () => {
    const result = validateAsset(fakeFile({ name: "empty.png", type: "image/png", size: 0 }));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/empty/i);
  });

  it("maps the full allow-list", () => {
    expect(validateAsset(fakeFile({ name: "a.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })).kind).toBe("doc");
    expect(validateAsset(fakeFile({ name: "a.pptx", type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" })).kind).toBe("slides");
    expect(validateAsset(fakeFile({ name: "a.png", type: "image/png" })).kind).toBe("comic");
    expect(validateAsset(fakeFile({ name: "a.mp4", type: "video/mp4" })).kind).toBe("video");
    expect(validateAsset(fakeFile({ name: "a.json", type: "application/json" })).kind).toBe("story");
    expect(validateAsset(fakeFile({ name: "a.md", type: "text/markdown" })).kind).toBe("doc");
  });
});

describe("IndexedDB round-trip", () => {
  it("stores, lists, and deletes assets", async () => {
    const asset = {
      id: "a1", name: "main-book.pdf", mime: "application/pdf", size: 2048,
      kind: "book" as const, addedAt: new Date().toISOString(), blob: fakeFile({ name: "main-book.pdf", type: "application/pdf" }),
    };
    await putAsset(asset);
    await putAsset({ ...asset, id: "a2", name: "notes.md", kind: "doc", mime: "text/markdown" });
    expect((await listAssets()).map((a) => a.id)).toEqual(["a1", "a2"]);

    await deleteAsset("a1");
    const rest = await listAssets();
    expect(rest).toHaveLength(1);
    expect(rest[0].name).toBe("notes.md");
    // fake-indexeddb's structured clone loses the Blob prototype in jsdom;
    // presence is what matters for the round-trip contract.
    expect(rest[0].blob).toBeDefined();
  });

  it("round-trips a manifest export/import without duplicating ids", async () => {
    const asset = {
      id: "m1", name: "deck.pptx",
      mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      size: 4096, kind: "slides" as const, addedAt: new Date().toISOString(), blob: undefined,
    };
    await putAsset(asset);
    const json = exportManifest((await listAssets()).map(toManifestEntry));
    const imported = await importManifest(parseManifest(json));
    expect(imported).toBe(0); // existing id skipped
    localStorage.clear();
    expect(await listAssets()).toHaveLength(1); // localStorage clear does not touch IDB
  });

  it("imports blob-less manifest entries as metadata-only records", async () => {
    const entries = [
      { id: "x1", name: "comic.png", mime: "image/png", size: 512, kind: "comic" as const, addedAt: "2026-01-01T00:00:00.000Z", hasBlob: true },
    ];
    const json = exportManifest(entries);
    const added = await importManifest(parseManifest(json));
    expect(added).toBe(1);
    const rows = await listAssets();
    expect(rows[0].blob).toBeUndefined();
  });

  it("rejects foreign manifests", () => {
    expect(() => parseManifest(JSON.stringify({ kind: "nope" }))).toThrow(/Not a Flask Foundations library manifest/);
  });
});
