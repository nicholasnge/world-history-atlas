{
const ERAS = ['prehistory', 'classical', 'late-antiquity', 'medieval', 'early-modern', 'industrial', 'modern', 'supplement-early', 'supplement-late', 'supplement-gaps'];
const LAYERS = [
  {k: 'trade', n: 'Trade routes', d: 'Silk Road, monsoon seas, Sahara caravans', c: '#f2c14e'},
  {k: 'religion', n: 'Religions', d: 'Where faiths spread and faded', c: '#c9a7ff'},
  {k: 'journeys', n: 'Voyages & migrations', d: 'Drawn as they happen', c: '#7fe0ff'},
  {k: 'campaigns', n: 'Campaigns & conquests', d: 'Armies on the march', c: '#ff5d5d'},
  {k: 'cities', n: 'Great cities', d: 'Sized by population', c: '#ffffff'},
  {k: 'modern', n: 'Present-day countries', d: 'Today\'s borders and names', c: '#b9c7c6'},
];
const SKIP = new Set(['western-roman-empire', 'ethiopian-empire-modern', 'grand-duchy-of-tuscany']);   // drawn by the Roman Empire's own 395/450 keyframes
// editorial override: states a first-time learner should always see in Essentials
const PROMOTE = new Set(['eastern-han', 'kushan-empire', 'western-zhou', 'carthage', 'ptolemaic-kingdom', 'seleucid-empire', 'teotihuacan', 'kingdom-of-aksum',
  'song-dynasty', 'chola-empire', 'kingdom-of-france', 'joseon', 'songhai-empire', 'kingdom-of-kongo', 'egypt-middle-kingdom', 'norte-chico', 'yamato-japan',
  'ilkhanate', 'kingdom-of-spain', 'kingdom-of-portugal', 'kingdom-of-poland', 'france', 'germany', 'west-germany', 'east-germany', 'brazil', 'canada', 'australia',
  'argentina', 'saudi-arabia', 'egypt-republic', 'aboriginal-australia', 'kingdom-of-prussia', 'kingdom-of-benin', 'ayutthaya', 'goryeo']);
const $ = id => document.getElementById(id);
// ---------- gazetteer: every place named in any text is hoverable ----------
let GZ = [], GZRE = null;
function setGazetteer(list) {
  const by = new Map();
  // names that in these texts mostly mean people, not places
  const block = new Set(['Washington', 'Wellington', 'Houston', 'Sucre', 'Victoria', 'Lincoln', 'Jackson', 'Bolívar', 'Columbus', 'Raffles', 'Stanley', 'Marshall', 'Nelson', 'Medina Sidonia']);
  for (const g of list) for (const n of [g.name, ...(g.aliases || [])]) if (n && n.length > 2 && !block.has(n) && !by.has(n)) by.set(n, g);
  GZ = [...by.entries()].sort((a, b) => b[0].length - a[0].length);
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (GZ.length) GZRE = new RegExp('(?<![\\p{L}\\p{N}])(' + GZ.map(e => rx(esc(e[0]))).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
  GZ.idx = new Map(GZ.map((e, i) => [esc(e[0]), i]));
}
// escape, then wrap known place names (text only, never inside tags)
const PL = s => { const h = esc(s); return GZRE ? h.replace(GZRE, m => `<span class="pl" data-g="${GZ.idx.get(m)}">${m}</span>`) : h; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- time scale: piecewise linear so dense recent history gets more room ----------
const KY = [-10000, -3500, -1200, 1, 500, 1000, 1500, 1800, 1914, 2026];
const KF = [0, .08, .22, .34, .43, .53, .65, .78, .89, 1];
const MINY = KY[0], MAXY = KY[KY.length - 1];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function y2f(y) {
  y = clamp(y, MINY, MAXY);
  let i = 0; while (i < KY.length - 2 && y > KY[i + 1]) i++;
  return KF[i] + (y - KY[i]) / (KY[i + 1] - KY[i]) * (KF[i + 1] - KF[i]);
}
function f2y(f) {
  f = clamp(f, 0, 1);
  let i = 0; while (i < KF.length - 2 && f > KF[i + 1]) i++;
  return KY[i] + (f - KF[i]) / (KF[i + 1] - KF[i]) * (KY[i + 1] - KY[i]);
}
const yrsPerFrac = y => { const f = y2f(y); return (f2y(Math.min(1, f + .001)) - f2y(Math.max(0, f - .001))) / .002; };
function roundY(y) { const s = y < -3500 ? 50 : y < -1200 ? 10 : 1; const r = Math.round(y / s) * s; return r === 0 ? (y < 0 ? -1 : 1) : r; }
function fmt(y) {
  const r = Math.round(y) || -1;
  if (r < 0) return (-r).toLocaleString('en-US') + ' BCE';
  return r < 1000 ? r + ' CE' : String(r);
}
const fmtSpan = (a, b) => b >= 2026 ? `${fmt(a)} – today` : `${fmt(a)} – ${fmt(b)}`;
const fmtPop = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : n >= 1000 ? Math.round(n / 1000) + ',000' : String(Math.round(n));

// ---------- colours ----------
const HUE = {europe: 222, mena: 42, africa: 20, 'south-asia': 328, 'east-asia': 2, 'se-asia': 168, 'central-asia': 272, americas: 194, oceania: 95};
const RNAME = {europe: 'Europe', mena: 'Middle East & North Africa', africa: 'Sub-Saharan Africa', 'south-asia': 'South Asia', 'east-asia': 'East Asia', 'se-asia': 'Southeast Asia', 'central-asia': 'Central Asia & steppe', americas: 'Americas', oceania: 'Oceania'};
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function colour(p) {
  const h = hash(p.id), base = HUE[p.region] ?? 0;
  return `hsl(${base + ((h % 7) - 3) * 8} ${72 + (h >> 4) % 15}% ${54 + ((h >> 8) % 3 - 1) * 8}%)`;
}
const relColour = it => `hsl(${hash(it.id) % 360} 75% 68%)`;

// ---------- state ----------
let Y = 117, lvl = 1, sel = null, playing = false, speed = 1, T = d3.zoomIdentity, quiz = null;
const on = new Set();
let P = [], E = [], PP = [], CH = [], L = {}, land, borders;
const W0 = 1000, H0 = 520;
const proj = d3.geoNaturalEarth1().fitExtent([[4, 4], [W0 - 4, H0 - 4]], {type: 'Sphere'});
const path = d3.geoPath(proj);
const vis = o => (o.tier ?? 1) <= lvl;

// ---------- loading with byte progress ----------
let got = 0;
const msg = $('loadmsg');
async function load(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(), parts = [];
  for (;;) {
    const {done, value} = await rd.read();
    if (done) break;
    parts.push(value); got += value.length;
    msg.textContent = `Loading the map and 12,000 years of history… ${(got / 1048576).toFixed(1)} MB`;
  }
  return JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
}

function fixRing(r) {
  const ring = r.map(p => [clamp(+p[0], -179.95, 179.95), clamp(+p[1], -89, 89)]);
  ring.push(ring[0]);
  let poly = {type: 'Polygon', coordinates: [ring]};
  if (d3.geoArea(poly) > 2 * Math.PI) poly = {type: 'Polygon', coordinates: [ring.slice().reverse()]};
  return poly;
}
function prepShapes(o) {
  o.shapes.sort((a, b) => a.year - b.year);
  let nm = null;
  for (const s of o.shapes) {
    if (s.name) nm = s.name;
    s.nm = nm || o.name;   // a keyframe may rename the polity from that year on
    const polys = (s.rings || []).filter(r => r.length >= 3).map(fixRing);
    const gc = {type: 'GeometryCollection', geometries: polys};
    s.d = path(gc) || '';
    s.g = gc;
    let best = null, ba = 0, tot = 0;
    for (const g of polys) { const a = path.area(g); tot += a; if (a > ba) { ba = a; best = g; } }
    s.area = tot;
    s.c = best ? path.centroid(best) : [0, 0];
    const b = path.bounds(gc);
    s.b = isFinite(b[0][0]) ? b : null;
  }
}

function prep(eras, deeps, layers) {
  const seenP = new Set(), seenE = new Set();
  const addEvent = e => { if (seenE.has(e.id)) return; seenE.add(e.id); e.xy = proj([e.lon, e.lat]); e.f = y2f(e.year); if (e.xy) E.push(e); };
  eras.forEach((d, i) => {
    const dp = deeps[i] || {};
    for (const c of d.chapters || []) { c.deep = dp.chapters?.[c.title]?.deep; CH.push(c); }
    const ren = {};
    for (const p of d.polities || []) {
      if (SKIP.has(p.id) || !p.shapes?.length) continue;
      const xd = dp.polities?.[p.id];
      if (seenP.has(p.id)) {
        const k = P.find(x => x.id === p.id);
        if (k && Math.abs(k.start - p.start) > 150) { ren[p.id] = p.id = `${p.id}-${p.start}`; }   // different polity, same id
        else {   // same polity written by two era authors: keep the first shapes, borrow missing depth
          if (k && xd && !k.deep) Object.assign(k, xd);
          continue;
        }
      }
      seenP.add(p.id);
      if (p.end >= 2025) p.end = 2027;   // still exists today
      Object.assign(p, xd || {});
      if (PROMOTE.has(p.id)) p.tier = 1;
      p.col = colour(p); p.t = 'p';
      prepShapes(p);
      P.push(p);
    }
    for (const e of [...(d.events || []), ...(dp.extra_events || [])]) { Object.assign(e, dp.events?.[e.id] || {}); if (ren[e.polity]) e.polity = ren[e.polity]; e.t = 'e'; addEvent(e); }
    for (const q of [...(d.people || []), ...(dp.extra_people || [])]) { if (seenE.has('q:' + q.id)) continue; seenE.add('q:' + q.id); Object.assign(q, dp.people?.[q.id] || {}); q.t = 'q'; q.living = q.died == null; if (q.living) q.died = MAXY; q.xy = proj([q.lon, q.lat]); PP.push(q); }
  });
  layers.forEach((d, i) => {
    const k = LAYERS[i].k, items = (d.items || []).filter(it => it.id);
    for (const it of items) {
      it.t = 'l'; it.layer = k;
      if (it.kind === 'route') {
        it.ds = (it.paths || []).filter(p => p.length > 1).map(p => path({type: 'LineString', coordinates: p.map(q => [clamp(q[0], -179.95, 179.95), q[1]])}));
        it.b = path.bounds({type: 'MultiLineString', coordinates: it.paths || []});
        for (const s of it.stops || []) s.xy = proj([s.lon, s.lat]);
        if (it.animate === undefined) it.animate = k !== 'trade';
      } else if (it.kind === 'area') { it.col = relColour(it); prepShapes(it); }
      else if (it.kind === 'city') { it.xy = proj([it.lon, it.lat]); it.pop.sort((a, b) => a[0] - b[0]); it.start = it.pop[0][0]; it.end = it.end ?? 2027; }
    }
    L[k] = items.filter(it => it.kind !== 'city' || it.xy);
  });
  CH.sort((a, b) => a.start - b.start);
  E.sort((a, b) => a.year - b.year);
  PP.sort((a, b) => a.born - b.born);
}

// ---------- map ----------
const svg = d3.select('#map');
const defs = svg.append('defs');
const zg = svg.append('g');
const ov = svg.append('g');
let gPol, gRel, gRoute, gCity, gStop, gLab, gPin, gQuiz, gPlace, gPlaceZ;

function buildMap() {
  defs.append('clipPath').attr('id', 'landclip').append('path').attr('d', path(land));
  zg.append('path').attr('class', 'sphere').attr('d', path({type: 'Sphere'}));
  zg.append('path').attr('class', 'grat').attr('d', path(d3.geoGraticule10()));
  zg.append('path').attr('class', 'land').attr('d', path(land));
  if (borders) zg.append('path').attr('class', 'borders').attr('d', path(borders));
  gPol = zg.append('g').attr('clip-path', 'url(#landclip)');
  gRel = zg.append('g').attr('clip-path', 'url(#landclip)');
  gRoute = zg.append('g');
  gPlaceZ = zg.append('g');
  gCity = ov.append('g');
  gStop = ov.append('g');
  gLab = ov.append('g');
  gPin = ov.append('g');
  gQuiz = ov.append('g');
  gPlace = ov.append('g');
}

const zoom = d3.zoom().scaleExtent([1, 1]).filter(ev => ev.type === 'wheel' ? ev.ctrlKey : !ev.button)
  .on('zoom', ev => { T = ev.transform; zg.attr('transform', T); placeOverlay(); });
svg.call(zoom).on('dblclick.zoom', null);

let k0 = 1;
function fit() {
  const st = $('stage').getBoundingClientRect();
  k0 = Math.min(st.width / W0, (st.height - 40) / H0) * .98;
  zoom.scaleExtent([k0 * .9, k0 * 16]).translateExtent([[-200, -150], [W0 + 200, H0 + 150]]);
  const top = $('top').getBoundingClientRect().bottom - st.top + 8;
  k0 = Math.min(k0, (st.height - top - 10) / H0 * .98);
  return d3.zoomIdentity.translate((st.width - W0 * k0) / 2, Math.max(top, (st.height - H0 * k0) / 2 + 20)).scale(k0);
}
function resetView(dur = 600) { svg.transition().duration(dur).call(zoom.transform, fit()); }
function flyTo(b, maxK = 6) {
  if (!b || !isFinite(b[0][0])) return;
  const v = visRect(), w = v.x1 - v.x0, h = v.y1 - v.y0;
  const dx = Math.max(b[1][0] - b[0][0], 30), dy = Math.max(b[1][1] - b[0][1], 20);
  const k = clamp(Math.min(w / dx, (h - 60) / dy) * .55, k0 * .9, k0 * maxK);
  const cx = (b[0][0] + b[1][0]) / 2, cy = (b[0][1] + b[1][1]) / 2;
  svg.transition().duration(900).call(zoom.transform, d3.zoomIdentity.translate((v.x0 + v.x1) / 2 - cx * k, (v.y0 + v.y1) / 2 + 10 - cy * k).scale(k));
}
const flyPoint = xy => xy && flyTo([[xy[0] - 60, xy[1] - 35], [xy[0] + 60, xy[1] + 35]], 5);

function wheelTime(ev) {
  if (ev.ctrlKey) return;
  ev.preventDefault();
  const d = ev.deltaMode === 1 ? ev.deltaY * 33 : ev.deltaY;
  setY(f2y(y2f(Y) + d * (ev.shiftKey ? .00016 : .00004)));
}
$('map').addEventListener('wheel', wheelTime, {passive: false});
$('track').addEventListener('wheel', wheelTime, {passive: false});

const alive = o => o.start <= Y && Y < o.end;
function shapeAt(o, y = Y) { let s = o.shapes[0]; for (const x of o.shapes) if (x.year <= y) s = x; return s; }

function tipOn(ev, html) {
  const t = $('tip'), r = $('stage').getBoundingClientRect();
  t.innerHTML = html; t.style.display = 'block';
  t.style.left = Math.min(ev.clientX - r.left + 14, r.width - 270) + 'px';
  t.style.top = (ev.clientY - r.top + 14) + 'px';
}
const tipOff = () => { $('tip').style.display = 'none'; };
const clickable = sel => sel.on('click', (ev, o) => { if (quiz?.mode === 'where' && quiz.phase === 'ask') return; ev.stopPropagation(); open(o.it || o.p || o); });

let prevIds = new Set();
function drawPolities() {
  // Essentials still shows any big state of the moment, whatever its tier
  const act = P.filter(alive).map(p => ({p, s: shapeAt(p)}))
    .filter(o => o.s.d && (vis(o.p) || o.p === sel || (lvl === 1 && (o.p.tier ?? 1) === 2 && o.p.kind !== 'bloc' && o.s.area > 2200)));
  act.sort((a, b) => (a.p.kind === 'bloc') - (b.p.kind === 'bloc') || b.s.area - a.s.area);
  const ids = new Set(act.map(o => o.p.id));
  gPol.selectAll('path.pol').data(act, o => o.p.id).join(
    en => en.append('path').attr('class', o => `pol k-${o.p.kind}` + (prevIds.size ? ' lit' : ''))
      .on('pointerenter', ev => ev.currentTarget.classList.add('hov'))
      .on('pointermove', (ev, o) => tipOn(ev, `<b>${esc(o.s.nm)}</b>${esc(o.s.nm !== o.p.name ? o.p.name + ' · ' : '')}${esc(fmtSpan(o.p.start, o.p.end))}`))
      .on('pointerleave', ev => { tipOff(); ev.currentTarget.classList.remove('hov'); })
      .call(clickable),
    up => up, ex => ex.remove()
  ).attr('d', o => o.s.d).attr('fill', o => o.p.col).attr('stroke', o => o.p.col)
    .classed('sel', o => o.p === sel).order();
  gPol.classed('dim', !!sel && ids.has(sel.id));
  prevIds = ids;
  return act;
}

// layers drawn in map space
let curRoutes = [], curCities = [], curRel = [];
function drawLayers() {
  svg.classed('relon', on.has('religion')).classed('modon', on.has('modern'));
  curRel = on.has('religion') ? (L.religion || []).filter(it => alive(it) && (vis(it) || it === sel)).map(it => ({it, s: shapeAt(it)})).filter(o => o.s.d) : [];
  curRel.sort((a, b) => b.s.area - a.s.area);
  gRel.selectAll('path').data(curRel, o => o.it.id).join(en => en.append('path').attr('class', 'rel')
    .on('pointermove', (ev, o) => tipOn(ev, `<b>${esc(o.it.name)}</b>Religion · ${esc(fmt(o.s.year))} extent`)).on('pointerleave', tipOff).call(clickable))
    .attr('d', o => o.s.d).attr('fill', o => o.it.col).attr('stroke', o => o.it.col);

  curRoutes = [];
  for (const k of ['trade', 'journeys', 'campaigns']) {
    if (!on.has(k)) continue;
    const c = LAYERS.find(l => l.k === k).c;
    for (const it of L[k] || []) {
      if (!(vis(it) || it === sel)) continue;
      const linger = it.animate ? Math.max(winYears() * 3, (it.end - it.start) * .25) : 0;
      if (Y < it.start || Y >= it.end + linger) continue;
      const prog = it.animate ? clamp((Y - it.start) / Math.max(1, it.end - it.start), 0, 1) : 1;
      const fade = Y > it.end ? 1 - (Y - it.end) / linger * .7 : 1;
      it.ds.forEach((d, j) => curRoutes.push({it, d, j, c, prog, fade, key: it.id + ':' + j}));
    }
  }
  const g = gRoute.selectAll('g.r').data(curRoutes, o => o.key).join(en => {
    const g = en.append('g').attr('class', 'r');
    g.append('path').attr('class', 'route').attr('pathLength', 1);
    g.append('path').attr('class', 'routehit')
      .on('pointermove', (ev, o) => tipOn(ev, `<b>${esc(o.it.name)}</b>${esc(fmtSpan(o.it.start, o.it.end))}`)).on('pointerleave', tipOff).call(clickable);
    return g;
  }).style('opacity', o => o.fade);
  g.select('.route').attr('d', o => o.d).attr('stroke', o => o.c).classed('static', o => !o.it.animate).classed('sel', o => o.it === sel)
    .attr('stroke-dasharray', o => o.it.animate ? `${o.prog} 1` : null);
  g.select('.routehit').attr('d', o => o.d);

  curCities = on.has('cities') ? (L.cities || []).filter(it => alive(it) && (vis(it) || it === sel)).map(it => ({it, pop: popAt(it)})).filter(o => o.pop > 0) : [];
  curCities.sort((a, b) => b.pop - a.pop);
}
function popAt(it, y = Y) {
  const p = it.pop; if (y < p[0][0]) return 0;
  for (let i = 0; i < p.length - 1; i++) if (y < p[i + 1][0]) {
    const [y0, a] = p[i], [y1, b] = p[i + 1], t = (y - y0) / (y1 - y0);
    return a > 0 && b > 0 ? Math.exp(Math.log(a) + t * (Math.log(b) - Math.log(a))) : a + t * (b - a);
  }
  return p[p.length - 1][1];
}

// screen-space overlay: labels, pins, city circles, route heads
let curAct = [], curEv = [];
function placeOverlay() {
  const st = $('stage').getBoundingClientRect();
  const X = xy => T.applyX(xy[0]), Yp = xy => T.applyY(xy[1]);
  const placed = [], labs = [];
  const fits = box => !placed.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]);
  // cities
  const cr = o => clamp(Math.sqrt(o.pop) / 140, 2.5, 22) * Math.sqrt(T.k / k0) ** .5;
  gCity.selectAll('circle').data(curCities, o => o.it.id).join(en => en.append('circle').attr('class', 'city')
    .on('pointermove', (ev, o) => tipOn(ev, `<b>${esc(o.it.name)}</b>about ${esc(fmtPop(o.pop))} people`)).on('pointerleave', tipOff).call(clickable))
    .attr('cx', o => X(o.it.xy)).attr('cy', o => Yp(o.it.xy)).attr('r', cr).classed('sel', o => o.it === sel);
  const clabs = [];
  curCities.forEach((o, i) => {
    if (i > 10 && o.it !== sel) return;
    const x = X(o.it.xy) + cr(o) + 3, y = Yp(o.it.xy) + 4, w = o.it.name.length * 6.6;
    const box = [x, y - 11, x + w, y + 3];
    if (fits(box)) { placed.push(box); clabs.push({o, x, y}); }
  });
  gCity.selectAll('text').data(clabs, d => d.o.it.id).join('text').attr('class', 'clab').attr('x', d => d.x).attr('y', d => d.y).text(d => d.o.it.name);
  // route heads and stops
  const heads = [], stops = [];
  gRoute.selectAll('g.r').each(function (o) {
    if (!o.it.animate) { if (o.it === sel && o.j === 0) for (const s of o.it.stops || []) s.xy && stops.push({s, o, reached: true}); return; }
    const el = this.querySelector('.route');
    if (o.prog > 0 && o.prog < 1) {
      const lens = o.it.lens || (o.it.lens = []);
      lens[o.j] = lens[o.j] || el.getTotalLength();
      const pt = el.getPointAtLength(o.prog * lens[o.j]);
      heads.push({o, x: X([pt.x, pt.y]), y: Yp([pt.x, pt.y])});
    }
    if (o.j === 0 && (o.it === sel || T.k > k0 * 2.2)) for (const s of o.it.stops || []) if (s.xy && (s.year == null || s.year <= Y)) stops.push({s, o});
  });
  gStop.selectAll('circle.stop').data(stops, d => d.o.it.id + d.s.name).join('circle').attr('class', 'stop').attr('r', 3.5)
    .attr('stroke', d => d.o.c).attr('cx', d => X(d.s.xy)).attr('cy', d => Yp(d.s.xy));
  const slabs = stops.filter(d => d.o.it === sel || (T.k > k0 * 2.5 && d.o.it.tier === 1)).map(d => ({d, x: X(d.s.xy) + 6, y: Yp(d.s.xy) - 5}));
  gStop.selectAll('text').data(slabs, d => d.d.o.it.id + d.d.s.name).join('text').attr('class', 'slab').attr('x', d => d.x).attr('y', d => d.y).text(d => d.d.s.name);
  gStop.selectAll('circle.head').data(heads, d => d.o.key).join('circle').attr('class', 'head').attr('r', 5.5)
    .attr('fill', d => d.o.c).attr('cx', d => d.x).attr('cy', d => d.y);
  // polity + religion labels
  const lab = (o, s, name, extra) => {
    const a = s.area * T.k * T.k;
    if (a < 700 && o !== sel) return;
    const x = X(s.c), y = Yp(s.c);
    if (x < -50 || y < 0 || x > st.width + 50 || y > st.height) return;
    const big = a > 9000, w = name.length * (big ? 8.2 : 7) + 6, h = big ? 18 : 15;
    const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if (!fits(box)) return;
    placed.push(box); labs.push({id: o.id, name, x, y, big, extra});
  };
  for (const {p, s} of curAct) if (p.kind !== 'bloc') lab(p, s, s.nm, '');
  for (const {it, s} of curRel) lab(it, s, it.name, ' rl');
  if (on.has('modern')) for (const m of L.modern || []) {
    const a = m.area * T.k * T.k; if (a < 250) continue;
    const x = X(m.c), y = Yp(m.c), w = m.name.length * 6.2 + 4;
    if (x < 0 || y < 0 || x > st.width || y > st.height) continue;
    const box = [x - w / 2, y - 7, x + w / 2, y + 7];
    if (!fits(box)) continue;
    placed.push(box); labs.push({id: m.id, name: m.name, x, y, big: false, extra: ' ml'});
  }
  gLab.selectAll('text').data(labs, d => d.id).join('text')
    .attr('class', d => 'lab' + (d.big ? ' big' : '') + d.extra).attr('x', d => d.x).attr('y', d => d.y + 4)
    .style('font-style', d => d.extra === ' rl' ? 'italic' : null).text(d => d.name);
  gPin.selectAll('g.pin').attr('transform', d => `translate(${X(d.xy)},${Yp(d.xy)})`);
  gPlace.selectAll('g').attr('transform', d => `translate(${X(d.xy)},${Yp(d.xy)})`);
  gQuiz.selectAll('[data-xy]').each(function () {
    const xy = JSON.parse(this.dataset.xy), el = d3.select(this);
    if (this.tagName === 'line') el.attr('x1', X(xy)).attr('y1', Yp(xy)).attr('x2', X(xy.slice(2))).attr('y2', Yp(xy.slice(2)));
    else el.attr('cx', X(xy)).attr('cy', Yp(xy));
  });
}

const winYears = () => Math.max(2, yrsPerFrac(Y) * .014);
function drawPins() {
  if (quiz && quiz.phase === 'ask') { curEv = []; gPin.selectAll('g.pin').remove(); return; }
  const w = winYears();
  curEv = E.filter(e => e.year <= Y && e.year > Y - w && vis(e));
  if (sel?.t === 'e' && !curEv.includes(sel)) curEv.push(sel);
  gPin.selectAll('g.pin').data(curEv, e => e.id).join(en => {
    const g = en.append('g').attr('class', 'pin')
      .on('pointermove', (ev, e) => tipOn(ev, `<b>${esc(e.title)}</b>${esc(fmt(e.year))}`)).on('pointerleave', tipOff).call(clickable);
    g.append('circle').attr('class', 'ring').attr('r', 6);
    g.append('circle').attr('class', 'dot').attr('r', 5.5);
    return g;
  }).classed('sel', e => e === sel).style('opacity', e => e === sel ? 1 : 1 - (Y - e.year) / w * .6);
  gPin.selectAll('g.pin circle.ring').style('display', e => (Y - e.year) < w * .3 ? null : 'none');
}

// ---------- panel ----------
const chapterAt = y => CH.find(c => c.start <= y && y < c.end) || CH[CH.length - 1];
let lastSig = '';
const evRow = (e, i, k) => `<li class="${k}"><button data-${k}="${i}"><span class="y">${esc(fmt(e.year))}</span><span><span class="t">${esc(e.title)}</span>${lvl > 1 || k === 'now' ? `<br><span class="c">${PL(e.text)}</span>` : ''}</span></button></li>`;
function drawPanel() {
  const c = chapterAt(Y);
  if (c) {
    $('chap').textContent = c.title;
    $('chTitle').textContent = c.title;
    $('chSpan').textContent = fmtSpan(c.start, c.end);
    $('chText').innerHTML = PL(c.text);
  }
  const act = curAct.map(o => o.p).sort((a, b) => (a.tier ?? 1) - (b.tier ?? 1) || a.name.localeCompare(b.name));
  const w = winYears();
  const evs = E.filter(e => vis(e) && e.year <= Y && e.year > Y - w * 2.5).reverse().slice(0, lvl === 1 ? 4 : lvl === 2 ? 8 : 14);
  const nxt = E.filter(e => vis(e) && e.year > Y).slice(0, lvl === 1 ? 2 : 4);
  const ppl = PP.filter(q => vis(q) && q.born <= Y && Y <= q.died).slice(0, lvl === 1 ? 5 : 16);
  const cities = curCities.slice(0, lvl === 1 ? 5 : 10);
  const sig = [c?.title, lvl, act.map(p => p.id).join(), evs.map(e => e.id).join(), nxt.map(e => e.id).join(), ppl.map(q => q.id).join(), cities.map(o => o.it.id + Math.round(Math.log(o.pop) * 10)).join()].join('|');
  if (sig === lastSig) return;
  lastSig = sig;
  $('chDeep').hidden = !c?.deep;
  $('nPol').textContent = act.length ? act.length + ' lit' : '';
  $('pollist').innerHTML = act.length ? act.map((p, i) => `<button class="chip" data-p="${i}"><i style="background:${p.col}"></i>${esc(shapeAt(p).nm)}</button>`).join('') : '<div class="empty">Nothing recorded on the map at this moment.</div>';
  $('pollist').onclick = ev => { const b = ev.target.closest('[data-p]'); if (b) open(act[+b.dataset.p]); };
  $('evlist').innerHTML = evs.length ? evs.map((e, i) => evRow(e, i, 'now')).join('') : '<li class="empty">A quiet stretch. Scroll on to see what comes next.</li>';
  $('nextlist').innerHTML = nxt.map((e, i) => evRow(e, i, 'next')).join('');
  $('evlist').onclick = ev => { const b = ev.target.closest('[data-now]'); if (b) open(evs[+b.dataset.now]); };
  $('nextlist').onclick = ev => { const b = ev.target.closest('[data-next]'); if (b) open(nxt[+b.dataset.next]); };
  $('win').textContent = `last ${Math.round(w * 2.5).toLocaleString('en-US')} years`;
  $('pplist').innerHTML = ppl.length ? ppl.map((q, i) => `<li><button data-q="${i}"><span class="y">${esc(fmt(q.born))}</span><span><span class="t">${esc(q.name)}</span> · <span class="c">${esc(q.role)}</span>${lvl > 1 ? `<br><span class="c">${PL(q.text)}</span>` : ''}</span></button></li>`).join('') : '<li class="empty">No one from our list is alive right now.</li>';
  $('pplist').onclick = ev => { const b = ev.target.closest('[data-q]'); if (b) open(ppl[+b.dataset.q]); };
  $('citysec').hidden = !cities.length;
  $('citylist').innerHTML = cities.map((o, i) => `<li><button data-ci="${i}"><span class="y">${i + 1}</span><span><span class="t">${esc(o.it.name)}</span><br><span class="c">about ${esc(fmtPop(o.pop))}</span></span></button></li>`).join('');
  $('citylist').onclick = ev => { const b = ev.target.closest('[data-ci]'); if (b) open(cities[+b.dataset.ci].it); };
}

// ---------- selection, detail card, reader ----------
const kindOf = o => o.t === 'p' ? `${o.kind} · ${RNAME[o.region] || o.region}` : o.t === 'e' ? o.category : o.t === 'q' ? o.role : LAYERS.find(l => l.k === o.layer)?.n.replace(/s$/, '') || '';
const spanOf = o => o.t === 'e' ? fmt(o.year) : o.t === 'q' ? (o.living ? `born ${fmt(o.born)}` : `${fmt(o.born)} – ${fmt(o.died)}`) : o.kind === 'city' ? `founded c. ${fmt(o.start)}${o.end < 2027 ? ', abandoned ' + fmt(o.end) : ''}` : fmtSpan(o.start, o.end);
const nameOf = o => o.title || o.name;
const blurb = o => o.summary || o.text || '';
function related(o) {
  if (o.t === 'p') {   // linked events plus anything that happened on its soil while it existed
    if (!o.rel) o.rel = E.filter(e => e.polity === o.id || (e.year >= o.start && e.year < o.end && (shapeAt(o, e.year).g?.geometries.length) && d3.geoContains(shapeAt(o, e.year).g, [e.lon, e.lat])));
    return o.rel;
  }
  if (o.t === 'q') return [];
  if (o.t === 'e' && o.polity) return E.filter(e => e.polity === o.polity && e !== o);
  return [];
}
function showDetail(o) {
  const d = $('detail'), rel = related(o).filter(vis).sort((a, b) => (a.tier ?? 1) - (b.tier ?? 1) || a.year - b.year).slice(0, 6).sort((a, b) => a.year - b.year);
  const kf = o.shapes?.length > 1 ? `<div class="sub">See its extent in</div><div class="kf">${o.shapes.map(s => `<button data-y="${s.year}">${esc(fmt(s.year))}</button>`).join('')}</div>` : '';
  const pop = o.kind === 'city' && popAt(o) ? `<div class="sub">Population now: about ${esc(fmtPop(popAt(o)))}</div>` : '';
  const pol = o.t === 'e' && o.polity && P.find(p => p.id === o.polity);
  d.innerHTML = `<h2>${esc(nameOf(o))}</h2><div class="meta">${esc(spanOf(o))} · ${esc(kindOf(o))}</div><p>${PL(blurb(o))}</p>${pop}
    ${o.capital ? `<div class="sub">Capital: ${PL(o.capital.name)}</div>` : ''}${kf}
    ${rel.length ? `<div class="sub">Key moments</div><ol class="ev">${rel.map((e, i) => `<li><button data-r="${i}"><span class="y">${esc(fmt(e.year))}</span><span class="t">${esc(e.title)}</span></button></li>`).join('')}</ol>` : ''}
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${o.deep ? '<button class="more" id="readmore">Read the full story</button>' : ''}${pol ? `<button id="goPol">${esc(pol.name)}</button>` : ''}</div>
    <button class="x" aria-label="Close">×</button>`;
  d.hidden = false;
  d.onclick = ev => {
    const b = ev.target.closest('[data-y]'); if (b) { setY(+b.dataset.y); flyTo(shapeAt(o).b); }
    const r = ev.target.closest('[data-r]'); if (r) open(rel[+r.dataset.r]);
    if (ev.target.closest('.x')) clearSel();
    if (ev.target.id === 'readmore') openReader(o);
    if (ev.target.id === 'goPol') open(pol);
  };
  $('panel').classList.remove('closed');
  $('panel').scrollTop = 0;
  if (innerWidth <= 900) $('detail').scrollIntoView({block: 'start'});
}
function clearSel() { sel = null; $('detail').hidden = true; gQuiz.selectAll('.person').remove(); render(); }
function open(o) {
  if (!o) return;
  sel = o;
  gQuiz.selectAll('.person').remove();
  if (o.t === 'p' || o.kind === 'area') {
    if (!alive(o)) setY(o.shapes[Math.min(1, o.shapes.length - 1)].year);
    flyTo(shapeAt(o).b);
  } else if (o.t === 'e') { if (Math.abs(Y - o.year) > winYears()) setY(o.year); flyPoint(o.xy); }
  else if (o.t === 'q') {
    if (!(o.born <= Y && Y <= o.died)) setY(Math.round((o.born + o.died) / 2));
    if (o.xy) { gQuiz.append('circle').attr('class', 'person').attr('r', 7).attr('data-xy', JSON.stringify(o.xy)); flyPoint(o.xy); }
  } else if (o.kind === 'route') {
    if (!on.has(o.layer)) toggleLayer(o.layer, true);
    if (Y < o.start || Y > o.end) setY(o.animate ? o.end : (o.start + Math.min(o.end, 2026)) / 2);
    flyTo(o.b, 4);
  } else if (o.kind === 'city') {
    if (!on.has('cities')) toggleLayer('cities', true);
    if (!alive(o)) setY(o.pop[Math.floor(o.pop.length / 2)][0]);
    flyPoint(o.xy);
  }
  if (o.kind === 'area' && !on.has(o.layer)) toggleLayer(o.layer, true);
  showDetail(o);
  render();
}
function openReader(o) {
  const dp = o.deep || {}, rel = related(o);
  const r = $('reader');
  r.innerHTML = `<div class="in"><div class="bar"><span class="crumb">${esc(kindOf(o))}</span><button id="rclose">Back to the map</button></div>
    <h1>${esc(nameOf(o))}</h1><div class="meta">${esc(spanOf(o))}</div><p class="lede">${PL(blurb(o))}</p>
    ${dp.facts?.length ? `<dl>${dp.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${PL(f[1])}</dd></div>`).join('')}</dl>` : ''}
    ${o.shapes?.length > 1 ? `<h2>Its extent over time</h2><div class="kf">${o.shapes.map(s => `<button data-y="${s.year}">${esc(fmt(s.year))}</button>`).join('')}</div>` : ''}
    ${(dp.sections || []).map(s => `<h2>${esc(s.title)}</h2>${s.text.split(/\n+/).map(t => `<p>${PL(t)}</p>`).join('')}`).join('')}
    ${dp.legacy ? `<div class="legacy"><h2 style="margin-top:0">Legacy</h2><p>${PL(dp.legacy)}</p></div>` : ''}
    ${o.stops?.length ? `<h2>Along the way</h2><ol class="ev">${o.stops.map(s => `<li><button><span class="y">${esc(s.year != null ? fmt(s.year) : '')}</span><span class="t">${PL(s.name)}</span></button></li>`).join('')}</ol>` : ''}
    ${o.pop ? `<h2>Population over time</h2><ol class="ev">${o.pop.map(p => `<li><button data-y="${p[0]}"><span class="y">${esc(fmt(p[0]))}</span><span>about ${esc(fmtPop(p[1]))}</span></button></li>`).join('')}</ol>` : ''}
    ${rel.length ? `<h2>Timeline</h2><ol class="ev">${rel.map((e, i) => `<li><button data-r="${i}"><span class="y">${esc(fmt(e.year))}</span><span><span class="t">${esc(e.title)}</span><br><span class="c">${PL(e.text)}</span></span></button></li>`).join('')}</ol>` : ''}
    ${dp.read?.length ? `<h2>Further reading</h2><ul>${dp.read.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
    <p style="margin-top:28px"><button id="rclose2">Back to the map</button></p></div>`;
  r.hidden = false; r.scrollTop = 0;
  setTimeout(() => { if (o.shapes) flyTo(shapeAt(o).b); else if (o.xy) flyPoint(o.xy); else if (o.b) flyTo(o.b, 4); }, 30);
  r.onclick = ev => {
    if (ev.target.closest('#rclose,#rclose2')) { r.hidden = true; return; }
    const b = ev.target.closest('[data-y]'); if (b) { r.hidden = true; setY(+b.dataset.y); if (o.shapes) flyTo(shapeAt(o).b); }
    const e = ev.target.closest('[data-r]'); if (e) { r.hidden = true; open(rel[+e.dataset.r]); }
  };
}
function openChapter() {
  const c = chapterAt(Y); if (!c?.deep) return;
  openReader({t: 'c', title: c.title, start: c.start, end: c.end, text: c.text, deep: c.deep});
}

// ---------- hovering a place name shows it on the map ----------
function visRect() {   // part of the map not covered by the reader
  const st = $('stage').getBoundingClientRect(), r = $('reader');
  let x1 = st.width, y1 = st.height;
  if (!r.hidden) { const b = r.getBoundingClientRect(); if (b.left > st.left + 40) x1 = Math.min(x1, b.left - st.left); else y1 = Math.min(y1, b.top - st.top); }
  return {x0: 0, y0: 60, x1, y1, st};
}
let placeT = 0;
function showPlace(i, fly) {
  const e = GZ[i]; if (!e) return;
  const g = e[1], xy = proj([g.lon, g.lat]); if (!xy) return;
  clearTimeout(placeT);
  gPlaceZ.selectAll('*').remove();
  if (g.r) gPlaceZ.append('path').attr('class', 'plcirc').attr('d', path(d3.geoCircle().center([g.lon, g.lat]).radius(Math.min(g.r, 3000) / 111.2)()));
  gPlace.selectAll('g').data([{xy, n: g.name}]).join(en => {
    const k = en.append('g').attr('class', 'plmark');
    k.append('circle').attr('class', 'ring').attr('r', 8);
    k.append('circle').attr('class', 'dot').attr('r', 5);
    k.append('text').attr('x', 10).attr('y', -9);
    return k;
  }).select('text').text(d => d.n);
  const v = visRect(), sx = T.applyX(xy[0]), sy = T.applyY(xy[1]);
  if (fly) {
    const rr = (g.r || 60) / 111.2 * (W0 / 360) * 1.6;
    const k = clamp(Math.min(v.x1 - v.x0, v.y1 - v.y0) / (rr * 2 + 40), k0 * 1.5, k0 * 9);
    svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity.translate((v.x0 + v.x1) / 2 - xy[0] * k, (v.y0 + v.y1) / 2 - xy[1] * k).scale(k));
  } else if (sx < v.x0 + 30 || sx > v.x1 - 30 || sy < v.y0 + 20 || sy > v.y1 - 20) {
    svg.transition().duration(500).call(zoom.translateBy, ((v.x0 + v.x1) / 2 - sx) / T.k, ((v.y0 + v.y1) / 2 - sy) / T.k);
  }
  placeOverlay();
}
function hidePlace() { placeT = setTimeout(() => { gPlaceZ.selectAll('*').remove(); gPlace.selectAll('*').remove(); }, 900); }
document.addEventListener('mouseover', ev => { const t = ev.target.closest?.('.pl'); if (t) showPlace(+t.dataset.g); });
document.addEventListener('mouseout', ev => { if (ev.target.closest?.('.pl')) hidePlace(); });
document.addEventListener('click', ev => { const t = ev.target.closest?.('.pl'); if (!t) return; ev.stopPropagation(); ev.preventDefault(); showPlace(+t.dataset.g, true); }, true);

// ---------- timeline ----------
const track = $('track');
function drawTimeline() {
  const w = track.clientWidth;
  $('bands').innerHTML = CH.map((c, i) => `<div class="band" data-c="${i}" style="left:${y2f(c.start) * 100}%;width:${(y2f(c.end) - y2f(c.start)) * 100}%;background:${i % 2 ? '#12333c' : '#163c46'}" title="${esc(c.title)}">${(y2f(c.end) - y2f(c.start)) * w > 56 ? esc(c.title) : ''}</div>`).join('');
  const bins = new Array(Math.max(40, Math.floor(w / 4))).fill(0);
  for (const e of E) if (vis(e)) bins[Math.min(bins.length - 1, Math.floor(e.f * bins.length))]++;
  const mx = Math.max(1, ...bins), bw = w / bins.length;
  $('hist').innerHTML = bins.map((n, i) => n ? `<rect x="${i * bw}" width="${Math.max(1, bw - 1)}" y="${32 - 30 * Math.sqrt(n / mx)}" height="${30 * Math.sqrt(n / mx)}"/>` : '').join('');
  const cand = [-10000, -8000, -6000, -5000, -4000, -3000, -2500, -2000, -1500, -1000, -750, -500, -250, 1, 250, 500, 750, 1000, 1200, 1300, 1400, 1500, 1600, 1700, 1750, 1800, 1850, 1900, 1925, 1950, 1975, 2000];
  let last = -1e9; const out = [];
  for (const y of cand) { const x = y2f(y) * w; if (x - last > 58 && x > 24 && x < w - 20) { out.push(`<div class="tick" style="left:${x}px">${esc(y === 1 ? '1 CE' : y < 0 ? -y + ' BCE' : y)}</div>`); last = x; } }
  $('ticks').innerHTML = out.join('');
}
function drawHandle() {
  $('handle').style.left = (y2f(Y) * 100) + '%';
  const c = chapterAt(Y);
  document.querySelectorAll('.band').forEach(b => b.classList.toggle('on', CH[+b.dataset.c] === c));
}
const tro = new ResizeObserver(() => { drawTimeline(); drawHandle(); });
let dragging = false;
function trackY(ev) { const r = track.getBoundingClientRect(); return f2y((ev.clientX - r.left) / r.width); }
track.addEventListener('pointerdown', ev => { dragging = true; track.setPointerCapture(ev.pointerId); setY(trackY(ev)); });
track.addEventListener('pointermove', ev => { if (dragging) setY(trackY(ev)); });
track.addEventListener('pointerup', () => { dragging = false; });

// ---------- render loop ----------
let pending = false;
function setY(y) { Y = clamp(y, MINY, MAXY); render(); }
function render() {
  if (pending) return; pending = true;
  requestAnimationFrame(() => {
    pending = false;
    $('year').textContent = fmt(roundY(Y));
    curAct = drawPolities();
    drawLayers();
    drawPins();
    placeOverlay();
    drawPanel();
    drawHandle();
    if (quiz?.mode === 'when' && quiz.phase === 'ask') $('lock').textContent = `Lock in ${fmt(roundY(Y))}`;
    snap();
  });
}

let lastT = 0;
function tick(t) {
  if (!playing) return;
  const dt = Math.min(.1, (t - (lastT || t)) / 1000); lastT = t;
  const f = y2f(Y) + dt * .006 * speed;
  if (f >= 1) { setY(MAXY); togglePlay(false); return; }
  setY(f2y(f));
  requestAnimationFrame(tick);
}
function togglePlay(v = !playing) {
  playing = v; lastT = 0;
  $('play').innerHTML = v ? '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M3 2l11 6-11 6z"/></svg>';
  $('play').setAttribute('aria-label', v ? 'Pause' : 'Play');
  if (v) { if (Y >= MAXY) Y = MINY; requestAnimationFrame(tick); }
}

// ---------- controls ----------
function setLvl(n) {
  lvl = n;
  document.querySelectorAll('#lvl button').forEach(b => b.classList.toggle('on', +b.dataset.l === n));
  $('pplsec').hidden = false;
  lastSig = ''; drawTimeline(); render(); snap();
}
$('lvl').onclick = ev => { const b = ev.target.closest('[data-l]'); if (b) setLvl(+b.dataset.l); };
function drawLayerUI() {
  $('laypop').innerHTML = LAYERS.map(l => `<label><input type="checkbox" id="ly-${l.k}" ${on.has(l.k) ? 'checked' : ''} ${L[l.k]?.length ? '' : 'disabled'}><i style="background:${l.c}"></i><span>${esc(l.n)}<small>${esc(L[l.k]?.length ? l.d : 'Not loaded')}</small></span></label>`).join('');
  $('laybtn').classList.toggle('has', on.size > 0);
  $('laybtn').textContent = on.size ? `Layers · ${on.size}` : 'Layers';
  $('legend').innerHTML = LAYERS.filter(l => on.has(l.k)).map(l => `<span><i style="background:${l.c}"></i>${esc(l.n)}</span>`).join('');
}
function toggleLayer(k, v = !on.has(k)) { v ? on.add(k) : on.delete(k); drawLayerUI(); lastSig = ''; render(); }
$('laybtn').onclick = () => { const p = $('laypop'); p.hidden = !p.hidden; $('laybtn').setAttribute('aria-expanded', String(!p.hidden)); };
$('laypop').onchange = ev => { const k = ev.target.id.replace('ly-', ''); toggleLayer(k, ev.target.checked); };
$('play').onclick = () => togglePlay();
$('speed').onchange = e => { speed = +e.target.value; };
const step = dir => setY(f2y(y2f(Y) + dir * .004));
$('back').onclick = () => step(-1);
$('fwd').onclick = () => step(1);
$('zin').onclick = () => svg.transition().call(zoom.scaleBy, 1.6);
$('zout').onclick = () => svg.transition().call(zoom.scaleBy, 1 / 1.6);
$('zreset').onclick = () => resetView();
$('sheetbtn').onclick = () => $('panel').classList.toggle('closed');
$('chPrev').onclick = () => { const i = CH.indexOf(chapterAt(Y)); if (i > 0) setY(CH[i - 1].start); };
$('chNext').onclick = () => { const i = CH.indexOf(chapterAt(Y)); if (i < CH.length - 1) setY(CH[i + 1].start); };
$('chDeep').onclick = openChapter;
svg.on('click', ev => { if (quiz?.mode === 'where' && quiz.phase === 'ask') return guessWhere(ev); if (sel) clearSel(); });
addEventListener('keydown', ev => {
  if (ev.target.closest('input,select,textarea')) return;
  if (ev.key === 'ArrowRight') { step(ev.shiftKey ? 5 : 1); ev.preventDefault(); }
  else if (ev.key === 'ArrowLeft') { step(ev.shiftKey ? -5 : -1); ev.preventDefault(); }
  else if (ev.key === ' ') { togglePlay(); ev.preventDefault(); }
  else if (ev.key === 'Escape') { if (!$('reader').hidden) $('reader').hidden = true; else clearSel(); $('results').classList.remove('on'); $('laypop').hidden = true; }
});
document.addEventListener('click', ev => {
  if (!ev.target.closest('#searchwrap')) $('results').classList.remove('on');
  if (!ev.target.closest('#laywrap')) $('laypop').hidden = true;
});

// ---------- search ----------
let hits = [], hi = 0;
$('search').addEventListener('input', ev => {
  const q = ev.target.value.trim().toLowerCase();
  if (q.length < 2) { $('results').classList.remove('on'); return; }
  const all = [...P, ...PP, ...E, ...Object.entries(L).filter(([k]) => k !== 'modern').flatMap(([, v]) => v)];
  hits = all.filter(o => nameOf(o).toLowerCase().includes(q))
    .sort((a, b) => nameOf(b).toLowerCase().startsWith(q) - nameOf(a).toLowerCase().startsWith(q) || (a.tier ?? 1) - (b.tier ?? 1)).slice(0, 14);
  hi = 0; showHits();
});
function showHits() {
  $('results').innerHTML = hits.length ? hits.map((o, i) => `<button data-h="${i}" class="${i === hi ? 'act' : ''}">${esc(nameOf(o))}<small>${esc(spanOf(o))} · ${esc(kindOf(o))}</small></button>`).join('') : '<div class="empty" style="padding:10px 12px">No matches</div>';
  $('results').classList.add('on');
}
function pick(o) { $('results').classList.remove('on'); $('search').value = ''; $('search').blur(); if (!vis(o)) setLvl(Math.max(lvl, o.tier)); open(o); }
$('results').addEventListener('click', ev => { const b = ev.target.closest('[data-h]'); if (b) pick(hits[+b.dataset.h]); });
$('search').addEventListener('keydown', ev => {
  if (!$('results').classList.contains('on')) return;
  if (ev.key === 'ArrowDown') { hi = Math.min(hits.length - 1, hi + 1); showHits(); ev.preventDefault(); }
  else if (ev.key === 'ArrowUp') { hi = Math.max(0, hi - 1); showHits(); ev.preventDefault(); }
  else if (ev.key === 'Enter' && hits[hi]) pick(hits[hi]);
});

// ---------- quiz ----------
const redact = s => s.replace(/\b(c\.\s*)?\d{3,5}s?\b(\s*(BCE|BC|CE|AD))?/g, '…');
function startQuiz() {
  togglePlay(false); clearSel(); $('reader').hidden = true;
  const pool = E.filter(e => e.text && vis(e)).sort(() => Math.random() - .5).slice(0, 10);
  quiz = {pool, i: 0, score: 0, mode: null, phase: null};
  nextQ();
}
function nextQ() {
  gQuiz.selectAll('*').remove();
  if (quiz.i >= quiz.pool.length) return endQuiz();
  const e = quiz.pool[quiz.i];
  quiz.e = e; quiz.mode = quiz.i % 2 ? 'where' : 'when'; quiz.phase = 'ask';
  const head = `<div class="qh"><span>Question ${quiz.i + 1} of ${quiz.pool.length}</span><span>Score ${quiz.score}</span></div>`;
  if (quiz.mode === 'when') {
    setY(f2y(clamp(e.f + (Math.random() - .5) * .3, .02, .98)));
    $('quiz').innerHTML = `${head}<div class="ask">When did this happen? Drag or scroll the timeline.</div><h2>${esc(e.title)}</h2><p>${esc(redact(e.text))}</p><div class="row"><button id="lock" class="primary">Lock in</button><button id="qquit">Stop quiz</button></div>`;
    $('lock').onclick = revealWhen;
  } else {
    setY(e.year); resetView(500);
    $('quiz').innerHTML = `${head}<div class="ask">Where did this happen? Click the map. It shows the world in ${esc(fmt(e.year))}.</div><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p><div class="row"><button id="qquit">Stop quiz</button></div>`;
  }
  $('quiz').hidden = false;
  $('qquit').onclick = endQuiz;
  render();
}
function revealWhen() {
  const e = quiz.e, err = Math.abs(y2f(Y) - e.f), pts = Math.max(0, Math.round(100 - err * 900));
  const off = Math.abs(roundY(Y) - e.year);
  quiz.score += pts; quiz.phase = 'reveal';
  setY(e.year); sel = e; flyPoint(e.xy);
  showResult(pts, `It was ${fmt(e.year)}. You were ${off.toLocaleString('en-US')} year${off === 1 ? '' : 's'} off.`);
}
function guessWhere(ev) {
  const [mx, my] = d3.pointer(ev, svg.node());
  const ll = proj.invert(T.invert([mx, my]));
  if (!ll || isNaN(ll[0])) return;
  const e = quiz.e, km = Math.round(d3.geoDistance(ll, [e.lon, e.lat]) * 6371), pts = Math.max(0, Math.round(100 - km / 30));
  quiz.score += pts; quiz.phase = 'reveal';
  const g = proj(ll);
  gQuiz.append('line').attr('class', 'guessline').attr('data-xy', JSON.stringify([...g, ...e.xy]));
  gQuiz.append('circle').attr('class', 'guess').attr('r', 6).attr('data-xy', JSON.stringify(g));
  sel = e; render();
  showResult(pts, `Your guess was ${km.toLocaleString('en-US')} km away.`);
}
function showResult(pts, line) {
  const e = quiz.e;
  $('quiz').innerHTML = `<div class="qh"><span>Question ${quiz.i + 1} of ${quiz.pool.length}</span><span>Score ${quiz.score}</span></div><div class="score">+${pts}</div><p><b>${esc(e.title)}</b>, ${esc(fmt(e.year))}. ${esc(line)}</p><p>${PL(e.text)}</p><div class="row"><button id="qnext" class="primary">${quiz.i + 1 < quiz.pool.length ? 'Next question' : 'See result'}</button><button id="qquit">Stop quiz</button></div>`;
  $('qnext').onclick = () => { quiz.i++; sel = null; nextQ(); };
  $('qquit').onclick = endQuiz;
}
function endQuiz() {
  if (quiz && quiz.i >= quiz.pool.length) {
    $('quiz').innerHTML = `<div class="score">${quiz.score} / ${quiz.pool.length * 100}</div><p>${quiz.score > 700 ? 'Superb sense of time and place.' : quiz.score > 450 ? 'Solid. A few more journeys through the timeline and you will be sharp.' : 'Every historian starts somewhere. Explore the eras you missed and try again.'}</p><div class="row"><button id="qagain" class="primary">Play again</button><button id="qclose">Close</button></div>`;
    $('qagain').onclick = startQuiz;
    $('qclose').onclick = () => { $('quiz').hidden = true; };
  } else $('quiz').hidden = true;
  quiz = null; gQuiz.selectAll('*').remove(); sel = null; $('detail').hidden = true; render();
}
$('quizbtn').onclick = startQuiz;

// ---------- persistence across reloads ----------
function snap() { window.claude?.hot?.snapshot?.(() => ({Y, lvl, on: [...on]})); }
addEventListener('claude:export', e => e.detail.setRows('#evlist', E.map(x => ({Year: fmt(x.year), Event: x.title, Category: x.category, Description: x.text}))));

// ---------- boot ----------
async function boot(saved) {
  try {
    const soft = u => load(u).catch(err => { console.warn(err.message); return {}; });
    const [topo, ctry, ...rest] = await Promise.all([
      load('data/land-50m.json'), soft('data/countries-110m.json'),
      ...ERAS.map(k => soft(`data/era-${k}.json`)),
      ...ERAS.map(k => soft(`data/deep-${k}.json`)),
      ...LAYERS.filter(l => l.k !== 'modern').map(l => soft(`data/layer-${l.k}.json`)),
      soft('data/gazetteer.json'),
    ]);
    const gaz = rest.pop();
    land = topojson.feature(topo, topo.objects.land);
    if (ctry.objects) {
      borders = topojson.mesh(ctry, ctry.objects.countries, (a, b) => a !== b);
      L.modern = topojson.feature(ctry, ctry.objects.countries).features.filter(f => f.properties?.name).map(f => {
        const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
        let best = null, ba = 0;
        for (const c of polys) { const g = {type: 'Polygon', coordinates: c}, a = path.area(g); if (a > ba) { ba = a; best = g; } }
        return {id: 'm:' + f.id, name: f.properties.name, c: best ? path.centroid(best) : [0, 0], area: ba};
      }).sort((a, b) => b.area - a.area);
    }
    const n = ERAS.length;
    prep(rest.slice(0, n), rest.slice(n, 2 * n), rest.slice(2 * n));
    // gazetteer plus every capital and city the data already locates
    const extra = [];
    for (const p of P) if (p.capital?.name && p.capital.lon != null) extra.push({name: p.capital.name, lon: p.capital.lon, lat: p.capital.lat});
    for (const c of L.cities || []) { const m = c.name.match(/^(.*?)\s*\((.*)\)$/); extra.push({name: m ? m[1] : c.name, aliases: m ? m[2].split(/,\s*/) : [], lon: c.lon, lat: c.lat}); }
    setGazetteer([...(Array.isArray(gaz) ? gaz : []), ...extra]);
    buildMap();
    svg.call(zoom.transform, fit());
    tro.observe(track);
    const sro = new ResizeObserver(() => svg.call(zoom.transform, fit()));
    sro.observe($('stage'));
    if (typeof saved?.Y === 'number') Y = saved.Y;
    if (saved?.on) for (const k of saved.on) if (L[k]?.length) on.add(k);
    drawLayerUI();
    if (innerWidth <= 900) $('panel').classList.add('closed');
    setLvl(saved?.lvl || 1);
    $('loading').remove();
  } catch (err) {
    msg.textContent = 'Could not load the atlas data: ' + err.message;
  }
}
const hot = window.claude?.hot;
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
