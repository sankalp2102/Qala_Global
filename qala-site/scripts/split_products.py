#!/usr/bin/env python3
"""Turn the big products.json into what the website actually needs.

  data/index.json      slim list used by listings, brand pages and search (one entry per product)
  data/p/<handle>.json one small file per product (product page)

Only fields the live storefront shows to the public are kept. Internal cost/margin/bulk tier
fields never leave products.json.
"""
import json, os, re, sys, shutil
ROOT = os.path.join(os.path.dirname(__file__), "..")
D = os.path.join(ROOT, "data")
P = json.load(open(os.path.join(D, "products.json")))
os.makedirs(os.path.join(D, "p"), exist_ok=True)
shutil.rmtree(os.path.join(D, "p"))
os.makedirs(os.path.join(D, "p"))

def fname(u):
    return re.sub(r"\?.*$", "", u.split("/")[-1])

def clean_html(h):
    h = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", h or "", flags=re.S | re.I)
    h = re.sub(r'\s(style|class|id|data-[a-z-]+)="[^"]*"', "", h)
    h = h.replace("Ð", "–")
    return h.strip()

index = []
variance = 0
for p in P:
    imgs = [fname(i["src"]) for i in p["images"]]
    ddps = sorted({v["ddp"] for v in p["variants"] if v.get("ddp")})
    if len(ddps) > 1:
        variance += 1
    cat = p["categories"][0] if p["categories"] else ""
    entry = {
        "h": p["handle"], "t": p["title"], "v": p["vendor"], "b": p["brandHandle"],
        "c": p["categories"], "g": p["gender"], "i": imgs[:2], "co": p["collections"],
        "f": [x for k in ("occasion", "craft", "fabric") for x in p["filters"][k]],
    }
    index.append(entry)
    d = p["details"]
    detail = {
        "h": p["handle"], "t": p["title"], "v": p["vendor"], "b": p["brandHandle"], "cat": cat,
        "desc": clean_html(p["bodyHtml"]),
        "mat": d["material"], "care": d["care"], "ship": d["shippingBulk"],
        "img": imgs, "alt": [i["alt"] for i in p["images"]],
        "sc": p["sizeChart"], "co": p["collections"],
        "price": (p["variants"][0].get("ddp") if p["variants"] else None) or (ddps[0] if ddps else None),
        "moq": p["commercial"]["minOrderQty"],
    }
    json.dump(detail, open(os.path.join(D, "p", p["handle"] + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(index, open(os.path.join(D, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("products", len(index), "with price variance", variance,
      "index KB", os.path.getsize(os.path.join(D, "index.json")) // 1024)
