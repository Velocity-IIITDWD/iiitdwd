#!/usr/bin/env node
/**
 * Consistency checks for the EN/HI/KN message catalogues.
 *
 *   pnpm --filter web check-i18n
 *
 * Fails (exit 1) when:
 *  - hi.json or kn.json is missing a key that en.json has, or the two
 *    translations have different key sets;
 *  - a message is empty;
 *  - a translation drops or renames a rich-text tag (<link>…</link>) or an
 *    interpolation placeholder ({count}) used by the English message;
 *  - code calls t("key", …) or renders <T k="key" /> for a key that is not
 *    in en.json;
 *  - the inline English fallback passed to t() differs from en.json
 *    (en.json always wins at runtime, so a mismatch silently changes the
 *    English site).
 */
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const messagesDir = path.join(srcDir, "messages");

const load = locale =>
  JSON.parse(fs.readFileSync(path.join(messagesDir, `${locale}.json`), "utf8"));

const catalogues = { en: load("en"), hi: load("hi"), kn: load("kn") };

/** Flattens to Map<"a.b|entry", value>; "|" separates the last segment. */
function flatten(tree, prefix = [], out = new Map()) {
  for (const [k, v] of Object.entries(tree)) {
    if (typeof v === "string") out.set([...prefix, k].join("\u0000"), v);
    else flatten(v, [...prefix, k], out);
  }
  return out;
}
const pretty = k => k.split("\u0000").join(".");

const flat = Object.fromEntries(
  Object.entries(catalogues).map(([l, t]) => [l, flatten(t)])
);

const errors = [];
const err = msg => errors.push(msg);

// 1. Key parity and empty messages.
for (const locale of ["hi", "kn"]) {
  for (const key of flat.en.keys()) {
    if (!flat[locale].has(key))
      err(`${locale}.json is missing "${pretty(key)}"`);
  }
}
for (const key of flat.hi.keys()) {
  if (!flat.kn.has(key))
    err(`kn.json is missing "${pretty(key)}" (present in hi.json)`);
}
for (const key of flat.kn.keys()) {
  if (!flat.hi.has(key))
    err(`hi.json is missing "${pretty(key)}" (present in kn.json)`);
}
for (const [locale, map] of Object.entries(flat)) {
  for (const [key, value] of map) {
    if (!value.trim())
      err(`${locale}.json has an empty message at "${pretty(key)}"`);
  }
}

// 2. Rich tags and placeholders must survive translation.
const tagsOf = s =>
  [...s.matchAll(/<(\w+)>[\s\S]*?<\/\1>/g)]
    .map(m => m[1])
    .sort()
    .join(",");
const varsOf = s =>
  [...new Set([...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]))].sort().join(",");
for (const [key, enValue] of flat.en) {
  for (const locale of ["hi", "kn"]) {
    const value = flat[locale].get(key);
    if (value === undefined) continue;
    if (tagsOf(value) !== tagsOf(enValue))
      err(
        `${locale}.json "${pretty(key)}": tags <${tagsOf(value)}> differ from English <${tagsOf(enValue)}>`
      );
    if (varsOf(value) !== varsOf(enValue))
      err(
        `${locale}.json "${pretty(key)}": placeholders {${varsOf(value)}} differ from English {${varsOf(enValue)}}`
      );
  }
}

// 3. Keys used in code exist, and inline fallbacks match en.json.
function resolve(tree, dotted) {
  let cur = tree;
  for (const part of dotted.split(".")) {
    if (cur == null || typeof cur === "string") return undefined;
    cur = cur[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

// t("key") or t("key", "fallback") / tRich("key", {...}, "fallback") with
// string-literal arguments only; dynamic keys are skipped.
const CALL = /\bt(?:Rich)?\(\s*"([^"\\]+)"\s*(?:,\s*("(?:[^"\\]|\\.)*"))?/g;

let calls = 0;
for (const file of walk(srcDir)) {
  const source = fs.readFileSync(file, "utf8");
  const rel = path.relative(root, file);

  // <T k="full.key" /> from @/components/t always takes a full key.
  if (source.includes('from "@/components/t"')) {
    for (const m of source.matchAll(/<T\s+k="([^"]+)"/g)) {
      calls++;
      if (resolve(catalogues.en, m[1]) === undefined) {
        const line = source.slice(0, m.index).split("\n").length;
        err(`${rel}:${line} <T k="${m[1]}"> is not in en.json`);
      }
    }
  }

  if (!/use(Translations|Language)\(/.test(source)) continue;
  const namespaces = [
    ...source.matchAll(/useTranslations\(\s*"([^"]+)"\s*\)/g),
  ].map(m => m[1]);
  const candidatesFor = key => [...namespaces.map(ns => `${ns}.${key}`), key];
  for (const m of source.matchAll(CALL)) {
    calls++;
    const [, key, rawFallback] = m;
    const fullKey = candidatesFor(key).find(
      k => resolve(catalogues.en, k) !== undefined
    );
    const line = source.slice(0, m.index).split("\n").length;
    if (!fullKey) {
      err(`${rel}:${line} uses "${key}" which is not in en.json`);
      continue;
    }
    if (rawFallback !== undefined) {
      const fallback = JSON.parse(rawFallback);
      const enValue = resolve(catalogues.en, fullKey);
      if (fallback !== enValue)
        err(
          `${rel}:${line} fallback for "${fullKey}" differs from en.json\n    code: ${JSON.stringify(fallback)}\n    json: ${JSON.stringify(enValue)}`
        );
    }
  }
}

if (errors.length) {
  console.error(`i18n check failed with ${errors.length} problem(s):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `i18n check passed: ${flat.en.size} English keys, ${flat.hi.size} hi / ${flat.kn.size} kn keys, ${calls} t()/<T> usages verified.`
);
