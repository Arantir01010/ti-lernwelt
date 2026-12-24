/* TI-Lernwelt – AFO-Prüfstände (Engine)
   Daten: data/afosim.js registriert Prüfstände mit TI.afosim(def); Registry in js/core.js (TI.afosims, TI.afosimFor).
   Schnittstelle für andere Ansichten:
     AFOSIM.list()                  → [{ id, title, product, node, afos }]
     AFOSIM.has(afoId)              → true, wenn ein Prüfstand die AFO zeigt
     AFOSIM.mountAll(root)          → bindet jedes <div class="afosimhost" data-sim="id" data-afo="AFO"> unter root ein
     AFOSIM.mount(host, id, {afo})  → { id, destroy(), select(afo), run() }
     AFOSIM.page(main, arg, opt)    → Seite #pruefstand (Übersicht) oder #pruefstand:id bzw. #pruefstand:id/AFO
     AFOSIM.stage(el, def, cb)      → nur die 3D-Bühne, für js/afolab.js (siehe Funktion Stage)
     AFOSIM.legs(def, legs)         → Teilstrecken [{path, kind, t, st}] mit Punkten, Länge und Dauer
   Bühne: 3D mit three.js r128 aus js/vendor/three.min.js. Das Skript lädt erst, wenn eine Bühne sichtbar wird,
   und gerendert wird nur bei Änderung. Ohne WebGL (oder auf Wunsch) zeigt die Bühne ein Schema als Liste.
   Farben kommen zur Laufzeit aus den CSS-Variablen und werden beim Wechsel hell/dunkel neu gelesen.
   prefers-reduced-motion: kein Paketflug, das Ergebnis steht sofort da.

   Aufbau eines Prüfstands (Kurzfassung, Beispiele in data/afosim.js):
     { id, title, product, node, afos:[…], short:{AFO:'Kurzname'}, lead, kurz (HTML), send, labels:{ok,drop,note},
       actors:{ key:{ t, s, x, z, k:'client|device|core|wall|gate|service|store|card|net|person|app|pc|safe', dat:'an der …', d } },
       zones:[{ x, z, w, d, t, c }], links:[[a,b]],
       base:{…}, knobs:[{ id, g, t, opts|type:'switch', afo, off(s) }], presets:[{ afo, t, set }],
       rules:[{ afo, t, at, post, log, test(s,res) → { r:'ok|drop|note|na', m, code, lb } }],
       path(s), flow(s,res) → [{ path, cut, kind, t }], outcome(s,res) → { t, m, code, lb }, log(s,res) → [Zeilen],
       preview(s), previewTitle, explain:{ AFO:{ memo, req, q:[…], qsrc, sim, why, basics, proof:[…], rel:[…], beleg } },
       note, src:[Quellen-IDs] } */
(function () {
  'use strict';
  const D = document, W = window, TI = W.TI || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (typeof W.ICON === 'function' ? W.ICON(n, c) : '');
  const mm = q => (W.matchMedia ? W.matchMedia(q) : null);
  const mqRM = mm('(prefers-reduced-motion: reduce)'), mqDark = mm('(prefers-color-scheme: dark)');
  const RM = () => !!(mqRM && mqRM.matches);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fnv = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
  const arr = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]);
  const defs = () => TI.afosims || {};
  const afoOf = id => (TI.afos && TI.afos[id]) || null;
  const tnow = () => (W.performance && performance.now ? performance.now() : Date.now());
  const hhmmss = () => { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join(':'); };
  const GAP = 0.18; // Sekunden zwischen zwei Teilstrecken
  const SPEED = 7; // Einheiten pro Sekunde

  /* Status der Prüfschritte */
  const ST = {
    ok: { l: 'bestanden', i: 'tick' },
    drop: { l: 'verworfen', i: 'x' },
    note: { l: 'Notiz', i: 'warn' },
    na: { l: 'nicht betroffen', i: '' },
    skip: { l: 'nicht erreicht', i: '' },
    wait: { l: 'noch nicht geprüft', i: '' }
  };
  /* Wörter für das Ergebnis, je Prüfstand über labels einstellbar (labels.drop „Abgelehnt“ ergibt „abgelehnt“) */
  const word = (def, r, ctx) => {
    const Wd = (def.words || {})[ctx || 'res'] || {}; if (Wd[r]) return Wd[r];
    const L = def.labels || {}; return r === 'drop' ? (L.drop || 'Verworfen').toLowerCase() : r === 'note' ? 'mit Notiz' : (L.ok || 'Durch').toLowerCase();
  };

  const chip = (id, cls) => {
    const a = afoOf(id);
    return a ? `<a class="as-chip${cls ? ' ' + cls : ''}" href="#afo:${esc(id)}" title="${esc(a.t)}">${esc(id)}</a>` : `<span class="as-chip is-x${cls ? ' ' + cls : ''}">${esc(id)}</span>`;
  };
  const uniq = a => [...new Set(a)];

  /* ---------- Farben aus den CSS-Variablen ---------- */
  let cx2d = null;
  function toHex(str, fb) {
    if (!str) return fb;
    if (!cx2d) { try { cx2d = D.createElement('canvas').getContext('2d'); } catch (e) { return fb; } if (!cx2d) return fb; }
    cx2d.fillStyle = 'transparent'; const before = String(cx2d.fillStyle);
    cx2d.fillStyle = str;
    const v = String(cx2d.fillStyle);
    if (v === before && !/^(transparent|rgba\(\s*0,\s*0,\s*0,\s*0\s*\))$/i.test(str)) return fb;
    if (v[0] === '#') return parseInt(v.slice(1, 7), 16);
    const m = v.match(/[\d.]+/g);
    return m && m.length >= 3 ? ((+m[0] & 255) << 16) | ((+m[1] & 255) << 8) | (+m[2] & 255) : fb;
  }
  const isDark = () => { const t = D.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && !!(mqDark && mqDark.matches)); };
  function palette() {
    /* Fehlt eine Variable, gilt die nächstliegende andere, zuletzt die berechnete Schrift- und Hintergrundfarbe der Seite */
    const cs = getComputedStyle(D.documentElement), bs = getComputedStyle(D.body || D.documentElement);
    const g = (n, fb) => toHex(cs.getPropertyValue(n).trim(), fb);
    const fg = toHex(bs.color, 0), ink = g('--ink', fg), bg = g('--bg', toHex(bs.backgroundColor, fg)), ink3 = g('--ink3', ink);
    return {
      dark: isDark(), bg, bg2: g('--bg2', bg), bg3: g('--bg3', bg), card: g('--card-alt', bg),
      ink, ink2: g('--ink2', ink), ink3, line: g('--line', ink3),
      accent: g('--accent', ink3), green: g('--green', ink3), red: g('--red', ink3), orange: g('--orange', ink3)
    };
  }
  const themeSubs = new Set();
  let themeT = 0;
  const themeChanged = () => { clearTimeout(themeT); themeT = setTimeout(() => themeSubs.forEach(f => { try { f(); } catch (e) { /* weiter mit den anderen */ } }), 40); };
  try { new MutationObserver(themeChanged).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] }); } catch (e) { /* ohne Beobachter bleibt das Farbschema bis zum Neuladen */ }
  if (mqDark) { if (mqDark.addEventListener) mqDark.addEventListener('change', themeChanged); else if (mqDark.addListener) mqDark.addListener(themeChanged); }

  /* ---------- three.js bei Bedarf laden, WebGL prüfen ---------- */
  const THREE_SRC = 'js/vendor/three.min.js';
  let threeP = null, glOK = null;
  function loadThree() {
    if (W.THREE) return Promise.resolve(W.THREE);
    if (threeP) return threeP;
    threeP = new Promise((res, rej) => {
      const fail = () => { threeP = null; rej(new Error('three.js konnte nicht geladen werden')); };
      const done = () => (W.THREE ? res(W.THREE) : fail());
      let s = D.querySelector(`script[src="${THREE_SRC}"]`);
      if (s) {
        s.addEventListener('load', done); s.addEventListener('error', fail);
        const t0 = Date.now(), poll = () => { if (W.THREE) res(W.THREE); else if (Date.now() - t0 > 12000) fail(); else setTimeout(poll, 150); };
        poll(); return;
      }
      s = D.createElement('script'); s.src = THREE_SRC; s.async = true; s.onload = done; s.onerror = fail;
      D.head.appendChild(s);
    });
    return threeP;
  }
  function hasGL() {
    if (glOK != null) return glOK;
    try {
      const c = D.createElement('canvas'), g = W.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'));
      glOK = !!g;
      if (g && g.getExtension) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    } catch (e) { glOK = false; }
    return glOK;
  }

  /* ---------- Regeln auswerten ---------- */
  function atOf(rule, s, def) { const a = fnv(rule.at, s, def); return a || null; }
  function evaluate(def, s) {
    const st = []; let drop = null, note = false;
    (def.rules || []).forEach(r => {
      if (r.post) return;
      if (drop) { st.push({ rule: r, r: 'skip', m: 'Nicht mehr erreicht: Ein früherer Schritt hat schon entschieden.' }); return; }
      let o = null; try { o = r.test(s) || {}; } catch (e) { o = { r: 'na', m: '' }; }
      const x = { rule: r, r: ST[o.r] ? o.r : 'ok', m: o.m || '', code: o.code || '', lb: !!o.lb };
      st.push(x);
      if (x.r === 'drop') drop = x; else if (x.r === 'note') note = true;
    });
    const res = { st, drop, r: drop ? 'drop' : note ? 'note' : 'ok', at: drop ? atOf(drop.rule, s, def) : null, code: drop ? drop.code : '' };
    (def.rules || []).forEach(r => {
      if (!r.post) return;
      let o = null; try { o = r.test(s, res) || {}; } catch (e) { o = { r: 'na', m: '' }; }
      const x = { rule: r, r: ST[o.r] ? o.r : 'ok', m: o.m || '', code: o.code || '', lb: !!o.lb, post: true };
      st.push(x);
      if (!res.drop && x.r === 'note') res.r = 'note';
      if (!res.code && x.code) res.code = x.code;
    });
    return res;
  }
  function cutPath(p, at) { if (!at) return p.slice(); const i = p.indexOf(at, 1); return i > 0 ? p.slice(0, i + 1) : p.slice(); }
  function mkLegs(def, s, res) {
    let legs = def.flow && res ? def.flow(s, res) : null;
    if (!legs) { const p = fnv(def.path, s) || []; legs = [{ path: p, cut: res ? res.at : null, kind: res ? res.r : 'wait', t: fnv(def.label, s) || '' }]; }
    return legs.filter(l => l && Array.isArray(l.path) && l.path.length > 1).map(l => {
      const path = (l.cut ? cutPath(l.path, l.cut) : l.path.slice()).filter(k => def.actors[k]);
      const pts = path.map(k => def.actors[k]);
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      return { path, pts, len, kind: l.kind || 'ok', t: l.t || '', st: l.st || '', dur: clamp(len / SPEED, 0.55, 2.6) };
    }).filter(l => l.path.length > 1);
  }
  function posAt(L, p) {
    let d = clamp(p, 0, 1) * L.len;
    for (let i = 1; i < L.pts.length; i++) {
      const a = L.pts[i - 1], b = L.pts[i], sl = Math.hypot(b.x - a.x, b.z - a.z);
      if (d <= sl || i === L.pts.length - 1) { const f = sl ? clamp(d / sl, 0, 1) : 1; return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, seg: i - 1, f }; }
      d -= sl;
    }
    const e = L.pts[L.pts.length - 1]; return { x: e.x, z: e.z, seg: L.pts.length - 2, f: 1 };
  }
  function normalize(def, s) {
    for (let pass = 0; pass < 3; pass++) {
      (def.knobs || []).forEach(k => {
        if (k.type === 'switch') { s[k.id] = !!s[k.id]; return; }
        const o = fnv(k.opts, s) || [];
        if (o.length && !o.some(x => String(x[0]) === String(s[k.id]))) s[k.id] = o[0][0];
      });
    }
    return s;
  }

  /* ---------- Schema (2D): die Stationen als Liste ---------- */
  function Lane(el, def) {
    let visits = [], starts = [];
    function build(legs, idle) {
      visits = []; starts = [];
      legs.forEach((L, li) => {
        L.path.forEach((k, j) => {
          if (j === 0 && visits.length && visits[visits.length - 1].k === k) { starts[li] = visits.length - 1; return; }
          if (j === 0) starts[li] = visits.length;
          visits.push({ k, li });
        });
      });
      el.innerHTML = `<p class="as-lane-h">${idle ? 'Geplanter Weg' : 'Weg dieses Laufs'}</p><ol class="as-lane">${visits.map((v, i) => {
        const a = def.actors[v.k] || {};
        const lab = legs.map((L, li) => (starts[li] === i && L.t ? `<span class="as-hop-p is-${esc(L.kind)}">${esc(L.t)}</span>` : '')).join('');
        return `<li class="as-hop k-${esc(a.k || 'device')}" data-i="${i}"><span class="as-hop-d" aria-hidden="true"></span><span class="as-hop-b"><b>${esc(a.t || v.k)}</b>${a.s ? `<small>${esc(a.s)}</small>` : ''}${lab}</span><span class="as-hop-s"></span></li>`;
      }).join('')}</ol>`;
    }
    const hop = i => el.querySelector(`.as-hop[data-i="${i}"]`);
    function mark(i, cls, txt) { const h = hop(i); if (!h) return; h.classList.remove('is-cur'); h.classList.add(cls); if (txt != null) h.querySelector('.as-hop-s').textContent = txt; }
    return {
      route(legs, idle) { build(legs.length ? legs : [], idle); },
      clearRun() { el.querySelectorAll('.as-hop').forEach(h => { h.className = h.className.replace(/\s?is-(cur|pass|ok|drop|note|info|wait)/g, ''); h.querySelector('.as-hop-s').textContent = ''; }); },
      packet(L, li, p) {
        const n = L.path.length - 1, j = Math.min(n, Math.floor(p * n + 1e-6)), cur = starts[li] + j;
        for (let i = 0; i < cur; i++) { const h = hop(i); if (h && !/is-(ok|drop|note|pass)/.test(h.className)) h.classList.add('is-pass'); }
        el.querySelectorAll('.as-hop.is-cur').forEach(h => h.classList.remove('is-cur'));
        const h = hop(cur); if (h) h.classList.add('is-cur');
      },
      packetOff() { el.querySelectorAll('.as-hop.is-cur').forEach(h => h.classList.remove('is-cur')); },
      legEnd(L, li) {
        const end = starts[li] + L.path.length - 1;
        for (let i = starts[li]; i < end; i++) { const h = hop(i); if (h && !/is-(ok|drop|note)/.test(h.className)) h.classList.add('is-pass'); }
        mark(end, 'is-' + (L.kind === 'wait' ? 'pass' : L.kind), L.st || (L.kind === 'drop' ? word(def, 'drop', 'step') : L.kind === 'note' ? 'Notiz' : L.kind === 'ok' ? 'angekommen' : ''));
      },
      final(legs) { legs.forEach((L, li) => this.legEnd(L, li)); },
      select() {}, render() {}, resize() {}, paint() {}, step() { return false; }, destroy() { el.innerHTML = ''; }
    };
  }

  /* ---------- 3D-Bühne ---------- */
  function Scene3D(B, THREE) {
    const { stage, canvas, lblBox, def } = B;
    const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    ren.setPixelRatio(Math.min(W.devicePixelRatio || 1, 2));
    ren.setClearColor(new THREE.Color(), 0);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
    const hemi = new THREE.HemisphereLight(undefined, undefined, 0.95), sun = new THREE.DirectionalLight(undefined, 0.5);
    sun.position.set(-8, 18, 10); scene.add(hemi); scene.add(sun);
    const bag = [], keep = o => (bag.push(o), o);
    const A = def.actors, keys = Object.keys(A);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    const ext = (x, z, w, d) => { x0 = Math.min(x0, x - w / 2); x1 = Math.max(x1, x + w / 2); z0 = Math.min(z0, z - d / 2); z1 = Math.max(z1, z + d / 2); };
    keys.forEach(k => ext(A[k].x, A[k].z, 2.6, 2.4));
    (def.zones || []).forEach(z => ext(z.x, z.z, z.w, z.d));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ex = x1 - x0, ez = z1 - z0;

    const groundMat = keep(new THREE.MeshLambertMaterial());
    const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(ex + 5, ez + 5)), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.02, cz); scene.add(ground);
    const zones = (def.zones || []).map(z => {
      const m = keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.1, depthWrite: false }));
      const me = new THREE.Mesh(keep(new THREE.PlaneGeometry(z.w, z.d)), m); me.rotation.x = -Math.PI / 2; me.position.set(z.x, 0.004, z.z); scene.add(me);
      return { z, m };
    });
    const lp = [];
    (def.links || []).forEach(([a, b]) => { if (A[a] && A[b]) lp.push(new THREE.Vector3(A[a].x, 0.03, A[a].z), new THREE.Vector3(A[b].x, 0.03, A[b].z)); });
    const linkMat = keep(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.75 }));
    scene.add(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(lp)), linkMat));

    const SH = {
      core: [[2.3, 1.6, 1.9]], client: [[1.7, 0.8, 1.1], [1.05, 0.55, 0.8, -0.95, -1.2], [1.05, 0.55, 0.8, 0.95, 1.2]],
      device: [[1.4, 0.8, 1.2]], service: [[1.8, 1.05, 1.5]], gate: [[1.5, 1.3, 1.5]],
      store: [[1.4, 0.42, 1.4], [1.4, 0.42, 1.4, 0, 0, 0.52]], card: [[1.35, 0.12, 0.9, 0, 0, 0.35]],
      person: [[0.95, 1.05, 0.6], [0.55, 0.55, 0.55, 0, 0, 1.15]], app: [[0.95, 1.7, 0.18], [0.7, 0.1, 0.5, 0, 0, 0]],
      pc: [[1.7, 1.05, 0.14, 0, -0.25, 0.4], [0.4, 0.4, 0.3, 0, -0.25, 0], [1.5, 0.12, 0.6, 0, 0.45, 0]], safe: [[1.7, 1.2, 1.5], [1.1, 0.34, 0.9, 0, 0, 1.2]]
    };
    const nodes = {};
    keys.forEach(k => {
      const a = A[k], kind = a.k || 'device', grp = new THREE.Group();
      grp.position.set(a.x, 0, a.z);
      const fill = keep(new THREE.MeshLambertMaterial({ transparent: kind === 'wall', opacity: kind === 'wall' ? 0.24 : 1, depthWrite: kind !== 'wall' }));
      const edge = keep(new THREE.LineBasicMaterial());
      let top = 0;
      const box = (w, h, d, dx, dz, y0) => {
        const g = keep(new THREE.BoxGeometry(w, h, d)), m = new THREE.Mesh(g, fill), e = new THREE.LineSegments(keep(new THREE.EdgesGeometry(g)), edge);
        m.position.set(dx || 0, (y0 || 0) + h / 2, dz || 0); e.position.copy(m.position); grp.add(m); grp.add(e); top = Math.max(top, (y0 || 0) + h);
      };
      if (kind === 'wall') box(0.24, 2.3, a.d || 4, 0, 0, 0);
      else if (kind === 'net') {
        const g = keep(new THREE.CylinderGeometry(1.2, 1.2, 0.34, 32)), m = new THREE.Mesh(g, fill), e = new THREE.LineSegments(keep(new THREE.EdgesGeometry(g, 30)), edge);
        m.position.y = e.position.y = 0.17; grp.add(m); grp.add(e); top = 0.34;
      } else (SH[kind] || SH.device).forEach(b => box(...b));
      scene.add(grp);
      nodes[k] = { k, a, kind, grp, fill, edge, top, fl: 0, fk: '', t0: 0 };
    });
    /* Grundfläche je Form, für die Einpassung der Kamera und für Beschriftungen unterhalb */
    const FOOT = { core: [2.3, 1.9], client: [3.2, 3.6], device: [1.4, 1.2], service: [1.8, 1.5], gate: [1.5, 1.5], store: [1.4, 1.4], card: [1.35, 0.9], net: [2.4, 2.4], person: [0.95, 0.6], app: [0.95, 0.5], pc: [1.7, 1.3], safe: [1.7, 1.5] };
    const foot = a => (a.k === 'wall' ? [0.3, a.d || 4] : FOOT[a.k || 'device'] || FOOT.device);
    const labels = keys.filter(k => A[k].t).map(k => {
      const d = D.createElement('div'), a = A[k], f = foot(a);
      d.className = 'as-nl k-' + (a.k || 'device');
      d.innerHTML = `<b>${esc(a.t)}</b>${a.s ? `<small>${esc(a.s)}</small>` : ''}`;
      lblBox.appendChild(d);
      return { k, d, v: new THREE.Vector3(a.x, nodes[k].top + 0.3, a.z + (a.lz || 0)), b: new THREE.Vector3(a.x, 0, a.z + f[1] / 2), w: 0, h: 0, c: 0, core: a.k === 'core' };
    });
    /* Zonenname an der Kante, die der Kamera am nächsten ist */
    const zlabels = (def.zones || []).filter(z => z.t).map(z => {
      const d = D.createElement('div'); d.className = 'as-zl'; d.textContent = z.t; lblBox.appendChild(d);
      const e = [];
      [-0.25, 0, 0.25].forEach(t => { e.push([t * z.w, z.d / 2], [t * z.w, -z.d / 2], [z.w / 2, t * z.d], [-z.w / 2, t * z.d]); });
      e.forEach((q, i) => { e[i] = new THREE.Vector3(z.x + q[0] * 0.92, 0.02, z.z + q[1] * 0.9); });
      return { d, e, w: 0, h: 0 };
    });
    const FP = [];
    keys.forEach(k => {
      const a = A[k], f = foot(a);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => FP.push(new THREE.Vector3(a.x + sx * f[0] / 2, 0, a.z + sz * f[1] / 2)));
      FP.push(new THREE.Vector3(a.x, nodes[k].top, a.z));
    });

    const routeMat = keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }));
    let routeGrp = null, routeStrong = false;
    function route(legs, strong) {
      if (routeGrp) { scene.remove(routeGrp); routeGrp.children.forEach(c => c.geometry.dispose()); }
      routeGrp = new THREE.Group(); routeStrong = !!strong;
      const seen = new Set();
      legs.forEach(L => {
        for (let i = 1; i < L.path.length; i++) {
          const a = A[L.path[i - 1]], b = A[L.path[i]], key = [L.path[i - 1], L.path[i]].sort().join('|');
          if (!a || !b || seen.has(key)) continue; seen.add(key);
          const len = Math.hypot(b.x - a.x, b.z - a.z); if (len < 0.01) continue;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.2), routeMat);
          m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(b.z - a.z, b.x - a.x); m.position.set((a.x + b.x) / 2, 0.012, (a.z + b.z) / 2);
          routeGrp.add(m);
        }
      });
      scene.add(routeGrp); paintRoute();
    }
    const sphere = keep(new THREE.SphereGeometry(0.3, 20, 14));
    const pkMat = { ok: keep(new THREE.MeshBasicMaterial()), drop: keep(new THREE.MeshBasicMaterial()), note: keep(new THREE.MeshBasicMaterial()), info: keep(new THREE.MeshBasicMaterial()) };
    pkMat.wait = pkMat.info;
    let pk = null;
    function packet(L, li, p) {
      const pos = posAt(L, p);
      if (!pk) {
        pk = { m: new THREE.Mesh(sphere, pkMat.ok), d: D.createElement('div') };
        pk.d.className = 'as-pl'; lblBox.appendChild(pk.d); scene.add(pk.m);
      }
      pk.m.material = pkMat[L.kind] || pkMat.ok;
      pk.m.position.set(pos.x, 0.95, pos.z);
      if (pk.t !== L.t || pk.k !== L.kind) { pk.d.textContent = L.t; pk.d.className = 'as-pl is-' + L.kind; pk.t = L.t; pk.k = L.kind; pk.d.hidden = !L.t; }
    }
    function packetOff() { if (pk) { scene.remove(pk.m); pk.d.remove(); pk = null; } }
    const ringGeo = keep(new THREE.RingGeometry(1.25, 1.5, 48));
    const ringMat = { ok: keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })), drop: keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })), note: keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })) };
    let rings = [];
    function ring(k, kind) {
      const a = A[k]; if (!a || !ringMat[kind]) return;
      rings = rings.filter(r => { if (r.k === k) { scene.remove(r.m); return false; } return true; });
      const m = new THREE.Mesh(ringGeo, ringMat[kind]); m.rotation.x = -Math.PI / 2; m.position.set(a.x, 0.02, a.z); scene.add(m); rings.push({ k, m });
    }
    function clearRings() { rings.forEach(r => scene.remove(r.m)); rings = []; }
    function legEnd(L) { const k = L.path[L.path.length - 1]; flash(k, L.kind); if (L.kind === 'drop' || L.kind === 'note') ring(k, L.kind); }

    let P = null, rel = new Set();
    const col = new THREE.Color(), col2 = new THREE.Color();
    function baseFill(n) { return n.kind === 'core' ? P.accent : n.kind === 'wall' ? P.ink3 : P.dark ? P.line : P.card; }
    function baseEdge(n) { return rel.has(n.k) && n.kind !== 'core' ? P.accent : n.kind === 'core' ? P.ink : n.kind === 'store' ? P.orange : P.ink3; }
    function paintNode(n) {
      n.fill.color.setHex(baseFill(n)); n.edge.color.setHex(baseEdge(n));
      if (n.kind === 'wall') n.fill.opacity = rel.has(n.k) ? 0.34 : 0.22;
    }
    function paintRoute() { if (P) { routeMat.color.setHex(P.accent); routeMat.opacity = routeStrong ? 0.55 : 0.26; } }
    function paint() {
      P = palette();
      hemi.color.setHex(P.dark ? P.ink : P.bg); hemi.groundColor.setHex(P.ink3); hemi.intensity = P.dark ? 0.85 : 0.95;
      sun.color.setHex(P.dark ? P.ink : P.bg); sun.intensity = P.dark ? 0.35 : 0.5;
      groundMat.color.setHex(P.dark ? P.bg : P.bg3);
      zones.forEach(({ z, m }) => { m.color.setHex(P[z.c] != null ? P[z.c] : P.ink3); m.opacity = z.c === 'accent' ? (P.dark ? 0.12 : 0.09) : (P.dark ? 0.1 : 0.07); });
      linkMat.color.setHex(P.ink3);
      keys.forEach(k => paintNode(nodes[k]));
      paintRoute();
      pkMat.ok.color.setHex(P.green); pkMat.drop.color.setHex(P.red); pkMat.note.color.setHex(P.orange); pkMat.info.color.setHex(P.accent);
      ringMat.ok.color.setHex(P.green); ringMat.drop.color.setHex(P.red); ringMat.note.color.setHex(P.orange);
    }
    function flash(k, kind) { const n = nodes[k]; if (!n || !P) return; n.fl = 1; n.fk = kind; n.t0 = tnow(); }
    function step(t) {
      let busy = false;
      keys.forEach(k => {
        const n = nodes[k]; if (!n.fl) return;
        const p = (t - n.t0) / 900;
        if (p >= 1) { n.fl = 0; paintNode(n); return; }
        busy = true;
        const fc = n.fk === 'drop' ? P.red : n.fk === 'note' ? P.orange : n.fk === 'ok' ? P.green : P.accent;
        col.setHex(baseFill(n)); col2.setHex(fc); col.lerp(col2, (1 - p) * (n.kind === 'core' ? 0.6 : 0.85)); n.fill.color.copy(col);
        if (n.kind === 'wall') n.fill.opacity = 0.22 + (1 - p) * 0.5;
        col.setHex(baseEdge(n)); col.lerp(col2, 1 - p); n.edge.color.copy(col);
      });
      return busy;
    }
    function select(set) { rel = set || new Set(); if (P) keys.forEach(k => paintNode(nodes[k])); labels.forEach(l => l.d.classList.toggle('is-rel', rel.has(l.k))); }

    /* Kamera: Umlaufbahn um einen Zielpunkt. Abstand und Zielpunkt werden so eingepasst, dass Szene und Beschriftungen die Bühne füllen.
       Ist die Bühne eher hoch als breit, dreht sich die Szene, damit der Weg von oben nach unten läuft. */
    let fitR = 20, portrait = false, dTh = 0, dPh = 0, zoom = 1, W0 = 0, H0 = 0, fitLbl = false;
    const tgt = new THREE.Vector3(cx, 0.4, cz), V3 = new THREE.Vector3(), Rv = new THREE.Vector3(), Uv = new THREE.Vector3();
    const angTh = p => (p ? Math.PI / 2 - 0.16 : -0.5), angPh = p => (p ? 0.8 : 0.94);
    const baseTh = () => angTh(portrait), basePh = () => angPh(portrait);
    function camAt(r, th, ph, T) {
      cam.position.set(T.x + r * Math.sin(ph) * Math.sin(th), T.y + r * Math.cos(ph), T.z + r * Math.sin(ph) * Math.cos(th));
      cam.lookAt(T); cam.updateMatrixWorld();
    }
    function extent() {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, bad = false;
      const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
      FP.forEach(p => { V3.copy(p).project(cam); if (V3.z > 1) bad = true; add(V3.x, V3.y); });
      labels.forEach(l => {
        V3.copy(l.v).project(cam); if (V3.z > 1) bad = true;
        const hw = (l.w || 118) / W0, hh = 2 * ((l.h || 36) + 4) / H0;
        add(V3.x - hw, V3.y); add(V3.x + hw, V3.y + hh);
      });
      return { x0, x1, y0, y1, bad };
    }
    function fit(p) {
      const th = angTh(p), ph = angPh(p), mx = 2 * 12 / W0, mt = 2 * 8 / H0, mb = 2 * 14 / H0;
      const T = new THREE.Vector3(cx, 0.4, cz);
      const ok = r => { camAt(r, th, ph, T); const e = extent(); return !e.bad && e.x1 - e.x0 <= 2 - 2 * mx && e.y1 - e.y0 <= 2 - mt - mb; };
      const search = () => { let lo = 2, hi = 400; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi; };
      let r = search();
      for (let it = 0; it < 2; it++) {
        camAt(r, th, ph, T); const e = extent();
        const sx = (e.x0 + e.x1) / 2, sy = (e.y0 + e.y1) / 2 - (mb - mt) / 2;
        const vf = cam.fov * Math.PI / 180, hy = Math.tan(vf / 2) * r, hx = hy * cam.aspect;
        Rv.setFromMatrixColumn(cam.matrixWorld, 0); Uv.setFromMatrixColumn(cam.matrixWorld, 1);
        T.addScaledVector(Rv, sx * hx).addScaledVector(Uv, sy * hy);
        r = search();
      }
      return { r, T };
    }
    /* Auf schmalen Bühnen wird die Höhe an den Inhalt angepasst, damit breite Szenen keinen leeren Raum lassen.
       Die Ausrichtung wird je Breite einmal mit der vollen Höhe aus dem CSS bestimmt und dann festgehalten. */
    let lockW = 0, lockP = false;
    function fitAll() {
      const narrow = W0 < 560;
      if (narrow && lockW !== W0) {
        const full = B.fullH() || H0, keep = H0;
        H0 = full; cam.aspect = W0 / full; cam.updateProjectionMatrix();
        const a = fit(false), b = W0 / full < 1.15 ? fit(true) : null;
        lockP = !!(b && b.r < a.r * 0.94); lockW = W0;
        const c = lockP ? b : a; camAt(c.r, angTh(lockP), angPh(lockP), c.T);
        const e = extent(), want = clamp(Math.round((e.y1 - e.y0) / 2 * full + 8 + 14 + 30), 300, full);
        H0 = keep; cam.aspect = W0 / H0; cam.updateProjectionMatrix();
        B.setH(want < full - 8 ? want : 0);
      }
      if (!narrow && lockW) { lockW = 0; B.setH(0); }
      let pick;
      if (narrow) { pick = fit(lockP); portrait = lockP; } else {
        const a = fit(false), b = W0 / H0 < 1.15 ? fit(true) : null;
        pick = b && b.r < a.r * 0.94 ? b : a; portrait = pick === b;
      }
      fitR = pick.r; tgt.copy(pick.T);
      stage.classList.toggle('is-portrait', portrait);
    }
    function resize() {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      if (w === W0 && h === H0) return; W0 = w; H0 = h;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      stage.classList.toggle('is-small', w < 560);
      labels.forEach(l => { l.w = 0; l.h = 0; }); zlabels.forEach(l => { l.w = 0; });
      fitLbl = false;
      fitAll();
    }
    /* Beschriftungen ohne Überlappung: der Reihe nach über, neben oder unter den Baustein, die frühere Lage bleibt, solange sie frei ist */
    const hidden = (d, off) => { const v = off ? 'none' : ''; if (d.style.display !== v) d.style.display = v; };
    function overlap(r, list) {
      let s = 0;
      list.forEach(o => { const ox = Math.min(r.x + r.w, o.x + o.w) - Math.max(r.x, o.x) + 4, oy = Math.min(r.y + r.h, o.y + o.h) - Math.max(r.y, o.y) + 3; if (ox > 0 && oy > 0) s += ox * oy; });
      const out = Math.max(0, 4 - r.x) * r.h + Math.max(0, r.x + r.w - W0 + 4) * r.h + Math.max(0, 4 - r.y) * r.w + Math.max(0, r.y + r.h - H0 + 4) * r.w;
      return s + out * 2;
    }
    function scr(p) { V3.copy(p).project(cam); return { x: (V3.x + 1) / 2 * W0, y: (1 - V3.y) / 2 * H0, off: V3.z > 1 }; }
    function render() {
      if (!W0) resize();
      const th = baseTh() + dTh, ph = clamp(basePh() + dPh, 0.32, 1.3);
      camAt(fitR * zoom, th, ph, tgt);
      ren.render(scene, cam);
      /* lesen */
      let fresh = false;
      labels.forEach(l => {
        l.p = scr(l.v); l.q = scr(l.b);
        l.on = !l.p.off && l.p.x > -60 && l.p.x < W0 + 60 && l.p.y > -20 && l.p.y < H0 + 80;
        hidden(l.d, !l.on);
      });
      labels.forEach(l => { if (l.on && !l.w) { l.w = l.d.offsetWidth; l.h = l.d.offsetHeight; fresh = true; } });
      zlabels.forEach(z => { z.ps = z.e.map(p => scr(p)).sort((a, b) => b.y - a.y); const off = z.ps.every(p => p.off); hidden(z.d, off); if (!off && !z.w) { z.w = z.d.offsetWidth; z.h = z.d.offsetHeight; } });
      /* einpassen, sobald die echten Größen bekannt sind */
      if (fresh && !fitLbl && labels.every(l => l.w || !l.on)) { fitLbl = true; lockW = 0; fitAll(); B.request(); return; }
      /* legen: zuerst über dem Baustein, sonst die frühere Lage, sonst daneben oder darunter */
      const placed = [];
      const order = labels.filter(l => l.on).sort((a, b) => (rel.has(b.k) - rel.has(a.k)) || (b.core - a.core) || (a.p.y - b.p.y));
      order.forEach(l => {
        const { w, h } = l, p = l.p, q = l.q;
        const C = [
          { x: p.x - w / 2, y: p.y - h - 2 },
          { x: p.x + 10, y: p.y - h * 0.8 },
          { x: p.x - w - 10, y: p.y - h * 0.8 },
          { x: q.x - w / 2, y: q.y + 6 },
          { x: p.x - w / 2, y: p.y - 2 * h - 10 }
        ];
        const sc = i => overlap({ x: C[i].x, y: C[i].y, w, h }, placed);
        let best = -1, bs = Infinity;
        for (const i of [0, l.c, 1, 2, 3, 4]) { const v = sc(i); if (v < 1) { best = i; break; } if (v < bs) { bs = v; best = i; } }
        l.c = best; const r = { x: C[best].x, y: C[best].y, w, h }; placed.push(r);
        l.d.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)`;
      });
      /* Zonennamen: an einer freien Kante, nicht auf Bausteinen und nicht auf Beschriftungen, sonst ausgeblendet */
      if (zlabels.length) {
        const boxes = keys.map(k => {
          const a = A[k], f = foot(a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
          [[-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0], [0, 0, nodes[k].top]].forEach(([sx, sz, y]) => { const p = scr(V3.set(a.x + sx * f[0] / 2, y, a.z + sz * f[1] / 2)); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
          return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        });
        zlabels.forEach(z => {
          let pick = null;
          for (const e of z.ps) {
            if (e.off) continue;
            for (const dy of [-z.h - 4, 4]) { const r = { x: e.x - z.w / 2, y: e.y + dy, w: z.w, h: z.h }; if (overlap(r, placed) + overlap(r, boxes) < 1) { pick = r; break; } }
            if (pick) break;
          }
          z.d.style.visibility = pick ? '' : 'hidden';
          if (pick) { placed.push(pick); z.d.style.transform = `translate(${pick.x.toFixed(1)}px,${pick.y.toFixed(1)}px)`; }
        });
      }
      if (pk) {
        const p = scr(V3.set(pk.m.position.x, pk.m.position.y + 0.45, pk.m.position.z).clone()), hw = pk.d.offsetWidth / 2 + 4;
        hidden(pk.d, p.off);
        /* Text am Paket bleibt ganz auf der Bühne */
        const px = W0 > 2 * hw ? clamp(p.x, hw, W0 - hw) : W0 / 2, py = Math.max(p.y, pk.d.offsetHeight + 4);
        pk.d.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`;
      }
    }
    function cam$(op) {
      if (op === 'l') dTh += 0.22; else if (op === 'r') dTh -= 0.22; else if (op === 'u') dPh -= 0.1; else if (op === 'd') dPh += 0.1;
      else if (op === 'in') zoom = clamp(zoom * 0.86, 0.5, 1.8); else if (op === 'out') zoom = clamp(zoom / 0.86, 0.5, 1.8);
      else if (op === '0') { dTh = 0; dPh = 0; zoom = 1; }
      dPh = clamp(dPh, 0.32 - basePh(), 1.3 - basePh());
      B.request();
    }
    /* Ziehen dreht, zwei Finger zoomen; senkrechtes Wischen bleibt dem Blättern der Seite (touch-action: pan-y). */
    const ptr = new Map(); let pinch = 0, zoom0 = 1;
    const dist = () => { const p = [...ptr.values()]; return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
    const onDown = e => { if (e.button > 0) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.pointerType }); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* egal */ } if (ptr.size === 2) { pinch = dist(); zoom0 = zoom; } stage.classList.add('is-drag'); };
    const onMove = e => {
      const q = ptr.get(e.pointerId); if (!q) return;
      const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (ptr.size === 2 && pinch) { const d = dist(); if (d) { zoom = clamp(zoom0 * pinch / d, 0.5, 1.8); B.request(); } return; }
      dTh -= dx * 0.0085; if (q.t !== 'touch') dPh = clamp(dPh - dy * 0.006, 0.32 - basePh(), 1.3 - basePh());
      B.request();
    };
    const onUp = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; if (!ptr.size) stage.classList.remove('is-drag'); };
    const onWheel = e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoom = clamp(zoom * (e.deltaY > 0 ? 1.08 : 0.93), 0.5, 1.8); B.request(); };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp); canvas.addEventListener('lostpointercapture', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    paint();
    return {
      route, packet, packetOff, legEnd, step, select, paint, render, resize: () => { W0 = 0; resize(); }, unlock() { lockW = 0; }, cam: cam$,
      clearRun() { packetOff(); clearRings(); },
      final(legs) { packetOff(); clearRings(); legs.forEach(L => { const k = L.path[L.path.length - 1]; if (L.kind === 'drop' || L.kind === 'note') ring(k, L.kind); }); const last = legs[legs.length - 1]; if (last && last.kind === 'ok') ring(last.path[last.path.length - 1], 'ok'); },
      destroy() {
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('lostpointercapture', onUp);
        canvas.removeEventListener('wheel', onWheel);
        packetOff(); clearRings();
        if (routeGrp) routeGrp.children.forEach(c => c.geometry.dispose());
        bag.forEach(o => { try { o.dispose(); } catch (_) { /* schon frei */ } });
        try { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } catch (_) { /* egal */ }
        lblBox.innerHTML = '';
      }
    };
  }

  /* ---------- Bühne auf der Seite ----------
     Stage(stage, def, cb): 3D-Bühne in einem .as-stage mit .as-cv, .as-lbl und .as-load. Lädt three.js, sobald die Bühne sichtbar wird,
     zeichnet nur bei Bedarf und folgt Größe und Farbschema. Aus def zählen nur actors, zones und links.
       cb.ready(three)  Szene steht (route, packet, legEnd, final, select … siehe Scene3D)
       cb.fail()        kein WebGL oder three.js nicht geladen
       cb.frame(t)      vor jedem Bild; true, solange etwas läuft
       cb.gone()        Element nicht mehr im Dokument
     Rückgabe: { request(), show(an), cam(op), resize(), failed(), destroy() } */
  function Stage(stage, def, cb) {
    const canvas = stage.querySelector('.as-cv'), lblBox = stage.querySelector('.as-lbl'), loadEl = stage.querySelector('.as-load');
    let three = null, loading = false, failed = !hasGL(), on = false, visible = false, raf = 0, hRaf = 0, dead = false;
    const B = {
      stage, canvas, lblBox, def, request,
      /* Höhe der 3D-Bühne laut CSS für die aktuelle Breite, gemessen an einem unsichtbaren Platzhalter */
      fullH() { const pr = D.createElement('div'); pr.className = 'as-stage is-3d'; pr.style.cssText = `position:absolute;left:-9999px;top:0;width:${stage.clientWidth}px;visibility:hidden`; stage.parentNode.appendChild(pr); const h = pr.offsetHeight; pr.remove(); return h; },
      setH(h) { cancelAnimationFrame(hRaf); hRaf = requestAnimationFrame(() => { hRaf = 0; if (on) stage.style.height = h ? h + 'px' : ''; }); }
    };
    const busyMsg = v => { if (loadEl) loadEl.hidden = !v; };
    function fail() { loading = false; failed = true; three = null; busyMsg(false); if (!dead && cb.fail) cb.fail(); }
    function ensure() {
      if (three || loading || failed || !on || !visible || dead) return;
      loading = true; busyMsg(true);
      loadThree().then(T => {
        loading = false; busyMsg(false);
        if (dead) return;
        try { three = Scene3D(B, T); if (cb.ready) cb.ready(three); request(); } catch (e) { console.error(e); fail(); }
      }).catch(fail);
    }
    function request() { if (!raf && !dead) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0; if (dead) return;
      if (!stage.isConnected) { if (cb.gone) cb.gone(); return; }
      let busy = !!(cb.frame && cb.frame(t));
      if (three) busy = three.step(t) || busy;
      if (on && three && visible) three.render();
      if (busy) request();
    }
    const onKey = e => {
      if (!on || !three || e.target !== stage) return;
      const m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', '+': 'in', '=': 'in', '-': 'out', '0': '0', Home: '0' }[e.key];
      if (!m) return; e.preventDefault(); three.cam(m);
    };
    stage.addEventListener('keydown', onKey);
    const io = 'IntersectionObserver' in W ? new IntersectionObserver(es => { es.forEach(x => { visible = x.isIntersecting; }); if (visible) { ensure(); request(); } }, { rootMargin: '250px 0px' }) : null;
    if (io) io.observe(stage); else visible = true;
    const ro = 'ResizeObserver' in W ? new ResizeObserver(() => { stage.classList.toggle('is-narrow', stage.clientWidth < 560); if (three) three.resize(); if (cb.resize) cb.resize(); request(); }) : null;
    if (ro) ro.observe(stage);
    const onTheme = () => { if (three) three.paint(); request(); };
    themeSubs.add(onTheme);
    return {
      request, failed: () => failed,
      show(v) {
        on = !!v && !failed;
        stage.classList.toggle('is-3d', on); stage.classList.toggle('is-2d', !on);
        if (!on) stage.style.height = '';
        if (three) three.unlock();
        canvas.hidden = lblBox.hidden = !on; stage.tabIndex = on ? 0 : -1;
        ensure();
      },
      cam(op) { if (three) three.cam(op); },
      resize() { if (three) three.resize(); },
      destroy() {
        if (dead) return; dead = true;
        if (raf) cancelAnimationFrame(raf); raf = 0; cancelAnimationFrame(hRaf);
        if (io) io.disconnect(); if (ro) ro.disconnect(); themeSubs.delete(onTheme);
        stage.removeEventListener('keydown', onKey);
        if (three) { try { three.destroy(); } catch (e) { /* schon weg */ } three = null; }
      }
    };
  }
  /* Knöpfe zum Drehen und Zoomen, auch für js/afolab.js */
  const camHTML = () => `<div class="as-cam" role="group" aria-label="Ansicht steuern">
        <button type="button" class="as-ib" data-cam="l" aria-label="Nach links drehen">${ic('chevron-left')}</button>
        <button type="button" class="as-ib" data-cam="r" aria-label="Nach rechts drehen">${ic('chevron')}</button>
        <button type="button" class="as-ib" data-cam="in" aria-label="Näher heran"><span aria-hidden="true">+</span></button>
        <button type="button" class="as-ib" data-cam="out" aria-label="Weiter weg"><span aria-hidden="true">−</span></button>
        <button type="button" class="as-ib" data-cam="0" aria-label="Ansicht zurücksetzen">${ic('reset')}</button>
      </div>`;

  /* ---------- Ein Prüfstand auf der Seite ---------- */
  const LIVE = new Set();
  let uid = 0;
  function Bench(host, def, opt) {
    const me = this, n = ++uid, embed = !!opt.embed, P = 'as' + n;
    const s = normalize(def, Object.assign({}, def.base || {}));
    let afo = def.afos.includes(opt.afo) ? opt.afo : def.afos[0];
    let view = hasGL() ? '3d' : '2d', three = null, glFail = !hasGL(), anim = null, last = null, runs = 0, dead = false, toastT = 0, rel = new Set();
    this.host = host; this.def = def;
    host.classList.add('as-host');
    host.innerHTML = shell();
    const $ = q => host.querySelector(q);
    const stage = $('.as-stage'), laneEl = $('.as-2d');
    const lane = Lane(laneEl, def);

    function shell() {
      const afoBtns = def.afos.map(a => {
        const A = afoOf(a), sh = (def.short && def.short[a]) || (A ? A.t : '');
        return `<button type="button" class="as-afo" data-afo="${esc(a)}" aria-pressed="false"><span class="as-afo-id">${esc(a)}</span><span class="as-afo-t">${esc(sh)}</span></button>`;
      }).join('');
      return `<div class="as${embed ? ' is-embed' : ''}">
${embed ? `<div class="as-eh"><div class="as-eh-b"><p class="as-ey">Prüfstand · ${esc(def.product)}</p><p class="as-et">${esc(def.title)}</p></div><a class="btn ghost small as-full" href="#pruefstand:${esc(def.id)}">Ganzer Prüfstand${ic('arrow-right')}</a></div>` : ''}
<div class="as-afos" role="group" aria-label="Anforderungen in diesem Prüfstand">${afoBtns}</div>
<div class="as-lab">
  <div class="as-scol">
    <div class="as-stage" id="${P}-st" role="group" aria-roledescription="Szene" aria-label="${esc(def.title)}: Szene. Mit den Pfeiltasten drehen, mit Plus und Minus zoomen, mit 0 zurücksetzen.">
      <canvas class="as-cv" hidden></canvas>
      <div class="as-lbl" aria-hidden="true"></div>
      <div class="as-2d"></div>
      <p class="as-load" hidden>3D-Ansicht wird geladen.</p>
      <div class="as-toast" aria-hidden="true"></div>
    </div>
    <div class="as-sbar">
      <div class="seg as-view" role="group" aria-label="Darstellung"><button type="button" data-view="3d" aria-pressed="false">3D</button><button type="button" data-view="2d" aria-pressed="false">Schema</button></div>
${camHTML()}
    </div>
    <p class="as-hint"></p>
  </div>
  <div class="as-ctrl">
    <section class="as-sec as-presec"><h3 class="as-h">Beispiele zu <span class="as-h-a"></span></h3><div class="as-pre"></div></section>
    <section class="as-sec"><h3 class="as-h">Stellschrauben</h3><div class="as-knobs"></div></section>
    <div class="as-pv"></div>
    <div class="as-go"><button type="button" class="btn as-send">${ic('play')}<span>${esc(def.send || 'Senden')}</span></button><p class="as-stale" role="status"></p></div>
  </div>
</div>
<div class="as-verdict" aria-live="polite" aria-atomic="true"></div>
<div class="as-cols">
  <section class="as-sec"><h3 class="as-h">Prüfschritte</h3><ol class="as-steps"></ol><p class="as-note">${esc(def.note || 'Reihenfolge und Regeln sind ein Lernmodell.')}</p></section>
  <section class="as-sec"><div class="as-lh"><h3 class="as-h">Prüfprotokoll</h3><span class="as-bsp">Beispieldaten</span><button type="button" class="btn ghost small as-clear">Leeren</button></div><ol class="as-log" aria-label="Prüfprotokoll mit Beispieldaten"><li class="as-log-e">Noch keine Läufe. Wähle ein Beispiel oder stelle die Stellschrauben ein und starte.</li></ol></section>
</div>
<section class="as-ex"></section>
</div>`;
    }

    /* Auswahl der AFO */
    function relActors() {
      const set = new Set();
      (def.rules || []).forEach(r => { if (arr(r.afo).includes(afo)) { const a = atOf(r, s, def); if (a) set.add(a); } });
      const X = def.explain && def.explain[afo]; arr(X && X.actors).forEach(a => set.add(a));
      return set;
    }
    /* Ist eine Stellschraube dieser AFO gerade gesperrt, stellt die Auswahl das erste passende Beispiel ein, ohne Lauf */
    function unlockFor(a) {
      const ks = (def.knobs || []).filter(k => arr(k.afo).includes(a));
      if (!ks.length || !ks.some(k => fnv(k.off, s))) return false;
      const p = (def.presets || []).find(x => {
        if (!arr(x.afo).includes(a)) return false;
        const t = normalize(def, Object.assign({}, def.base, x.set));
        return ks.every(k => !fnv(k.off, t));
      });
      if (!p) return false;
      Object.keys(s).forEach(k => delete s[k]); Object.assign(s, def.base || {}, p.set || {}); normalize(def, s);
      return true;
    }
    function select(a, fromUser) {
      if (!def.afos.includes(a)) return;
      afo = a;
      const moved = unlockFor(a);
      host.querySelectorAll('.as-afo').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.afo === a)));
      $('.as-h-a').textContent = a;
      renderPresets(); syncKnobs(); renderSteps(last ? last.res : null, last ? Infinity : 0); renderEx();
      rel = relActors(); if (three) three.select(rel);
      if (moved) { showIdle(); $('.as-stale').textContent = last ? 'Stellschrauben für diese AFO eingestellt. Zum Prüfen erneut starten.' : ''; }
      request();
      if (fromUser && opt.page && /^#pruefstand:/.test(location.hash)) { try { history.replaceState(history.state, '', '#pruefstand:' + def.id + '/' + a); } catch (e) { /* Adresse bleibt */ } }
    }

    /* Beispiele */
    function renderPresets() {
      const list = (def.presets || []).map((p, i) => ({ p, i })).filter(x => arr(x.p.afo).includes(afo));
      $('.as-pre').innerHTML = list.length ? list.map(({ p, i }) => {
        const r = evaluate(def, normalize(def, Object.assign({}, def.base, p.set))).r;
        return `<button type="button" class="as-pb" data-i="${i}"><i class="as-dot is-${r}" aria-hidden="true"></i><span>${esc(p.t)}</span><span class="sr"> (Ergebnis: ${word(def, r)})</span></button>`;
      }).join('') : '<p class="as-empty">Zu dieser AFO gibt es hier keine fertigen Beispiele. Nutze die Stellschrauben.</p>';
    }

    /* Stellschrauben */
    function knobHTML(k) {
      const off = !!fnv(k.off, s), id = `${P}-k-${k.id}`, ka = arr(k.afo);
      const tag = ka.length ? `<span class="as-k-a">${ka.map(esc).join(', ')}</span>` : '';
      const cls = `as-k${k.type === 'switch' ? ' as-sw' : ''}${ka.includes(afo) ? ' is-rel' : ''}${off ? ' is-off' : ''}`;
      if (k.type === 'switch') return `<div class="${cls}" data-k="${esc(k.id)}"><input type="checkbox" id="${id}" role="switch" data-k="${esc(k.id)}"${s[k.id] ? ' checked' : ''}${off ? ' disabled' : ''}><label for="${id}"><span class="as-k-t">${esc(fnv(k.t, s))}</span>${tag}</label></div>`;
      const o = fnv(k.opts, s) || [];
      return `<div class="${cls}" data-k="${esc(k.id)}"><label for="${id}"><span class="as-k-t">${esc(fnv(k.t, s))}</span>${tag}</label><select id="${id}" data-k="${esc(k.id)}"${off ? ' disabled' : ''}>${o.map(x => `<option value="${esc(x[0])}"${String(s[k.id]) === String(x[0]) ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select></div>`;
    }
    function renderKnobs() {
      const groups = [];
      (def.knobs || []).forEach(k => { const g = k.g || ''; let G = groups.find(x => x.g === g); if (!G) groups.push(G = { g, ks: [] }); G.ks.push(k); });
      $('.as-knobs').innerHTML = groups.map(G => `<fieldset class="as-fs">${G.g ? `<legend>${esc(G.g)}</legend>` : ''}${G.ks.map(knobHTML).join('')}</fieldset>`).join('');
    }
    /* Änderungen an Ort und Stelle, damit der Fokus im gerade bedienten Feld bleibt */
    function syncKnobs() {
      (def.knobs || []).forEach(k => {
        const w = host.querySelector(`.as-k[data-k="${k.id}"]`); if (!w) return;
        const off = !!fnv(k.off, s), ka = arr(k.afo);
        w.classList.toggle('is-rel', ka.includes(afo)); w.classList.toggle('is-off', off);
        const t = w.querySelector('.as-k-t'), tt = fnv(k.t, s); if (t && t.textContent !== tt) t.textContent = tt;
        const f = w.querySelector('select,input'); if (!f) return;
        f.disabled = off;
        if (k.type === 'switch') { f.checked = !!s[k.id]; return; }
        const o = fnv(k.opts, s) || [], sig = o.map(x => x[0] + '=' + x[1]).join('|');
        if (f.dataset.sig !== sig) { f.innerHTML = o.map(x => `<option value="${esc(x[0])}">${esc(x[1])}</option>`).join(''); f.dataset.sig = sig; }
        f.value = String(s[k.id]);
      });
      renderPreview();
    }
    function renderPreview() {
      const pv = $('.as-pv');
      if (!def.preview) { pv.hidden = true; return; }
      pv.innerHTML = `<p class="as-pv-h">${esc(def.previewTitle || 'Vorschau (Beispiel)')}</p><pre class="as-pv-c">${esc(def.preview(s))}</pre>`;
    }
    function onKnob(e) {
      const f = e.target.closest('[data-k]'); if (!f || !f.matches('select,input')) return;
      const k = (def.knobs || []).find(x => x.id === f.dataset.k); if (!k) return;
      s[k.id] = k.type === 'switch' ? f.checked : f.value;
      normalize(def, s); syncKnobs();
      rel = relActors(); if (three) three.select(rel);
      showIdle();
      $('.as-stale').textContent = last ? 'Stellschrauben geändert. Zum Prüfen erneut starten.' : '';
    }

    /* Prüfschritte, Ergebnis, Protokoll */
    function renderSteps(res, upto) {
      const rows = res ? res.st : (def.rules || []).map(r => ({ rule: r, r: 'wait', m: '' }));
      $('.as-steps').innerHTML = rows.map((x, i) => {
        const shown = res && i < upto, st = shown ? x.r : 'wait', r = x.rule, isRel = arr(r.afo).includes(afo);
        const t = fnv(r.t, s);
        return `<li class="as-st is-${st}${isRel ? ' is-rel' : ''}"><span class="as-st-i" aria-hidden="true">${ST[st].i ? ic(ST[st].i) : ''}</span><div class="as-st-b"><p class="as-st-t">${esc(t)}</p>${shown && x.m ? `<p class="as-st-m">${esc(x.m)}${x.code ? ` <span class="as-code">${esc(x.code)}</span>` : ''}${x.lb ? ' <span class="as-lb">Lernbeispiel</span>' : ''}</p>` : ''}<p class="as-st-r">${shown ? '' : '<span class="sr">Status: </span>'}${esc(['drop', 'ok', 'note'].includes(st) && ((def.words || {}).step || {})[st] ? def.words.step[st] : st === 'drop' ? word(def, 'drop', 'step') : ST[st].l)}</p></div><div class="as-st-c">${arr(r.afo).map(a => chip(a)).join('')}</div></li>`;
      }).join('');
    }
    function verdictTitle(res, out) {
      if (out.t) return out.t;
      const L = def.labels || {}, at = res.at && def.actors[res.at];
      if (res.r === 'drop') return `${L.drop || 'Verworfen'}${at ? ' ' + (at.dat || 'bei ' + at.t) : ''}`;
      if (res.r === 'note') return L.note || 'Durch, mit Notiz';
      return L.ok || 'Durchgelassen';
    }
    function renderVerdict(res, out) {
      const code = out.code != null ? out.code : res.code, lb = out.lb != null ? out.lb : (res.drop && res.drop.lb);
      const chips = uniq(res.drop ? arr(res.drop.rule.afo) : res.st.filter(x => x.r === 'note').flatMap(x => arr(x.rule.afo)));
      $('.as-verdict').innerHTML = `<div class="as-v is-${res.r}"><span class="as-v-i" aria-hidden="true">${ic(res.r === 'drop' ? 'x' : res.r === 'note' ? 'warn' : 'tick')}</span><div class="as-v-b"><p class="as-v-k">Ergebnis: ${esc(word(def, res.r))}</p><p class="as-v-t">${esc(verdictTitle(res, out))}${code ? ` <span class="as-code">${esc(code)}</span>` : ''}${lb ? ' <span class="as-lb">Lernbeispiel</span>' : ''}</p>${out.m ? `<p class="as-v-m">${esc(out.m)}</p>` : ''}${chips.length ? `<p class="as-v-a">Zuständig: ${chips.map(a => chip(a)).join(' ')}</p>` : ''}</div></div>`;
    }
    function addLog(res, out) {
      const log = $('.as-log'), e = log.querySelector('.as-log-e'); if (e) e.remove();
      const lines = def.log ? arr(def.log(s, res)) : [];
      const at = res.at && def.actors[res.at];
      const head = `Lauf ${runs}: ${res.r === 'drop' ? word(def, 'drop') + (at ? ' ' + (at.dat || 'bei ' + at.t) : '') : word(def, res.r)}${res.drop ? ' (' + arr(res.drop.rule.afo).join(', ') + ')' : ''}${out.code || res.code ? ', ' + (out.code || res.code) : ''}`;
      const li = D.createElement('li'); li.className = 'is-' + res.r;
      li.innerHTML = `<p class="as-lg-h"><span class="as-lg-t">${hhmmss()}</span> ${esc(head)}</p>${lines.map(l => `<p class="as-lg-l">${esc(l)}</p>`).join('')}`;
      log.prepend(li);
      while (log.children.length > 30) log.lastChild.remove();
    }
    function toast(res, out) {
      const t = $('.as-toast'); clearTimeout(toastT);
      t.className = 'as-toast is-on is-' + res.r; t.textContent = verdictTitle(res, out) + (out.code || res.code ? ' · ' + (out.code || res.code) : '');
      toastT = setTimeout(() => { t.className = 'as-toast is-' + res.r; }, RM() ? 4000 : 2800);
    }

    /* Erklärung der gewählten AFO */
    function renderEx() {
      const A = afoOf(afo) || {}, X = (def.explain && def.explain[afo]) || {};
      const src = A.src && TI.sources ? TI.sources[A.src] : null;
      const q = arr(X.q).map(x => `<blockquote class="as-q">${esc(x)}</blockquote>`).join('');
      const proof = arr(X.proof).length ? arr(X.proof) : arr(A.proof);
      const rel = arr(X.rel).filter(Boolean);
      const box = (h, body) => (body ? `<div class="as-ex-c"><h4>${h}</h4>${body}</div>` : '');
      const req = X.req ? `<p>${X.req}</p>` : A.what ? `<p>${esc(A.what)}</p>` : '';
      const full = !embed;
      $('.as-ex').innerHTML = `<p class="as-ex-id">${esc(afo)}${A.doc ? ` · ${esc(A.doc)}` : ''}</p>
<h3 class="as-ex-h">${esc(A.t || afo)}</h3>
${X.memo ? `<p class="as-memo">${esc(X.memo)}</p>` : ''}
<div class="as-ex-g">
${box('Was die AFO verlangt', req + (q ? q + `<p class="as-src">${esc(X.qsrc || 'Originalauszug')}</p>` : ''))}
${box('Was im Prüfstand passiert', X.sim ? `<p>${X.sim}</p>` : '')}
${box('Warum das wichtig ist', X.why ? `<p>${X.why}</p>` : '')}
</div>
${full && X.basics ? `<details class="as-kurz2"><summary>Kurz erklärt, eigene Worte</summary><div class="as-kurz2-b">${X.basics}</div></details>` : ''}
${full ? `<div class="as-ex-2">
<div class="as-ex-c"><h4>Einordnung</h4><dl class="as-dl">${A.doc ? `<div><dt>Dokument</dt><dd>${src ? `<a href="#quellen:${esc(A.src)}">${esc(A.doc)}</a>${src.v ? `, ${esc(src.v)}` : ''}` : esc(A.doc)}</dd></div>` : ''}<div><dt>Prüfverfahren</dt><dd>${A.check ? esc(A.check) : 'Im Steckbrief hier nicht hinterlegt.'}</dd></div>${X.beleg ? `<div><dt>Beleg</dt><dd>${X.beleg}</dd></div>` : ''}</dl></div>
${proof.length ? `<div class="as-ex-c"><h4>Was ein Gutachter sehen will</h4><ul>${proof.map(p => `<li>${p}</li>`).join('')}</ul><p class="as-src">Fachliche Einschätzung, keine gematik-Vorgabe.</p></div>` : ''}
${rel.length ? `<div class="as-ex-c"><h4>Verwandte Anforderungen</h4><ul class="as-rel">${rel.map(r => `<li>${chip(r)} <span>${esc((afoOf(r) || {}).t || '')}</span></li>`).join('')}</ul></div>` : ''}
</div>` : ''}
<p class="as-ex-more"><a class="btn ghost small" href="#afo:${esc(afo)}">${ic('book')}<span>${esc(afo)} im AFO-Verzeichnis</span></a>${embed ? ` <a class="btn ghost small" href="#pruefstand:${esc(def.id)}/${esc(afo)}">${ic('layers')}<span>Ganzer Prüfstand mit Einordnung</span></a>` : ''}</p>`;
    }

    /* Bühne */
    function renderer() { return view === '3d' ? three : lane; }
    function idleLegs() { return mkLegs(def, s, null); }
    function showIdle() {
      if (anim) return;
      const legs = idleLegs();
      lane.route(legs, true);
      if (three) { three.clearRun(); three.route(legs, false); }
      request();
    }
    function setView(v, user) {
      if (v === '3d' && glFail) v = '2d';
      view = v;
      host.querySelectorAll('.as-view button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      const b3 = host.querySelector('.as-view [data-view="3d"]'); if (b3) { b3.disabled = glFail; if (glFail) b3.title = '3D ist in diesem Browser nicht verfügbar'; }
      SG.show(v === '3d'); laneEl.hidden = v !== '2d';
      $('.as-cam').hidden = v !== '3d';
      $('.as-hint').textContent = v === '3d' ? 'Ziehen dreht die Szene. Plus und Minus zoomen, Strg und Mausrad auch.' : glFail ? 'Die 3D-Ansicht ist hier nicht verfügbar. Das Schema zeigt dieselben Stationen.' : 'Das Schema zeigt die Stationen des Wegs als Liste.';
      if (last && !anim) { const R = renderer(); if (R) { R.clearRun(); R.route(last.legs, true); R.final(last.legs); } }
      if (user && v === '3d') SG.resize();
      request();
    }
    const SG = Stage(stage, def, {
      ready(t3) {
        three = t3; three.select(rel);
        if (last && !anim) { three.route(last.legs, true); three.final(last.legs); } else three.route(anim ? anim.legs : idleLegs(), !!anim);
      },
      fail() { three = null; glFail = true; setView('2d'); },
      frame: t => (anim ? stepAnim(t) : false),
      gone: () => destroy()
    });
    const request = SG.request;

    /* Ablauf eines Laufs */
    /* Auf schmalen oder niedrigen Bildschirmen die Bühne ins Bild holen, damit der Lauf zu sehen ist */
    function reveal() {
      const r = stage.getBoundingClientRect(), vh = W.innerHeight || 0, top = parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--topH')) || 52;
      if (!vh || Math.min(r.bottom, vh) - Math.max(r.top, top) >= r.height * 0.6) return;
      try { stage.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); } catch (e) { stage.scrollIntoView(); }
    }
    function run(user) {
      if (dead) return;
      if (anim) { anim = null; }
      if (user) reveal();
      const res = evaluate(def, s), out = (def.outcome && def.outcome(s, res)) || {};
      runs++;
      const legs = mkLegs(def, s, res);
      last = { res, out, legs };
      $('.as-stale').textContent = '';
      renderSteps(res, 0);
      $('.as-verdict').innerHTML = '';
      lane.route(legs, false); lane.clearRun();
      if (three) { three.clearRun(); three.route(legs, true); }
      if (RM() || !legs.length) { finish(); return; }
      const total = legs.reduce((a, L) => a + L.dur, 0) + GAP * (legs.length - 1);
      anim = { legs, res, t0: tnow(), total, ended: [], shown: 0 };
      stage.classList.add('is-run');
      request();
    }
    function stepAnim(t) {
      const a = anim, el = (t - a.t0) / 1000, R = renderer();
      let acc = 0, cur = null;
      a.legs.forEach((L, i) => {
        const end = acc + L.dur;
        if (el >= end) { if (!a.ended[i]) { a.ended[i] = 1; lane.legEnd(L, i); if (three) three.legEnd(L, i); } }
        else if (el >= acc && !cur) cur = { L, i, p: (el - acc) / L.dur };
        acc = end + GAP;
      });
      [lane, three].forEach(X => { if (!X) return; if (cur) X.packet(cur.L, cur.i, cur.p); else X.packetOff(); });
      const nst = a.res.st.length, k = Math.min(nst, Math.floor(el / a.total * (nst + 1)));
      if (k > a.shown) { a.shown = k; renderSteps(a.res, k); }
      if (el >= a.total) { finish(); return true; }
      return !!R;
    }
    function finish() {
      anim = null; stage.classList.remove('is-run');
      const { res, out, legs } = last;
      renderSteps(res, Infinity);
      renderVerdict(res, out);
      addLog(res, out);
      lane.final(legs); lane.packetOff();
      if (three) { three.packetOff(); three.final(legs); }
      toast(res, out);
      request();
    }

    /* Ereignisse */
    const onClick = e => {
      const t = e.target.closest('button'); if (!t || !host.contains(t)) return;
      if (t.classList.contains('as-afo')) { select(t.dataset.afo, true); return; }
      if (t.classList.contains('as-pb')) {
        const p = (def.presets || [])[+t.dataset.i]; if (!p) return;
        Object.keys(s).forEach(k => delete s[k]); Object.assign(s, def.base || {}, p.set || {}); normalize(def, s); syncKnobs();
        rel = relActors(); if (three) three.select(rel);
        run(true); return;
      }
      if (t.classList.contains('as-send')) { run(true); return; }
      if (t.dataset.view) { setView(t.dataset.view, true); return; }
      if (t.dataset.cam) { SG.cam(t.dataset.cam); return; }
      if (t.classList.contains('as-clear')) { $('.as-log').innerHTML = '<li class="as-log-e">Protokoll geleert.</li>'; }
    };
    host.addEventListener('click', onClick);
    host.addEventListener('change', onKnob);

    function destroy() {
      if (dead) return; dead = true;
      clearTimeout(toastT);
      host.removeEventListener('click', onClick); host.removeEventListener('change', onKnob);
      SG.destroy(); three = null;
      LIVE.delete(me);
      if (host.__afosim === api) host.__afosim = null;
    }
    this.destroy = destroy;
    const api = { id: def.id, destroy, select: a => select(a, false), run: () => run(false) };
    this.api = api;

    renderKnobs(); renderPreview();
    select(afo, false);
    showIdle();
    setView(view, false);
  }

  /* ---------- Seiten ---------- */
  function list() { return Object.values(defs()).map(d => ({ id: d.id, title: d.title, product: d.product, node: d.node || '', afos: d.afos.slice() })); }
  function has(afoId) { return !!(TI.afosimFor && TI.afosimFor(afoId).length); }
  function sweep() { LIVE.forEach(b => { if (!b.host.isConnected) b.destroy(); }); }
  W.addEventListener('hashchange', () => setTimeout(sweep, 80));

  function mount(host, id, o) {
    o = o || {};
    if (!host) return null;
    sweep();
    if (host.__afosim) { try { host.__afosim.destroy(); } catch (e) { /* alter Stand */ } }
    const def = defs()[id];
    if (!def) { host.innerHTML = `<p class="as-miss">Den Prüfstand „${esc(id)}“ gibt es nicht. <a href="#pruefstand">Alle Prüfstände</a></p>`; return { id, destroy() {}, select() {}, run() {} }; }
    const b = new Bench(host, def, o);
    host.__afosim = b.api; LIVE.add(b);
    return b.api;
  }
  function mountAll(root) {
    sweep();
    const out = [];
    (root || D).querySelectorAll('.afosimhost').forEach(h => {
      if (h.__afosim) { out.push(h.__afosim); return; }
      const a = h.dataset.afo || '';
      let id = h.dataset.sim || '';
      if (!id && a && TI.afosimFor) id = TI.afosimFor(a)[0] || '';
      const inst = mount(h, id, { afo: a, embed: true });
      if (inst) out.push(inst);
    });
    return out;
  }
  const KURZ = '<p>Eine AFO ist eine einzelne Anforderung aus einer Spezifikation der gematik. Ein Prüfstand stellt eine typische Situation nach: Ein Paket, eine Anfrage oder eine Verbindung läuft durch die beteiligten Systeme. An Stellschrauben veränderst du die Situation und siehst, an welcher Station welche AFO greift und wie der Lauf ausgeht: Er kommt durch, wird gestoppt oder bekommt einen Vermerk im Prüfprotokoll.</p><p>Alles im Prüfstand ist ein Lernmodell mit Beispieldaten. Adressen, Protokollzeilen und die Reihenfolge der Prüfungen sind ausgedacht, die Anforderungen dahinter sind belegt und verlinkt.</p>';
  /* Grundlagen zum Aufklappen: auf breiten Bildschirmen offen, auf dem Handy zu (siehe page) */
  const kurzBox = html => `<details class="as-kurz" open><summary class="as-kurz-h"><span>Kurz erklärt, eigene Worte</span>${ic('chevron')}</summary><div class="as-kurz-b">${html}</div></details>`;
  function overviewHTML() {
    const L = list();
    const card = d => {
      const def = defs()[d.id];
      return `<a class="as-card" href="#pruefstand:${esc(d.id)}"><span class="as-card-ey">${d.product ? `${esc(d.product)} · ` : ''}${esc(d.afos.length)} AFOs</span><span class="as-card-t">${esc(def.title)}</span><span class="as-card-l">${esc(def.lead || '')}</span><span class="as-card-afos">${d.afos.map(a => `<span class="as-card-a"><span class="as-card-id">${esc(a)}</span> ${esc((afoOf(a) || {}).t || '')}</span>`).join('')}</span><span class="as-card-go">Prüfstand öffnen${ic('arrow-right')}</span></a>`;
    };
    return `<div class="wrap wide page as-ov">
<header class="page-h as-ph"><div class="as-ph-l"><p class="eyebrow">Prüfstände</p><h1>AFOs im Prüfstand</h1><p class="lead">Hier probierst du Anforderungen aus: Du stellst ein, was ankommt, schickst es los und siehst, welche AFO an welcher Stelle entscheidet.</p></div>${kurzBox(KURZ)}</header>
${L.length ? `<section class="as-ovg" aria-label="Alle Prüfstände"><div class="as-cards">${L.map(card).join('')}</div></section>` : '<p>Noch keine Prüfstände vorhanden.</p>'}
</div>`;
  }
  function benchPageHTML(def) {
    const srcs = arr(def.src).map(id => { const x = TI.sources && TI.sources[id]; return x ? `<li><a href="#quellen:${esc(id)}">${esc(x.t)}</a>${x.v ? `, ${esc(x.v)}` : ''}</li>` : ''; }).join('');
    return `<div class="wrap wide page as-page">
<nav class="as-crumb" aria-label="Zurück"><a href="#pruefstand">${ic('chevron-left')}<span>Alle Prüfstände</span></a></nav>
<header class="page-h as-ph"><div class="as-ph-l"><p class="eyebrow">Prüfstand · ${esc(def.product)}</p><h1>${esc(def.title)}</h1>${def.lead ? `<p class="lead">${esc(def.lead)}</p>` : ''}</div>${def.kurz ? kurzBox(def.kurz) : ''}</header>
<div class="as-main"></div>
<footer class="as-foot">${def.foot ? `<p>${def.foot}</p>` : ''}<p>Alle Werte im Prüfstand sind Beispieldaten. Was die AFOs verlangen, ist mit Quelle belegt; Statuscodes oder Reaktionen, die keine Quelle nennt, stehen als Lernbeispiel da. Vor einer Verwendung im Gutachten bitte im Original nachlesen.</p>${srcs ? `<p class="as-foot-h">Quellen</p><ul class="as-foot-s">${srcs}</ul>` : ''}</footer>
</div>`;
  }
  function page(main, arg, o) {
    sweep();
    const raw = String(arg || ''), k = raw.indexOf('/'), id = k < 0 ? raw : raw.slice(0, k), a = k < 0 ? '' : raw.slice(k + 1);
    if (!id) { main.innerHTML = overviewHTML(); if (o && o.enhance) o.enhance(main); return { destroy() {} }; }
    const def = defs()[id];
    if (!def) {
      main.innerHTML = `<div class="wrap page as-ov"><header class="page-h"><p class="eyebrow">Prüfstände</p><h1>Prüfstand nicht gefunden</h1><p class="lead">Den Prüfstand „${esc(id)}“ gibt es nicht.</p></header><p><a class="btn" href="#pruefstand">Alle Prüfstände</a></p></div>`;
      return { destroy() {} };
    }
    main.innerHTML = benchPageHTML(def);
    if (W.matchMedia && W.matchMedia('(max-width: 999px)').matches) main.querySelectorAll('details.as-kurz').forEach(d => d.removeAttribute('open'));
    const inst = mount(main.querySelector('.as-main'), id, { afo: a, page: true });
    if (o && o.enhance) o.enhance(main);
    return inst;
  }
  /* Prüfhilfe für Entwicklung und Tests: findet fehlende Akteure, AFOs und Pfade */
  function validate() {
    const out = [];
    Object.values(defs()).forEach(d => {
      const A = d.actors || {};
      d.afos.forEach(a => { if (!afoOf(a)) out.push(`${d.id}: AFO ${a} fehlt in TI.afos`); });
      (d.links || []).forEach(([a, b]) => { if (!A[a] || !A[b]) out.push(`${d.id}: Verbindung ${a}-${b} mit unbekanntem Akteur`); });
      (d.rules || []).forEach(r => arr(r.afo).forEach(a => { if (!afoOf(a)) out.push(`${d.id}: Regel ${fnv(r.t, d.base || {})} nennt unbekannte AFO ${a}`); }));
      d.afos.forEach(a => { if (!(d.rules || []).some(r => arr(r.afo).includes(a))) out.push(`${d.id}: keine Regel für ${a}`); if (!(d.presets || []).some(p => arr(p.afo).includes(a))) out.push(`${d.id}: kein Beispiel für ${a}`); if (!(d.explain || {})[a]) out.push(`${d.id}: keine Erklärung für ${a}`); });
      (d.presets || []).forEach(p => {
        const s = normalize(d, Object.assign({}, d.base, p.set)), res = evaluate(d, s);
        mkLegs(d, s, res).forEach(L => L.path.forEach(k => { if (!A[k]) out.push(`${d.id}: Beispiel „${p.t}“ nutzt unbekannten Akteur ${k}`); }));
        if (res.r === 'drop' && res.at && !A[res.at]) out.push(`${d.id}: Beispiel „${p.t}“ verwirft bei unbekanntem Akteur ${res.at}`);
      });
    });
    return out;
  }
  const legs = (def, l) => mkLegs({ actors: def.actors, flow: () => l }, {}, {});
  W.AFOSIM = { stage: Stage, legs, camHTML, hasGL, reduced: RM, list, has, mount, mountAll, page, validate, _evaluate: (id, s) => { const d = defs()[id]; return d ? evaluate(d, normalize(d, Object.assign({}, d.base, s || {}))) : null; } };
})();
