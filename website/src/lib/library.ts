// Minimal IndexedDB helper for the content uploader (MIT License).
// Stores File blobs plus metadata; export/import works on the manifest level.

export interface StoredAsset {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: AssetKind;
  addedAt: string;
  note?: string;
  blob?: Blob;
}

export type AssetKind = "book" | "doc" | "comic" | "video" | "slides" | "guide" | "story" | "other";

export const ALLOWED_MIME: Record<string, AssetKind> = {
  "application/pdf": "book",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "doc",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "slides",
  "text/markdown": "doc",
  "text/plain": "doc",
  "image/png": "comic",
  "image/jpeg": "comic",
  "video/mp4": "video",
  "video/webm": "video",
  "application/json": "story",
};

export const MAX_SIZE = 25 * 1024 * 1024; // 25 MB per asset

export interface ValidationResult {
  ok: boolean;
  kind?: AssetKind;
  error?: string;
}

export function validateAsset(file: File): ValidationResult {
  const kind = ALLOWED_MIME[file.type];
  if (!kind) {
    return { ok: false, error: `Unsupported type “${file.type || "unknown"}”. Allowed: PDF, DOCX, PPTX, MD/TXT, PNG/JPG, MP4/WebM, JSON.` };
  }
  if (file.size > MAX_SIZE) {
    return { ok: false, error: `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is 25 MB.` };
  }
  if (file.size === 0) {
    return { ok: false, error: "File is empty." };
  }
  return { ok: true, kind };
}

const DB_NAME = "flask-foundations-library";
const STORE = "assets";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(db: IDBDatabase, mode: IDBTransactionMode) {
  return db.transaction(STORE, mode).objectStore(STORE);
}

export async function putAsset(asset: StoredAsset): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").put(asset);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function listAssets(): Promise<StoredAsset[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readonly").getAll();
    req.onsuccess = () => {
      const rows = (req.result as StoredAsset[]) ?? [];
      resolve(rows.sort((a, b) => a.addedAt.localeCompare(b.addedAt)));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function clearAssets(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

/** Manifest entry without the blob — this is what gets exported/imported. */
export type ManifestEntry = Omit<StoredAsset, "blob"> & { hasBlob: boolean };

export function toManifestEntry(asset: StoredAsset): ManifestEntry {
  const { blob, ...rest } = asset;
  return { ...rest, hasBlob: Boolean(blob) };
}

export function exportManifest(entries: ManifestEntry[]): string {
  return JSON.stringify(
    { kind: "flask-foundations-library-manifest", version: 1, exportedAt: new Date().toISOString(), entries },
    null,
    2
  );
}

export function parseManifest(json: string): ManifestEntry[] {
  const parsed = JSON.parse(json) as { kind?: string; entries?: ManifestEntry[] };
  if (parsed.kind !== "flask-foundations-library-manifest" || !Array.isArray(parsed.entries)) {
    throw new Error("Not a Flask Foundations library manifest.");
  }
  return parsed.entries;
}

/**
 * Import a manifest: entries without blobs are re-created as metadata records
 * marked hasBlob=false so the learner can re-attach the file from disk.
 */
export async function importManifest(entries: ManifestEntry[]): Promise<number> {
  const existing = await listAssets();
  const existingIds = new Set(existing.map((a) => a.id));
  let added = 0;
  for (const entry of entries) {
    if (!entry.id || !entry.name) continue;
    if (existingIds.has(entry.id)) continue;
    await putAsset({ ...entry, blob: undefined } as StoredAsset);
    added += 1;
  }
  return added;
}
