"""Fetch present-day country statistics into data/today-stats.json.

Numbers come from the World Bank API (most recent non-empty value per country),
with the IMF DataMapper API as a fallback for gaps (e.g. Taiwan, which the World
Bank does not cover). Keyed by Natural Earth feature id (ISO 3166 numeric, or
'n:<name>' for the few features without one) so the app can join on the map.

Run: python fetch_today.py   (needs internet; ~1 minute)
"""
import csv, io, json, os, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
WB = {   # key: World Bank indicator
    "pop": "SP.POP.TOTL",
    "gdp": "NY.GDP.MKTP.CD",
    "gdppc": "NY.GDP.PCAP.CD",
    "gdppc_ppp": "NY.GDP.PCAP.PP.CD",
    "growth": "NY.GDP.MKTP.KD.ZG",
    "popgrowth": "SP.POP.GROW",
    "urban": "SP.URB.TOTL.IN.ZS",
    "life": "SP.DYN.LE00.IN",
    "fertility": "SP.DYN.TFRT.IN",
    "agri": "NV.AGR.TOTL.ZS",
    "industry": "NV.IND.TOTL.ZS",
    "services": "NV.SRV.TOTL.ZS",
    "area": "AG.LND.TOTL.K2",
}
IMF = {  # fallback: key -> (IMF indicator, multiplier to WB units)
    "pop": ("LP", 1e6), "gdp": ("NGDPD", 1e9), "gdppc": ("NGDPDPC", 1),
    "gdppc_ppp": ("PPPPC", 1), "growth": ("NGDP_RPCH", 1),
}
# Natural Earth features without an ISO numeric id
NOID = {"Kosovo": "XKX", "Somaliland": None, "N. Cyprus": None, "Indian Ocean Ter.": None, "Siachen Glacier": None}


MENA = {"DZA", "EGY", "LBY", "MAR", "TUN", "SDN", "ESH", "IRN", "TUR", "CYP"}
CAUCASUS = {"ARM", "AZE", "GEO"}


def atlas_region(r):
    """ISO sub-region -> the atlas's own region keys (used for colours)."""
    a3, sub, reg = r["alpha-3"], r["sub-region"], r["region"]
    if a3 in MENA or sub == "Western Asia" and a3 not in CAUCASUS:
        return "mena"
    if a3 in CAUCASUS or sub == "Central Asia" or a3 == "MNG":
        return "central-asia"
    return {"Africa": "africa", "Europe": "europe", "Americas": "americas", "Oceania": "oceania"}.get(reg) or \
        {"Southern Asia": "south-asia", "Eastern Asia": "east-asia", "South-eastern Asia": "se-asia"}.get(sub, "east-asia")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "atlas-data-fetch"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def main():
    topo = json.load(open(os.path.join(ROOT, "data", "countries-50m.json"), encoding="utf-8"))
    feats = topo["objects"]["countries"]["geometries"]
    rows = list(csv.DictReader(io.StringIO(get(
        "https://raw.githubusercontent.com/lukes/ISO-3166-Countries-with-Regional-Codes/master/all/all.csv"))))
    iso = {r["country-code"]: r["alpha-3"] for r in rows}
    region = {r["alpha-3"]: atlas_region(r) for r in rows}
    region["XKX"] = "europe"

    wb = {}
    for key, ind in WB.items():
        rows = json.loads(get(f"https://api.worldbank.org/v2/country/all/indicator/{ind}?format=json&mrnev=1&per_page=20000"))[1] or []
        for r in rows:
            if r["value"] is not None and r["countryiso3code"]:
                wb.setdefault(r["countryiso3code"], {})[key] = (r["value"], int(r["date"]))
        print(f"WB {key}: {len(rows)} rows")

    imf = {}
    for key, (ind, mult) in IMF.items():
        d = json.loads(get(f"https://www.imf.org/external/datamapper/api/v1/{ind}"))["values"][ind]
        for c, series in d.items():
            yrs = [int(y) for y, v in series.items() if v is not None and int(y) <= 2025]
            if yrs:
                y = max(yrs); imf.setdefault(c, {})[key] = (series[str(y)] * mult, y)
        print(f"IMF {key}: {len(d)} economies")

    out, missing = {}, []
    for g in feats:
        name = g["properties"]["name"]
        fid = g.get("id")
        a3 = iso.get(fid) if fid else NOID.get(name)
        key = fid if fid else "n:" + name
        if not a3:
            continue
        rec, src = {}, set()
        for k in WB:
            if k in wb.get(a3, {}):
                rec[k] = wb[a3][k]; src.add("World Bank")
            elif k in imf.get(a3, {}):
                rec[k] = imf[a3][k]; src.add("IMF")
        if not rec:
            missing.append(name); continue
        e = {"iso3": a3, "region": region.get(a3, "east-asia")}
        for k, (v, y) in rec.items():
            e[k] = round(v, 2) if abs(v) < 1000 else round(v)
            e[k + "_y"] = y
        e["src"] = " + ".join(sorted(src))
        out[key] = e
    if "WLD" in wb:   # world aggregate for the overview
        out["world"] = {"iso3": "WLD", "src": "World Bank", **{k: (round(v, 2) if abs(v) < 1000 else round(v)) for k, (v, y) in wb["WLD"].items()},
                        **{k + "_y": y for k, (v, y) in wb["WLD"].items()}}
    path = os.path.join(ROOT, "data", "today-stats.json")
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(out)} countries written to {path}; no data for: {', '.join(missing)}")


if __name__ == "__main__":
    main()
