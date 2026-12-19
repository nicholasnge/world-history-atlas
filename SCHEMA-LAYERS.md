# World History Atlas — layer & deep-dive schemas

Read SCHEMA.md first for conventions: years are integers (negative = BCE, no year 0),
coordinates are `[lon, lat]` (longitude FIRST), clamp lon to -179.9..179.9.

## Common "deep" object (long-form detail, shown only when the user asks to go deeper)
```json
"deep": {
  "sections": [ { "title": "Rise", "text": "120–250 words of plain prose." }, ... ],   // 3–6 sections
  "facts": [ ["Peak population", "about 60 million (c. 150 CE)"], ["Capital", "Rome"], ... ],  // 3–8 short label/value pairs
  "legacy": "60–120 words: why it still matters today.",
  "read": ["SPQR — Mary Beard"]     // optional; ONLY real, well-known books you are certain exist. Empty list if unsure.
}
```
Plain prose, no markdown, factual, scholarly consensus, flag uncertainty with "about"/"c.".

## Layer files: data/layer-<key>.json
```json
{ "layer": "trade", "name": "Trade routes", "items": [ ... ] }
```
Item kinds:

### route (trade routes, voyages, migrations, campaigns)
```json
{
  "id": "silk-road", "name": "Silk Road", "kind": "route",
  "start": -130, "end": 1450,
  "animate": false,          // true for a journey (voyage/campaign): the line is DRAWN progressively from start to end year
  "tier": 1,                 // 1 = essential, 2 = notable, 3 = detail
  "paths": [ [[lon,lat],[lon,lat], ...], ... ],   // one or more polylines, 4–60 points each, follow the real route (land: valleys/oases/passes; sea: hug coasts where historical, never cross land on sea routes)
  "stops": [ { "name": "Samarkand", "lon": 66.97, "lat": 39.65, "year": 1220 } ],   // optional named waypoints; for animate:true routes give the year reached
  "text": "1–3 sentences.",
  "deep": { ... }            // see above; required for tier 1 and 2
}
```
For a voyage/campaign that returns home, list the path in travel order.

### area (religions, language families, spheres) — same keyframed shape model as polities
```json
{ "id": "buddhism", "name": "Buddhism", "kind": "area", "start": -500, "end": 2026, "tier": 1,
  "shapes": [ { "year": -500, "rings": [[[lon,lat],...]] }, { "year": -250, "rings": [...] }, ... ],
  "origin": { "name": "Bodh Gaya", "lon": 84.99, "lat": 24.70 },
  "text": "1–3 sentences.", "deep": { ... } }
```
Shapes are clipped to land by the app, so cut across sea freely. 4–10 keyframes for major religions.

### city (urban centres with population over time)
```json
{ "id": "rome", "name": "Rome", "kind": "city", "lon": 12.5, "lat": 41.9, "tier": 1,
  "pop": [[-500, 30000], [1, 450000], [100, 1000000], [500, 100000], [1000, 35000], [1500, 55000], [1800, 150000], [1900, 460000], [2020, 4300000]],
  "text": "1–2 sentences.", "deep": { ... } }
```
`pop` is a list of [year, population] samples, sorted; the city exists from the first sample (use the founding year with a small value) to the last. Population is the scholarly estimate (Chandler / Modelski / UN / Morris style), urban area. Optional "end" if the city was abandoned (e.g. Çatalhöyük, Cahokia, Angkor).

## Deep files: data/deep-<era>.json (enrichment of an era file, keyed by existing ids)
```json
{
  "chapters": { "<exact chapter title>": { "deep": { ... } }, ... },     // every chapter gets a long deep essay: 5–8 sections covering each world region in that span, plus connections between them
  "polities": { "<polity id>": { "tier": 1, "deep": { ... } }, ... },     // every polity in the era file gets a tier; tier 1 & 2 get deep
  "events":   { "<event id>":  { "tier": 2, "deep": { ... } }, ... },     // every event gets a tier; tier 1 events get deep (sections may be just 2–3)
  "people":   { "<person id>": { "tier": 1, "deep": { ... } }, ... },     // every person gets a tier; tier 1 & 2 get deep
  "extra_events": [ ... ],   // NEW events in SCHEMA.md event format plus "tier": 3, filling gaps (esp. under-covered regions)
  "extra_people": [ ... ]    // NEW people in SCHEMA.md format plus "tier"
}
```
Tier meaning: 1 = the essentials a first-time learner must see (roughly 12–20% of items), 2 = notable, 3 = detail for enthusiasts.
