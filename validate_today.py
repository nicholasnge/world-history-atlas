"""Check present-day profiles (data/today-part-*.json) against SCHEMA-TODAY.md and the fetched stats.
Run: python validate_today.py
"""
import glob, json, os

ROOT = os.path.dirname(os.path.abspath(__file__))
stats = json.load(open(os.path.join(ROOT, "data", "today-stats.json"), encoding="utf-8"))
REQ = ["id", "name", "status", "capital", "line", "industries", "notes"]
seen, problems = {}, []
for f in sorted(glob.glob(os.path.join(ROOT, "data", "today-part-*.json"))):
    for p in json.load(open(f, encoding="utf-8")):
        tag = f"{os.path.basename(f)}:{p.get('id')}:{p.get('name')}"
        for k in REQ:
            if not p.get(k): problems.append(f"{tag} missing {k}")
        if p.get("id") in seen: problems.append(f"{tag} duplicate of {seen[p['id']]}")
        seen[p.get("id")] = tag
        if p.get("id") not in stats: problems.append(f"{tag} id not in today-stats.json")
        if p.get("status") not in ("sovereign", "territory", "disputed"): problems.append(f"{tag} bad status {p.get('status')}")
        if len(p.get("line", "").split()) > 32: problems.append(f"{tag} line too long")
        cap = p.get("capital") or {}
        if not (-180 <= cap.get("lon", 999) <= 180 and -90 <= cap.get("lat", 999) <= 90): problems.append(f"{tag} bad capital coords")
        for s in (p.get("deep") or {}).get("sections", []):
            if not s.get("title") or not s.get("text"): problems.append(f"{tag} empty deep section")
missing = [k for k in stats if k != "world" and k not in seen]
print(f"{len(seen)} profiles; {len(problems)} problems; stats entries without a profile: {len(missing)} {missing}")
for x in problems: print(" -", x)
