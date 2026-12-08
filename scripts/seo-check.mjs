#!/usr/bin/env node
// SEO check: crawls a running site through its sitemap and fails on SEO blockers.
// No dependencies. Node 18+.
//
// Usage:
//   node scripts/seo-check.mjs --base http://localhost:3000 --canonical https://www.example.com
// Options:
//   --base       URL of the running site to crawl (local server or a preview/live URL)
//   --canonical  The ONE public origin every canonical, sitemap and schema URL must use
//   --max        Max pages to check (default 300)
//   --json       Also write seo-check-report.json
// Env fallbacks: SEO_BASE_URL, SEO_CANONICAL (or NEXT_PUBLIC_SITE_URL).
// Exit code 1 when any ERROR is found, so CI can block the deploy.

import { writeFileSync } from "node:fs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? "true" : all[i + 1]]);
    return acc;
  }, []),
);
const BASE = (args.base || process.env.SEO_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const CANONICAL = (args.canonical || process.env.SEO_CANONICAL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const MAX = Number(args.max || 300);
if (!CANONICAL) {
  console.error("Missing --canonical (e.g. https://www.example.com)");
  process.exit(2);
}
const canonicalHost = new URL(CANONICAL).host;
const bareHost = canonicalHost.replace(/^www\./, "");

const PLACEHOLDER = /\[\s*to be confirmed\s*\]|\bto be confirmed\b|\bTBD\b|\bTODO\b|\bFIXME\b|lorem ipsum|\bplaceholder text\b|\bXXX\b/i;
const issues = [];
const add = (severity, page, rule, detail) => issues.push({ severity, page, rule, detail });

// ---------- tiny HTML helpers ----------
const decode = (s = "") =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? m[5] ?? "");
  for (const m of tag.matchAll(/\s([\w-]+)(?=[\s/>])(?!\s*=)/g)) if (!(m[1].toLowerCase() in out)) out[m[1].toLowerCase()] = "";
  return out;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attrs(m[0]));
const metaBy = (metas, key, value) => metas.find((m) => (m[key] || "").toLowerCase() === value)?.content;
const visibleText = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
const sameSite = (u) => {
  try {
    const h = new URL(u).host;
    return h.replace(/^www\./, "") === bareHost;
  } catch {
    return false;
  }
};
const toBase = (u) => {
  const url = new URL(u);
  return BASE + url.pathname + url.search;
};
const pathOf = (u) => {
  try {
    return new URL(u).pathname;
  } catch {
    return u;
  }
};

async function get(url) {
  try {
    const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "seo-check/1.0" } });
    return { status: res.status, text: res.status < 300 ? await res.text() : "", location: res.headers.get("location") };
  } catch (e) {
    return { status: 0, text: "", error: e.message };
  }
}

// ---------- robots.txt ----------
const robots = await get(`${BASE}/robots.txt`);
if (robots.status !== 200) add("ERROR", "/robots.txt", "robots", `robots.txt returned ${robots.status}`);
else {
  const sm = [...robots.text.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (!sm.length) add("ERROR", "/robots.txt", "robots", "No Sitemap: line");
  for (const s of sm) if (!s.startsWith(CANONICAL)) add("ERROR", "/robots.txt", "host", `Sitemap line uses ${s}, expected ${CANONICAL}`);
  if (/^\s*disallow:\s*\/\s*$/im.test(robots.text)) add("ERROR", "/robots.txt", "robots", "Disallow: / blocks the whole site");
}

// ---------- sitemap ----------
async function readSitemap(url, depth = 0) {
  const r = await get(url);
  if (r.status !== 200) {
    add("ERROR", pathOf(url), "sitemap", `sitemap returned ${r.status}`);
    return [];
  }
  const locs = [...r.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1]));
  if (/<sitemapindex/i.test(r.text) && depth < 2) {
    const all = [];
    for (const l of locs) all.push(...(await readSitemap(toBase(l), depth + 1)));
    return all;
  }
  const blocks = [...r.text.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map((m) => m[1]);
  const noLastmod = blocks.filter((b) => !/<lastmod>/i.test(b)).length;
  if (noLastmod) add("WARN", pathOf(url), "sitemap", `${noLastmod} of ${blocks.length} URLs have no <lastmod>`);
  return locs;
}
const urls = await readSitemap(`${BASE}/sitemap.xml`);
if (!urls.length) add("ERROR", "/sitemap.xml", "sitemap", "Sitemap has no URLs");
for (const u of urls) if (!u.startsWith(CANONICAL + "/") && u !== CANONICAL) add("ERROR", pathOf(u), "host", `Sitemap URL ${u} is not on ${CANONICAL}`);
const dupUrls = urls.filter((u, i) => urls.indexOf(u) !== i);
if (dupUrls.length) add("WARN", "/sitemap.xml", "sitemap", `Duplicate URLs: ${[...new Set(dupUrls)].join(", ")}`);

// ---------- pages ----------
const seenTitles = new Map();
const seenDescs = new Map();
const pages = [...new Set(urls)].slice(0, MAX);
let homeTypes = new Set();

for (const u of pages) {
  const p = pathOf(u);
  const r = await get(toBase(u));
  if (r.status >= 300 && r.status < 400) {
    add("ERROR", p, "status", `Sitemap URL redirects (${r.status} to ${r.location}); list the final URL instead`);
    continue;
  }
  if (r.status !== 200) {
    add("ERROR", p, "status", `Returned ${r.status}${r.error ? " " + r.error : ""}`);
    continue;
  }
  const html = r.text;
  const metas = tags(html, "meta");
  const links = tags(html, "link");

  // lang
  const htmlTag = tags(html, "html")[0] || {};
  if (!htmlTag.lang) add("WARN", p, "lang", "<html> has no lang attribute");

  // robots meta
  const robotsMeta = (metaBy(metas, "name", "robots") || "").toLowerCase();
  if (robotsMeta.includes("noindex")) add("ERROR", p, "indexing", "Page is noindex but listed in the sitemap");

  // title
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  if (!title) add("ERROR", p, "title", "Missing <title>");
  else {
    if (title.length > 60) add("ERROR", p, "title", `Title is ${title.length} chars (max 60): "${title}"`);
    else if (title.length < 30) add("WARN", p, "title", `Title is short (${title.length} chars): "${title}"`);
    seenTitles.set(title, [...(seenTitles.get(title) || []), p]);
  }

  // description
  const desc = metaBy(metas, "name", "description") || "";
  if (!desc) add("ERROR", p, "description", "Missing meta description");
  else {
    if (desc.length > 160) add("WARN", p, "description", `Description is ${desc.length} chars (aim 140-155)`);
    else if (desc.length < 120) add("WARN", p, "description", `Description is short (${desc.length} chars, aim 140-155)`);
    seenDescs.set(desc, [...(seenDescs.get(desc) || []), p]);
  }

  // canonical
  const canon = links.find((l) => (l.rel || "").toLowerCase().split(/\s+/).includes("canonical"))?.href;
  if (!canon) add("ERROR", p, "canonical", "Missing canonical link");
  else {
    if (!canon.startsWith(CANONICAL)) add("ERROR", p, "host", `Canonical ${canon} is not on ${CANONICAL}`);
    if (canon.replace(/\/$/, "") !== u.replace(/\/$/, "")) add("WARN", p, "canonical", `Canonical ${canon} differs from sitemap URL ${u}`);
  }

  // Open Graph / Twitter
  const ogUrl = metaBy(metas, "property", "og:url");
  if (ogUrl && !ogUrl.startsWith(CANONICAL)) add("ERROR", p, "host", `og:url ${ogUrl} is not on ${CANONICAL}`);
  for (const k of ["og:title", "og:description", "og:image"]) if (!metaBy(metas, "property", k)) add("WARN", p, "social", `Missing ${k}`);
  const ogImg = metaBy(metas, "property", "og:image");
  if (ogImg && !/^https?:\/\//.test(ogImg)) add("ERROR", p, "social", `og:image is not an absolute URL: ${ogImg}`);
  if (!metaBy(metas, "name", "twitter:card")) add("WARN", p, "social", "Missing twitter:card");

  // headings
  const h1s = (html.match(/<h1\b/gi) || []).length;
  if (h1s !== 1) add("WARN", p, "h1", `Page has ${h1s} <h1> elements (want exactly 1)`);

  // images
  const imgs = tags(html, "img");
  const alts = new Map();
  for (const img of imgs) {
    const decorative = img["aria-hidden"] === "true" || img.role === "presentation";
    if (!("alt" in img)) add("ERROR", p, "alt", `Image without alt: ${img.src || "(no src)"}`);
    else if (!img.alt && !decorative) add("WARN", p, "alt", `Empty alt on non-decorative image: ${img.src || "(no src)"}`);
    else if (img.alt) alts.set(img.alt, (alts.get(img.alt) || 0) + 1);
  }
  for (const [alt, n] of alts) if (n > 1) add("WARN", p, "alt", `Same alt text on ${n} images: "${alt}"`);

  // placeholders
  const text = visibleText(html);
  const ph = text.match(PLACEHOLDER);
  if (ph) add("ERROR", p, "content", `Placeholder text on page: "${ph[0]}"`);

  // structured data
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (!blocks.length) add("WARN", p, "schema", "No JSON-LD structured data");
  const types = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== "object") return;
    const t = node["@type"];
    (Array.isArray(t) ? t : t ? [t] : []).forEach((x) => types.add(x));
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === "string" && /^(url|@id|item|logo|image|thumbnailUrl|contentUrl)$/.test(k) && /^https?:\/\//.test(v) && sameSite(v) && !v.startsWith(CANONICAL))
        add("ERROR", p, "host", `Schema ${k} ${v} is not on ${CANONICAL}`);
      if (typeof v === "string" && /^(image|logo|thumbnailUrl)$/.test(k) && v.startsWith("/")) add("ERROR", p, "schema", `Schema ${k} is a relative URL: ${v}`);
      if (v && typeof v === "object") walk(v);
    }
  };
  for (const b of blocks) {
    try {
      walk(JSON.parse(b));
    } catch (e) {
      add("ERROR", p, "schema", `Invalid JSON-LD: ${e.message}`);
    }
  }
  if (p === "/" || p === "") homeTypes = types;
}

// ---------- site-wide ----------
for (const [t, ps] of seenTitles) if (ps.length > 1) add("ERROR", ps.join(", "), "title", `Duplicate title "${t}"`);
for (const [d, ps] of seenDescs) if (ps.length > 1) add("WARN", ps.join(", "), "description", `Duplicate description on ${ps.length} pages`);
if (pages.some((u) => ["/", ""].includes(pathOf(u)))) {
  if (!homeTypes.has("WebSite")) add("WARN", "/", "brand", "Homepage has no WebSite schema (site name + alternateName)");
  const entity = ["Organization", "LocalBusiness", "Person", "ProfessionalService", "Corporation"].some((t) => homeTypes.has(t)) || [...homeTypes].some((t) => /Business|Store|Service/.test(t));
  if (!entity) add("WARN", "/", "brand", "Homepage has no Organization / LocalBusiness / Person schema");
}

// ---------- report ----------
const errors = issues.filter((i) => i.severity === "ERROR");
const warns = issues.filter((i) => i.severity === "WARN");
console.log(`\nSEO check: ${pages.length} pages from ${BASE}, canonical ${CANONICAL}`);
console.log(`${errors.length} errors, ${warns.length} warnings\n`);
for (const i of [...errors, ...warns]) console.log(`${i.severity.padEnd(5)} ${i.rule.padEnd(11)} ${i.page}  ${i.detail}`);
if (args.json) writeFileSync("seo-check-report.json", JSON.stringify({ base: BASE, canonical: CANONICAL, pages: pages.length, issues }, null, 2));
process.exit(errors.length ? 1 : 0);
