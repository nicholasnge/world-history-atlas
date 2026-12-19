# Gazetteer schema

Purpose: in the app, every place name that appears in ANY text (chapter texts, summaries, event texts, people texts, deep-dive sections/facts/legacy, layer texts, stop names) becomes hoverable and shows its location on the map. Coordinates are `lon, lat` (longitude first).

File: `data/gazetteer-part-<key>.json` — one JSON array:
```json
[
  {"name": "Constantinople", "aliases": ["Byzantium"], "lon": 28.98, "lat": 41.01, "kind": "city"},
  {"name": "Anatolia", "aliases": ["Asia Minor"], "lon": 32.5, "lat": 39.0, "kind": "region", "r": 450},
  {"name": "Nile", "aliases": ["Nile River", "Nile valley"], "lon": 31.2, "lat": 26.0, "kind": "river", "r": 900}
]
```
- `name` and every alias must be the EXACT surface form as written in the texts (case-sensitive), because the app matches them literally on word boundaries. Include common variants actually present in the text ("Nile valley", "the Levant" -> use "Levant").
- kinds: city, site (archaeological site, battlefield, monument), region, country (modern or historical country/land name used as a place, e.g. "Egypt", "Gaul", "Persia" when used geographically), river, lake, sea (seas, gulfs, straits, oceans), mountain (ranges, passes, peaks), island, desert.
- `r` = approximate radius in km for region/country/river/sea/mountain/desert/large island (how big a circle to draw); omit for points.
- For a river give a point near its middle course and r covering its length/2; for a sea its centre.
- Do NOT include: people, peoples/ethnonyms/adjectives ("Roman", "Mongols", "Persian"), polity names that are only political ("Roman Empire", "Han dynasty"), religions, generic words ("the West", "the East", "the North"), or extremely ambiguous words that are usually not places in context ("Victoria", "Washington" when meaning the person — include only if mostly used as a place in these texts).
- Ambiguous names (Georgia, Granada, Alexandria, Carthage...): give the sense most used in these texts.
- Accuracy matters: coordinates within ~10 km for cities/sites, sensible centres for regions.
