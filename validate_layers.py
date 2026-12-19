"""Validate layer-*.json and deep-*.json files.  Usage: python validate_layers.py data/layer-trade.json ..."""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from validate import self_intersects, CATS


def ok_pt(p):
    return isinstance(p, list) and len(p) == 2 and -180 <= p[0] <= 180 and -90 <= p[1] <= 90


def check_deep(tag, d, errs):
    if not isinstance(d, dict) or not isinstance(d.get("sections"), list) or not d["sections"]:
        errs.append(f"{tag}: deep missing sections")
        return
    for s in d["sections"]:
        if not s.get("title") or not s.get("text"):
            errs.append(f"{tag}: deep section missing title/text")
    for f in d.get("facts", []):
        if not (isinstance(f, list) and len(f) == 2):
            errs.append(f"{tag}: bad fact {f}")


def check_layer(d, errs, warns):
    ids = set()
    for it in d.get("items", []):
        tag = it.get("id", "?")
        if tag in ids:
            errs.append(f"duplicate id {tag}")
        ids.add(tag)
        k = it.get("kind")
        if it.get("tier") not in (1, 2, 3):
            errs.append(f"{tag}: tier must be 1/2/3")
        if it.get("tier") in (1, 2) and "deep" not in it:
            warns.append(f"{tag}: tier {it.get('tier')} without deep")
        if "deep" in it:
            check_deep(tag, it["deep"], errs)
        if k == "route":
            if not (it.get("start", 0) < it.get("end", 0)):
                errs.append(f"{tag}: start >= end")
            for pth in it.get("paths", []):
                if len(pth) < 2 or not all(ok_pt(p) for p in pth):
                    errs.append(f"{tag}: bad path")
        elif k == "area":
            for s in it.get("shapes", []):
                for r in s.get("rings", []):
                    if len(r) < 3 or not all(ok_pt(p) for p in r):
                        errs.append(f"{tag}@{s.get('year')}: bad ring")
                    elif self_intersects(r):
                        warns.append(f"{tag}@{s.get('year')}: self-intersecting ring")
        elif k == "city":
            pop = it.get("pop", [])
            if len(pop) < 2 or [p[0] for p in pop] != sorted(p[0] for p in pop):
                errs.append(f"{tag}: pop must be >=2 sorted samples")
            if not ok_pt([it.get("lon", 999), it.get("lat", 999)]):
                errs.append(f"{tag}: bad lon/lat")
        else:
            errs.append(f"{tag}: bad kind {k}")


def check_deepfile(d, era, errs, warns):
    with open(era, encoding="utf-8") as f:
        base = json.load(f)
    for key in ("polities", "events", "people"):
        ids = {x["id"] for x in base.get(key, [])}
        got = d.get(key, {})
        missing = ids - set(got)
        if missing:
            warns.append(f"{key}: {len(missing)} ids without tier, e.g. {sorted(missing)[:5]}")
        for i, v in got.items():
            if i not in ids:
                errs.append(f"{key}: unknown id {i}")
            if v.get("tier") not in (1, 2, 3):
                errs.append(f"{key}/{i}: bad tier")
            if "deep" in v:
                check_deep(f"{key}/{i}", v["deep"], errs)
    for e in d.get("extra_events", []):
        for k in ("id", "year", "title", "lon", "lat", "category", "text", "tier"):
            if k not in e:
                errs.append(f"extra event {e.get('id')}: missing {k}")
        if e.get("category") not in CATS:
            errs.append(f"extra event {e.get('id')}: bad category")


if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        errs, warns = [], []
        with open(p, encoding="utf-8") as f:
            d = json.load(f)
        name = os.path.basename(p)
        if name.startswith("deep-"):
            check_deepfile(d, os.path.join(os.path.dirname(p), "era-" + name[5:]), errs, warns)
        else:
            check_layer(d, errs, warns)
        print(f"== {p}: errors={len(errs)} warnings={len(warns)}")
        for e in errs[:60]:
            print("  ERROR", e)
        for w in warns[:30]:
            print("  warn ", w)
        bad += len(errs)
    sys.exit(1 if bad else 0)
