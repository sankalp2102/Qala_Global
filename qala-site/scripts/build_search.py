#!/usr/bin/env python3
"""Writes public/search-index.json for the browser search box (products + collections)."""
import json, os
R = os.path.join(os.path.dirname(__file__), "..")
idx = json.load(open(os.path.join(R, "data", "index.json")))
cols = json.load(open(os.path.join(R, "data", "collections_raw.json")))
out = {
    "p": [[p["h"], p["t"], p["v"], (p["c"] or [""])[0], p["i"][0] if p["i"] else ""] for p in idx],
    "c": [[c[0], c[1], c[3]] for c in cols if c[3] and not c[3].startswith("Q_Parent_")],
}
os.makedirs(os.path.join(R, "public"), exist_ok=True)
json.dump(out, open(os.path.join(R, "public", "search-index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("search index KB", os.path.getsize(os.path.join(R, "public", "search-index.json")) // 1024)
