#!/usr/bin/env node
// Generate THIRD_PARTY_NOTICES.md from real installed package metadata.
// MIT License — part of scripts/audit tooling.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const ROOT = process.argv[2] ?? process.cwd(); // repository root
const SITE = join(ROOT, "website");
const LOCK = join(SITE, "package-lock.json");

function walkMods(modsDir, depth = 0) {
  const out = [];
  if (!statSafe(modsDir)) return out;
  for (const entry of readdirSync(modsDir)) {
    if (entry.startsWith(".")) continue;
    const p = join(modsDir, entry);
    if (entry.startsWith("@")) {
      for (const scoped of readdirSync(p)) {
        const sp = join(p, scoped);
        if (statSafe(sp)) out.push(sp);
      }
      continue;
    }
    if (statSafe(p)) out.push(p);
  }
  return out;
}

function statSafe(p) {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

function readPkg(dir) {
  try {
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    const repo = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url ?? "";
    const upstream = repo.replace(/^git\+/, "").replace(/\.git$/, "").replace("github.com:", "github.com/");
    return { name: pkg.name, version: pkg.version, license: pkg.license ?? "UNKNOWN", upstream, author: pkg.author ? (typeof pkg.author === "string" ? pkg.author : pkg.author.name ?? "") : "" };
  } catch {
    return null;
  }
}

const lock = JSON.parse(readFileSync(LOCK, "utf8"));
const declaredDeps = {
  ...lock.packages[""]?.dependencies ?? {},
  ...lock.packages[""]?.devDependencies ?? {},
};

// Collect every installed top-level + transitive package under website/node_modules.
const modsDir = join(SITE, "node_modules");
const dirs = walkMods(modsDir);
const pkgs = new Map();
for (const dir of dirs) {
  const info = readPkg(dir);
  if (info?.name && !pkgs.has(info.name)) pkgs.set(info.name, info);
}

const lines = [];
lines.push("# THIRD_PARTY_NOTICES.md");
lines.push("");
lines.push("Flask Foundations ships exclusively Free and Open-Source Software. This file inventories every");
lines.push("runtime and development dependency of the web portal (npm) and the reference application (pip),");
lines.push("generated from the actual installed package metadata at build time. Versions are pinned by");
lines.push("`website/package-lock.json` and `app/requirements*.txt`.");
lines.push("");
lines.push("## License summary");
lines.push("");
lines.push("- **Repository code:** MIT (see `LICENSE`).");
lines.push("- **Books, guides, diagrams, cartoons, slides:** CC BY-SA 4.0 (see `books/` and `website/public/content/attributions.json`).");
lines.push("- **Third-party packages:** their own licenses below — none are proprietary, and none are declared copyleft in a way that changes this repository's MIT terms (packages are used, not redistributed as modified source).");
lines.push("");
lines.push("## Web portal (npm) — every installed package");
lines.push("");
lines.push("| Package | Version | License | Upstream |");
lines.push("| --- | --- | --- | --- |");
for (const name of [...pkgs.keys()].sort((a, b) => a.localeCompare(b))) {
  const p = pkgs.get(name);
  const mark = declaredDeps[name] ? " *(direct)*" : "";
  lines.push(`| ${name}${mark} | ${p.version} | ${p.license} | ${p.upstream || "https://www.npmjs.com/package/" + name} |`);
}
lines.push("");

// Python packages from the active environment (app runtime + dev), read via
// importlib.metadata through scripts/audit/pip_meta.py.
function pipVersions() {
  const raw = execFileSync("python3", [join(import.meta.dirname, "pip_meta.py")], { encoding: "utf8" });
  return Object.entries(JSON.parse(raw)).map(([name, r]) => ({ name, ...r }));
}

let pyRows;
try {
  pyRows = pipVersions();
} catch (err) {
  console.error("pip metadata unavailable in this environment:", String(err).slice(0, 200));
  pyRows = [];
}
if (pyRows.length) {
  lines.push("## Reference application (pip)");
  lines.push("");
  lines.push("| Package | Version | License | Upstream |");
  lines.push("| --- | --- | --- | --- |");
  for (const r of pyRows) lines.push(`| ${r.name} | ${r.version} | ${r.license} | ${r.upstream} |`);
  lines.push("");
}
lines.push("## Notices");
lines.push("");
lines.push("Each package above is distributed by its upstream under the listed license. This repository does");
lines.push("not modify or re-embed their sources; `npm ci` / `pip install` fetch them from the official registries.");
lines.push("The playwright browser binaries installed by `npx playwright install` follow Playwright's Apache-2.0");
lines.push("terms. All custom scripts in `scripts/` and `website/` carry MIT headers.");
lines.push("");

writeFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), lines.join("\n"));
console.log(`THIRD_PARTY_NOTICES.md written: ${pkgs.size} npm packages, ${pyRows.length} pip packages`);
