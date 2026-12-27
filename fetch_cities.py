"""Present-day cities for the Today view -> data/today-cities.json.
Natural Earth 10m populated places (public domain): locations only, no population figures.
Row: [name, lon, lat, zoom, capital, country]; zoom = Natural Earth's min_zoom (lower = shown earlier),
country = ISO numeric id as in countries-50m ("" if the city falls in no country there).
"""
import json, os, urllib.request
ROOT = os.path.dirname(os.path.abspath(__file__))
URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson"
MAXZOOM = 5.6      # major cities only; capitals are always kept
RENAME = {"Nur-Sultan": "Astana", "Bogota": "Bogotá"}

stats = json.load(open(os.path.join(ROOT, "data", "today-stats.json"), encoding="utf-8"))
key = {v["iso3"]: k for k, v in stats.items() if k != "world"}
key.update({"KOS": "n:Kosovo", "SDS": "728", "PSX": "275", "TWN": "158"})
feats = json.loads(urllib.request.urlopen(URL, timeout=120).read())["features"]
out, miss = [], set()
for f in feats:
    p = f["properties"]
    cap = p["featurecla"] == "Admin-0 capital"
    if p["min_zoom"] > MAXZOOM and not cap: continue
    c = key.get(p["adm0_a3"]) or key.get(p["sov_a3"], "")
    if not c: miss.add(p["adm0name"])
    lon, lat = f["geometry"]["coordinates"][:2]
    name = " ".join(p["name"].split())
    out.append([RENAME.get(name, name), round(lon, 2), round(lat, 2), p["min_zoom"], int(cap), c, p["pop_max"]])
out.sort(key=lambda r: (r[3], -r[6]))   # size only breaks ties in the order; it is not kept
out = [r[:6] for r in out]
with open(os.path.join(ROOT, "data", "today-cities.json"), "w", encoding="utf-8") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in out) + "\n]\n")
print(len(out), "cities; no country id for:", ", ".join(sorted(miss)))
