"""Builds website/js/data.js from the scraped catalogue CSV.

Run from the "Sapphire Enterprise Work" folder:
    python3 website/tools/build-data.py
"""
import csv, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV = os.path.join(ROOT, "..", "skyengi-site", "skyengi-product-catalogue.csv")
IMG = os.path.join(ROOT, "img", "products")

FAMILIES = [
    # slug, name, csv category, folder, blurb
    ("panel-hinges", "Panel Hinges", "PanelHinges", "PanelHinges", "Concealed, capsule, lift-off and heavy-duty hinges in MS and SS."),
    ("panel-locks", "Panel Locks", "PanelLocks", "PanelLocks", "Cam, key, triangle and handle locks for enclosure doors."),
    ("turned-parts", "Turned Parts", "TurningParts", "TurningParts", "Bushes, studs, nozzles and rivets turned to your drawing."),
    ("three-point-locks", "Three Point Locks", "ThreePointLocks", "ThreePointLocks", "Swing handle locks with round and flat rod systems."),
    ("panel-knobs", "Panel Knobs", "PanelKnobs", "PanelKnobs", "Bakelite star, wing and round knobs in male and female threads."),
    ("busbar-sleeves", "Busbar Sleeves", "OtherAccessories / Busbar Sleeves", "OtherAccessories/BusbarSleeves", "Polymer heat-shrink sleeves from 35mm to 230mm."),
    ("busbar-supports", "Busbar Supports", "BusbarSupports", "BusbarSupports", "DMC insulators: conical, drum, hexagonal and L-type."),
    ("panel-keys", "Panel Keys", "PanelKeys", "PanelKeys", "Triangle, square, double-bit and multi-purpose panel keys."),
    ("eye-bolts-grommets", "Eye Bolts & Grommets", ("OtherAccessories / Eye Bolts", "OtherAccessories / Rubber Grommet"), None, "Lifting eye bolts and rubber cable grommets."),
]

def clean(v):
    v = (v or "").strip().strip(",").strip()
    v = re.sub(r"\s+", " ", v)
    if v == "-":
        return ""
    fixes = {"Mlid": "Mild", "Thik": "Thick", "Powerer": "Powder", "Send Blasting": "Sand Blasting",
             "AL 7035 /": "RAL 7035 /", "Hanndle": "Handle", "Aluminum": "Aluminium", "Squre": "Square"}
    for a, b in fixes.items():
        v = v.replace(a, b)
    # Drop scraper notes left in the source CSV, e.g. "(no real specs on site; ...)".
    v = re.sub(r"\s*\(no real specs[^)]*\)", "", v)
    return v

def find_image(row, folder):
    url = row["Image URL"]
    cands = []
    if url:
        rel = url.split("/img/Products/", 1)[1]
        cands += [rel, rel.replace("Thumbs/", "Images/", 1), rel.replace("Images/", "Thumbs/", 1)]
    if folder:
        cands += [f"Images/{folder}/{row['PartNo']}.jpg", f"Thumbs/{folder}/{row['PartNo']}.jpg"]
    for c in cands:
        if os.path.exists(os.path.join(IMG, c)):
            return "img/products/" + c
    return None

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

VARIANTS = os.path.join(IMG, "variants")
PHOTO = re.compile(r"\.(jpe?g|png|webp)$", re.I)


def extra_photos(part, folder, all_parts):
    """Other angles in the same folder, e.g. SEH-12-1.jpg, SEH-11-SS.jpg (skipping ones that are their own product)."""
    d = os.path.join(IMG, "Images", folder or "")
    if not folder or not os.path.isdir(d):
        return []
    out = []
    for f in sorted(os.listdir(d)):
        stem = PHOTO.sub("", f)
        if PHOTO.search(f) and stem.upper().startswith(part.upper() + "-") and stem.upper() not in all_parts:
            out.append(f"img/products/Images/{folder}/{f}")
    return out


def size_photos(part):
    """Per-size photos: img/products/variants/<PART>/<size>.jpg, e.g. variants/SEL-11/35mm.jpg."""
    d = os.path.join(VARIANTS, part)
    if not os.path.isdir(d):
        return {}
    return {slug(PHOTO.sub("", f)): f"img/products/variants/{part}/{f}" for f in sorted(os.listdir(d)) if PHOTO.search(f)}

rows = list(csv.DictReader(open(CSV, encoding="utf-8-sig")))
ALL_PARTS = {clean(r["PartNo"]).upper() for r in rows}
families, products = [], []
for fslug, fname, cat, folder, blurb in FAMILIES:
    cats = cat if isinstance(cat, tuple) else (cat,)
    items = [r for r in rows if r["Category"] in cats]
    for r in items:
        sub_folder = folder or ("OtherAccessories/EyeBolts" if "Eye" in r["Category"] else "OtherAccessories/RubberGrommet")
        img = find_image(r, sub_folder)
        if not img and fslug == "busbar-sleeves":
            img = "img/products/Thumbs/OtherAccessories/BusbarSleeves/SEOBS-1.jpg"
        if not img and fslug == "eye-bolts-grommets":
            img = "img/products/Thumbs/" + sub_folder + ("/SEOEB-1.jpg" if "Eye" in sub_folder else "/SEORG-1.jpg")
        part = clean(r["PartNo"])
        products.append({
            "id": slug(part),
            "part": part.replace("SEOBS size ", "SEOBS-").replace("mm", "") if part.startswith("SEOBS") else part,
            "name": clean(r["Description"]),
            "family": fslug,
            "material": clean(r["Material"]),
            "size": clean(r["Size"]),
            "height": clean(r["Height"]),
            "cutout": clean(r["Cut-Out Size"]),
            "finish": clean(r["Finish"]),
            "busbar": clean(r["Busbar Sizes"]),
            "img": img,
            "gallery": extra_photos(part, folder, ALL_PARTS),
            "sizeImgs": size_photos(part),
        })
    cover = next((p["img"] for p in products if p["family"] == fslug and p["img"]), None)
    families.append({"slug": fslug, "name": fname, "blurb": blurb, "count": len(items), "cover": cover})

assert sum(f["count"] for f in families) == len(rows), "every CSV row must land in a family"
ids = [p["id"] for p in products]
assert len(ids) == len(set(ids)), "product ids must be unique"

out = os.path.join(ROOT, "js", "data.js")
with open(out, "w", encoding="utf-8") as fh:
    fh.write("// Generated by tools/build-data.py from the catalogue CSV. Do not edit by hand.\n")
    fh.write("window.SAPPHIRE_DATA = ")
    json.dump({"families": families, "products": products}, fh, ensure_ascii=False, indent=1)
    fh.write(";\n")
print(f"{len(products)} products, {len(families)} families -> {out}")
print("no image:", [p["part"] for p in products if not p["img"]])
print("extra photos:", sum(len(p["gallery"]) for p in products), "| per-size photos:", sum(len(p["sizeImgs"]) for p in products))
