#!/usr/bin/env node
/**
 * One-time content sync from the PUBLIC Qala storefront.
 *
 *   npm run sync:content
 *
 * Reads only public pages (no login, no API keys):
 *   /collections.json                  -> list of all collections (handle, title, image, count)
 *   /collections/<handle>              -> banner, brand story, USP icons, sub-collections,
 *                                         press logos, "creation process" / designer tiles
 *
 * Writes:
 *   data/collections_raw.json          [[handle, title, productCount, imageFile], ...]
 *   data/pages.json                    compact content for every collection page
 *   data/membership.json               which products are in which collection, in live display order
 *   data/static_pages.json             FAQs, policies, Showroom page, editorials (content blocks)
 *
 * Run it BEFORE the Shopify account is closed, then commit the two files.
 * After that the site never needs Shopify again.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const ORIGIN = process.env.QALA_ORIGIN || "https://www.qala.global";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");
fs.mkdirSync(OUT, { recursive: true });

const fn = (u) => (u || "").split("/").pop().split("?")[0];
const SKIP = /^(all|test|new-test|resortwear-summers)/;

const FULL = process.argv.includes("--full");   // re-download everything instead of only what is missing
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readOld = (f) => { try { return FULL ? null : JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")); } catch { return null; } };

// Shopify slows down visitors that ask for many pages quickly (HTTP 429).
// We go gently, wait when asked to, and retry several times.
async function get(url, tries = 8) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (content-sync)" } });
      if (r.ok) { await sleep(250); return r; }
      if (r.status === 404) throw Object.assign(new Error("not found " + url), { fatal: true });
      const wait = Number(r.headers.get("retry-after")) * 1000 || Math.min(30000, 2000 * 2 ** i);
      await sleep(wait);
    } catch (e) {
      if (e.fatal) throw e;
      await sleep(Math.min(30000, 2000 * 2 ** i));
    }
  }
  throw new Error("failed " + url);
}

// ---------------------------------------------------------------- collections
const list = [];
for (let page = 1; page < 10; page++) {
  const j = await (await get(`${ORIGIN}/collections.json?limit=250&page=${page}`)).json();
  if (!j.collections.length) break;
  for (const c of j.collections) list.push([c.handle, c.title, c.products_count, c.image ? fn(c.image.src) : ""]);
}
fs.writeFileSync(path.join(OUT, "collections_raw.json"), JSON.stringify(list));
console.log("collections:", list.length);

// ---------------------------------------------------------------- page extractor
function extract(html) {
  const $ = cheerio.load(html);
  const T = (el) => $(el).text().replace(/\s+/g, " ").trim();
  const o = {};
  $(".shopify-section").each((_, s) => {
    const id = $(s).attr("id") || "";
    const k = (id.split("__")[1] || id).replace(/_[A-Za-z0-9]{6}$/, "");
    if (/^(header|footer|custom_lookbook|shopify-section-cart|main$)/.test(k)) return;
    $(s).find("style,script,svg,link,noscript").remove();
    const imgs = (sel) => $(s).find(sel).map((_, e) => fn($(e).attr("src"))).get();
    const links = (root) => $(root).find("a").map((_, a) => [[T(a), $(a).attr("href")]]).get().filter((x) => x[0]);
    if (k === "full_width_banner" || k === "hero_banner" || k === "1658995208ad05f95f") {
      const iframe = $(s).find("iframe").attr("src");
      o.banner = { i: imgs("img"), t: T($(s).find("h1,h2,h3").first()), s: T($(s).find("p").first()), b: links(s), pdf: iframe ? fn(iframe) : undefined };
    } else if (k === "seo_content") {
      o.seo = T($(s).find(".entry").first().length ? $(s).find(".entry").first() : s);
    } else if (k === "custom_liquid") {
      const tags = $(s).find(".usp-tag").map((_, t) => [[fn($(t).find("img").attr("src")), T($(t).find(".usp-label"))]]).get();
      if (tags.length) o.usp = tags; else if (T(s)) o.heading = T(s);
    } else if (k === "parent_list_collections") {
      o.subs = $(s).find(".card-collection a").map((_, a) => [[$(a).attr("href").split("/").pop(), T($(a).find(".brand-name")).replace(/^by /, "")]]).get();
    } else if (k === "featured_collections") {
      o.feat = { t: T($(s).find("h2").first()), c: $(s).find('a[href*="/collections/"]').map((_, a) => $(a).attr("href").split("/").pop()).get() };
    } else if (k === "usp_marquees_2") {
      const seen = new Set();
      o.press = $(s).find(".usp-tag").map((_, t) => [[fn($(t).find("img").attr("src")), T($(t).find(".usp-label"))]]).get().filter((x) => !seen.has(x[0]) && seen.add(x[0]));
    } else if (k === "dual_tiles") {
      const first = $.html(s).slice(0, 600);
      (o.tiles = o.tiles || []).push({
        rev: /reverse-true/.test(first),
        split: ($.html(s).match(/dual-tiles--(\d+-\d+)/) || [])[1],
        t: $(s).find(".section-dual-tiles__tile").map((_, t) => ({
          h: T($(t).find("h2").first()),
          p: T($(t).find(".section-dual-tiles__entry").first()),
          i: $(t).find("img").map((_, e) => fn($(e).attr("src"))).get(),
          v: $(t).find("video source, video").map((_, v) => fn($(v).attr("src"))).get().filter(Boolean),
          b: links(t),
        })).get(),
      });
    } else if (k === "socio_culture_section") {
      const x = T(s); if (x) o.socio = x;
    }
  });
  return o;
}

// ---------------------------------------------------------------- compact + dedupe
// Resume: keep what an earlier run already saved and only fetch what is missing.
const oldPages = readOld("pages.json");
const Tx = Array.isArray(oldPages?.Tx) ? oldPages.Tx : [], tid = new Map(Tx.map((t, i) => [t, i + 1]));
const tx = (s) => { if (!s) return 0; if (!tid.has(s)) { tid.set(s, Tx.length + 1); Tx.push(s); } return tid.get(s); };
const Pr = Array.isArray(oldPages?.Pr) ? oldPages.Pr : [], pid = new Map(Pr.map((a, i) => [JSON.stringify(a), i]));
const pr = (a) => { const k = JSON.stringify(a); if (!pid.has(k)) { pid.set(k, Pr.length); Pr.push(a); } return pid.get(k); };
const Us = Array.isArray(oldPages?.Us) ? oldPages.Us : [], uid = new Map(Us.map((a, i) => [JSON.stringify(a), i]));
const us = (a) => { const k = JSON.stringify(a); if (!uid.has(k)) { uid.set(k, Us.length); Us.push(a); } return uid.get(k); };
const by = oldPages?.by || {};
const pages = oldPages?.pages || {};

const todo = list.filter((c) => !SKIP.test(c[0]) && !pages[c[0]]);
console.log("collection pages to fetch:", todo.length, FULL ? "(full run)" : "(only missing ones)");
let idx = 0, done = 0;
async function worker() {
  while (idx < todo.length) {
    const c = todo[idx++];
    try {
      const html = await (await get(`${ORIGIN}/collections/${c[0]}`)).text();
      const v = extract(html);
      const o = {};
      if (v.banner) { const b = v.banner; o.b = [b.i, b.t, tx(b.s), b.b.length ? b.b : 0, b.pdf || 0]; }
      if (v.seo) o.seo = tx(v.seo);
      if (v.usp) o.usp = us(v.usp);
      if (v.heading) o.hd = v.heading;
      if (v.subs) o.subs = v.subs.map((x) => { by[x[0]] = x[1]; return x[0]; });
      if (v.feat) o.feat = [v.feat.t, v.feat.c];
      if (v.press) o.press = pr(v.press);
      if (v.tiles) o.tiles = v.tiles.map((t) => [t.rev ? 1 : 0, t.split, t.t.map((x) => [x.h, tx(x.p), x.i, x.v, x.b])]);
      if (v.socio) o.socio = tx(v.socio);
      pages[c[0]] = o;
    } catch (e) { console.warn("skip", c[0], e.message); }
    if (++done % 25 === 0) console.log(done + "/" + todo.length);
  }
}
await Promise.all(Array.from({ length: 2 }, worker));

// stable order so git diffs stay small
const sorted = Object.fromEntries(Object.entries(pages).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(path.join(OUT, "pages.json"), JSON.stringify({ Tx, Pr, Us, by, pages: sorted }));
console.log("pages:", Object.keys(sorted).length, "texts:", Tx.length);

// ---------------------------------------------------------------- membership (live order)
// /collections/<h>/products.json lists the products a visitor really sees, in the order
// the storefront shows them. We store indices into one shared handle list to keep it small.
const handles = [], hid = new Map();
const hi = (h) => { if (!hid.has(h)) { hid.set(h, handles.length); handles.push(h); } return hid.get(h); };
const member = {};
const oldMem = readOld("membership.json");
if (oldMem) for (const [k, v] of Object.entries(oldMem.c || {})) member[k] = v.map((i) => (typeof i === "number" ? oldMem.handles[i] : i));
const withProducts = list.filter((c) => !SKIP.test(c[0]) && c[2] > 0 && !member[c[0]]);
console.log("collection product lists to fetch:", withProducts.length);
idx = 0; done = 0;
async function mworker() {
  while (idx < withProducts.length) {
    const c = withProducts[idx++];
    const ids = [];
    try {
      for (let page = 1; page < 40; page++) {
        const j = await (await get(`${ORIGIN}/collections/${c[0]}/products.json?limit=250&page=${page}`)).json();
        if (!j.products.length) break;
        for (const p of j.products) ids.push(p.handle);
        if (j.products.length < 250) break;
      }
      member[c[0]] = ids;
    } catch (e) { console.warn("skip members", c[0], e.message); }
    if (++done % 20 === 0) console.log("members " + done + "/" + withProducts.length);
  }
}
await Promise.all(Array.from({ length: 2 }, mworker));
const m2 = {};
for (const k of Object.keys(member).sort()) m2[k] = member[k].map(hi);
fs.writeFileSync(path.join(OUT, "membership.json"), JSON.stringify({ handles, c: m2 }));
console.log("membership collections:", Object.keys(m2).length, "distinct products:", handles.length);
const missP = list.filter((c) => !SKIP.test(c[0]) && !pages[c[0]]).length;
const missM = list.filter((c) => !SKIP.test(c[0]) && c[2] > 0 && !member[c[0]]).length;

// ---------------------------------------------------------------- static pages
// Each Shopify "section" on a page is turned into a small block:
//   hero / rte / acc (accordion FAQ) / tiles / imgs / cards / craft / slider
const PAGE_HANDLES = ["faqs", "buyer-terms-policy", "terms-conditions", "shipping-policy", "return-refunds-policy",
  "shop", "home-editorials", "home-editorials-2", "about-qala", "contact", "sell-on-qala", "request-access-form"];

function cleanHtml($, el) {
  const c = $(el).clone();
  c.find("script,style,svg,noscript,form,button").remove();
  c.find("*").each((_, n) => {
    for (const a of Object.keys(n.attribs || {})) if (!["href", "src", "alt", "colspan", "rowspan"].includes(a)) delete n.attribs[a];
  });
  return c.html().replace(/<!--.*?-->/g, "").replace(/\s+/g, " ").replace(/&nbsp;/g, " ").trim();
}

function extractPage(html) {
  const $ = cheerio.load(html);
  const T = (el) => $(el).text().replace(/\s+/g, " ").trim();
  const blocks = [];
  const title = $("title").text().replace(/ – Qala Global$/, "").trim();
  $(".shopify-section").each((_, s) => {
    const id = $(s).attr("id") || "";
    const k = (id.split("__")[1] || id).replace(/_[A-Za-z0-9]{6}$/, "");
    if (/^(header|footer|custom_lookbook|shopify-section-cart|spacing|map|faq_tile)/.test(k)) return;
    const sec = $(s);
    sec.find("style,script,svg,link,noscript").remove();
    const imgs = (root) => $(root).find("img").map((_, e) => fn($(e).attr("src"))).get();
    const vids = (root) => $(root).find("video source").map((_, v) => fn($(v).attr("src"))).get();
    const posters = (root) => $(root).find("video").map((_, v) => fn($(v).attr("poster"))).get();
    const links = (root) => $(root).find("a").map((_, a) => [[T(a), $(a).attr("href")]]).get().filter((x) => x[0]);
    if (k === "main" && sec.find(".main-page").length) {
      blocks.push({ t: "hero", title: T(sec.find("h1").first()) });
      sec.find(".rte").each((_, r) => { const h = cleanHtml($, r); if (h) blocks.push({ t: "rte", html: h }); });
    } else if (sec.find(".page-banner").length) {
      blocks.push({ t: "hero", title: T(sec.find("h1").first()), sub: T(sec.find(".page-banner__entry").first()) });
    } else if (k === "accordions") {
      blocks.push({ t: "acc", title: T(sec.find(".accordions__title").first()), items: sec.find("details").map((_, d) => [[T($(d).find("summary").first()), cleanHtml($, $(d).find(".accordion__body-inner").first())]]).get() });
    } else if (k === "about_text") {
      blocks.push({ t: "hero", title: T(sec.find("h2").first()) });
      blocks.push({ t: "rte", html: cleanHtml($, sec.find(".about-text")).replace(/<div class="section-heading.*?<\/div>/, "") });
    } else if (k === "seo_content") {
      const h = cleanHtml($, sec.find(".entry").first()); if (h) blocks.push({ t: "rte", html: h });
    } else if (k === "hero_alt") {
      blocks.push({ t: "hero", title: T(sec.find("h1").first()), sub: T(sec.find(".hero-alt__entry").first()) });
    } else if (k === "carousel") {
      const text = sec.find(".section-carousel__text").map((_, e) => cleanHtml($, e)).get();
      if (text.length) blocks.push({ t: "cards", items: text });
      else if (imgs(sec).length) blocks.push({ t: "imgs", imgs: imgs(sec).filter((v, i, a) => a.indexOf(v) === i) });
    } else if (k === "two_images") {
      blocks.push({ t: "imgs", imgs: imgs(sec) });
    } else if (k === "custom_liquid") {
      const x = T(sec); if (x) blocks.push({ t: "craft", html: cleanHtml($, sec.find("[class*=craft-banner]").first().length ? sec.find("[class*=craft-banner]").first() : sec), b: /craft-banner-B/.test($.html(sec)) ? "B" : "A" });
    } else if (k === "dual_tiles") {
      blocks.push({ t: "tiles", split: ($.html(sec).match(/dual-tiles--(\d+-\d+)/) || [])[1], wide: /max-w-full/.test($.html(sec).slice(0, 500)),
        tiles: sec.find(".section-dual-tiles__tile").map((_, t) => ({ h: T($(t).find("h2").first()), p: T($(t).find(".section-dual-tiles__entry").first()), i: imgs(t), v: vids(t), po: posters(t), b: links(t) })).get() });
    } else if (k === "hero_banner") {
      blocks.push({ t: "slider", slides: sec.find(".swiper-slide").map((_, sl) => ({ h: T($(sl).find("h1,h2,h3").first()), p: T($(sl).find("p").first()), i: imgs(sl), v: vids(sl), po: posters(sl), b: links(sl) })).get() });
    }
  });
  return { title, blocks };
}

const statics = readOld("static_pages.json") || {};
for (const h of PAGE_HANDLES.filter((h) => !statics[h])) {
  try { statics[h] = extractPage(await (await get(`${ORIGIN}/pages/${h}`)).text()); }
  catch (e) { console.warn("skip page", h, e.message); }
}
fs.writeFileSync(path.join(OUT, "static_pages.json"), JSON.stringify(statics));
console.log("static pages:", Object.keys(statics).length);
const missS = PAGE_HANDLES.filter((h) => !statics[h]).length;
if (missP + missM + missS) console.log(`\n⚠️  Still missing: ${missP} collection pages, ${missM} product lists, ${missS} info pages.\n   The site slowed us down. Wait a few minutes and run "npm run sync:content" again; it only fetches what is missing.`);
else console.log("\n✅ Everything downloaded.");
