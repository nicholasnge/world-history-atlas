"""Validate era JSON files against SCHEMA.md.  Usage: python validate.py data/era-*.json"""
import json, sys

REGIONS = {"europe", "mena", "africa", "south-asia", "east-asia", "se-asia", "central-asia", "americas", "oceania"}
KINDS = {"empire", "kingdom", "republic", "city-states", "confederation", "civilization", "culture",
         "caliphate", "sultanate", "colonial", "nation", "bloc"}
CATS = {"war", "politics", "religion", "science", "culture", "exploration", "economy", "disaster", "migration"}


def segs_intersect(a, b, c, d):
    def o(p, q, r):
        v = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        return (v > 1e-12) - (v < -1e-12)
    return o(a, b, c) * o(a, b, d) < 0 and o(c, d, a) * o(c, d, b) < 0


def self_intersects(ring):
    n = len(ring)
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        for j in range(i + 2, n):
            if i == 0 and j == n - 1:
                continue
            if segs_intersect(a, b, ring[j], ring[(j + 1) % n]):
                return True
    return False


def check(path, seen):
    errs, warns = [], []
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    for k in ("chapters", "polities", "events", "people"):
        if not isinstance(d.get(k), list):
            errs.append(f"missing list '{k}'")
    ch = sorted(d.get("chapters", []), key=lambda c: c["start"])
    for a, b in zip(ch, ch[1:]):
        if a["end"] != b["start"]:
            warns.append(f"chapter gap/overlap {a['title']} -> {b['title']}")
    for p in d.get("polities", []):
        pid = p.get("id", "?")
        if pid in seen:
            errs.append(f"duplicate id {pid} (also in {seen[pid]})")
        seen[pid] = path
        for k in ("name", "start", "end", "region", "kind", "summary", "shapes"):
            if k not in p:
                errs.append(f"{pid}: missing {k}")
        if p.get("region") not in REGIONS:
            errs.append(f"{pid}: bad region {p.get('region')}")
        if p.get("kind") not in KINDS:
            errs.append(f"{pid}: bad kind {p.get('kind')}")
        if p.get("start", 0) >= p.get("end", 0):
            errs.append(f"{pid}: start >= end")
        shapes = p.get("shapes", [])
        if not shapes:
            errs.append(f"{pid}: no shapes")
            continue
        if shapes[0]["year"] != p.get("start"):
            warns.append(f"{pid}: first shape year {shapes[0]['year']} != start {p.get('start')}")
        ys = [s["year"] for s in shapes]
        if ys != sorted(ys):
            errs.append(f"{pid}: shapes not sorted")
        for s in shapes:
            if not (p["start"] <= s["year"] < p["end"]):
                errs.append(f"{pid}: shape year {s['year']} outside life")
            for ring in s.get("rings", []):
                if len(ring) < 3:
                    errs.append(f"{pid}@{s['year']}: ring < 3 pts")
                    continue
                for pt in ring:
                    if len(pt) != 2 or not (-180 <= pt[0] <= 180 and -90 <= pt[1] <= 90):
                        errs.append(f"{pid}@{s['year']}: bad point {pt}")
                        break
                if self_intersects(ring):
                    warns.append(f"{pid}@{s['year']}: self-intersecting ring")
    for e in d.get("events", []):
        eid = e.get("id", "?")
        if ("e:" + eid) in seen:
            errs.append(f"duplicate event id {eid}")
        seen["e:" + eid] = path
        for k in ("year", "title", "lon", "lat", "category", "text"):
            if k not in e:
                errs.append(f"event {eid}: missing {k}")
        if e.get("category") not in CATS:
            errs.append(f"event {eid}: bad category {e.get('category')}")
        if not (-180 <= e.get("lon", 999) <= 180 and -90 <= e.get("lat", 999) <= 90):
            errs.append(f"event {eid}: bad lon/lat (lon first!)")
    for q in d.get("people", []):
        for k in ("id", "name", "born", "died", "lon", "lat", "role", "text"):
            if k not in q:
                errs.append(f"person {q.get('id')}: missing {k}")
    n = {k: len(d.get(k, [])) for k in ("chapters", "polities", "events", "people")}
    return errs, warns, n


if __name__ == "__main__":
    seen, bad = {}, 0
    for path in sys.argv[1:]:
        errs, warns, n = check(path, seen)
        print(f"== {path}: {n}  errors={len(errs)} warnings={len(warns)}")
        for e in errs:
            print("  ERROR", e)
        for w in warns[:40]:
            print("  warn ", w)
        bad += len(errs)
    sys.exit(1 if bad else 0)
