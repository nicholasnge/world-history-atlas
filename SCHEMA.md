# World History Atlas — data schema

Each era file is `data/era-<key>.json`, one JSON object:

```json
{
  "era": "classical",
  "chapters": [ ... ],
  "polities": [ ... ],
  "events": [ ... ],
  "people": [ ... ]
}
```

Years are integers. Negative = BCE (`-500` = 500 BCE). There is no year 0; use -1 / 1.
Coordinates are `[lon, lat]` in degrees (longitude FIRST). Longitude -180..180, latitude -85..85.

## chapters — the narrative spine (3–6 per file)
```json
{ "start": -500, "end": -200, "title": "The Axial Age", "text": "120–220 words of clear, engaging narrative explaining what was happening across the WHOLE world in this span and why it matters. Plain prose, no markdown." }
```
Chapters must tile your era without gaps or overlaps (consecutive, end of one = start of next).

## polities — states, empires, civilizations, cultures that light up on the map
```json
{
  "id": "roman-empire",                 // kebab-case, globally unique, descriptive
  "name": "Roman Empire",
  "start": -27, "end": 476,             // when it existed as this polity
  "region": "europe",                   // one of: europe, mena, africa, south-asia, east-asia, se-asia, central-asia, americas, oceania
  "kind": "empire",                     // one of: empire, kingdom, republic, city-states, confederation, civilization, culture, caliphate, sultanate, colonial, nation, bloc
  "summary": "2–4 sentences: what it was, why it mattered, how it ended.",
  "capital": { "name": "Rome", "lon": 12.5, "lat": 41.9 },
  "shapes": [
    { "year": -27, "rings": [ [[lon,lat],[lon,lat], ...], ... ] },
    { "year": 117, "rings": [ ... ] },
    { "year": 395, "rings": [ ... ] }
  ]
}
```
### Shape rules (important)
- A shape is valid from its `year` until the next shape's `year` (or the polity's `end`). The first shape's year must equal `start`.
- `rings` is a list of polygons; each ring is a list of `[lon, lat]` points, 6–40 points, NOT closed (don't repeat first point). Multiple rings = separate pieces (e.g. islands, exclaves). Rings must not self-intersect.
- **The app clips every shape to the land mask**, so draw generously over the sea: a ring can cut straight across water. Spend your precision on LAND borders (rivers, mountain ranges, deserts, frontiers with neighbours).
- Give large/long-lived polities 2–6 keyframes capturing growth, peak and decline. Small or short-lived ones need just 1.
- Do not cross the antimeridian: clamp longitudes to -179.9..179.9.
- Be approximate but RIGHT: the territory should be recognisable to a historian at the scale of a world map (hundreds of km accuracy). Cover the area the polity actually controlled at that keyframe.
- Cultures / civilizations without hard borders (e.g. Bantu expansion, Polynesians, Clovis) are fine: draw their approximate extent.

## events — pins that pop up at their year
```json
{
  "id": "battle-of-hastings",
  "year": 1066,
  "title": "Battle of Hastings",
  "lon": 0.49, "lat": 50.91,
  "category": "war",                    // one of: war, politics, religion, science, culture, exploration, economy, disaster, migration
  "text": "1–3 sentences: what happened and why it matters.",
  "polity": "norman-..."                // optional: id of a related polity
}
```

## people — notable individuals
```json
{ "id": "confucius", "name": "Confucius", "born": -551, "died": -479, "lon": 117.0, "lat": 35.6, "role": "philosopher", "text": "1–2 sentences." }
```
`lon/lat` = where they did their most important work. Use approximate years if uncertain.

## Global balance
World history, not Western history: every region must be well represented in every era
(Africa, the Americas, South/Southeast/East/Central Asia, Oceania, Middle East, Europe).
