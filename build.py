"""Build the website into docs/ (served by GitHub Pages): page + compact data.
- merges data/gazetteer-part-*.json into gazetteer.json (first entry per name wins)
- merges data/today-part-*.json (present-day country profiles) into today.json
- rounds coordinates to 0.01 deg (~1 km) and minifies JSON
"""
import glob, hashlib, json, os, shutil
ROOT = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ROOT, "docs")
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, "data"))
for f in ("index.html", "app.js"):
    shutil.copy(os.path.join(ROOT, f), OUT)
open(os.path.join(OUT, ".nojekyll"), "w").close()
# stamp the script URL with its content hash, so browsers never pair a new page with a cached old script
ver = hashlib.sha1(open(os.path.join(ROOT, "app.js"), "rb").read()).hexdigest()[:8]
page = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
assert page.count('src="app.js"') == 1
with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f: f.write(page.replace('src="app.js"', f'src="app.js?v={ver}"'))

def rnd(x):
    if isinstance(x, float): return round(x, 2)
    if isinstance(x, list): return [rnd(v) for v in x]
    if isinstance(x, dict): return {k: rnd(v) for k, v in x.items()}
    return x

def dump(d, name):
    out = os.path.join(OUT, "data", name)
    with open(out, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
    return os.path.getsize(out)

tot, gaz, seen, today = 0, [], set(), {}
for p in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))):
    n = os.path.basename(p)
    if ".part-" in n: continue
    if n.startswith("gazetteer-part-"):
        for g in json.load(open(p, encoding="utf-8")):
            if g.get("name") and g["name"] not in seen:
                seen.add(g["name"]); gaz.append({k: v for k, v in g.items() if k in ("name", "aliases", "lon", "lat", "kind", "r")})
        continue
    if n.startswith("today-part-"):
        for c in json.load(open(p, encoding="utf-8")):
            if c.get("id") and c["id"] not in today: today[c["id"]] = c
        continue
    if n in ("gazetteer.json", "today.json", "countries-110m.json"): continue
    with open(p, encoding="utf-8") as f: d = json.load(f)
    tot += dump(d if n.startswith(("land-", "countries-")) else rnd(d), n)
if gaz: tot += dump(rnd(gaz), "gazetteer.json")
if today: tot += dump(rnd(list(today.values())), "today.json")
print(f"docs/ built: data {tot/1e6:.1f} MB, gazetteer {len(gaz)} places, {len(today)} country profiles")
