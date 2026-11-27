// Reads the JSON data files. Server-side only (used by pages / generateMetadata).
import fs from "node:fs";
import path from "node:path";

const D = path.join(process.cwd(), "data");
const cache = {};
const load = (f, fallback) => {
  if (cache[f] !== undefined) return cache[f];
  try { cache[f] = JSON.parse(fs.readFileSync(path.join(D, f), "utf8")); }
  catch { cache[f] = fallback; }
  return cache[f];
};

export const readData = (f, fb) => load(f, fb);
export const PER_PAGE = 14;

export const index = () => load("index.json", []);
export const brands = () => load("brands.json", []);
export const collectionsRaw = () => load("collections_raw.json", []);

export function collectionsMap() {
  if (cache.__cmap) return cache.__cmap;
  const m = {};
  for (const [handle, title, count, image] of collectionsRaw()) m[handle] = { handle, title, count, image };
  return (cache.__cmap = m);
}

// pages.json is written by `npm run sync:content`. Until then the small sample is used.
export function pagesData() {
  if (cache.__pages) return cache.__pages;
  let p = load("pages.json", null);
  if (!p) p = load("pages.sample.json", { pages: {}, Tx: {}, Pr: {}, Us: {}, by: {} });
  return (cache.__pages = p);
}
const pick = (box, id) => (Array.isArray(box) ? box[id] : box[id]);
export const txt = (id) => { if (!id) return ""; const T = pagesData().Tx; return Array.isArray(T) ? T[id - 1] || "" : T[id] || ""; };
export const pressSet = (id) => pick(pagesData().Pr, id) || [];
export const uspSet = (id) => pick(pagesData().Us, id) || [];

export function pageFor(handle) {
  const raw = pagesData().pages[handle];
  if (!raw) return null;
  const p = { ...raw };
  if (raw.b) p.banner = { img: raw.b[0], title: raw.b[1], sub: txt(raw.b[2]), buttons: raw.b[3] || [], pdf: raw.b[4] || null };
  p.seoText = raw.seo ? txt(raw.seo) : "";
  p.uspTags = raw.usp !== undefined ? uspSet(raw.usp) : [];
  p.pressLogos = raw.press !== undefined ? pressSet(raw.press) : [];
  p.tileRows = (raw.tiles || []).map(([rev, split, tiles]) => ({
    reverse: !!rev, split,
    tiles: tiles.map(([h, p, i, v, b]) => ({ heading: h, text: txt(p), images: i, videos: v, buttons: b })),
  }));
  return p;
}
export const brandOf = (handle) => pagesData().by?.[handle] || "";

// ------------------------------------------------------------------ membership
const SKIP_CATS = { dresses: "Dresses", tops: "Tops", bottoms: "Bottoms", outerwear: "Outerwear", "co-ords": "Co-ords", jumpsuits: "Jumpsuits", swimwear: "Swimwear", coverups: "Coverups", scarves: "Scarves" };

function byHandleIndex() {
  if (cache.__byh) return cache.__byh;
  const m = new Map(); index().forEach((p) => m.set(p.h, p));
  return (cache.__byh = m);
}

// Products of a collection in live order. Uses data/membership.json (from the live site) when present,
// otherwise falls back to rules derived from the product export.
export function collectionProducts(handle) {
  const mem = load("membership.json", null);
  if (mem && mem.c[handle]) {
    const by = byHandleIndex();
    return mem.c[handle].map((i) => by.get(mem.handles[i])).filter(Boolean);
  }
  const all = index();
  if (SKIP_CATS[handle]) return all.filter((p) => p.c.includes(SKIP_CATS[handle]));
  if (handle === "all" || handle === "resortwear" || handle === "everyday_wear" || handle === "occassion_wear") return all;
  const brand = brands().find((b) => b.handle === handle);
  if (brand) return all.filter((p) => p.b === handle);
  return all.filter((p) => p.co.includes(handle));
}

export function productDetail(handle) {
  try { return JSON.parse(fs.readFileSync(path.join(D, "p", handle + ".json"), "utf8")); }
  catch { return null; }
}

// Collection page layout is chosen from what the live site uses for each kind of collection.
export function collectionKind(handle) {
  const c = collectionsMap()[handle];
  if (!c) return null;
  const img = c.image || "";
  if (img.startsWith("Q_Parent_")) return "parent";
  if (img.startsWith("Q_BT2_") && !handle.startsWith("ba")) return "brand";
  if (!img) return "category";
  return "sub";
}

export function siblingCollections(handle, brandName) {
  // "More Collections From <brand>" on product pages
  const by = pagesData().by || {};
  return Object.keys(by).filter((h) => by[h] === brandName);
}
