#!/usr/bin/env node
// audit-repo.mjs — the executable audit gate for the Flask Foundations repo.
// MIT License. Run: node scripts/audit/audit-repo.mjs [repoRoot]
// Exits non-zero when any check fails; prints a PASS/FAIL table.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const ROOT = process.argv[2] ?? process.cwd();
let failures = 0;

function check(name, pass, detail = "") {
  const mark = pass ? "PASS" : "FAIL";
  if (!pass) failures += 1;
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
  return pass;
}

function walk(dir, skip = new Set(["node_modules", "dist", ".git", "test-results", "playwright-report", "__pycache__", ".venv", "instance", "test-app"])) {
  const out = [];
  if (!statSafe(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (skip.has(entry)) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p, skip));
    else out.push(p);
  }
  return out;
}

function statSafe(p) {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

console.log(`Auditing repository at ${ROOT}\n`);

// ── 1. FOSS & License audit ───────────────────────────────────────────────────
console.log("FOSS & License audit");
check("LICENSE present", existsSync(join(ROOT, "LICENSE")));
const notices = existsSync(join(ROOT, "THIRD_PARTY_NOTICES.md")) ? readFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8") : "";
check("THIRD_PARTY_NOTICES.md present", notices.length > 0, notices ? `${(notices.match(/^\| /gm) ?? []).length - 2} package rows` : "missing");

const sitePkg = JSON.parse(readFileSync(join(ROOT, "website", "package.json"), "utf8"));
const direct = Object.keys({ ...sitePkg.dependencies, ...sitePkg.devDependencies });
const missing = direct.filter((d) => !notices.includes(`| ${d} `));
check("all direct npm deps inventoried", missing.length === 0, missing.length ? missing.join(", ") : `${direct.length} direct deps`);

const attributions = JSON.parse(readFileSync(join(ROOT, "website", "public", "content", "attributions.json"), "utf8"));
check("media attribution manifest present", attributions.kind === "flask-foundations-attributions" && attributions.assets.length >= 10);
const banned = ["aws-sdk", "segment", "mixpanel", "sentry", "firebase", "google-analytics"];
const lockRaw = readFileSync(join(ROOT, "website", "package-lock.json"), "utf8");
check("no proprietary/banned SDKs in the lockfile", banned.every((b) => !lockRaw.includes(`"${b}"`)));
check("no third-party webfonts fetched at runtime", !readFileSync(join(ROOT, "website", "src", "index.css"), "utf8").includes("@import"));

// ── 2. Artifact & hygiene audit ───────────────────────────────────────────────
console.log("\nArtifact & hygiene audit");
const files = walk(ROOT);
const zipDebris = files.filter((f) => /hts-cache|backblue\.gif|hts-log\.txt|\.whtt$|cdn-cgi/.test(f));
check("no scraper/cache debris (hts-cache, *.whtt, cdn-cgi, backblue.gif)", zipDebris.length === 0, zipDebris.slice(0, 3).join(", "));

const todoHits = [];
const textExt = new Set([".md", ".ts", ".tsx", ".py", ".json", ".html", ".css", ".mjs", ".yml", ".sql", ".txt"]);
// Colon-form markers (real work markers), not prose that *describes* the audit.
// Splitting the placeholder-triple literal keeps this file from matching itself.
const TODO_RE = new RegExp("\\b(TODO|FIXME):\\s|\\b" + "XX" + "X\\b", "i");
for (const f of files) {
  if (!textExt.has(extname(f))) continue;
  const src = readFileSync(f, "utf8");
  if (TODO_RE.test(src)) todoHits.push(relative(ROOT, f));
}
check("no unfinished-work markers (colon-form TODO/FIXME, placeholder triples)", todoHits.length === 0, todoHits.slice(0, 3).join(", "));

const portalSrc = walk(join(ROOT, "website", "src"));
const jsInSrc = portalSrc.filter((f) => [".js", ".jsx", ".mjs", ".cjs"].includes(extname(f)));
check("website/src is TypeScript-only (.ts/.tsx)", jsInSrc.length === 0, jsInSrc.slice(0, 3).join(", "));

const secrets = files.filter((f) => {
  if (!textExt.has(extname(f))) return false;
  const src = readFileSync(f, "utf8");
  return /(AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-[A-Za-z0-9]{20,})/.test(src);
});
check("no committed secrets/key material", secrets.length === 0, secrets.slice(0, 3).join(", "));

// ── 3. Lockfile parity ────────────────────────────────────────────────────────
console.log("\nTypeScript & lockfile gate");
const lock = JSON.parse(lockRaw);
const lockRoot = lock.packages[""] ?? {};

/** Minimal semver-range check: exact, ~, and ^ ranges. */
function satisfies(version, range) {
  const r = String(range).trim();
  const parts = version.split(".").map(Number);
  const min = r.replace(/^[\^~>=< ]+/, "").split(".").map(Number);
  const atLeast = (a, b) =>
    a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] >= b[2])));
  if (r === "*" || r === "latest") return true;
  if (min.length < 3 || min.some(Number.isNaN)) return true; // tags/sha — skip
  if (r.startsWith("^")) return parts[0] === min[0] && atLeast(parts, min);
  if (r.startsWith("~")) return parts[0] === min[0] && parts[1] === min[1] && atLeast(parts, min);
  return version === r.replace(/^[>=< ]+/, "");
}

const versionMismatch = direct.filter((d) => {
  const declared = sitePkg.dependencies[d] ?? sitePkg.devDependencies[d];
  const resolved = lock.packages[`node_modules/${d}`]?.version;
  if (!resolved) return true;
  return !satisfies(String(resolved), String(declared));
});
check("package-lock.json parity with package.json", versionMismatch.length === 0, versionMismatch.length ? versionMismatch.join(", ") : `${direct.length} deps matched`);

// ── 4. Quiz / assessment bank schema ─────────────────────────────────────────
console.log("\nQuiz & assessment bank schema");
const bank = JSON.parse(readFileSync(join(ROOT, "website", "public", "content", "quizzes.json"), "utf8"));
const badItems = bank.items.filter((q) =>
  !Array.isArray(q.options) || q.options.length !== 4 ||
  !Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= q.options.length ||
  typeof q.rationale !== "string" || q.rationale.length < 20
);
check("every quiz item has 4 options, a valid answer, and a rationale", badItems.length === 0, badItems.length ? badItems.map((b) => b.id).join(", ") : `${bank.items.length} items OK`);
const modules = new Set(bank.items.map((i) => i.module));
check("quiz bank covers all nine modules", modules.size >= 9, [...modules].join(", "));

// ── 5. Runtime resilience markers ────────────────────────────────────────────
console.log("\nRuntime & resilience markers");
const gamePage = readFileSync(join(ROOT, "website", "src", "pages", "Game3DPage.tsx"), "utf8");
check("3D context-loss recovery wired", gamePage.includes("webglcontextlost") && gamePage.includes("webglcontextrestored"));
check("explicit non-crashing 3D fallback", gamePage.includes("3D unavailable") && gamePage.includes("FallbackDiagram"));
check("3D scene lazy-loaded", gamePage.includes('lazy(() => import'));
const sandboxPage = readFileSync(join(ROOT, "website", "src", "pages", "SandboxPage.tsx"), "utf8");
check("offline banner wired", sandboxPage.includes("client-side sandbox mode") && sandboxPage.includes("navigator.onLine"));
check("embedded app bundle present (website/public/app)", existsSync(join(ROOT, "website", "public", "app", "index.html")));
const sandboxHtml = readFileSync(join(ROOT, "website", "public", "app", "index.html"), "utf8");
check("embedded app uses relative asset paths", !/src="\/(?!\/)/.test(sandboxHtml) && /src="\.\/assets/.test(sandboxHtml));

// ── 6. Deploy workflow ───────────────────────────────────────────────────────
console.log("\nCI/CD");
const wf = existsSync(join(ROOT, ".github", "workflows", "deploy-pages.yml"))
  ? readFileSync(join(ROOT, ".github", "workflows", "deploy-pages.yml"), "utf8") : "";
check("deploy-pages.yml present and builds with VITE_BASE", wf.includes("VITE_BASE") && wf.includes("deploy-pages"));

console.log(`\n${failures === 0 ? "ALL AUDITS PASSED" : `${failures} check(s) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
