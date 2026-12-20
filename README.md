# World history atlas

An interactive atlas of world history built around a world map. Scroll through time from 10,000 BCE to today and watch empires, kingdoms and cultures light up; hover any place name in the text to see it on the map; dive into long-form articles when you want depth.

- **Site:** served from `docs/` by GitHub Pages.
- **Source:** `index.html`, `app.js` (d3 + topojson from CDN), data in `data/` (formats in `SCHEMA*.md`).
- **Rebuild:** `python build.py` (writes `docs/`), then commit and push.
- **Run locally:** `python -m http.server` in `docs/` and open http://127.0.0.1:8000.
- **Today view:** the end of the timeline (from 2020, or the *Today* button) swaps hand-drawn polities for real country borders, coloured by a chosen measure, with country cards and a ranking in the panel. Each country links to the past states on its land, and each past state lists the countries on its land today.
  - Numbers: `python fetch_today.py` refreshes `data/today-stats.json` from the World Bank API (IMF DataMapper fills gaps such as Taiwan). Never hand-edit.
  - Words: `data/today-part-*.json` per SCHEMA-TODAY.md, merged into `today.json` by `build.py`; check with `python validate_today.py`.
  - Deep links: `#y=2026&m=gdppc&c=702` (year, colour-by measure, country by ISO numeric id), `#p=roman-empire`, `&lvl=2`.
- **Validate data:** `python validate.py data/era-*.json`, `python validate_layers.py data/layer-*.json data/deep-<era>.json`.

Borders are approximate (a few hundred km at world scale). Base map: Natural Earth via world-atlas.
