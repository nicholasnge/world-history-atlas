"""Merge data/deep-<era>.part-*.json into data/deep-<era>.json.  Usage: python merge_deep.py [era ...]"""
import glob, json, os, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
eras = sys.argv[1:] or sorted({os.path.basename(p)[5:].split(".part")[0] for p in glob.glob(os.path.join(D, "deep-*.part-*.json"))})
for era in eras:
    out = {"chapters": {}, "polities": {}, "events": {}, "people": {}, "extra_events": [], "extra_people": []}
    parts = sorted(glob.glob(os.path.join(D, f"deep-{era}.part-*.json")))
    for p in parts:
        with open(p, encoding="utf-8") as f:
            d = json.load(f)
        for k, v in d.items():
            if isinstance(v, dict):
                out.setdefault(k, {}).update(v)
            elif isinstance(v, list):
                out.setdefault(k, []).extend(v)
    with open(os.path.join(D, f"deep-{era}.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(era, len(parts), "parts ->", {k: len(v) for k, v in out.items()})
