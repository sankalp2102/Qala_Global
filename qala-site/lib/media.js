// Where images and videos come from.
//
// Right now everything still points at the Shopify CDN so the site works today.
// When the GCP bucket copy is finished, set these in .env.local (or Vercel env vars):
//   NEXT_PUBLIC_MEDIA_BASE=https://storage.googleapis.com/qala-media/qala-global
//   NEXT_PUBLIC_MEDIA_MODE=bucket
// and put the address map (data/media_map.json, made by scripts/make_media_map.py) in place.
import mediaMap from "@/data/media_map.json";

const SHOPIFY = "https://cdn.shopify.com/s/files/1/0590/0340/4367";
const MODE = process.env.NEXT_PUBLIC_MEDIA_MODE || "shopify";
const BASE = process.env.NEXT_PUBLIC_MEDIA_BASE || "https://storage.googleapis.com/qala-media/qala-global";

function bucketPath(kind, name, handle) {
  const hit = mediaMap[name];
  if (hit) return `${BASE}/${hit}`;
  if (kind === "product" && handle) return `${BASE}/products/${handle}/${name}`;
  return `${BASE}/images/${name}`;
}

// kind: "product" | "file" | "collection"
export function media(name, { kind = "file", handle, w } = {}) {
  if (!name) return "";
  if (/^https?:/.test(name)) return name;
  if (MODE === "bucket") return bucketPath(kind, name, handle);
  const dir = kind === "collection" ? "collections" : "files";
  const params = [];
  if (w) params.push(`width=${w}`);
  if (/\.heic$/i.test(name)) params.push("format=jpg");
  return `${SHOPIFY}/${dir}/${encodeURI(name)}${params.length ? "?" + params.join("&") : ""}`;
}

export const product = (name, handle, w) => media(name, { kind: "product", handle, w });
export const file = (name, w) => media(name, { kind: "file", w });
export const coll = (name, w) => media(name, { kind: "collection", w });

// Shopify-hosted videos live under /videos/c/vp/<id>/<filename>, the id is the first part of the file name.
export function video(name) {
  if (!name) return "";
  if (MODE === "bucket") return `${BASE}/videos/${name}`;
  const id = name.split(".")[0];
  return `https://cdn.shopify.com/videos/c/vp/${id}/${name}`;
}
