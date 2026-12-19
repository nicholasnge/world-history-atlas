"""Build the website into docs/ (served by GitHub Pages): page + compact data.
- merges data/gazetteer-part-*.json into gazetteer.json (first entry per name wins)
- rounds coordinates to 0.01 deg (~1 km) and minifies JSON
"""
import glob, json, os, shutil
ROOT = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ROOT, "docs")
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, "data"))
for f in ("index.html", "app.js"):
    shutil.copy(os.path.join(ROOT, f), OUT)
open(os.path.join(OUT, ".nojekyll"), "w").close()

def rnd(x):
    if isinstance(x, float): return round(x, 2)
    if isinstance(x, list): return [rnd(v) for v in x]
    if isinstance(x, dict): return {k: rnd(v) for k, v in x.items()}
    return x

def dump(d, name):
    out = os.path.join(OUT, "data", name)
    with open(out, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
    return os.path.getsize(out)

tot, gaz, seen = 0, [], set()
for p in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))):
    n = os.path.basename(p)
    if ".part-" in n: continue
    if n.startswith("gazetteer-part-"):
        for g in json.load(open(p, encoding="utf-8")):
            if g.get("name") and g["name"] not in seen:
                seen.add(g["name"]); gaz.append({k: v for k, v in g.items() if k in ("name", "aliases", "lon", "lat", "kind", "r")})
        continue
    if n == "gazetteer.json": continue
    with open(p, encoding="utf-8") as f: d = json.load(f)
    tot += dump(d if n.startswith(("land-", "countries-")) else rnd(d), n)
if gaz: tot += dump(rnd(gaz), "gazetteer.json")
print(f"docs/ built: data {tot/1e6:.1f} MB, gazetteer {len(gaz)} places")
