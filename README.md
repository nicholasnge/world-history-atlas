# World history atlas

An interactive atlas of world history built around a world map. Scroll through time from 10,000 BCE to today and watch empires, kingdoms and cultures light up; hover any place name in the text to see it on the map; dive into long-form articles when you want depth.

- **Site:** served from `docs/` by GitHub Pages.
- **Source:** `index.html`, `app.js` (d3 + topojson from CDN), data in `data/` (formats in `SCHEMA*.md`).
- **Rebuild:** `python build.py` (writes `docs/`), then commit and push.
- **Run locally:** `python -m http.server` in `docs/` and open http://127.0.0.1:8000.
- **Validate data:** `python validate.py data/era-*.json`, `python validate_layers.py data/layer-*.json data/deep-<era>.json`.

Borders are approximate (a few hundred km at world scale). Base map: Natural Earth via world-atlas.
