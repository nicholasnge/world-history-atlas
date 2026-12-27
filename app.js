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
const fmtPop = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 1 : 2) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : n >= 1000 ? Math.round(n / 1000) + ',000' : String(Math.round(n));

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
  gCtry = zg.append('g');
  gPol = zg.append('g').attr('clip-path', 'url(#landclip)');
  gRel = zg.append('g').attr('clip-path', 'url(#landclip)');
  gRoute = zg.append('g');
  gPlaceZ = zg.append('g');
  gCity = ov.append('g');
  gTCity = ov.append('g');
  gStop = ov.append('g');
  gLab = ov.append('g');
  gPin = ov.append('g');
  gQuiz = ov.append('g');
  gPlace = ov.append('g');
}

// Today: plain scroll zooms. wheelHold swallows the rest of the scroll that carried you in from the past.
let wheelHold = 0;
const zoom = d3.zoom().scaleExtent([1, 1]).filter(ev => ev.type === 'wheel' ? ev.ctrlKey || (isToday() && performance.now() > wheelHold) : !ev.button)
  .on('zoom', ev => { T = ev.transform; zg.attr('transform', T); placeOverlay(); });
svg.call(zoom).on('dblclick.zoom', null);

let k0 = 1;
const inset = () => innerWidth <= 900 ? 0 : isToday() ? 30 : 101;   // map height hidden behind the timeline
function fit() {
  const r = $('stage').getBoundingClientRect(), st = {width: r.width, height: r.height - inset(), top: r.top};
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
  if (isToday()) {   // on the map only the tail of the arriving scroll gets here; on the timeline, scrolling up leaves
    if (ev.currentTarget.id === 'map') wheelHold = performance.now() + 250;
    else if (d < 0) setY(TODAY0 - 1);
    return;
  }
  setY(f2y(y2f(Y) + d * (ev.shiftKey ? .00012 : .000013)));
  if (isToday()) wheelHold = performance.now() + 400;
}
$('map').addEventListener('wheel', wheelTime, {passive: false});
$('tl').addEventListener('wheel', wheelTime, {passive: false});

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
  const act = isToday() ? [] : P.filter(alive).map(p => ({p, s: shapeAt(p)}))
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
  svg.classed('relon', on.has('religion')).classed('modon', on.has('modern') && !isToday());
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

  curCities = on.has('cities') ? (L.cities || []).filter(it => alive(it) && (isToday() ? it === sel : vis(it) || it === sel)).map(it => ({it, pop: popAt(it)})).filter(o => o.pop > 0) : [];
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
  if (on.has('modern') || isToday()) for (const m of L.modern || []) {
    const a = m.area * T.k * T.k; if (a < 250) continue;
    const x = X(m.c), y = Yp(m.c), w = m.name.length * 6.2 + 4;
    if (x < 0 || y < 0 || x > st.width || y > st.height) continue;
    // colouring by a measure: its figure goes on a second line, nudged up or down to fit, dropped where only the name fits
    const mt = MET(metric), v = isToday() && mt.l ? m.s?.[mt.k] : null;
    let sub = v != null ? mt.l(v) : '';
    const w2 = Math.max(w, sub.length * 6.6 + 4);
    const two = dy => [x - w2 / 2, y + dy - 13, x + w2 / 2, y + dy + 13];
    const dy = sub ? [0, -6, 6, -12, 12].find(d => fits(two(d))) : null;
    if (dy == null) sub = '';
    const box = sub ? two(dy) : [x - w / 2, y - 7, x + w / 2, y + 7];
    if (!fits(box)) continue;
    placed.push(box); labs.push({id: m.id, name: m.name, sub, x, y: sub ? y + dy - 6.5 : y, big: false, extra: isToday() ? '' : ' ml'});
  }
  placeTodayCities(st, X, Yp, placed, fits);
  gLab.selectAll('text').data(labs, d => d.id).join('text')
    .attr('class', d => 'lab' + (d.big ? ' big' : '') + d.extra).attr('x', d => d.x).attr('y', d => d.y + 4)
    .style('font-style', d => d.extra === ' rl' ? 'italic' : null).text(d => d.name)
    .filter(d => d.sub).append('tspan').attr('class', 'sub').attr('x', d => d.x).attr('dy', 13).text(d => d.sub);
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
  curEv = isToday() ? [] : E.filter(e => e.year <= Y && e.year > Y - w && vis(e));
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
  if (isToday()) return drawTodayPanel();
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
const kindOf = o => o.t === 'u' ? (o.cap ? 'capital today' : 'city today') : o.t === 'c' ? (o.pf?.status === 'territory' ? 'territory today' : 'country today') : o.t === 'p' ? `${o.kind} · ${RNAME[o.region] || o.region}` : o.t === 'e' ? o.category : o.t === 'q' ? o.role : LAYERS.find(l => l.k === o.layer)?.n.replace(/s$/, '') || '';
const spanOf = o => o.t === 'u' ? CBY.get(o.ctry)?.name || 'Today' : o.t === 'c' ? RNAME[o.region] || 'Today' : o.t === 'e' ? fmt(o.year) : o.t === 'q' ? (o.living ? `born ${fmt(o.born)}` : `${fmt(o.born)} – ${fmt(o.died)}`) : o.kind === 'city' ? `founded c. ${fmt(o.start)}${o.end < 2027 ? ', abandoned ' + fmt(o.end) : ''}` : fmtSpan(o.start, o.end);
const nameOf = o => o.title || o.name;
const blurb = o => o.summary || o.text || o.pf?.line || '';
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
  if (o.t === 'c') {
    const d = $('detail');
    d.innerHTML = countryCard(o); d.hidden = false;
    d.onclick = ev => {
      const b = ev.target.closest('[data-hp]'); if (b) open(P[+b.dataset.hp]);
      if (ev.target.closest('.x')) clearSel();
      if (ev.target.id === 'readmore') openCountryReader(o);
    };
    $('panel').classList.remove('closed'); $('panel').scrollTop = 0;
    if (innerWidth <= 900) d.scrollIntoView({block: 'start'});
    return;
  }
  const d = $('detail'), rel = related(o).filter(vis).sort((a, b) => (a.tier ?? 1) - (b.tier ?? 1) || a.year - b.year).slice(0, 6).sort((a, b) => a.year - b.year);
  const kf = o.shapes?.length > 1 ? `<div class="sub">See its extent in</div><div class="kf">${o.shapes.map(s => `<button data-y="${s.year}">${esc(fmt(s.year))}</button>`).join('')}</div>` : '';
  const pop = o.kind === 'city' && popAt(o) ? `<div class="sub">Population now: about ${esc(fmtPop(popAt(o)))}</div>` : '';
  const pol = o.t === 'e' && o.polity && P.find(p => p.id === o.polity);
  d.innerHTML = `<h2>${esc(nameOf(o))}</h2><div class="meta">${esc(spanOf(o))} · ${esc(kindOf(o))}</div><p>${PL(blurb(o))}</p>${pop}
    ${o.capital ? `<div class="sub">Capital: ${PL(o.capital.name)}</div>` : ''}${kf}${o.t === 'p' ? todayChips(o) : ''}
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
    const tc = ev.target.closest('[data-tc]'); if (tc) open(CBY.get(tc.dataset.tc));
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
  if (o.t === 'c') {
    if (!isToday()) { histY = Y; togglePlay(false); setY(MAXY); }
    flyTo(o.b, 5);
    if (o.area < 15) gQuiz.append('circle').attr('class', 'person csel').attr('r', 10).attr('data-xy', JSON.stringify(o.c));
  } else if (o.t === 'p' || o.kind === 'area') {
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
  let x1 = st.width, y1 = st.height - inset();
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
  if (fly) {   // only a click moves the view; hovering just marks the place
    const v = visRect();
    const rr = (g.r || 60) / 111.2 * (W0 / 360) * 1.6;
    const k = clamp(Math.min(v.x1 - v.x0, v.y1 - v.y0) / (rr * 2 + 40), k0 * 1.5, k0 * 9);
    svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity.translate((v.x0 + v.x1) / 2 - xy[0] * k, (v.y0 + v.y1) / 2 - xy[1] * k).scale(k));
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
function setY(y) {
  Y = clamp(y, MINY, MAXY);
  if (!quiz && isToday()) Y = MAXY;   // the present is one place, not six years of scrolling
  render();
}
function render() {
  if (pending) return; pending = true;
  requestAnimationFrame(() => {
    pending = false;
    $('year').textContent = fmt(roundY(Y));
    $('todaybtn').classList.toggle('on', isToday());
    const back = histY != null ? '← Back to ' + fmt(roundY(histY)) : '← Back in time';
    $('todaybtn').textContent = isToday() ? back : 'Today';
    $('backbtn').textContent = back;
    if ($('app').classList.toggle('today', isToday() && !quiz)) $('chap').textContent = 'Today view · the world now';
    $('hint').textContent = isToday() ? 'Scroll to zoom · drag to pan · click a country' : 'Scroll to travel through time (Shift = faster) · Ctrl+scroll or pinch to zoom · drag to pan';
    curAct = drawPolities();
    drawCountries();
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
$('todaybtn').onclick = $('backbtn').onclick = goToday;
$('speed').onchange = e => { speed = +e.target.value; };
const step = dir => setY(isToday() && dir < 0 ? TODAY0 - 1 : f2y(y2f(Y) + dir * .004));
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
  const all = [...C.filter(c => c.s || c.pf), ...P, ...PP, ...E, ...Object.entries(L).filter(([k]) => k !== 'modern').flatMap(([, v]) => v), ...CT];
  hits = all.filter(o => nameOf(o).toLowerCase().includes(q))
    .sort((a, b) => nameOf(b).toLowerCase().startsWith(q) - nameOf(a).toLowerCase().startsWith(q) || (a.tier ?? 1) - (b.tier ?? 1)).slice(0, 14);
  hi = 0; showHits();
});
function showHits() {
  $('results').innerHTML = hits.length ? hits.map((o, i) => `<button data-h="${i}" class="${i === hi ? 'act' : ''}">${esc(nameOf(o))}<small>${esc(spanOf(o))} · ${esc(kindOf(o))}</small></button>`).join('') : '<div class="empty" style="padding:10px 12px">No matches</div>';
  $('results').classList.add('on');
}
function pick(o) { $('results').classList.remove('on'); $('search').value = ''; $('search').blur(); if (o.t === 'u') return openCity(o, true); if (!vis(o)) setLvl(Math.max(lvl, o.tier)); open(o); }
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

// ---------- today view: the end of the timeline shows the present-day world ----------
// The present is a moment in time, not a layer: from TODAY0 on, hand-drawn polities give way to
// real country borders, coloured by a chosen measure, with country cards in the panel.
const TODAY0 = 2020;
const isToday = () => Y >= TODAY0;
let C = [], CBY = new Map(), WORLD = null, metric = 'none', histY = null;
const SEQ = ['#0e3d7e', '#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7', '#cce3fd'];   // dark -> light: low values recede into the night map
const RED2 = '#b8393a', RED1 = '#eb6263', MID = '#6b7475', BL1 = '#1b64be', BL2 = '#338ced', BL3 = '#9dc8f7';
const fmtMoney = n => n >= 1e12 ? '$' + (n / 1e12).toFixed(n >= 1e13 ? 0 : 1) + ' trillion' : n >= 1e9 ? '$' + (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + ' billion'
  : n >= 1e6 ? '$' + Math.round(n / 1e6) + ' million' : '$' + Math.round(n).toLocaleString('en-US');
const short$ = n => n >= 1e12 ? '$' + n / 1e12 + 'T' : n >= 1e9 ? '$' + n / 1e9 + 'B' : n >= 1e3 ? '$' + n / 1e3 + 'k' : '$' + n;
const shortN = n => n >= 1e9 ? n / 1e9 + 'B' : n >= 1e6 ? n / 1e6 + 'M' : n >= 1e3 ? n / 1e3 + 'k' : String(n);
// compact figures for map labels: 176M, 1.42B, 8.3k
const compact = n => {
  for (const [d, u] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']]) if (n >= d * .9995) {
    const q = n / d; return q.toFixed(d >= 1e9 ? (q < 9.995 ? 2 : q < 99.95 ? 1 : 0) : q < 9.95 ? 1 : 0) + u;
  }
  return String(Math.round(n));
};
const compact$ = n => '$' + compact(n);
const pct = n => (Math.abs(n) < 10 ? n.toFixed(1) : Math.round(n)) + '%';
const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1) + '%';
const fmtDens = n => (n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US')) + ' people per km²';
const METRICS = [
  {k: 'none', n: 'Region (political map)'},
  // labels and ranking show the head count; the colour shows density (ck = the stat that sets the colour)
  {k: 'pop', n: 'Population', ck: 'density', cv: n => fmtDens(n), b: [10, 30, 75, 150, 300, 600], v: n => fmtPop(n), s: String, l: compact, note: 'Colour: people per km² of land. Figures on the map: total population.'},
  {k: 'gdp', n: 'GDP (size of economy)', b: [1e10, 3e10, 1e11, 3e11, 1e12, 5e12], v: fmtMoney, s: short$, l: compact$},
  {k: 'gdppc', n: 'GDP per person', b: [1000, 2500, 5000, 10000, 25000, 50000], v: fmtMoney, s: short$, l: compact$},
  {k: 'gdppc_ppp', n: 'GDP per person, price-adjusted (PPP)', b: [2500, 5000, 10000, 20000, 40000, 70000], v: fmtMoney, s: short$, l: compact$},
  {k: 'growth', n: 'Economic growth (last year)', b: [-2, 0, 2, 4, 6], cols: [RED2, RED1, MID, BL1, BL2, BL3], v: sgn, s: n => n + '%', l: sgn},
  {k: 'popgrowth', n: 'Population growth per year', b: [-0.5, 0.5, 1.5, 2.5], cols: [RED1, MID, BL1, BL2, BL3], v: sgn, s: n => n + '%', l: sgn},
  {k: 'fertility', n: 'Children per woman', b: [1.3, 1.8, 2.4, 3.5, 5], cols: [RED2, RED1, MID, BL1, BL2, BL3], v: n => n.toFixed(1), s: String, l: n => n.toFixed(1), note: '≈2.1 keeps a population stable'},
  {k: 'life', n: 'Life expectancy', b: [60, 65, 70, 75, 80], v: n => n.toFixed(1) + ' years', s: String, l: n => n.toFixed(1)},
  {k: 'urban', n: 'Share living in cities', b: [20, 35, 50, 65, 80], v: pct, s: n => n + '%', l: pct},
  {k: 'agri', n: 'Farming share of the economy', b: [2, 5, 10, 20, 30], v: pct, s: n => n + '%', l: pct},
];
const MET = k => METRICS.find(m => m.k === k) || METRICS[0];
const metCols = m => m.cols || SEQ.slice(SEQ.length - m.b.length - 1);
function metColour(m, v) {
  if (v == null) return null;
  let i = 0; while (i < m.b.length && v >= m.b[i]) i++;
  return metCols(m)[i];
}
function ctryFill(c) {
  if (metric === 'none') return c.s || c.pf ? c.col : null;
  const m = MET(metric);
  return metColour(m, c.s?.[m.ck || m.k]);
}

function prepCountries(topo, stats, profiles) {
  WORLD = stats.world || null;
  const pf = new Map((Array.isArray(profiles) ? profiles : []).map(p => [p.id, p]));
  const groups = new Map();
  for (const f of topojson.feature(topo, topo.objects.countries).features) {
    const nm = f.properties?.name; if (!nm) continue;
    const key = f.id || 'n:' + nm;
    if (!groups.has(key)) groups.set(key, {key, nm, polys: []});
    const g = groups.get(key);   // features sharing an id (Ashmore and Cartier -> Australia) merge into one country
    g.polys.push(...(f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
  }
  C = [...groups.values()].map(g => {
    const f = {type: 'Feature', geometry: {type: 'MultiPolygon', coordinates: g.polys}};
    let best = null, ba = 0, tot = 0;
    for (const p of g.polys) { const gg = {type: 'Polygon', coordinates: p}, a = path.area(gg); tot += a; if (a > ba) { ba = a; best = gg; } }
    const s = stats[g.key], prof = pf.get(g.key);
    // Taiwan and Kosovo have no land area in the source: measure the map shape instead
    if (s?.pop) s.density = s.pop / (s.area || d3.geoArea(f) * 6371 ** 2);
    const c = {id: 'm:' + g.key, key: g.key, t: 'c', name: prof?.name || g.nm, f, d: path(f) || '', b: path.bounds(f),
      c: best ? path.centroid(best) : [0, 0], area: tot, s, pf: prof, region: s?.region || 'oceania'};
    c.col = colour({id: c.key, region: c.region});
    if (prof?.capital?.lon != null) c.cap = [prof.capital.lon, prof.capital.lat];
    return c;
  }).filter(c => c.d).sort((a, b) => b.area - a.area);
  CBY = new Map(C.map(c => [c.key, c]));
}

// sample points inside each country, for linking countries to the polities that held their ground
function samplesOf(c) {
  if (c.pts) return c.pts;
  const [[x0, y0], [x1, y1]] = d3.geoBounds(c.f);
  const X1 = x1 < x0 ? x1 + 360 : x1, pts = [];
  for (let div = 6; div <= 24 && pts.length < 6; div *= 2) {
    pts.length = 0;
    const sx = (X1 - x0) / div, sy = (y1 - y0) / div;
    for (let i = 0.5; i < div; i++) for (let j = 0.5; j < div; j++) {
      let lon = x0 + i * sx; if (lon > 180) lon -= 360;
      const q = [lon, y0 + j * sy];
      if (d3.geoContains(c.f, q)) pts.push(q);
    }
    if (div === 6 && (X1 - x0) * (y1 - y0) > 400) break;   // big country: 6x6 grid is plenty
  }
  if (!pts.length) { const q = proj.invert(c.c); if (q) pts.push(q); if (c.cap) pts.push(c.cap); }
  return (c.pts = pts.length > 40 ? pts.filter((_, i) => i % Math.ceil(pts.length / 40) === 0) : pts);
}
const boxHit = (a, b) => a && b && a[0][0] <= b[1][0] && a[1][0] >= b[0][0] && a[0][1] <= b[1][1] && a[1][1] >= b[0][1];
// past polities on this country's soil: capital inside it, or covering a good share of it at some keyframe
function historyOf(c) {
  if (c.hist) return c.hist;
  const pts = samplesOf(c), out = [];
  for (const p of P) {
    if (p.kind === 'bloc') continue;
    let share = 0;
    for (const s of p.shapes) {
      if (!s.g.geometries.length || !boxHit(s.b, c.b)) continue;
      let n = 0; for (const q of pts) if (d3.geoContains(s.g, q)) n++;
      share = Math.max(share, n / pts.length);
    }
    const cp = p.capital?.lon != null && proj([p.capital.lon, p.capital.lat]);
    const capIn = !!cp && boxHit([cp, cp], c.b) && d3.geoContains(c.f, [p.capital.lon, p.capital.lat]);
    // hand-drawn borders are good to a degree or two, so small countries count any real overlap
    const thr = c.area < 15 ? 0.01 : c.area < 200 ? 0.12 : 0.25;
    if (capIn || share >= thr) out.push({p, share, capIn});
  }
  out.sort((a, b) => a.p.start - b.p.start);
  return (c.hist = out);
}
// present-day countries covering a polity's territory at the shown keyframe
function todayOf(p) {
  const s = shapeAt(p, alive(p) ? Y : p.shapes[Math.min(1, p.shapes.length - 1)].year);
  if (!s.g.geometries.length) return [];
  const out = [];
  for (const c of C) {
    if (!c.s || !boxHit(s.b, c.b)) continue;
    const pts = samplesOf(c);
    let n = 0; for (const q of pts) if (d3.geoContains(s.g, q)) n++;
    if (n / pts.length >= (c.area < 15 ? 0.01 : c.area < 200 ? 0.2 : 0.3)) out.push(c);
  }
  return out.sort((a, b) => b.area - a.area);
}

let gCtry;
function drawCountries() {
  const data = isToday() ? C : [];
  gCtry.selectAll('path.ctry').data(data, c => c.key).join(
    en => en.append('path').attr('class', 'ctry').attr('d', c => c.d)
      .on('pointerenter', ev => ev.currentTarget.classList.add('hov'))
      .on('pointermove', (ev, c) => tipOn(ev, ctryTip(c)))
      .on('pointerleave', ev => { tipOff(); ev.currentTarget.classList.remove('hov'); })
      .on('click', (ev, c) => { if (quiz?.mode === 'where' && quiz.phase === 'ask') return; ev.stopPropagation(); if (c.s || c.pf) open(c); }),
    up => up, ex => ex.remove()
  ).attr('fill', c => ctryFill(c) || 'var(--land)').attr('fill-opacity', metric === 'none' ? .6 : .92)
    .classed('nod', c => !ctryFill(c)).classed('sel', c => c === sel);
  gCtry.classed('cdim', sel?.t === 'c' && isToday());
  drawTodayKey();
}
function ctryTip(c) {
  const m = MET(metric), v = c.s?.[m.k];
  const line = m.k === 'none' ? (c.pf?.line ? '' : RNAME[c.region] || '') : v != null ? `${m.n}: ${m.v(v)}${m.ck && c.s[m.ck] != null ? ' · ' + m.cv(c.s[m.ck]) : ''}` : `${m.n}: no data`;
  return `<b>${esc(c.name)}</b>${esc(line || (c.s ? 'Population ' + fmtPop(c.s.pop) : ''))}`;
}
function drawTodayKey() {
  const k = $('todaykey'), show = isToday() && !quiz;
  k.hidden = !show;
  $('legend').style.bottom = show ? 'calc(' + (k.offsetHeight + 26) + 'px + var(--tlh))' : '';
  if (!show || k.dataset.m === metric) return;
  k.dataset.m = metric;
  const m = MET(metric);
  const sw = m.b ? metCols(m).map((c, i) => `<span><i style="background:${c}"></i>${esc(i === 0 ? '<' + m.s(m.b[0]) : m.s(m.b[i - 1]) + '+')}</span>`).join('') + '<span><i style="background:var(--land);outline:1px dashed #5b7070;outline-offset:-1px"></i>no data</span>' : '';
  k.innerHTML = `<label>Colour by <select id="metsel" aria-label="Colour countries by">${METRICS.map(x => `<option value="${x.k}" ${x.k === metric ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>
    ${sw ? `<div class="sw">${sw}</div>` : ''}${m.note ? `<div class="note">${esc(m.note)}</div>` : ''}`;
  $('metsel').onchange = ev => setMetric(ev.target.value);
  $('legend').style.bottom = `calc(${k.offsetHeight + 26}px + var(--tlh))`;
}
function setMetric(k) { metric = k; lastSig = ''; render(); snap(); }
function goToday() {
  if (isToday()) { setY(histY ?? 1900); histY = null; }
  else { histY = Y; togglePlay(false); setY(MAXY); }
}

// ---------- today panel: world figures, regions, ranking; all follow the chosen measure ----------
let rkDir = 'hi';
const ranked = m => C.filter(c => c.s?.[m.k] != null && (c.pf?.status !== 'territory' || c.s.pop > 1e6)).sort((a, b) => b.s[m.k] - a.s[m.k]);
function regionRows(m) {
  const by = d3.group(C.filter(c => c.s), c => c.s.region), out = [];
  for (const [r, cs] of by) {
    let v;
    if (m.k === 'pop' || m.k === 'gdp') v = d3.sum(cs, c => c.s[m.k]);
    else if (m.k === 'gdppc') { const q = cs.filter(c => c.s.gdp && c.s.pop); v = d3.sum(q, c => c.s.gdp) / d3.sum(q, c => c.s.pop); }
    else {
      const wt = m.k === 'growth' || m.k === 'agri' ? 'gdp' : 'pop', q = cs.filter(c => c.s[m.k] != null && c.s[wt]);
      v = d3.sum(q, c => c.s[m.k] * c.s[wt]) / d3.sum(q, c => c.s[wt]);
    }
    if (isFinite(v)) out.push({r, v});
  }
  return out.sort((a, b) => b.v - a.v);
}
function drawTodayPanel() {
  const sig = ['today', metric, lvl, rkDir].join('|');
  if (sig === lastSig) return;
  lastSig = sig;
  const m = metric === 'none' ? MET('pop') : MET(metric), w = WORLD || {};
  $('wstats').innerHTML = [['pop', 'People'], ['gdp', 'World economy'], ['gdppc', 'GDP per person'], ['growth', 'Economic growth'], ['life', 'Life expectancy'], ['fertility', 'Children per woman'], ['urban', 'Living in cities'], ['popgrowth', 'Population growth']]
    .filter(([k]) => w[k] != null).map(([k, n]) => `<button data-k="${k}" class="${k === metric ? 'on' : ''}" title="Colour the map by this"><small>${n}</small><b>${esc(MET(k).v(w[k]))}</b></button>`).join('') || '<div class="empty">Present-day figures did not load.</div>';
  $('wstats').onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) setMetric(b.dataset.k === metric ? 'none' : b.dataset.k); };

  const rows = regionRows(m), mx = d3.max(rows, o => Math.abs(o.v)), sum = m.k === 'pop' || m.k === 'gdp' ? d3.sum(rows, o => o.v) : 0;
  $('regT').textContent = m.n;
  $('reglist').innerHTML = rows.map(o => `<div class="reg"><span>${esc(RNAME[o.r] || o.r)}</span><span class="v">${esc(m.v(o.v))}${sum ? ' · ' + pct(o.v / sum * 100) : ''}</span><div class="bar"><i style="width:${Math.abs(o.v) / mx * 100}%;background:hsl(${HUE[o.r] ?? 0} 65% 58%)"></i></div></div>`).join('');

  const all = ranked(m), n = lvl === 1 ? 10 : lvl === 2 ? 25 : all.length, hi = rkDir === 'hi';
  const show = hi ? all.slice(0, n) : all.slice(-n).reverse();
  $('rkT').textContent = m.n;
  $('rkN').textContent = `${show.length} of ${all.length}`;
  document.querySelectorAll('.seg [data-dir]').forEach(b => { b.classList.toggle('on', b.dataset.dir === rkDir); b.onclick = () => { rkDir = b.dataset.dir; drawTodayPanel(); }; });
  $('rklist').innerHTML = show.map((c, i) => `<li><button data-rk="${i}"><span class="y">${hi ? i + 1 : all.length - i}</span><span class="t">${esc(c.name)}</span><span class="v">${esc(m.v(c.s[m.k]))}</span></button></li>`).join('');
  $('rklist').onclick = ev => { const b = ev.target.closest('[data-rk]'); if (b) open(show[+b.dataset.rk]); };
}

// ---------- today's major cities: more appear as you zoom in ----------
let CT = [], gTCity;
// 9 cities for big countries, 5 for mid-sized, 3 for small; capital first, then Natural Earth's importance order
const cityCap = s => !s ? 3 : s.pop > 1e8 || s.area > 1.8e6 ? 9 : s.pop > 1e7 ? 5 : 3;
// these come first where the automatic order chooses oddly; the rest of the limit fills up automatically
const CITY_SKIP = new Set(['Delhi', 'Cayenne']);   // Delhi doubles New Delhi; Cayenne is in French Guiana
const CITY_PICK = {
  '156': 'Beijing|Shanghai|Guangzhou|Shenzhen|Chengdu|Wuhan',
  '356': 'New Delhi|Mumbai|Kolkata|Bengaluru|Chennai|Hyderabad',
  '250': 'Paris|Lyon|Marseille',
  '756': 'Bern|Zürich|Geneva',
  '643': 'Moscow|St. Petersburg|Novosibirsk|Yekaterinburg|Kazan|Vladivostok',
  '392': 'Tokyo|Ōsaka|Nagoya|Sapporo|Fukuoka|Hiroshima',
  '818': 'Cairo|Alexandria|Luxor|Aswan|Suez',
  '566': 'Abuja|Lagos|Kano|Ibadan|Port Harcourt',
  '586': 'Islamabad|Karachi|Lahore|Multan|Peshawar',
  '840': 'Washington, D.C.|New York|Los Angeles|Chicago|Houston|San Francisco',
  '036': 'Canberra|Sydney|Melbourne|Brisbane|Perth|Adelaide',
  '276': 'Berlin|Hamburg|Munich',
  '826': 'London|Birmingham|Edinburgh',
  '076': 'Brasília|São Paulo|Rio de Janeiro|Salvador|Recife|Manaus',
};
function topCities(all) {
  const keep = new Set();
  for (const [k, cs] of d3.group(all, c => c.ctry)) {
    const pick = CITY_PICK[k]?.split('|') || [];
    cs.filter(c => !CITY_SKIP.has(c.name)).sort((a, b) => b.cap - a.cap || pick.includes(b.name) - pick.includes(a.name) || a.id - b.id).slice(0, cityCap(CBY.get(k)?.s)).forEach(c => keep.add(c));
  }
  return all.filter(c => keep.has(c));
}
function prepCities(rows) {
  CT = (Array.isArray(rows) ? rows : []).map(([name, lon, lat, z, cap, ctry], i) => ({t: 'u', id: i, name, z, cap, ctry, lon, lat, xy: proj([lon, lat])})).filter(c => c.xy);
  // Hidden for now to keep the map calm: only each country's top few cities stay (map and search).
  // To bring back all ~1,200, comment out the next line.
  CT = topCities(CT);
}
function placeTodayCities(st, X, Yp, placed, fits) {
  const out = [];
  if (isToday() && !quiz) {
    const z = Math.max(2.1, Math.log2(W0 * T.k / 256) + .7);   // web-map zoom level, the scale the city ranks are written for; +.7 shows them a little earlier
    const near = new Set(), cell = (x, y) => Math.round(x / 9) + ',' + Math.round(y / 9);
    for (const c of CT) {
      if (c.z > z + (sel?.t === 'c' && sel.key === c.ctry ? 1 : 0)) continue;
      const x = X(c.xy), y = Yp(c.xy);
      if (x < 0 || y < 0 || x > st.width || y > st.height || near.has(cell(x, y)) || !fits([x - 3, y - 3, x + 3, y + 3])) continue;
      near.add(cell(x, y));
      const o = {c, x, y}, w = c.name.length * 5.2;
      // name goes right, left, above or below the dot, wherever there is room; otherwise dot only
      for (const [dx, dy, an] of [[5, 3, 'start'], [-5, 3, 'end'], [0, -5, 'middle'], [0, 12, 'middle']]) {
        const x0 = x + dx - (an === 'end' ? w : an === 'middle' ? w / 2 : 0), box = [x0, y + dy - 10, x0 + w, y + dy + 3];
        if (fits(box)) { placed.push(box); o.lab = [dx, dy, an]; break; }
      }
      placed.push([x - 3, y - 3, x + 3, y + 3]);
      out.push(o);
    }
  }
  const g = gTCity.selectAll('g.tcity').data(out, o => o.c.id).join(en => {
    const g = en.append('g').attr('class', o => 'tcity' + (o.c.cap ? ' iscap' : ''));
    g.append('circle').attr('class', 'hit').attr('r', 9);
    g.append('circle').attr('class', 'dot').attr('r', o => o.c.cap ? 2.5 : 1.8);
    g.append('text').text(o => o.c.name);
    return g.on('pointermove', (ev, o) => tipOn(ev, `<b>${esc(o.c.name)}</b>${esc((o.c.cap ? 'Capital · ' : '') + (CBY.get(o.c.ctry)?.name || ''))}`)).on('pointerleave', tipOff)
      .on('click', (ev, o) => { ev.stopPropagation(); openCity(o.c); });
  }).attr('transform', o => `translate(${o.x},${o.y})`);
  g.select('text').style('display', o => o.lab ? null : 'none').attr('x', o => o.lab?.[0] ?? 0).attr('y', o => o.lab?.[1] ?? 0).attr('text-anchor', o => o.lab?.[2] ?? 'start');
}
// a city opens its country's card; only search moves the view
function openCity(u, fly) {
  if (!isToday()) { histY = Y; togglePlay(false); setY(MAXY); }
  gQuiz.selectAll('.person').remove();
  if (fly) { gQuiz.append('circle').attr('class', 'person csel').attr('r', 10).attr('data-xy', JSON.stringify(u.xy)); flyPoint(u.xy); }
  const c = CBY.get(u.ctry);
  if (c) { sel = c; showDetail(c); }
  render();
}

// ---------- country card and full profile ----------
// year of the figure, and where the country stands in the world on it
const rankOf = (s, k) => { const a = ranked(MET(k)), i = a.findIndex(c => c.s === s); return i < 0 ? '' : ` · #${i + 1} of ${a.length}`; };
const statYr = (s, k) => s?.[k + '_y'] ? `<small>${s[k + '_y']}${rankOf(s, k)}</small>` : '';
function statGrid(s) {
  if (!s) return '';
  const cell = (lab, k, f) => s[k] != null ? `<div><dt>${lab}</dt><dd>${esc(f(s[k]))}${statYr(s, k)}</dd></div>` : '';
  return `<dl class="stats">${cell('Population', 'pop', fmtPop)}${cell('GDP', 'gdp', fmtMoney)}${cell('GDP per person', 'gdppc', fmtMoney)}${cell('Economic growth', 'growth', sgn)}</dl>`;
}
function splitBar(s) {
  if (s?.agri == null || s.industry == null || s.services == null) return '';
  const t = s.agri + s.industry + s.services, c = ['#f2c14e', '#ff7a59', '#338ced'];
  return `<div class="sub">Where the economy's output comes from</div><div class="split">${[s.agri, s.industry, s.services].map((v, i) => `<i style="width:${v / t * 100}%;background:${c[i]}"></i>`).join('')}</div>
    <div class="splitkey"><span><b style="background:${c[0]}"></b>Farming ${pct(s.agri)}</span><span><b style="background:${c[1]}"></b>Industry ${pct(s.industry)}</span><span><b style="background:${c[2]}"></b>Services ${pct(s.services)}</span></div>`;
}
function histChips(c, max) {
  const h = historyOf(c).filter(o => vis(o.p) || o.capIn && (o.p.tier ?? 1) <= lvl + 1);
  const shown = h.length > max ? h.filter(o => (o.p.tier ?? 1) === 1).concat(h.filter(o => (o.p.tier ?? 1) > 1)).slice(0, max).sort((a, b) => a.p.start - b.p.start) : h;
  return {h, html: shown.map(o => `<button class="chip btn" data-hp="${P.indexOf(o.p)}"><i style="background:${o.p.col}"></i>${esc(o.p.name)} <small>${esc(fmt(o.p.start))}</small></button>`).join('')};
}
function countryCard(c) {
  const pf = c.pf || {}, s = c.s;
  const {h, html} = histChips(c, lvl === 1 ? 8 : lvl === 2 ? 16 : 60);
  const notes = (pf.notes || []).slice(0, lvl === 1 ? 1 : 9);
  const facts = [['Capital', pf.capital?.name], ['Languages', pf.languages?.join(', ')], ['Religion', pf.religions], ['Government', pf.government], ['Currency', pf.currency]].filter(f => f[1]);
  const more = lvl > 1 ? `
    ${pf.industries?.length ? `<div class="sub">Major industries</div><div class="chips">${pf.industries.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
    ${pf.exports?.length ? `<div class="sub">Top exports</div><p style="font-size:13.5px">${esc(pf.exports.join(' · '))}</p>` : ''}
    ${s ? `<dl class="stats">${[['Life expectancy', 'life', v => v.toFixed(0) + ' years'], ['Children per woman', 'fertility', v => v.toFixed(1)], ['Living in cities', 'urban', pct], ['GDP per person (PPP)', 'gdppc_ppp', fmtMoney]].filter(x => s[x[1]] != null).map(([l, k, f]) => `<div><dt>${l}</dt><dd>${esc(f(s[k]))}${statYr(s, k)}</dd></div>`).join('')}</dl>` : ''}
    ${splitBar(s)}
    ${facts.length ? `<dl class="facts">${facts.map(f => `<dt>${f[0]}</dt><dd>${PL(f[1])}</dd>`).join('')}</dl>` : ''}` : '';
  return `<h2>${esc(c.name)}</h2><div class="meta">Today · ${esc(pf.status === 'territory' ? 'territory' : pf.status === 'disputed' ? 'disputed status' : 'country')} · ${esc(RNAME[c.region] || '')}</div>
    ${pf.line ? `<p>${PL(pf.line)}</p>` : ''}
    ${statGrid(s)}${s ? `<div class="src">Source: ${esc(s.src)}. Growth is real GDP change over the year.</div>` : ''}
    ${more}
    ${notes.length ? `<div class="sub">${lvl === 1 ? 'Worth knowing' : 'Worth knowing'}</div><ul class="notes">${notes.map(n => `<li>${PL(n)}</li>`).join('')}</ul>` : ''}
    ${html ? `<div class="sub">History of this land <span style="color:var(--mute)">· click to travel back</span></div><div class="chips">${html}</div>${h.length > 8 && lvl === 1 ? `<div class="src" style="margin-top:4px">${h.length} states in all: see the full profile.</div>` : ''}` : ''}
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="more" id="readmore">Read the full profile</button></div>
    <button class="x" aria-label="Close">×</button>`;
}
function openCountryReader(c) {
  const pf = c.pf || {}, s = c.s || {}, dp = pf.deep || {}, r = $('reader'), h = historyOf(c);
  const rows = [['Population', 'pop', fmtPop], ['Population density', 'density', fmtDens], ['Population growth', 'popgrowth', sgn], ['GDP', 'gdp', fmtMoney], ['GDP per person', 'gdppc', fmtMoney], ['GDP per person, price-adjusted (PPP)', 'gdppc_ppp', fmtMoney],
    ['Economic growth', 'growth', sgn], ['Farming / industry / services', 'agri', () => [s.agri, s.industry, s.services].map(v => v == null ? '–' : pct(v)).join(' / ')],
    ['Life expectancy', 'life', v => v.toFixed(1) + ' years'], ['Children per woman', 'fertility', v => v.toFixed(2)], ['Living in cities', 'urban', pct], ['Land area', 'area', v => Math.round(v).toLocaleString('en-US') + ' km²']].filter(x => s[x[1]] != null);
  const facts = [['Official name', pf.official], ['Capital', pf.capital?.name], ['Government', pf.government], ['Languages', pf.languages?.join(', ')], ['Religion', pf.religions], ['Currency', pf.currency]].filter(f => f[1]);
  r.innerHTML = `<div class="in"><div class="bar"><span class="crumb">Today · ${esc(RNAME[c.region] || '')}</span><button id="rclose">Back to the map</button></div>
    <h1>${esc(c.name)}</h1><div class="meta">${esc(pf.official || '')}</div>${pf.line ? `<p class="lede">${PL(pf.line)}</p>` : ''}
    ${facts.length ? `<dl>${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${PL(f[1])}</dd></div>`).join('')}</dl>` : ''}
    ${rows.length ? `<h2>In numbers</h2><table>${rows.map(([l, k, f]) => `<tr><td>${esc(l)}</td><td>${esc(f(s[k]))}</td><td class="yr">${s[k + '_y'] || ''}</td></tr>`).join('')}</table><p class="src">Source: ${esc(s.src)} (most recent year available).</p>` : ''}
    ${pf.industries?.length ? `<h2>What it makes</h2><p><b>Industries:</b> ${PL(pf.industries.join(', '))}.</p>${pf.exports?.length ? `<p><b>Top exports:</b> ${PL(pf.exports.join(', '))}.</p>` : ''}` : ''}
    ${(dp.sections || []).map(x => `<h2>${esc(x.title)}</h2>${x.text.split(/\n+/).map(t => `<p>${PL(t)}</p>`).join('')}`).join('')}
    ${pf.notes?.length ? `<div class="legacy"><h2 style="margin-top:0">Worth knowing</h2><ul>${pf.notes.map(n => `<li>${PL(n)}</li>`).join('')}</ul></div>` : ''}
    ${h.length ? `<h2>History of this land</h2><p class="src">States in this atlas that ruled from, or covered much of, today's ${esc(c.name)}. Click one to travel back to it.</p><ol class="ev">${h.map(o => `<li><button data-hp="${P.indexOf(o.p)}"><span class="y">${esc(fmt(o.p.start))}</span><span><span class="t">${esc(o.p.name)}</span> <span class="c">· ${esc(o.p.kind)} · ${esc(fmtSpan(o.p.start, o.p.end))}${o.capIn ? ' · ruled from here' : ''}</span></span></button></li>`).join('')}</ol>` : ''}
    <p style="margin-top:28px"><button id="rclose2">Back to the map</button></p></div>`;
  r.hidden = false; r.scrollTop = 0;
  setTimeout(() => flyTo(c.b, 5), 30);
  r.onclick = ev => {
    if (ev.target.closest('#rclose,#rclose2')) { r.hidden = true; return; }
    const b = ev.target.closest('[data-hp]'); if (b) { r.hidden = true; open(P[+b.dataset.hp]); }
  };
}
function todayChips(p) {
  const all = todayOf(p), t = all.slice(0, lvl === 1 ? 12 : 60);
  return t.length ? `<div class="sub">Today this land is</div><div class="chips">${t.map(c => `<button class="chip btn" data-tc="${esc(c.key)}"><i style="background:${c.col}"></i>${esc(c.name)}</button>`).join('')}${all.length > t.length ? `<span class="chip"><small>+${all.length - t.length} more in More / Everything</small></span>` : ''}</div>` : '';
}

// ---------- persistence across reloads ----------
function snap() { window.claude?.hot?.snapshot?.(() => ({Y, lvl, on: [...on], metric})); }
addEventListener('claude:export', e => e.detail.setRows('#evlist', E.map(x => ({Year: fmt(x.year), Event: x.title, Category: x.category, Description: x.text}))));

// ---------- boot ----------
async function boot(saved) {
  try {
    const soft = u => load(u).catch(err => { console.warn(err.message); return {}; });
    const [topo, ctry, tstats, tprof, tcity, ...rest] = await Promise.all([
      load('data/land-50m.json'), soft('data/countries-50m.json'), soft('data/today-stats.json'), soft('data/today.json'), soft('data/today-cities.json'),
      ...ERAS.map(k => soft(`data/era-${k}.json`)),
      ...ERAS.map(k => soft(`data/deep-${k}.json`)),
      ...LAYERS.filter(l => l.k !== 'modern').map(l => soft(`data/layer-${l.k}.json`)),
      soft('data/gazetteer.json'),
    ]);
    const gaz = rest.pop();
    land = topojson.feature(topo, topo.objects.land);
    if (ctry.objects) {
      borders = topojson.mesh(ctry, ctry.objects.countries, (a, b) => a !== b);
      prepCountries(ctry, tstats, tprof);
      L.modern = C;
      prepCities(tcity);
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
    if (saved?.metric) metric = saved.metric;
    // deep links: #y=2026&m=gdppc&c=702 (year, colour-by measure, country)
    const hp = new URLSearchParams(location.hash.slice(1));
    if (hp.has('y')) Y = clamp(+hp.get('y') || Y, MINY, MAXY);
    if (isToday()) Y = MAXY;
    if (hp.has('m') && METRICS.some(m => m.k === hp.get('m'))) metric = hp.get('m');
    if (saved?.on) for (const k of saved.on) if (L[k]?.length) on.add(k);
    drawLayerUI();
    if (innerWidth <= 900) $('panel').classList.add('closed');
    setLvl(saved?.lvl || 1);
    $('loading').remove();
    if (hp.has('c') && CBY.get(hp.get('c'))) setTimeout(() => open(CBY.get(hp.get('c'))), 600);
    if (hp.has('p') && P.find(p => p.id === hp.get('p'))) setTimeout(() => open(P.find(p => p.id === hp.get('p'))), 600);
    if (hp.has('lvl')) setLvl(+hp.get('lvl') || 1);
    // warm the country sample points in idle time so the first history link is instant
    let ci = 0; const warm = () => { const t0 = performance.now(); while (ci < C.length && performance.now() - t0 < 12) samplesOf(C[ci++]); if (ci < C.length) setTimeout(warm, 30); }; setTimeout(warm, 1500);
  } catch (err) {
    msg.textContent = 'Could not load the atlas data: ' + err.message;
  }
}
const hot = window.claude?.hot;
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
