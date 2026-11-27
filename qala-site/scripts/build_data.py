#!/usr/bin/env python3
"""Merge the Shopify + Matrixify CSV exports into clean JSON for the static site.

Inputs (read only):  the 4 CSVs that matter
  shopify_data_1.csv, shopify_data_2.csv  -> full catalogue, variants, images, status
  Products-pricing (25 brand / next 25)   -> variant price metafields (ddp, rrp, bulk...) + collection refs

Outputs (data/):
  products.json      live products only (active + published)
  brands.json        one entry per brand
  categories.json    category counts
  image_manifest.txt every image URL the live site needs (one per line)
"""
import csv, json, re, sys, collections, os

csv.field_size_limit(10**9)

SRC = sys.argv[1]            # folder with the Shopify exports
PRICE = sys.argv[2:]         # pricing csv paths
OUT = os.path.join(os.path.dirname(__file__), "..", "data")
os.makedirs(OUT, exist_ok=True)


def rows(path):
    with open(path, newline="", encoding="utf-8-sig", errors="replace") as fh:
        yield from csv.DictReader(fh)


def col(r, startswith):
    """Shopify exports name metafield columns 'Label (product.metafields.x.y)'."""
    for k in r:
        if k.startswith(startswith) or startswith in k:
            return r[k]
    return ""


def fix_text(s):
    return (s or "").replace("Ð", "–").replace("Ð", "–").strip()


def money(v):
    if not v:
        return None
    try:
        return float(json.loads(v)["amount"])
    except Exception:
        try:
            return float(v)
        except Exception:
            return None


def num(v):
    try:
        return float(v)
    except Exception:
        return None


def split_list(v):
    if not v:
        return []
    v = v.strip()
    if v.startswith("["):
        try:
            return [str(x).strip() for x in json.loads(v) if str(x).strip()]
        except Exception:
            pass
    return [x.strip() for x in v.split(",") if x.strip()]


# ---------------------------------------------------------------- shopify base
base = {}          # handle -> product dict
order = []
for fn in ("ccdc950a-Qala-_all_products_catalogue_brands_-_shopify_data_1.csv",
           "8b0f8443-Qala-_all_products_catalogue_brands_-_shopify_data_2.csv"):
    for r in rows(os.path.join(SRC, fn)):
        h = r["Handle"]
        if r["Title"]:
            order.append(h)
            base[h] = {
                "handle": h,
                "title": fix_text(r["Title"]),
                "bodyHtml": r["Body (HTML)"],
                "vendor": r["Vendor"].strip(),
                "type": r["Type"].strip(),
                "tags": [fix_text(t) for t in r["Tags"].split(",") if t.strip()],
                "status": r["Status"].lower(),
                "published": r["Published"] == "TRUE",
                "options": [],
                "variants": [],
                "images": {},
                "_m": {
                    "qalaCategory": col(r, "Qala Category"),
                    "gender": col(r, "Gender ("),
                    "occasion": col(r, "Occasion ("),
                    "occasionFilters": col(r, "Occasion Filters"),
                    "craftL1": col(r, "Craft Filters L1"),
                    "craftL2": col(r, "Craft Filters L2"),
                    "fabricFilters": col(r, "Fabric Filters"),
                    "fabricType": col(r, "Fabric Type"),
                    "material": col(r, "Material ("),
                    "careGuide": col(r, "Care guide"),
                    "story": col(r, "Product Story"),
                    "shippingSample": col(r, "Shipping_Sample"),
                    "shippingBulk": col(r, "Shipping_Bulk"),
                    "sizeChartNote": col(r, "Size Chart Note"),
                    "specialNote": col(r, "Special note"),
                    "gst": col(r, "GST ("),
                    "bulkMargin": col(r, "Bulk Margin"),
                    "forwardingCost": col(r, "Forwading Cost"),
                    "retailMarkup": col(r, "Retail Markup Factor"),
                    "disc5_24": col(r, "Bulk discount(5-24"),
                    "disc25_49": col(r, "Bulk Discount(25-49"),
                    "disc50_99": col(r, "Bulk Discount(50-99"),
                    "disc100": col(r, "Bulk discount(100+"),
                    "sampleDiscount": col(r, "Sample discount"),
                },
                "_opt_names": [r["Option1 Name"], r["Option2 Name"], r["Option3 Name"]],
            }
        p = base.get(h)
        if not p:
            continue
        if r["Option1 Value"]:
            p["variants"].append({
                "sku": r["Variant SKU"],
                "options": [x for x in (r["Option1 Value"], r["Option2 Value"], r["Option3 Value"]) if x],
                "price": num(r["Variant Price"]),
                "compareAt": num(r["Variant Compare At Price"]),
                "image": r["Variant Image"] or None,
                "grams": num(r["Variant Grams"]),
            })
        if r["Image Src"]:
            pos = int(num(r["Image Position"]) or 999)
            p["images"].setdefault(r["Image Src"], {"src": r["Image Src"], "pos": pos, "alt": r["Image Alt Text"]})

# ----------------------------------------------------------- pricing (matrixify)
price_by_sku = {}
price_by_key = {}
extra = {}   # handle -> product-level extras only in the pricing files
for path in PRICE:
    for r in rows(path):
        h = r["Handle"]
        if r.get("Top Row"):
            extra[h] = {
                "collections": [c for c in (
                    col(r, "Metafield: custom.collection_assigned_1"),
                    col(r, "Metafield: custom.collection_assigned_2"),
                    col(r, "Metafield: custom.collection_assigned_3")) if c],
                "sizeChart": col(r, "Metafield: custom.size_chart [file_reference]") or col(r, "Metafield: _custom.size_chart_"),
                "craft": split_list(col(r, "Metafield: custom.craft [")),
                "socioTags": split_list(col(r, "Metafield: custom.socio_environmetal_tags")),
            }
        if not r.get("Variant ID") and not r.get("Variant SKU"):
            continue
        rec = {
            "sample": money(r["Variant Metafield: custom.sample_price [money]"]),
            "mrp": money(r["Variant Metafield: custom.mrp_ [money]"]),
            "ddp": money(r["Variant Metafield: custom.ddp [money]"]),
            "rrp": money(r["Variant Metafield: custom.rrp [money]"]),
            "bulk5_24": money(r["Variant Metafield: custom.bulk_price_5_24_pcs_ [money]"]),
            "bulk25_49": money(r["Variant Metafield: custom.bulk_price_25_49_pcs_ [money]"]),
            "bulk50_99": money(r["Variant Metafield: custom.bulk_price_50_99_ [money]"]),
            "bulk100": money(r["Variant Metafield: custom.bulk_price_100_pcs_ [money]"]),
        }
        if r["Variant SKU"]:
            price_by_sku[(h, r["Variant SKU"])] = rec
        price_by_key[(h, r["Option1 Value"], r["Option2 Value"], r["Option3 Value"])] = rec

# ------------------------------------------------------------------- normalise
CAT_FIX = {"top": "Tops", "outerwaer": "Outerwear", "outfit sets": "Co-ords"}
vendor_votes = collections.defaultdict(collections.Counter)
for p in base.values():
    vendor_votes[p["vendor"].lower()][p["vendor"]] += 1
vendor_canon = {k: v.most_common(1)[0][0] for k, v in vendor_votes.items()}

SIZE_NAMES = {"size", "top size", "size(bottom)", "bottom size"}


def norm_opt(n):
    n = (n or "").strip()
    return "Size" if n.lower() in SIZE_NAMES else n


live = []
issues = collections.Counter()
for h in order:
    p = base[h]
    if not (p["status"] == "active" and p["published"]):
        continue
    m = p.pop("_m")
    names = [norm_opt(n) for n in p.pop("_opt_names") if n]
    p["options"] = names
    p["vendor"] = vendor_canon[p["vendor"].lower()]

    cats = [CAT_FIX.get(c.lower(), c) for c in split_list(m["qalaCategory"])]
    if not cats:
        issues["no qala_category"] += 1
        cats = [p["type"]] if p["type"] else []
    p["categories"] = cats
    p["gender"] = m["gender"]
    p["occasion"] = split_list(m["occasion"])
    p["filters"] = {
        "occasion": split_list(m["occasionFilters"]),
        "craft": [x for x in (m["craftL1"], m["craftL2"]) if x],
        "fabric": split_list(m["fabricFilters"]),
    }
    p["details"] = {
        "material": m["material"], "fabricType": m["fabricType"], "care": m["careGuide"],
        "story": m["story"], "shippingSample": m["shippingSample"], "shippingBulk": m["shippingBulk"],
        "sizeChartNote": m["sizeChartNote"], "specialNote": m["specialNote"],
    }
    p["commercial"] = {
        "gst": num(m["gst"]), "minOrderQty": 5,
        "bulkDiscounts": {"5-24": num(m["disc5_24"]), "25-49": num(m["disc25_49"]),
                          "50-99": num(m["disc50_99"]), "100+": num(m["disc100"])},
        "sampleDiscount": num(m["sampleDiscount"]),
    }
    e = extra.get(h, {})
    p["collections"] = e.get("collections", [])
    p["sizeChart"] = e.get("sizeChart") or None
    p["craft"] = e.get("craft", [])
    p["socioTags"] = e.get("socioTags", [])

    for v in p["variants"]:
        rec = price_by_sku.get((h, v["sku"])) if v["sku"] else None
        if not rec:
            o = v["options"] + ["", "", ""]
            rec = price_by_key.get((h, o[0], o[1], o[2]))
        if rec:
            v.update({k: val for k, val in rec.items() if val is not None})
        else:
            issues["variant without pricing metafields"] += 1
    if not any("ddp" in v for v in p["variants"]):
        issues["product without landed price"] += 1
    p["images"] = [{"src": i["src"], "alt": i["alt"]} for i in sorted(p["images"].values(), key=lambda x: x["pos"])]
    if not p["images"]:
        issues["product without images"] += 1
    live.append(p)

# ---------------------------------------------------------------------- brands
brands = {}
for p in live:
    b = brands.setdefault(p["vendor"], {"name": p["vendor"], "count": 0, "collectionHandles": collections.Counter(),
                                          "subCollections": collections.Counter()})
    b["count"] += 1
    if p["collections"]:
        b["collectionHandles"][p["collections"][0]] += 1
        for c in p["collections"][1:]:
            b["subCollections"][c] += 1
out_brands = []
for name, b in sorted(brands.items(), key=lambda kv: -kv[1]["count"]):
    handle = b["collectionHandles"].most_common(1)[0][0] if b["collectionHandles"] else re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    out_brands.append({"name": name, "handle": handle, "count": b["count"],
                       "subCollections": [k for k, _ in b["subCollections"].most_common()]})
# Real brand-collection handles come from the live /collections.json (data/collections_raw.json,
# written by scripts/scrape_live.mjs). Brand collections are the ones whose image starts with Q_BT2_.
_cr = os.path.join(OUT, "collections_raw.json")
if os.path.exists(_cr):
    _norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
    _bt = {_norm(c[1]): c[0] for c in json.load(open(_cr)) if c[3].startswith("Q_BT2_") and not c[0].startswith("ba")}
    _alias = {"dayage": "day_-_age", "rafud": "rafud"}
    for b in out_brands:
        b["handle"] = _bt.get(_norm(b["name"])) or _bt.get(_alias.get(_norm(b["name"]), "")) or b["handle"]
for p in live:
    p["brandHandle"] = next(b["handle"] for b in out_brands if b["name"] == p["vendor"])

cats = collections.Counter(c for p in live for c in p["categories"])

with open(os.path.join(OUT, "products.json"), "w") as f:
    json.dump(live, f, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(OUT, "brands.json"), "w") as f:
    json.dump(out_brands, f, ensure_ascii=False, indent=1)
with open(os.path.join(OUT, "categories.json"), "w") as f:
    json.dump(dict(cats.most_common()), f, ensure_ascii=False, indent=1)
urls = {i["src"] for p in live for i in p["images"]} | {v["image"] for p in live for v in p["variants"] if v["image"]}
sizecharts = {p["sizeChart"] for p in live if p["sizeChart"]}
with open(os.path.join(OUT, "image_manifest.txt"), "w") as f:
    f.write("\n".join(sorted(urls)))
with open(os.path.join(OUT, "sizechart_manifest.txt"), "w") as f:
    f.write("\n".join("https://cdn.shopify.com/s/files/1/0590/0340/4367/files/" + s for s in sorted(sizecharts)))

print("live products", len(live))
print("brands", len(out_brands))
print("categories", dict(cats.most_common(12)))
print("images", len(urls), "size charts", len(sizecharts))
print("issues", dict(issues))
