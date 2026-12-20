# Present-day country profiles — schema

The atlas's **Today view** (end of the timeline) shows each country as it is now.
Hard numbers (population, GDP, GDP per capita, growth, urban share, life expectancy,
fertility, sector shares, land area) are fetched from the World Bank / IMF by
`fetch_today.py` into `data/today-stats.json`. **Never put those numbers in profile text**
— they would drift from the fetched figures. Profiles carry the words.

Profiles live in `data/today-part-<batch>.json`, a JSON **array** of objects; `build.py`
merges them into `today.json`. Join key = `id`, the Natural Earth feature id given in
your batch list (ISO 3166 numeric string like `"702"`, or `"n:Kosovo"`). Copy it exactly.

```json
{
  "id": "702",
  "name": "Singapore",                       // proper short display name (NOT the map's abbreviation: "Bosnia and Herzegovina", not "Bosnia and Herz.")
  "official": "Republic of Singapore",
  "status": "sovereign",                     // sovereign | territory | disputed  (territory: say whose, in "line")
  "capital": { "name": "Singapore", "lon": 103.85, "lat": 1.29 },
  "government": "Parliamentary republic, dominant-party system",   // short phrase
  "languages": ["English", "Mandarin", "Malay", "Tamil"],         // official / main, most-spoken first, max 5
  "religions": "Buddhism ~31%, Christianity ~19%, no religion ~20%, Islam ~16%, Taoism ~9%, Hinduism ~5%",   // short string, rough shares OK
  "currency": "Singapore dollar (SGD)",
  "line": "One sentence, max 28 words: the single most useful thing to know about this country today.",
  "industries": ["Finance and wealth management", "Semiconductors and electronics", "Petrochemicals and refining", "Shipping and port logistics", "Biomedical manufacturing"],   // 4-6, biggest first, specific not generic ("Copper mining", not "Mining")
  "exports": ["Integrated circuits", "Refined petroleum", "Gold", "Pharmaceuticals"],   // 3-5 top goods/services by value
  "notes": [
    "2-4 genuinely interesting, specific, verifiable notes, each 1-2 sentences. The kind of thing that makes someone say 'huh'. Mix economy, society, geography, culture. No numbers that duplicate the fetched stats."
  ],
  "deep": {
    "sections": [
      { "title": "Economy", "text": "90-150 words. How the country makes its living, what changed recently, its main strengths and vulnerabilities." },
      { "title": "People and society", "text": "90-150 words. Who lives there, ethnic/linguistic mix, cities, demographic trends (ageing, youth bulge, migration), everyday life." },
      { "title": "Politics and place in the world", "text": "70-130 words. System of government, stability, key alliances/disputes, regional role. Describe structures and trends; do NOT name current office-holders (they change)." },
      { "title": "How it got here", "text": "70-130 words. The arc from past to present: the few turning points that best explain today's country (colonialism, independence, revolutions, partitions, booms)." }
    ]
  }
}
```

## Rules
- Plain prose, no markdown. British or American spelling, consistent within a profile.
- Accurate as of your knowledge (2024-2025). Prefer durable facts over news. If something is very fluid (an ongoing war, a coup), say so briefly and neutrally.
- Neutral on disputes (Taiwan, Kosovo, Palestine, Western Sahara, Cyprus, Kashmir): describe who claims and who controls.
- Territories (Puerto Rico, Greenland, Hong Kong, Guam…): `status: "territory"`, name the sovereign power in `line`. Very small territories may omit `deep` but keep the rest.
- `capital` coordinates `[lon, lat]` to 2 decimals. For a territory, its main town.
- Place names in the text become hoverable on the map, so name real places (cities, rivers, regions) where natural.
- Output must be valid JSON (UTF-8, double quotes, no comments, no trailing commas).
