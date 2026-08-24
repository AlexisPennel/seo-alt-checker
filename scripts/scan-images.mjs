#!/usr/bin/env node
// Scan .astro/.jsx/.tsx/.js files for <img>/<Image> tags, flag missing or weak alt text.
//
// Usage:
//   node scan-images.mjs <root_dir> [--ext .astro,.jsx,.tsx,.js] [--exclude node_modules,dist,.git,.astro,build]
//
// Output: JSON array on stdout. Each entry:
//   { file, line, tag, src, alt, issue, snippet }
//   issue in: "missing" | "empty" | "generic" | "filename" | "too_long"
//   (entries with a good alt are omitted — only problems are reported)

import fs from "node:fs";
import path from "node:path";

const TAG_RE = /<(img|Image)\b([^>]*?)\/?>/gis;
const ATTR_RE = /(\w[\w-]*)\s*=\s*(\{`[^`]*`\}|\{"[^"]*"\}|\{[^}]*\}|"[^"]*"|'[^']*')/g;

const GENERIC_ALTS = new Set([
  "image", "photo", "picture", "img", "photo d'illustration",
  "illustration", "banner", "banniere", "bannière", "screenshot",
  "capture d'ecran", "capture d'écran", "logo", "icon", "icone", "icône",
]);

const DEFAULT_EXTS = [".astro", ".jsx", ".tsx", ".js"];
const DEFAULT_EXCLUDE = ["node_modules", "dist", ".git", ".astro", "build"];

function parseArgs(argv) {
  const args = { root: null, ext: DEFAULT_EXTS, exclude: DEFAULT_EXCLUDE };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--ext") args.ext = argv[++i].split(",").map((e) => (e.startsWith(".") ? e : `.${e}`));
    else if (a === "--exclude") args.exclude = argv[++i].split(",");
    else rest.push(a);
  }
  args.root = rest[0];
  return args;
}

function stripQuotes(raw) {
  raw = raw.trim();
  if (raw.startsWith("{") && raw.endsWith("}")) raw = raw.slice(1, -1).trim();
  for (const q of ['"', "'", "`"]) {
    if (raw.startsWith(q) && raw.endsWith(q) && raw.length >= 2) return raw.slice(1, -1);
  }
  return raw;
}

function parseAttrs(attrStr) {
  const attrs = {};
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(attrStr))) {
    attrs[m[1]] = stripQuotes(m[2]);
  }
  return attrs;
}

function classify(alt, src) {
  if (alt === undefined) return "missing";
  const stripped = alt.trim();
  if (stripped === "") return "empty";
  const low = stripped.toLowerCase();
  if (GENERIC_ALTS.has(low)) return "generic";
  if (src) {
    const base = path.basename(src, path.extname(src));
    const baseNorm = base.replace(/[-_]+/g, " ").trim().toLowerCase();
    if (low === baseNorm || low === base.toLowerCase()) return "filename";
  }
  if (stripped.length > 125) return "too_long";
  if (stripped.length < 8) return "generic";
  return "ok";
}

function scanFile(filePath) {
  const findings = [];
  let content;
  try {
    content = fs.readFileSync(filePath, "utf-8");
  } catch {
    return findings;
  }

  TAG_RE.lastIndex = 0;
  let m;
  while ((m = TAG_RE.exec(content))) {
    const tag = m[1];
    const attrs = parseAttrs(m[2]);
    const alt = "alt" in attrs ? attrs.alt : undefined;
    const src = attrs.src;
    const line = content.slice(0, m.index).split("\n").length;
    const issue = classify(alt, src);
    if (issue === "ok") continue;
    let snippet = m[0];
    if (snippet.length > 200) snippet = snippet.slice(0, 200) + "...";
    findings.push({ file: filePath, line, tag, src: src ?? null, alt: alt ?? null, issue, snippet });
  }
  return findings;
}

function walk(dir, exts, exclude, out) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (exclude.includes(entry.name)) continue;
      walk(path.join(dir, entry.name), exts, exclude, out);
    } else if (exts.includes(path.extname(entry.name))) {
      out.push(...scanFile(path.join(dir, entry.name)));
    }
  }
}

function main() {
  const { root, ext, exclude } = parseArgs(process.argv.slice(2));
  if (!root) {
    console.error("Usage: node scan-images.mjs <root_dir> [--ext .astro,.jsx,.tsx,.js] [--exclude dir1,dir2]");
    process.exit(1);
  }
  const findings = [];
  walk(root, ext, exclude, findings);
  console.log(JSON.stringify(findings, null, 2));
}

main();
