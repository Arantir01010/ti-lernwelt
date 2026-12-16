/* Komponenten-Simulation (Ebene 1 der Landkarte, eingebunden von js/ebenen.js): das Innere eines Bausteins in 3D, im Stil der Landkarte.
   INNEN3D.can(k)  Teile vorhanden (TI.ebenen[k])        INNEN3D.has(k)  Szenen vorhanden (TI.innenSim[k], data/innen*.js)
   INNEN3D.mount(host, k, opts) → { destroy, play(szene), step(i), select(teil), start, mode('3d'|'2d'), freeze, state, gl }
   opts  wait       WebGL erst mit start(): Auf der Seite läuft immer nur ein WebGL-Kontext, die Karte gibt ihren vorher ab
         autoplay   erste Szene einmal abspielen (nicht bei reduzierter Bewegung); sonst gilt der zuletzt gezeigte Schritt
         from       Teil, aus dem man zurückkommt (Markierung)   intro  kurzer Kameraschwenk nach dem Öffnen von der Karte
         diagram()  HTML der 2D-Ansicht (Umschalter „Diagramm“, ohne WebGL)   onDiagram(el)  nach dem Einsetzen (Linien zeichnen)
         onOpen(teil, wie)  Ebene 2 öffnen   onNode(baustein, wie)  Nachbarn öffnen   canNode(baustein)   onMode(m)
   Bild: Gehäuse als flache, halb durchsichtige Plattform, Teile als Blöcke, Nachbarn kleiner und gedämpft außen, Linien aus parts[].links.
   Szenen: Ein Paket läuft von Teil zu Teil (Beschriftung m, Art pk), ein Puls zeigt Arbeit in einem Teil (bei). Die Leiste unter der
   Bühne erklärt jeden Schritt (d, AFOs). Bedienung wie auf der Landkarte; gezeichnet wird nur, wenn sich etwas ändert. */
window.INNEN3D = (function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = n => (window.ICON ? ICON(n) : '');
  const kitOf = () => (window.TI3D && TI3D.kit) || null;
  const ebOf = k => (k && window.TI && TI.ebenen && TI.ebenen[k]) || null;
  const scenesOf = k => { const s = k && window.TI && TI.innenSim && TI.innenSim[k]; return s && Array.isArray(s.szenen) ? s.szenen.filter(z => z && z.id && Array.isArray(z.schritte) && z.schritte.length) : []; };
  const can = k => { const e = ebOf(k); return !!(e && Array.isArray(e.parts) && e.parts.length); };
  const has = k => can(k) && scenesOf(k).length > 0;
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const MEM = {};          // je Baustein: zuletzt gezeigte Szene und Schritt (Rückkehr aus Ebene 2, neuer Aufbau, Zurück im Browser)
  let UID = 0, HINTED = false, PREF = '3d';
  // Kurzname wie in js/ebenen.js: „Highspeed-Konnektor (HSK)“ → „HSK“, „Nutzerportal und Onboarding“ → „Nutzerportal“
  function shortOf(n) {
    const s = String(n || '').trim(), m = /^(.+?)\s*\(([^()]+)\)$/.exec(s);
    if (m) return m[1].length > 16 && /^[\wÄÖÜäöüß-]{2,8}$/.test(m[2]) && /[A-ZÄÖÜ]{2}/.test(m[2]) ? m[2] : shortOf(m[1]);
    return s.length > 18 ? s.split(/[\s,]+/)[0] : s;
  }
  // Raster der Teile in Flussrichtung (Spalten) und quer dazu (Reihen)
  const gridOf = n => (n <= 3 ? [n, 1] : n === 4 ? [2, 2] : n <= 6 ? [3, 2] : n <= 8 ? [4, 2] : [Math.ceil(n / 3), 3]);
  // Strecken p1-p2 und p3-p4 kreuzen sich (ohne gemeinsame Enden)
  const cross = (a, b, c, d) => {
    const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };

  /* Anordnung: Teile auf das Raster, so dass Linien kurz bleiben, wenig kreuzen und Nachbarn auf ihrer Seite liegen
     (alle Varianten bis 7 Teile, darüber die Reihenfolge der Daten). Nachbarn links und rechts nach der Lage ihrer Partner. */
  function arrange(parts, ext, edges) {
    const n = parts.length, [cols, rows] = gridOf(n);
    const slots = [];
    for (let r = 0; r < rows; r++) {
      const cnt = Math.min(cols, n - r * cols); if (cnt <= 0) break;
      for (let c = 0; c < cnt; c++) slots.push([c + (cols - cnt) / 2, r]);
    }
    const L = ext.filter(x => x.side === 'left'), R = ext.filter(x => x.side !== 'left');
    const sideOf = id => (L.some(x => 'ext:' + x.id === id) ? -1 : 1);
    const inner = edges.filter(([a, b]) => !a.startsWith('ext:') && !b.startsWith('ext:'));
    const outer = edges.filter(([a, b]) => a.startsWith('ext:') !== b.startsWith('ext:'));
    function cost(pos) {
      let c = 0;
      inner.forEach(([a, b]) => {
        const A = pos[a], B = pos[b], du = Math.abs(A[0] - B[0]), dv = Math.abs(A[1] - B[1]);
        c += du + dv * .9 + (du > 1.01 ? 1.6 * (du - 1) : 0) + (du > .01 && dv > .01 ? .25 : 0);
      });
      for (let i = 0; i < inner.length; i++) for (let j = i + 1; j < inner.length; j++) {
        const [a, b] = inner[i], [p, q] = inner[j];
        if (a === p || a === q || b === p || b === q) continue;
        if (cross(pos[a], pos[b], pos[p], pos[q])) c += .9;
      }
      outer.forEach(([a, b]) => {
        const pid = a.startsWith('ext:') ? b : a, xid = a.startsWith('ext:') ? a : b, u = pos[pid][0];
        c += (sideOf(xid) < 0 ? u : cols - 1 - u) * .75;
      });
      parts.forEach((p, i) => { const s = pos[p.id], k = s[1] * cols + s[0]; c += Math.abs(k - i) * .04; });
      return c;
    }
    let best = null, bestC = Infinity;
    if (n <= 7) {
      const used = new Array(n).fill(false), cur = [];
      (function perm() {
        if (cur.length === n) { const pos = {}; cur.forEach((pi, s) => (pos[parts[pi].id] = slots[s])); const c = cost(pos); if (c < bestC - 1e-9) { bestC = c; best = pos; } return; }
        for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); perm(); cur.pop(); used[i] = false; }
      })();
    } else { best = {}; parts.forEach((p, i) => (best[p.id] = slots[i])); }
    const order = list => list.map((x, i) => {
      const vs = edges.filter(([a, b]) => a === 'ext:' + x.id || b === 'ext:' + x.id).map(([a, b]) => best[a.startsWith('ext:') ? b : a][1]);
      return { x, i, v: vs.length ? vs.reduce((s, v) => s + v, 0) / vs.length : (rows - 1) / 2 };
    }).sort((a, b) => a.v - b.v || a.i - b.i).map(o => o.x);
    return { cols, rows, pos: best, left: order(L), right: order(R) };
  }

  function mount(host, node, o) {
    o = o || {};
    const e = ebOf(node);
    if (!e || !can(node)) { host.innerHTML = ''; return null; }
    const kit = kitOf();
    const T3 = window.TI3D || {}, N3 = T3.N || {}, ZONES = T3.ZONES || [], SHORT = T3.SHORT || {};
    const n3 = N3[node] || null, zi = n3 ? n3[4] : 2;
    const mq = q => !!(window.matchMedia && matchMedia(q).matches);
    const reduce = mq('(prefers-reduced-motion: reduce)'), fine = mq('(hover: hover) and (pointer: fine)');
    const zoomKey = /Mac|iPhone|iPad/.test(navigator.platform || '') ? 'Cmd' : 'Strg';
    const uid = 'in' + (++UID), title = e.title, sTitle = shortOf(e.title);
    const parts = e.parts, exts = e.ext || [];
    const P = id => parts.find(p => p.id === id) || null;
    const X = id => (id && id.startsWith('ext:') ? exts.find(x => 'ext:' + x.id === id) || null : null);
    const valid = id => !!(id && (id.startsWith('ext:') ? X(id) : P(id)));
    const afoN = p => p.groups.reduce((s, g) => s + g.a.length, 0);
    const nm = id => (id.startsWith('ext:') ? X(id).n : P(id).n);
    const nmS = id => { if (!id.startsWith('ext:')) return shortOf(P(id).n); const x = X(id); return (x.node && SHORT[x.node]) || shortOf(x.n); };
    const edges = [];
    parts.forEach(p => (p.links || []).forEach(l => {
      if (!valid(l) || l === p.id || edges.some(([a, b]) => (a === p.id && b === l) || (a === l && b === p.id))) return;
      edges.push([p.id, l]);
    }));
    const linked = (a, b) => edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
    // Szenen: Schritte mit unbekannten Zielen fallen weg (Daten anderer Dateien sollen die Ansicht nicht brechen)
    const SC = scenesOf(node).map(z => ({ id: z.id, n: z.n || z.id, kurz: z.kurz || '', lern: !!z.lern,
      st: z.schritte.filter(s => s && s.m && (s.bei ? valid(s.bei) : valid(s.von) && valid(s.nach) && s.von !== s.nach)) })).filter(z => z.st.length);
    const L0 = arrange(parts, exts, edges);

    /* ---------- Gerüst ---------- */
    const dock = SC.length ? `<div class="in-dock">
        <div class="in-scen" role="group" aria-label="Szenen"><span class="in-scl" aria-hidden="true">Szenen</span>${SC.map((z, i) => `<button type="button" class="in-sc" data-i="${i}" aria-pressed="false">${esc(z.n)}</button>`).join('')}</div>
        <div class="in-cap"></div>
        <div class="in-ctl"><button class="btn small ghost in-prev" type="button">${ic('chevron-left')}<span>Zurück</span></button><button class="btn small in-play" type="button"></button><button class="btn small ghost in-next" type="button"><span>Weiter</span>${ic('chevron')}</button><span class="in-prog" aria-hidden="true"><i></i></span></div>
      </div>` : `<p class="in-none">${ic('info')}<span>Für ${esc(sTitle)} gibt es noch keine Szenen. Wähle einen Teil, um seine Anforderungen (AFOs) zu sehen${fine ? '. Ein Doppelklick öffnet ihn' : ''}.</span></p>`;
    host.innerHTML = `<div class="in-root" data-mode="3d" id="${uid}">
      <div class="in-stage">
        <canvas class="in-cv" role="img" aria-label="${esc(`Simulation ${title}: ${plural(parts.length, 'Teil', 'Teile')} und ${plural(exts.length, 'Nachbar', 'Nachbarn')} in 3D. Ziehen dreht die Ansicht, ${zoomKey} und Mausrad oder zwei Finger zoomen. Die Teile sind über ihre Beschriftungen auch per Tabulator erreichbar.`)}"></canvas>
        <div class="in-labels"></div>
        <div class="in-2d" hidden></div>
        <p class="in-load">Simulation wird geladen …</p>
        <button class="in-reset" type="button" hidden>${ic('reset')}<span>Ansicht zurücksetzen</span></button>
        <div class="in-hint" aria-hidden="true">Zum Zoomen ${zoomKey} + Mausrad</div>
        <section class="in-sel" hidden></section>
        <span class="sr" id="${uid}-h">Leertaste wählt, die Eingabetaste öffnet.</span>
      </div>
      ${dock}
      <div class="sr in-live" aria-live="polite"></div>
    </div>`;
    const root = host.querySelector('.in-root'), stage = root.querySelector('.in-stage'), lab = stage.querySelector('.in-labels');
    const d2 = stage.querySelector('.in-2d'), sel = stage.querySelector('.in-sel'), resetB = stage.querySelector('.in-reset'), hint = stage.querySelector('.in-hint');
    const live = root.querySelector('.in-live'), capEl = root.querySelector('.in-cap');
    const prevB = root.querySelector('.in-prev'), playB = root.querySelector('.in-play'), nextB = root.querySelector('.in-next'), prog = root.querySelector('.in-prog');
    let cv = stage.querySelector('.in-cv');
    const say = t => { live.textContent = ''; if (t) setTimeout(() => { if (alive) live.textContent = t; }, 40); };

    /* ---------- Beschriftungen (DOM): Teile, Nachbarn, Name des Gehäuses, Nachricht des Schritts ---------- */
    const items = [];
    const mkLab = it => {
      const d = document.createElement('div');
      d.className = 'in-lab' + (it.ext ? ' x' : ''); d.dataset.id = it.id; if (!it.ext) d.dataset.p = it.id;
      d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-describedby', uid + '-h');
      d.setAttribute('aria-label', it.ext ? `${it.x.n}, Nachbar außerhalb von ${sTitle}` : `${it.p.n}, Teil mit ${plural(afoN(it.p), 'AFO', 'AFOs')}`);
      d.innerHTML = `<span class="in-lt">${esc(it.ext ? it.x.n : it.p.n)}</span>${!it.ext && it.p.sub ? `<small>${esc(it.p.sub)}</small>` : ''}<span class="in-ls" aria-hidden="true">${esc(nmS(it.id))}</span>`;
      lab.appendChild(d); return d;
    };
    parts.forEach(p => items.push({ id: p.id, ext: false, p, d: null }));
    L0.left.concat(L0.right).forEach(x => items.push({ id: 'ext:' + x.id, ext: true, x, side: x.side === 'left' ? -1 : 1, d: null }));
    // Tabulator wie gelesen: Teile Reihe für Reihe, dann die Nachbarn links und rechts
    items.filter(it => !it.ext).sort((a, b) => L0.pos[a.id][1] - L0.pos[b.id][1] || L0.pos[a.id][0] - L0.pos[b.id][0]).concat(items.filter(it => it.ext)).forEach(it => (it.d = mkLab(it)));
    items.forEach(it => Object.assign(it, { sz: {}, form: '', tx: -1e4, ty: -1e4, cl: false, ring: null, grp: null }));
    const itemOf = id => items.find(it => it.id === id) || null;
    const plat = { d: document.createElement('div'), tx: -1e4, ty: -1e4, cl: false };
    plat.d.className = 'in-plat'; plat.d.setAttribute('aria-hidden', 'true'); plat.d.textContent = n3 ? n3[2] : sTitle; lab.appendChild(plat.d);
    const tag = { d: document.createElement('div'), tx: -1e4, ty: -1e4, cl: true, sz: null, on: false };
    tag.d.className = 'in-msg cl'; tag.d.setAttribute('aria-hidden', 'true'); lab.appendChild(tag.d);

    /* ---------- Zustand ---------- */
    let alive = true, started = false, allowed = o.wait === false, gl = !!(kit && kit.hasGL()), mode = gl && PREF === '3d' ? '3d' : '2d';
    let selId = null, hovId = null, fromId = o.from && valid(o.from) ? o.from : null;
    let cur = SC.length ? 0 : -1, si = -1, playing = false, timer = 0, ended = false;
    let kickFn = () => {}, built = null;

    /* ---------- Leiste: Szenen, Erklärung, Steuerung ---------- */
    const stepsOf = () => (cur >= 0 ? SC[cur].st : []);
    const wayOf = st => (st.bei ? `in ${nmS(st.bei)}` : `${nmS(st.von)} → ${nmS(st.nach)}`);
    const durOf = st => clamp(2200 + (st.d || '').length * 30 + (st.m || '').length * 20, 5000, 10500);   // Lesezeit, etwa 300 Wörter je Minute
    const afoChip = id => { const a = window.TI && TI.afos && TI.afos[id]; return a ? `<a class="in-afo" href="#afo:${esc(id)}" title="${esc(a.t || '')}">${esc(id)}</a>` : ''; };
    function renderCap() {
      if (!capEl) return;
      root.querySelectorAll('.in-sc').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === cur ? 'true' : 'false'));
      const z = SC[cur], n = z.st.length, st = si >= 0 ? z.st[si] : null;
      if (!st) {
        capEl.innerHTML = `<p class="in-meta"><span class="in-stp">${SC.length > 1 ? `Szene ${cur + 1} von ${SC.length} · ` : ''}${plural(n, 'Schritt', 'Schritte')}</span></p>
          <h4 class="in-m">${esc(z.n)}</h4>${z.kurz ? `<p class="in-d">${esc(z.kurz)}</p>` : ''}${z.lern ? '<p class="in-af"><span class="in-lern">Lernbeispiel, Werte erfunden</span></p>' : ''}`;
      } else {
        const afs = (st.afos || []).map(afoChip).filter(Boolean);
        capEl.innerHTML = `<p class="in-meta"><span class="in-stp">Schritt ${si + 1} von ${n}</span><span class="in-way">${esc(st.bei ? `in ${nm(st.bei)}` : `${nmS(st.von)} → ${nmS(st.nach)}`)}</span></p>
          <h4 class="in-m">${st.pk ? `<span class="in-pk">${esc(st.pk)}</span>` : ''}<span>${esc(st.m)}</span></h4>
          <p class="in-d">${esc(st.d || '')}</p>
          ${afs.length || z.lern ? `<p class="in-af">${afs.length ? `<span class="in-afl">${afs.length === 1 ? 'Regelt den Schritt:' : 'Regeln den Schritt:'}</span>${afs.join('')}` : ''}${z.lern ? '<span class="in-lern">Lernbeispiel, Werte erfunden</span>' : ''}</p>` : ''}`;
      }
      renderCtl();
    }
    function renderCtl() {
      if (!playB) return;
      const n = stepsOf().length, atEnd = si === n - 1;
      prevB.disabled = si < 0;
      const nextScene = atEnd && cur < SC.length - 1;
      nextB.disabled = atEnd && !nextScene;
      nextB.querySelector('span').textContent = nextScene ? 'Nächste Szene' : 'Weiter';
      playB.innerHTML = playing ? `${ic('pause')}<span>Pause</span>` : atEnd ? `${ic('reset')}<span>Nochmal</span>` : `${ic('play')}<span>Abspielen</span>`;
      playB.setAttribute('aria-label', playing ? 'Pause' : atEnd ? 'Szene nochmal abspielen' : 'Szene abspielen');
      root.classList.toggle('in-playing', playing);
    }
    function progress(ms) {
      if (!prog) return;
      const i = prog.firstElementChild;
      i.style.transition = 'none'; i.style.transform = 'scaleX(0)';
      prog.classList.toggle('on', !!ms);
      if (!ms) return;
      void i.offsetWidth;
      i.style.transition = `transform ${ms}ms linear`; i.style.transform = 'scaleX(1)';
    }
    const visibleNow = () => alive && !document.hidden && vis;
    function arm() {
      clearTimeout(timer);
      if (!playing || si < 0) { progress(0); return; }
      const ms = durOf(stepsOf()[si]); progress(ms);
      timer = setTimeout(adv, ms);
    }
    function waitVis() { if (!playing || !alive) return; if (visibleNow()) arm(); else timer = setTimeout(waitVis, 700); }
    function adv() {
      if (!playing || !alive) return;
      if (!visibleNow()) { progress(0); timer = setTimeout(waitVis, 700); return; }
      if (si < stepsOf().length - 1) showStep(si + 1, { auto: true });
      else { playing = false; ended = true; progress(0); renderCtl(); say('Ende der Szene.'); }
    }
    function remember() { if (cur >= 0) MEM[node] = { sc: SC[cur].id, si }; }
    function showStep(i, how) {
      how = how || {};
      const n = stepsOf().length; if (cur < 0 || !n) return;
      si = clamp(i, -1, n - 1); ended = false;
      if (si >= 0 && fromId) { fromId = null; }
      renderCap(); act(si >= 0 ? stepsOf()[si] : null); remember();
      if (si >= 0) { const st = stepsOf()[si]; say(`Schritt ${si + 1} von ${n}: ${st.m}. ${st.d || ''}`); }
      else say(`${SC[cur].n}. ${SC[cur].kurz}`);
      arm();
    }
    function setScene(i, play) {
      if (i < 0 || i >= SC.length) return;
      cur = i; si = -1; ended = false; playing = false;
      if (play) { playing = true; showStep(0); } else showStep(-1);
    }
    function stop() { if (playing) { playing = false; arm(); renderCtl(); } }
    function playToggle() {
      if (cur < 0) return;
      if (playing) { stop(); return; }
      if (selId) setSel(null);
      playing = true;
      if (si < 0 || si >= stepsOf().length - 1) showStep(0); else { renderCtl(); arm(); }
    }
    function next() {
      if (cur < 0) return;
      stop();
      if (si < stepsOf().length - 1) showStep(si + 1);
      else if (cur < SC.length - 1) setScene(cur + 1, false);
    }
    function prev() { if (cur < 0 || si < 0) return; stop(); showStep(si - 1); }
    if (playB) {
      playB.addEventListener('click', playToggle);
      nextB.addEventListener('click', next);
      prevB.addEventListener('click', prev);
      root.querySelector('.in-scen').addEventListener('click', ev => {
        const b = ev.target.closest('.in-sc'); if (!b) return;
        if (selId) setSel(null);
        setScene(+b.dataset.i, !reduce);
      });
    }
    // Tastatur: Pfeile blättern in der Szene. Escape schließt zuerst die Auswahlkarte (vor js/ebenen.js, das sonst eine Ebene hochgeht)
    const onEsc = ev => {
      if (ev.key !== 'Escape' || !selId || ev.defaultPrevented || !root.isConnected || document.querySelector('dialog[open]')) return;
      const ae = document.activeElement;
      if (ae && ae !== document.body && !root.contains(ae) && ae.id !== 'main') return;
      ev.preventDefault(); const id = selId; setSel(null); focusLab(id);
    };
    document.addEventListener('keydown', onEsc, true);
    root.addEventListener('keydown', ev => {
      const t = ev.target;
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (cur < 0) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); next(); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); prev(); }
    });

    /* ---------- Auswahl: Karte mit Name, Text, AFOs und „Teil öffnen“ ---------- */
    const canNode = k => !!(k && k !== node && typeof o.onNode === 'function' && (!o.canNode || o.canNode(k)));
    function focusLab(id) { const it = itemOf(id); if (it && it.d && mode === '3d') it.d.focus({ preventScroll: true }); }
    function setSel(id, ev) {
      ev = ev || {};
      selId = id && valid(id) ? id : null;
      items.forEach(it => it.d.classList.toggle('sel', it.id === selId));
      stage.classList.toggle('in-has-sel', !!selId);
      if (!selId) { sel.hidden = true; kickFn(); return; }
      stop();
      const it = itemOf(selId);
      if (it.ext) {
        const x = it.x, k = x.node, ok = canNode(k), mapN = k && N3[k] ? N3[k][2] : '';
        const with_ = edges.filter(([a, b]) => a === selId || b === selId).map(([a, b]) => nm(a === selId ? b : a));
        sel.innerHTML = `<button class="ibtn in-x" type="button" aria-label="Auswahl schließen">${ic('x')}</button>
          <p class="in-k">Nachbar von ${esc(sTitle)}</p><h4 class="in-h">${esc(x.n)}</h4>
          ${mapN && mapN !== x.n ? `<p class="in-sub">Auf der Landkarte: ${esc(mapN)}</p>` : ''}
          ${with_.length ? `<p class="in-sd">Arbeitet zusammen mit: ${esc(with_.join(', '))}.</p>` : ''}
          ${ok ? `<div class="in-acts"><button class="btn small in-open" type="button">Baustein öffnen ${ic('chevron')}</button>${fine ? '<span class="in-or">oder doppelklicken</span>' : ''}</div>` : '<p class="in-sd">Liegt außerhalb der Landkarte.</p>'}`;
        sel.setAttribute('aria-label', `Ausgewählt: ${x.n}`);
      } else {
        const p = it.p, n = afoN(p);
        sel.innerHTML = `<button class="ibtn in-x" type="button" aria-label="Auswahl schließen">${ic('x')}</button>
          <p class="in-k">Teil von ${esc(sTitle)}</p><h4 class="in-h">${esc(p.n)}</h4>${p.sub ? `<p class="in-sub">${esc(p.sub)}</p>` : ''}
          ${p.d ? `<p class="in-sd clamp">${esc(p.d)}</p>` : ''}
          <p class="in-cnt">${plural(n, 'Anforderung', 'Anforderungen')} (AFOs) in ${plural(p.groups.length, 'Gruppe', 'Gruppen')}</p>
          <div class="in-acts"><button class="btn small in-open" type="button">Teil öffnen ${ic('chevron')}</button>${fine ? '<span class="in-or">oder doppelklicken</span>' : ''}</div>`;
        sel.setAttribute('aria-label', `Ausgewählt: ${p.n}`);
      }
      sel.hidden = false;
      const w = stage.clientWidth || 1;
      sel.classList.toggle('left', ev.x != null && ev.x > w * .56);
      if (sel.animate && !reduce) sel.animate([{ opacity: 0, transform: 'translateY(6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'cubic-bezier(.2,.7,.2,1)' });
      say(`${nm(selId)} ausgewählt.${it.ext ? (canNode(it.x.node) ? ' Baustein öffnen mit dem Knopf oder der Eingabetaste.' : '') : ' Teil öffnen mit dem Knopf oder der Eingabetaste.'}`);
      if (ev.kbd) { const b = sel.querySelector('.in-open') || sel.querySelector('.in-x'); if (b) b.focus({ preventScroll: true }); }
      kickFn();
    }
    function openId(id, how) {
      how = how || {};
      if (!valid(id)) return;
      if (id.startsWith('ext:')) { const k = X(id).node; if (canNode(k)) o.onNode(k, Object.assign({ dir: X(id).side === 'left' ? 'left' : 'right' }, how)); else setSel(id, how); return; }
      stop(); remember();
      if (typeof o.onOpen === 'function') o.onOpen(id, how);
    }
    sel.addEventListener('click', ev => {
      if (ev.target.closest('.in-x')) { const id = selId; setSel(null); focusLab(id); return; }
      if (ev.target.closest('.in-open') && selId) openId(selId, { kbd: ev.detail === 0 });
    });

    /* ---------- 2D-Ansicht: Diagramm aus js/ebenen.js, der Schritt markiert die beteiligten Teile ---------- */
    function mark2d(st) {
      if (!d2.firstElementChild) return;
      d2.querySelectorAll('.in-src,.in-dst,.in-bei').forEach(el => el.classList.remove('in-src', 'in-dst', 'in-bei'));
      d2.querySelectorAll('.eb-lines g.in-on').forEach(g => g.classList.remove('in-on'));
      d2.classList.toggle('in-step', !!st);
      if (!st) return;
      const q = id => d2.querySelector(`[data-n="${window.CSS && CSS.escape ? CSS.escape(id) : id}"]`);
      if (st.bei) { const el = q(st.bei); if (el) el.classList.add('in-bei'); return; }
      const a = q(st.von), b = q(st.nach); if (a) a.classList.add('in-src'); if (b) b.classList.add('in-dst');
      d2.querySelectorAll('.eb-lines g').forEach(g => { if ((g.dataset.a === st.von && g.dataset.b === st.nach) || (g.dataset.a === st.nach && g.dataset.b === st.von)) g.classList.add('in-on'); });
    }
    function fill2d() {
      if (typeof o.diagram !== 'function') return;
      d2.innerHTML = o.diagram();
      if (typeof o.onDiagram === 'function') o.onDiagram(d2);
      mark2d(si >= 0 ? stepsOf()[si] : null);
    }
    function setMode(m, quiet) {
      m = m === '3d' && gl ? '3d' : '2d';
      if (m !== mode || !root.dataset.mode || quiet === 'init') {
        mode = m; root.dataset.mode = m;
        d2.hidden = m !== '2d';
        if (m === '2d') { if (selId) setSel(null); fill2d(); }
        else { d2.innerHTML = ''; startGL(); }
      }
      if (quiet !== 'init') PREF = m;
      if (typeof o.onMode === 'function') o.onMode(m, gl);
      kickFn();
    }
    // hervorgehobener Schritt: 3D-Szene und Diagramm
    let actFn = () => {};
    function act(st) { mark2d(st); actFn(st); }

    /* ---------- 3D ---------- */
    let vis = true;
    function startGL() {
      if (started || !alive || !allowed || mode !== '3d') return;
      started = true;
      if (!gl || !kit) { failGL(); return; }
      kit.loadThree().then(() => { if (alive) { try { init3d(); } catch (err) { console.error(err); failGL(); } } }).catch(() => { if (alive) failGL(); });
    }
    function failGL() {
      gl = false; const l = stage.querySelector('.in-load'); if (l) l.remove();
      root.classList.add('in-nogl');
      setMode('2d', 'init');
    }

    function init3d() {
      const THREE = window.THREE;
      let pal = kit.palette(root);
      const mixC = kit.mixC;
      let ren = null;
      try {
        ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
        ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      } catch (err) { failGL(); return; }
      const ld = stage.querySelector('.in-load'); if (ld) ld.remove();
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 400);
      const hemi = new THREE.HemisphereLight(new THREE.Color(1, 1, 1), new THREE.Color(pal.bg3), 1); scene.add(hemi);
      const dl = new THREE.DirectionalLight(new THREE.Color(1, 1, 1), .5); dl.position.set(-8, 18, 12); scene.add(dl);

      // Materialien je Rolle (Zahl = Zonenfarbe, sonst aus den CSS-Variablen); gedämpft für die Nachbarn
      const mats = {};
      const getM = (key, make) => mats[key] || (mats[key] = paint(make()));
      const dimIt = m => { m.transparent = true; m.userData.dim = true; return m; };
      const std = (r, dim) => getM('s' + r + (dim ? 'd' : ''), () => { const m = new THREE.MeshStandardMaterial({ roughness: .55, metalness: .05 }); m.userData.role = r; return dim ? dimIt(m) : m; });
      const flat = (r, dim) => getM('b' + r + (dim ? 'd' : ''), () => { const m = new THREE.MeshBasicMaterial(); m.userData.role = r; return dim ? dimIt(m) : m; });
      const outline = dim => getM('o' + (dim ? 'd' : ''), () => { const m = new THREE.LineBasicMaterial({ transparent: true }); m.userData.role = 'outline'; m.userData.ol = dim ? 'd' : 'n'; return m; });
      const platMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: .8, depthWrite: false });
      const platLine = new THREE.LineBasicMaterial({ transparent: true });
      const lineMat = new THREE.LineBasicMaterial({ transparent: true });
      const lineX = new THREE.LineDashedMaterial({ transparent: true, dashSize: .35, gapSize: .25 });
      const hotLine = new THREE.LineBasicMaterial({ transparent: true });
      const ribMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthWrite: false, transparent: true });
      const pkMat = new THREE.MeshStandardMaterial({ emissiveIntensity: .75, roughness: .3 });
      const ringM = { sel: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        step: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        hov: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        from: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }) };
      const pulseMats = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      // Farbe einer Rolle aus der aktuellen Palette; neue Materialien bekommen sie sofort, ein Wechsel von hell und dunkel färbt alle neu
      let C = null;
      function paint(m) {
        const D = pal.dark, r = m.userData.role;
        if (!C) C = { body: D ? mixC(pal.line, pal.ink3, .15) : pal.bg, dark2: D ? mixC(pal.line, pal.ink3, .35) : pal.ink2, chip: pal.ink3,
          mute: D ? mixC(pal.line, pal.ink3, .4) : mixC(pal.line, pal.ink3, .3) };
        if (r === 'outline') { m.color.setHex(D ? mixC(pal.line, pal.ink3, .55) : mixC(pal.line, pal.ink3, .35)); m.opacity = m.userData.ol === 'd' ? .4 : .9; return m; }
        m.color.setHex(typeof r === 'number' && ZONES[r] ? ZONES[r].c : C[r] != null ? C[r] : C.mute);
        if (m.userData.dim) m.opacity = D ? .5 : .58;
        return m;
      }
      function applyPalette() {
        const D = pal.dark; C = null;
        hemi.groundColor.setHex(pal.bg3); hemi.intensity = D ? .8 : 1.05; dl.intensity = D ? .55 : .5;
        Object.values(mats).forEach(paint);
        const zc = ZONES[zi] ? ZONES[zi].c : pal.line;
        platMat.color.setHex(zc); platMat.opacity = D ? .2 : .17;
        platLine.color.setHex(mixC(zc, D ? pal.ink3 : pal.ink2, .35)); platLine.opacity = D ? .55 : .5;
        lineMat.color.setHex(D ? mixC(pal.line, pal.ink3, .45) : mixC(pal.line, pal.ink3, .4)); lineMat.opacity = .95;
        lineX.color.setHex(D ? mixC(pal.line, pal.ink3, .4) : mixC(pal.line, pal.ink3, .35)); lineX.opacity = .9;
        hotLine.color.setHex(pal.accent); hotLine.opacity = .75;
        ribMat.color.setHex(pal.accent); ribMat.opacity = 1;
        pkMat.color.setHex(pal.accent); pkMat.emissive.setHex(pal.accent);
        Object.values(ringM).concat(pulseMats).forEach(m => m.color.setHex(pal.accent));
        ringM.sel.opacity = .95; ringM.step.opacity = .8; ringM.hov.opacity = .4; ringM.from.opacity = .55;
      }

      /* Aufbau je Ausrichtung: quer (Fluss von links nach rechts) oder hochkant (Fluss von oben nach unten, Nachbarn oben und unten) */
      const PW = 2.0, PD = 1.25, PH = .5;            // Größe eines Teils
      const partGeo = new THREE.BoxGeometry(PW, PH, PD), topGeo = new THREE.BoxGeometry(PW + .02, .09, PD + .02);
      const frameGeo = (w, d, t) => { const s = new THREE.Shape(), r = .28, rr = (sh, x, y, W, H, R) => { sh.moveTo(x + R, y); sh.lineTo(x + W - R, y); sh.quadraticCurveTo(x + W, y, x + W, y + R); sh.lineTo(x + W, y + H - R); sh.quadraticCurveTo(x + W, y + H, x + W - R, y + H); sh.lineTo(x + R, y + H); sh.quadraticCurveTo(x, y + H, x, y + H - R); sh.lineTo(x, y + R); sh.quadraticCurveTo(x, y, x + R, y); };
        rr(s, -w / 2, -d / 2, w, d, r); const h = new THREE.Path(); rr(h, -w / 2 + t, -d / 2 + t, w - 2 * t, d - 2 * t, Math.max(.05, r - t)); s.holes.push(h);
        const g = new THREE.ShapeGeometry(s, 6); g.rotateX(-Math.PI / 2); return g; };
      const partRing = frameGeo(PW + .62, PD + .62, .13), extRing = new THREE.RingGeometry(.86, 1.0, 48); extRing.rotateX(-Math.PI / 2);
      const pkGeo = new THREE.SphereGeometry(.2, 20, 14);
      let orient = '', narrow = false, B = null;       // B: Aufbau (Gruppen, Linien, Plattform)
      const tv = new THREE.Vector3();
      function world(u, v, G) { return orient === 'h' ? [(u - (L0.cols - 1) / 2) * G.du, (v - (L0.rows - 1) / 2) * G.dv] : [(v - (L0.rows - 1) / 2) * G.dv, (u - (L0.cols - 1) / 2) * G.du]; }
      function build() {
        const keepSt = curAct ? curAct.st : null;
        teardown();
        const G = orient === 'h' ? { du: 4.7, dv: 3.1, ex: 1.75, es: 2.3 } : { du: 3.15, dv: 3.35, ex: 2.35, es: 2.4 };
        const grp = new THREE.Group(); scene.add(grp);
        const B0 = { grp, lines: [], geos: [] };
        // Teile
        let hx = 0, hz = 0;
        items.forEach(it => {
          if (it.ext) return;
          const [x, z] = world(L0.pos[it.id][0], L0.pos[it.id][1], G);
          it.pos = new THREE.Vector3(x, 0, z); it.hx = PW / 2; it.hz = PD / 2; it.top = PH + .1;
          const g = new THREE.Group();
          const body = new THREE.Mesh(partGeo, std('body')); body.position.y = PH / 2 + .02; g.add(body);
          const top = new THREE.Mesh(topGeo, std(zi)); top.position.y = PH + .05; g.add(top);
          kit.outlineAll(g, outline(false));
          g.position.copy(it.pos); grp.add(g); it.grp = g;
          g.traverse(m => { if (m.isMesh) m.userData.id = it.id; });
          hx = Math.max(hx, Math.abs(x) + PW / 2); hz = Math.max(hz, Math.abs(z) + PD / 2);
        });
        hx += .85; hz += .8;
        B0.hx = hx; B0.hz = hz;
        // Plattform: flaches, halb durchsichtiges Gehäuse mit Rand
        { const s = new THREE.Shape(), r = .7, w = hx * 2, d = hz * 2, x = -hx, y = -hz;
          s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
          const geo = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 8 }); geo.rotateX(Math.PI / 2); geo.translate(0, .0, 0);
          const m = new THREE.Mesh(geo, platMat); m.renderOrder = -1; grp.add(m);
          const pts = s.getPoints(10).map(p => new THREE.Vector3(p.x, .012, p.y));
          const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), platLine); grp.add(ln);
          B0.geos.push(geo, ln.geometry); }
        // Nachbarn: Form wie auf der Karte, kleiner und gedämpft
        const sideList = [L0.left, L0.right];
        sideList.forEach((list, si2) => list.forEach((x, i) => {
          const it = itemOf('ext:' + x.id), k = list.length, off = (i - (k - 1) / 2) * G.es;
          const px = orient === 'h' ? (si2 ? 1 : -1) * (hx + G.ex) : off, pz = orient === 'h' ? off : (si2 ? 1 : -1) * (hz + G.ex);
          it.pos = new THREE.Vector3(px, 0, pz);
          const kn = x.node && N3[x.node], shp = kn ? kn[5] : 'core', zz = kn ? kn[4] : 'mute';
          const g = kit.shape(shp === 'gate' ? 'core' : shp, zz, r => std(r, true), r => flat(r, true));
          kit.outlineAll(g, outline(true));
          g.scale.setScalar(.72); g.position.copy(it.pos); grp.add(g); it.grp = g;
          const bb = new THREE.Box3().setFromObject(g);
          it.hx = Math.max(.45, (bb.max.x - bb.min.x) / 2); it.hz = Math.max(.45, (bb.max.z - bb.min.z) / 2); it.top = bb.max.y + .06;
          g.traverse(m => { if (m.isMesh) m.userData.id = it.id; });
        }));
        // Linien zwischen den Teilen (durchgezogen) und zu den Nachbarn (gestrichelt), von Rand zu Rand
        edges.forEach(([a, b]) => {
          const A = itemOf(a), Bt = itemOf(b), seg = segOf(A, Bt, .1);
          const geo = new THREE.BufferGeometry().setFromPoints([seg[0], seg[1]]);
          const ext = a.startsWith('ext:') || b.startsWith('ext:');
          const ln = new THREE.Line(geo, ext ? lineX : lineMat); if (ext) ln.computeLineDistances();
          grp.add(ln); B0.lines.push({ a, b, ln, ext });
        });
        // Markierungen: Rahmen um Teile, Ringe um Nachbarn
        items.forEach(it => {
          const m = new THREE.Mesh(it.ext ? extRing : partRing, ringM.sel); m.position.set(it.pos.x, .03, it.pos.z); m.visible = false; m.renderOrder = 1;
          if (it.ext) m.scale.setScalar(Math.max(it.hx, it.hz) / .8);
          grp.add(m); it.ring = m;
        });
        // Name des Gehäuses vorne an der Plattform
        plat.v = orient === 'h' ? new THREE.Vector3(0, 0, hz + .35) : new THREE.Vector3(-hx + .2, 0, hz + .35);
        B = B0; measured = false;
        if (keepSt) act3(keepSt, true);
        updRings(); updLines();
      }
      function teardown() {
        clearAct();
        if (!B) return;
        scene.remove(B.grp);
        B.grp.traverse(m => { if (m.geometry && m.geometry !== partGeo && m.geometry !== topGeo && m.geometry !== partRing && m.geometry !== extRing && m.geometry !== pkGeo) m.geometry.dispose(); });
        B = null;
      }
      // Strecke zwischen zwei Blöcken: vom Rand des einen zum Rand des anderen
      function edgeD(it, ux, uz) { const ax = Math.abs(ux), az = Math.abs(uz); return Math.min(ax > 1e-6 ? it.hx / ax : 1e9, az > 1e-6 ? it.hz / az : 1e9); }
      function segOf(A, Bt, y) {
        const dx = Bt.pos.x - A.pos.x, dz = Bt.pos.z - A.pos.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
        const a = edgeD(A, ux, uz) + .14, b = edgeD(Bt, ux, uz) + .14;
        return [new THREE.Vector3(A.pos.x + ux * a, y, A.pos.z + uz * a), new THREE.Vector3(Bt.pos.x - ux * b, y, Bt.pos.z - uz * b), ux, uz, Math.max(.2, L - a - b)];
      }

      /* Schritt: Band mit Pfeil (ohne Linie in den Daten gestrichelt), Paket auf einem Bogen; bei einem Teil ein Puls */
      let curAct = null;
      function clearAct() {
        if (!curAct) return;
        const c = curAct; curAct = null;
        if (c.grp) { scene.remove(c.grp); c.grp.traverse(m => { if (m.geometry && m.geometry !== pkGeo && m.geometry !== partRing && m.geometry !== extRing) m.geometry.dispose(); }); }
      }
      function act3(st, again) {
        clearAct();
        tag.on = false; setCl(tag, true);
        if (!st || !B) { curAct = st ? { st } : null; markLabs(); updRings(); updLines(); kick(); return; }
        const g = new THREE.Group(); scene.add(g);
        const c = { st, grp: g, ids: st.bei ? [st.bei] : [st.von, st.nach], t: again ? 9 : 0, pulses: [] };
        if (st.bei) {
          const it = itemOf(st.bei);
          if (!reduce && !again) for (let i = 0; i < 3; i++) {
            const m = new THREE.Mesh(it.ext ? extRing : partRing, pulseMats[i]); m.position.set(it.pos.x, .04, it.pos.z); m.visible = false; g.add(m);
            c.pulses.push({ m, d: i * .42, base: it.ext ? Math.max(it.hx, it.hz) / .8 : 1 });
          }
        } else {
          const A = itemOf(st.von), Bt = itemOf(st.nach), [p0, p1, ux, uz, len] = segOf(A, Bt, .14), ang = Math.atan2(uz, ux), dash = !linked(st.von, st.nach);
          const seg = dash ? [.32, .2] : [len, 0], ah = .5;
          for (let s0 = 0; s0 < len - ah * .8; s0 += seg[0] + seg[1]) {
            const l = Math.min(seg[0], len - ah * .8 - s0), geo = new THREE.PlaneGeometry(l, .13);
            geo.rotateX(-Math.PI / 2); geo.rotateY(-ang); geo.translate(p0.x + ux * (s0 + l / 2), .14, p0.z + uz * (s0 + l / 2));
            g.add(new THREE.Mesh(geo, ribMat));
          }
          const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-ah, .26); sh.lineTo(-ah, -.26); sh.lineTo(0, 0);
          const ag = new THREE.ShapeGeometry(sh); ag.rotateX(-Math.PI / 2); ag.rotateY(-ang); ag.translate(p1.x, .15, p1.z);
          g.add(new THREE.Mesh(ag, ribMat));
          g.renderOrder = 2;
          if (!reduce && !again) {
            const m = new THREE.Mesh(pkGeo, pkMat); m.visible = false; g.add(m);
            c.pk = { m, a: new THREE.Vector3(A.pos.x, A.top * .7, A.pos.z), b: new THREE.Vector3(Bt.pos.x, Bt.top * .7, Bt.pos.z), d: .15 };
          }
        }
        curAct = c;
        tag.d.innerHTML = `${st.pk ? `<b class="in-pk">${esc(st.pk)}</b>` : ''}<span class="in-mt">${esc(st.m)}</span>`;
        tag.sz = null; tag.on = true;
        markLabs(); updRings(); updLines(); kick();
      }
      actFn = st => act3(st);
      // Beschriftungen und Markierungen nach Zustand
      function markLabs() {
        const ids = curAct ? (curAct.st.bei ? [curAct.st.bei] : [curAct.st.von, curAct.st.nach]) : [];
        items.forEach(it => {
          it.d.classList.toggle('hl', ids.includes(it.id));
          it.d.classList.toggle('far', !!ids.length && !ids.includes(it.id) && !it.ext && it.id !== selId);
          it.d.classList.toggle('from', it.id === fromId);
        });
      }
      function updRings() {
        const ids = curAct ? (curAct.st.bei ? [curAct.st.bei] : [curAct.st.von, curAct.st.nach]) : [];
        items.forEach(it => {
          if (!it.ring) return;
          const s = it.id === selId ? 'sel' : ids.includes(it.id) ? 'step' : it.id === hovId ? 'hov' : it.id === fromId ? 'from' : '';
          it.ring.visible = !!s; if (s) it.ring.material = ringM[s];
        });
      }
      function updLines() {
        if (!B) return;
        const fk = hovId || selId, a0 = curAct && !curAct.st.bei ? curAct.st : null;
        B.lines.forEach(l => {
          const step = a0 && ((l.a === a0.von && l.b === a0.nach) || (l.a === a0.nach && l.b === a0.von));
          l.ln.visible = !step;
          const hot = !!fk && (l.a === fk || l.b === fk);
          l.ln.material = hot ? hotLine : l.ext ? lineX : lineMat;
        });
      }

      /* Kamera: Kugelkoordinaten um den Zielpunkt, Startansicht passt alles in die Bühne */
      let th = 0, ph = .8, rad = 30, camA = null, inited = false;
      const tgt = new THREE.Vector3(), home = { th: 0, ph: .8, rad: 30, tgt: new THREE.Vector3() };
      const place = () => { const s = Math.sin(ph); cam.position.set(tgt.x + rad * s * Math.sin(th), rad * Math.cos(ph), tgt.z + rad * s * Math.cos(th)); cam.lookAt(tgt); cam.updateMatrixWorld(); };
      const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
      const homeCopy = () => ({ th: home.th, ph: home.ph, rad: home.rad, tgt: home.tgt.clone() });
      const clampPh = p => clamp(p, .22, 1.28);
      const clampR = r => clamp(r, home.rad * .45, home.rad * 1.8);
      const isHome = () => Math.abs(wrapA(th - home.th)) < .02 && Math.abs(ph - home.ph) < .02 && Math.abs(rad / home.rad - 1) < .03 && tgt.distanceTo(home.tgt) < .15;
      function stopCam() { if (camA) { const d = camA.done; camA = null; d(); } }
      function camTo(to, ms) {
        stopCam();
        to = Object.assign({}, to, { th: th + wrapA(to.th - th) });
        return new Promise(res => {
          if (!ms || reduce) { th = to.th; ph = to.ph; rad = to.rad; tgt.copy(to.tgt); res(); kick(); return; }
          camA = { t0: performance.now(), ms, from: { th, ph, rad, tgt: tgt.clone() }, to, done: res }; kick();
        });
      }
      function fitPts() {
        const pts = [];
        items.forEach(it => {
          if (!it.pos) return;
          [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => pts.push(new THREE.Vector3(it.pos.x + a * it.hx, 0, it.pos.z + b * it.hz)));
          pts.push(new THREE.Vector3(it.pos.x, it.top + (it.ext ? .25 : .35), it.pos.z));
        });
        if (B) [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => pts.push(new THREE.Vector3(a * B.hx, 0, b * B.hz)));
        if (plat.v) pts.push(plat.v.clone().setY(0).add(new THREE.Vector3(0, 0, .5)));
        return pts;
      }
      function fitView(th0, ph0) {
        const w = stage.clientWidth || 600, h = stage.clientHeight || 400, pts = fitPts();
        const mx = 1 - 2 * (narrow ? 10 : 26) / w, yHi = 1 - 2 * (narrow ? 40 : 48) / h, yLo = -1 + 2 * (narrow ? 14 : 18) / h;
        const keep = { th, ph, rad, tgt: tgt.clone() }, t = new THREE.Vector3();
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        pts.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); });
        t.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
        cam.clearViewOffset(); cam.updateProjectionMatrix();
        th = th0; ph = ph0;
        const bounds = r => { rad = r; tgt.copy(t); place(); const Bd = [Infinity, -Infinity, Infinity, -Infinity]; pts.forEach(p => { tv.copy(p).project(cam); Bd[0] = Math.min(Bd[0], tv.x); Bd[1] = Math.max(Bd[1], tv.x); Bd[2] = Math.min(Bd[2], tv.y); Bd[3] = Math.max(Bd[3], tv.y); }); return Bd; };
        let r = 30;
        for (let it = 0; it < 4; it++) {
          let lo = 3, hi = 300;
          for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, Bd = bounds(m); if (Bd[0] >= -mx && Bd[1] <= mx && Bd[2] >= yLo && Bd[3] <= yHi) hi = m; else lo = m; }
          r = hi; const Bd = bounds(r), cx = (Bd[0] + Bd[1]) / 2, cy = (Bd[2] + Bd[3]) / 2 - (yHi + yLo) / 2;
          if (Math.abs(cx) < .005 && Math.abs(cy) < .005) break;
          const Tn = Math.tan(cam.fov * Math.PI / 360), hw = r * Tn * cam.aspect, hh = r * Tn / Math.max(.2, Math.cos(ph0));
          t.x += Math.cos(th0) * cx * hw - Math.sin(th0) * cy * hh;
          t.z += -Math.sin(th0) * cx * hw - Math.cos(th0) * cy * hh;
        }
        th = keep.th; ph = keep.ph; rad = keep.rad; tgt.copy(keep.tgt); applyShift(); place();
        return { th: th0, ph: ph0, rad: r, tgt: t };
      }
      function homeView() {
        const a = (stage.clientWidth || 600) / (stage.clientHeight || 400);
        return orient === 'v' ? fitView(0, a < .75 ? .42 : .5) : fitView(a < 1.5 ? -.16 : -.2, a < 1.3 ? .62 : a < 1.9 ? .72 : a < 2.6 ? .8 : .9);
      }

      // Auswahlkarte verdeckt den gewählten Teil: Bild nach oben (schmal) oder zur Seite (breit) rücken
      let shiftCur = 0, shiftTo = 0, sxCur = 0, sxTo = 0, needShift = false;
      function applyShift() {
        const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
        if (Math.abs(shiftCur) < .5 && Math.abs(sxCur) < .5) cam.clearViewOffset(); else cam.setViewOffset(w, h, sxCur, shiftCur, w, h);
        cam.updateProjectionMatrix();
      }
      function calcShift() {
        needShift = false;
        const w = stage.clientWidth, h = stage.clientHeight, it = selId && itemOf(selId);
        if (!it || sel.hidden || !sel.offsetWidth || !it.pos) { shiftTo = 0; sxTo = 0; return; }
        applyShift(); place();
        const r = bodyRect(it), lr = it.d && !it.cl ? [it.tx, it.ty, it.tx + (it.sz[it.form] || { w: 0 }).w, it.ty + (it.sz[it.form] || { h: 0 }).h] : r;
        const top = Math.min(r[1], lr[1]) + shiftCur, bot = Math.max(r[3], lr[3]) + shiftCur, left = Math.min(r[0], lr[0]) + sxCur, right = Math.max(r[2], lr[2]) + sxCur;
        if (sel.offsetWidth > w * .7) { // Karte unten
          const need = bot - sel.offsetTop + 12, room = top - 8;
          shiftTo = need > 0 ? Math.max(0, Math.min(need, room)) : 0; sxTo = 0;
        } else {
          const cardL = sel.offsetLeft, cardR = cardL + sel.offsetWidth, cardB = sel.offsetTop + sel.offsetHeight;
          shiftTo = 0;
          if (top > cardB + 6) { sxTo = 0; return; }
          if (cardL > w / 2) { const need = right - cardL + 14, room = left - 8; sxTo = need > 0 ? Math.max(0, Math.min(need, room)) : 0; }
          else { const need = cardR - left + 14, room = w - right - 8; sxTo = need > 0 ? -Math.max(0, Math.min(need, room)) : 0; }
        }
      }

      /* Beschriftungen: drei Formen (ganz, nur Titel, Kurzform), über, neben oder unter dem Block; was nicht passt, wird ausgeblendet */
      let measured = false;
      function measure() {
        measured = true;
        [['f', false, false], ['c', true, false], ['s', false, true]].forEach(([f, c, s]) => {
          items.forEach(it => { it.d.classList.toggle('f-c', c); it.d.classList.toggle('f-s', s); });
          items.forEach(it => { it.sz[f] = { w: it.d.offsetWidth, h: it.d.offsetHeight }; });
        });
        items.forEach(it => { it.d.classList.remove('f-c', 'f-s'); it.form = 'f'; });
        plat.w = plat.d.offsetWidth; plat.h = plat.d.offsetHeight; tag.sz = null;
      }
      const setForm = (it, f) => { if (it.form === f) return; it.form = f; it.d.classList.toggle('f-c', f === 'c'); it.d.classList.toggle('f-s', f === 's'); };
      const setPos = (l, x, y) => { x = Math.round(x); y = Math.round(y); if (l.tx === x && l.ty === y) return; l.tx = x; l.ty = y; l.d.style.transform = `translate(${x}px,${y}px)`; };
      const setCl = (l, c) => { if (l.cl === c) return; l.cl = c; l.d.classList.toggle('cl', c); };
      function proj(x, y, z) { tv.set(x, y, z).project(cam); return [(tv.x + 1) / 2 * stage.clientWidth, (1 - tv.y) / 2 * stage.clientHeight, tv.z]; }
      function bodyRect(it) {
        const r = [Infinity, Infinity, -Infinity, -Infinity];
        [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => [0, it.top].forEach(y => { const p = proj(it.pos.x + a * it.hx, y, it.pos.z + b * it.hz); r[0] = Math.min(r[0], p[0]); r[1] = Math.min(r[1], p[1]); r[2] = Math.max(r[2], p[0]); r[3] = Math.max(r[3], p[1]); }));
        return r;
      }
      const rank = it => (it.d === document.activeElement ? 7 : it.id === selId ? 6 : it.d.classList.contains('hl') ? 5 : it.id === hovId ? 4 : it.id === fromId ? 3 : it.ext ? 1 : 2);
      // Lagen: a über dem Block, b darunter, r rechts, l links
      function cands(it) {
        const big = narrow ? [] : [['f', 'a']], top = orient === 'v' && it.ext && it.side < 0, bottom = orient === 'v' && it.ext && it.side > 0;
        if (it.ext && orient === 'h') { const o2 = it.side < 0 ? 'l' : 'r'; return [...big, ['c', 'a'], ['c', o2], ['s', 'a'], ['s', o2], ['s', 'b']]; }
        if (bottom) return [['c', 'b'], ['s', 'b'], ['c', 'a'], ['s', 'a']];
        if (top) return [['c', 'a'], ['s', 'a'], ['s', 'r'], ['s', 'l']];
        return [...big, ['c', 'a'], ['c', 'r'], ['c', 'l'], ['s', 'a'], ['s', 'r'], ['s', 'l'], ['c', 'b'], ['s', 'b']];
      }
      function drawLabels() {
        const w = stage.clientWidth, h = stage.clientHeight, PAD = 3;
        if (!measured) measure();
        const boxes = [];
        [resetB, sel].forEach(el => { if (el && !el.hidden && el.offsetWidth) boxes.push([el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]); });
        const free = r => r[0] >= 2 && r[2] <= w - 2 && r[1] >= 2 && r[3] <= h - 2 && !boxes.some(q => r[0] < q[2] + PAD && r[2] > q[0] - PAD && r[1] < q[3] + PAD && r[3] > q[1] - PAD);
        const bodies = [];
        items.forEach(it => {
          if (!it.pos) return;
          const c = proj(it.pos.x, it.top, it.pos.z); it.hide = c[2] > 1;
          it.br = bodyRect(it); it.x = (it.br[0] + it.br[2]) / 2; it.yt = it.br[1]; it.yb = it.br[3]; it.ym = (it.br[1] + it.br[3]) / 2;
          bodies.push({ id: it.id, r: it.br });
        });
        const clear = (r, id) => free(r) && !bodies.some(b => b.id !== id && r[0] < b.r[2] && r[2] > b.r[0] && r[1] < b.r[3] && r[3] > b.r[1]);
        const rectOf = (it, c) => {
          const s = it.sz[c[0]]; if (!s || !s.w) return null;
          let x0, y0;
          if (c[1] === 'a' || c[1] === 'b') { x0 = clamp(it.x - s.w / 2, 3, w - s.w - 3); y0 = c[1] === 'a' ? it.yt - s.h - 3 : it.yb + 4; }
          else { x0 = c[1] === 'r' ? it.br[2] + 5 : it.br[0] - 5 - s.w; y0 = it.ym - s.h / 2; }
          return [x0, y0, x0 + s.w, y0 + s.h];
        };
        const tryC = (it, test, list) => { for (const c of list) { const r = rectOf(it, c); if (r && test(r, it.id)) return [c, r]; } return null; };
        // Nachricht des Schritts zuerst: auf der Mitte des Bandes oder neben dem Teil
        if (curAct && tag.on) {
          if (!tag.sz) tag.sz = { w: tag.d.offsetWidth, h: tag.d.offsetHeight };
          const st = curAct.st; let ok = null;
          if (st.bei) {
            const it = itemOf(st.bei), r0 = it.br;
            for (const [x0, y0] of [[r0[2] + 8, (r0[1] + r0[3]) / 2 - tag.sz.h / 2], [r0[0] - 8 - tag.sz.w, (r0[1] + r0[3]) / 2 - tag.sz.h / 2], [it.x - tag.sz.w / 2, r0[3] + 6]]) {
              const r = [x0, y0, x0 + tag.sz.w, y0 + tag.sz.h]; if (free(r)) { ok = r; break; }
            }
          } else {
            const A = itemOf(st.von), Bt = itemOf(st.nach);
            for (const t of [.5, .42, .58, .34, .66, .26, .74]) {
              const p = proj(A.pos.x + (Bt.pos.x - A.pos.x) * t, .2, A.pos.z + (Bt.pos.z - A.pos.z) * t); if (p[2] > 1) continue;
              const r = [p[0] - tag.sz.w / 2, p[1] - tag.sz.h / 2, p[0] + tag.sz.w / 2, p[1] + tag.sz.h / 2];
              if (free(r)) { ok = r; break; }
            }
          }
          if (ok) { setCl(tag, false); setPos(tag, ok[0], ok[1]); boxes.push(ok); } else setCl(tag, true);
        }
        const order = items.filter(it => it.pos && !it.hide).sort((a, b) => rank(b) - rank(a));
        items.forEach(it => { if (it.hide) setCl(it, true); });
        order.forEach(it => {
          const list = cands(it), rk = rank(it);
          let t = tryC(it, clear, list) || tryC(it, free, list);
          if (!t && rk >= 5) { const c = list.find(q => q[1] === 'a') || list[0]; const r = rectOf(it, c); if (r) t = [c, r]; }
          if (!t) { setCl(it, true); return; }
          setCl(it, false); setForm(it, t[0][0]); setPos(it, t[1][0], t[1][1]); boxes.push(t[1]);
        });
        // Name des Gehäuses, nur wenn Platz ist
        if (plat.v && plat.w) {
          const p = proj(plat.v.x, 0, plat.v.z), x0 = orient === 'h' ? p[0] - plat.w / 2 : p[0], r = [x0, p[1], x0 + plat.w, p[1] + plat.h];
          const ok = p[2] <= 1 && free(r); setCl(plat, !ok); if (ok) { setPos(plat, r[0], r[1]); boxes.push(r); }
        }
      }

      /* Zeichnen nur bei Änderung */
      let raf = 0, last = 0, running = true, needSize = false, on3d = false;
      function kick() { if (!raf && running && vis && mode === '3d' && ren) raf = requestAnimationFrame(frame); }
      kickFn = () => { needShift = true; kick(); };
      function frame(now) {
        raf = 0;
        if (!running || !vis || mode !== '3d' || !ren) { last = 0; return; }
        if (needSize) { needSize = false; size(); }
        const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
        let more = false;
        if (camA) {
          const t = Math.min(1, (now - camA.t0) / camA.ms), k = ease(t), a = camA.from, b = camA.to;
          th = a.th + (b.th - a.th) * k; ph = a.ph + (b.ph - a.ph) * k; rad = a.rad + (b.rad - a.rad) * k; tgt.lerpVectors(a.tgt, b.tgt, k);
          if (t >= 1) { const d = camA.done; camA = null; d(); needShift = true; } else more = true;
        }
        if (curAct && curAct.grp) {
          const c = curAct; c.t += dt;
          if (c.pk) {
            const t = clamp((c.t - c.pk.d) / 1.25, 0, 1), m = c.pk.m;
            m.visible = c.t >= c.pk.d && t < 1;
            if (m.visible) { m.position.lerpVectors(c.pk.a, c.pk.b, ease(t)); m.position.y += Math.sin(t * Math.PI) * 1.5; }
            if (t < 1) more = true;
          }
          c.pulses.forEach(p => {
            const t = (c.t - p.d) / 1.3;
            p.m.visible = t > 0 && t < 1;
            if (p.m.visible) { const s = p.base * (1 + t * .55); p.m.scale.set(s, 1, s); p.m.material.opacity = (1 - t) * .85; }
            if (t < 1) more = true;
          });
        }
        if (needShift) calcShift();
        if (Math.abs(shiftTo - shiftCur) > .5) { shiftCur += (shiftTo - shiftCur) * (reduce ? 1 : Math.min(1, dt * 9)); more = true; } else shiftCur = shiftTo;
        if (Math.abs(sxTo - sxCur) > .5) { sxCur += (sxTo - sxCur) * (reduce ? 1 : Math.min(1, dt * 9)); more = true; } else sxCur = sxTo;
        applyShift(); place();
        ren.render(scene, cam);
        drawLabels();
        if (!on3d) { on3d = true; root.classList.add('in-on3d'); }
        const showReset = !camA && !isHome();
        if (resetB.hidden === showReset) resetB.hidden = !showReset;
        if (more && !raf) raf = requestAnimationFrame(frame); else if (!more && !raf) last = 0;
      }
      function size() {
        const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || !ren) return;
        const atHome = !inited || (!camA && isHome()), intro0 = !!(camA && camA.intro);
        ren.setSize(w, h, false);
        cam.aspect = w / h;
        cam.fov = Math.min(38, 2 * Math.atan(Math.tan(27 * Math.PI / 180) / cam.aspect) * 180 / Math.PI);
        const nw = w < 560; if (nw !== narrow) { narrow = nw; root.classList.toggle('in-narrow', narrow); measured = false; }
        const or = w / h < .95 ? 'v' : 'h';
        if (or !== orient) { orient = or; build(); }
        Object.assign(home, homeView());
        if (intro0) camA.to = homeCopy();
        else if (atHome || !inited) { stopCam(); th = home.th; ph = home.ph; rad = home.rad; tgt.copy(home.tgt); }
        inited = true; needShift = true; applyShift(); place(); kick();
      }
      function intro() {
        if (reduce || !o.intro) return;
        th = home.th - .55; ph = clampPh(home.ph - .14); rad = home.rad * 1.22;
        camTo(homeCopy(), 820); if (camA) camA.intro = true;
      }

      /* Zeiger: Maus zieht und dreht; Touch: ein Finger nur waagerecht (senkrecht scrollt die Seite), zwei Finger zoomen und kippen */
      const ptr = new Map(); let gest = null, g2 = null, lastTap = null, hoverAt = null, hovRaf = 0, dragEnd = 0, hintT = 0;
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
      function pickAt(cx, cy, tol) {
        const r = cv.getBoundingClientRect(); if (!r.width || !B) return null;
        ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, cam);
        const objs = []; items.forEach(it => it.grp && it.grp.traverse(m => { if (m.isMesh) objs.push(m); }));
        const hits = ray.intersectObjects(objs, false);
        if (hits.length) return hits[0].object.userData.id || null;
        if (!tol) return null;
        let best = null, bd = tol;
        items.forEach(it => {
          if (!it.pos) return;
          const p = proj(it.pos.x, it.top / 2, it.pos.z), d = Math.hypot(r.left + p[0] - cx, r.top + p[1] - cy);
          if (d < bd) { bd = d; best = it.id; }
        });
        return best;
      }
      function setHover(id) {
        if (id === hovId) return; hovId = id;
        cv.style.cursor = id ? 'pointer' : '';
        items.forEach(it => it.d.classList.toggle('hov', it.id === id));
        updRings(); updLines(); kick();
      }
      function hoverTick() { hovRaf = 0; if (!hoverAt || ptr.size || camA) return; const [x, y] = hoverAt; hoverAt = null; setHover(pickAt(x, y)); }
      function tapAt(e) {
        const id = pickAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 30), now = performance.now();
        const dbl = !!id && !!lastTap && lastTap.id === id && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 26;
        lastTap = dbl ? null : { id, t: now, x: e.clientX, y: e.clientY };
        const r = stage.getBoundingClientRect();
        if (dbl) openId(id, {});
        else if (!id) { if (selId) setSel(null); }
        else setSel(id === selId ? null : id, { x: e.clientX - r.left, y: e.clientY - r.top });
      }
      const onSurf = e => e.target === cv || !!(e.target.closest && e.target.closest('.in-lab'));
      const onDown = e => {
        if (mode !== '3d' || !onSurf(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const onLab = e.target !== cv;
        if (!onLab) try { cv.setPointerCapture(e.pointerId); } catch (_) { /* Zeiger schon weg */ }
        ptr.set(e.pointerId, [e.clientX, e.clientY]); g2 = null;
        if (ptr.size === 1) gest = { x: e.clientX, y: e.clientY, moved: 0, multi: false, dir: '', touch: e.pointerType !== 'mouse', lab: onLab };
        else if (gest) gest.multi = true;
      };
      const onMove = e => {
        if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse' && e.target === cv) { hoverAt = [e.clientX, e.clientY]; if (!hovRaf) hovRaf = requestAnimationFrame(hoverTick); } return; }
        const [px, py] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (gest && ptr.size === 1) {
          const dx = e.clientX - gest.x, dy = e.clientY - gest.y;
          gest.moved = Math.max(gest.moved, Math.hypot(dx, dy)); if (gest.moved < 6) return;
          if (!gest.dir) { gest.dir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v'; if (gest.lab && !gest.touch) try { stage.setPointerCapture(e.pointerId); } catch (_) { /* Zeiger schon weg */ } }
        }
        if (ptr.size === 1) {
          if (gest && gest.touch && gest.dir !== 'h') return;
          stopCam(); th -= (e.clientX - px) * .006;
          if (!gest || !gest.touch) ph = clampPh(ph - (e.clientY - py) * .005);
          kick();
        } else if (ptr.size === 2) {
          const [a, b] = [...ptr.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]), my = (a[1] + b[1]) / 2;
          if (g2 && dd > 0) { stopCam(); rad = clampR(rad * g2.d / dd); ph = clampPh(ph - (my - g2.y) * .005); kick(); }
          g2 = { d: dd, y: my };
        }
      };
      const onUp = e => {
        if (!ptr.has(e.pointerId)) return;
        ptr.delete(e.pointerId); g2 = null;
        if (e.type === 'pointerup' && gest && !gest.lab && !gest.multi && gest.moved < 6 && !ptr.size) tapAt(e);
        if (!ptr.size) { if (gest && gest.moved >= 6) { needShift = true; dragEnd = performance.now(); } gest = null; kick(); }
      };
      const onLeave = e => { hoverAt = null; if (!ptr.size && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.in-lab'))) setHover(null); };
      const onTouch = e => { if (e.touches.length > 1 && ptr.size > 1) e.preventDefault(); };
      const onWheel = e => {
        if (mode !== '3d' || (e.target.closest && e.target.closest('.in-sel, .in-reset'))) return;
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault(); stopCam();
          const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
          rad = clampR(rad * Math.exp(clamp(dy, -60, 60) * .0025)); kick(); return;
        }
        if (!HINTED && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { HINTED = true; hint.classList.add('on'); hintT = setTimeout(() => hint.classList.remove('on'), 2400); }
      };
      stage.addEventListener('pointerdown', onDown); stage.addEventListener('pointermove', onMove);
      stage.addEventListener('pointerup', onUp); stage.addEventListener('pointercancel', onUp);
      cv.addEventListener('pointerleave', onLeave);
      stage.addEventListener('touchmove', onTouch, { passive: false });
      stage.addEventListener('wheel', onWheel, { passive: false });
      resetB.addEventListener('click', () => camTo(homeCopy(), 650));
      // Beschriftungen: Klick wählt, zweiter Klick kurz danach (Doppelklick, Doppeltippen) öffnet; Leertaste wählt, Eingabetaste öffnet
      const labId = ev => { const d = ev.target.closest && ev.target.closest('.in-lab'); return d ? d.dataset.id : null; };
      let lastLab = null;
      lab.addEventListener('click', ev => {
        const id = labId(ev); if (!id || performance.now() - dragEnd < 250) return;
        const now = performance.now();
        if (lastLab && lastLab.id === id && now - lastLab.t < 450) { lastLab = null; openId(id, {}); return; }
        lastLab = { id, t: now };
        const r = stage.getBoundingClientRect();
        setSel(id, { x: ev.clientX - r.left, y: ev.clientY - r.top });
      });
      lab.addEventListener('dblclick', ev => { if (labId(ev)) ev.preventDefault(); });
      lab.addEventListener('keydown', ev => {
        const id = labId(ev); if (!id) return;
        if (ev.key === 'Enter') { ev.preventDefault(); openId(id, { kbd: true }); }
        else if (ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); setSel(id === selId ? null : id, { kbd: id !== selId }); }
      });
      lab.addEventListener('focusin', ev => { const id = labId(ev); if (id) setHover(id); kick(); });
      lab.addEventListener('focusout', () => { setHover(null); kick(); });
      lab.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse' || ptr.size) return; const id = labId(ev); if (id) { hoverAt = null; setHover(id); } });
      lab.addEventListener('pointerout', ev => { if (ev.pointerType !== 'mouse' || ptr.size) return; const t = ev.relatedTarget; if (!t || !stage.contains(t) || t === cv) setHover(null); });

      // Sichtbarkeit, Größe, hell und dunkel
      const ro = new ResizeObserver(() => { needSize = true; kick(); if (!vis) size(); }); ro.observe(stage);
      const io = new IntersectionObserver(es => { const was = vis; vis = es[es.length - 1].isIntersecting; if (vis && !was) { last = 0; kick(); } }, { rootMargin: '40px' });
      io.observe(stage);
      const onTheme = () => requestAnimationFrame(() => { if (!running) return; pal = kit.palette(root); applyPalette(); measured = false; kick(); });
      const mo = new MutationObserver(onTheme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      const mqd = matchMedia('(prefers-color-scheme: dark)'); if (mqd.addEventListener) mqd.addEventListener('change', onTheme);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measured = false; kick(); });
      const onVis = () => { if (!document.hidden) kick(); };
      document.addEventListener('visibilitychange', onVis);

      applyPalette();
      size();
      if (!orient) { orient = 'h'; build(); }
      intro();
      if (curStep()) act3(curStep());
      kick();

      // freeze: Bild festhalten und den Kontext abgeben (die Karte übernimmt), destroy: alles freigeben
      gl3 = {
        freeze() {
          if (!ren) return;
          try {
            if (B) { applyShift(); place(); ren.render(scene, cam); }
            const url = cv.toDataURL('image/png'), img = new Image();
            img.className = 'in-cv in-snap'; img.alt = ''; img.src = url; cv.replaceWith(img);
          } catch (err) { /* ohne Bild */ }
          this.destroy();
        },
        destroy() {
          if (!running) return;
          running = false; cancelAnimationFrame(raf); cancelAnimationFrame(hovRaf); clearTimeout(hintT);
          ro.disconnect(); io.disconnect(); mo.disconnect(); if (mqd.removeEventListener) mqd.removeEventListener('change', onTheme);
          document.removeEventListener('visibilitychange', onVis);
          stage.removeEventListener('pointerdown', onDown); stage.removeEventListener('pointermove', onMove);
          stage.removeEventListener('pointerup', onUp); stage.removeEventListener('pointercancel', onUp);
          stage.removeEventListener('touchmove', onTouch); stage.removeEventListener('wheel', onWheel);
          teardown();
          [partGeo, topGeo, partRing, extRing, pkGeo].forEach(g => g.dispose());
          Object.values(mats).concat([platMat, platLine, lineMat, lineX, hotLine, ribMat, pkMat], Object.values(ringM), pulseMats).forEach(m => m.dispose());
          ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); ren = null;
        },
        resize() { needSize = true; kick(); }
      };
    }
    let gl3 = null;
    const curStep = () => (cur >= 0 && si >= 0 ? stepsOf()[si] : null);

    /* ---------- Start ---------- */
    // Anfangszustand: autoplay spielt die erste Szene einmal, sonst der zuletzt gezeigte Schritt (oder der Anfang der ersten Szene)
    const mem = MEM[node], memI = mem ? SC.findIndex(z => z.id === mem.sc) : -1, wantI = o.scene ? SC.findIndex(z => z.id === o.scene) : -1;
    if (SC.length) {
      if (wantI >= 0) { cur = wantI; si = o.step != null ? clamp(+o.step, -1, SC[cur].st.length - 1) : -1; }
      else if (!o.autoplay && memI >= 0) { cur = memI; si = clamp(mem.si, -1, SC[cur].st.length - 1); }
      renderCap();
      if (o.autoplay && !reduce) playing = true;
      if (playing && si < 0) si = 0;
      renderCap(); mark2d(curStep());
      if (si >= 0) remember();
    }
    root.dataset.mode = '';
    setMode(mode, 'init');
    if (fromId) items.forEach(it => it.d.classList.toggle('from', it.id === fromId));
    // Abspielen beginnt erst, wenn die Ansicht steht: mit start() (nach dem Übergang von der Karte) oder sofort ohne wait
    let armed = false;
    const armOnce = () => { if (armed) return; armed = true; if (playing) { arm(); renderCtl(); const st = curStep(); if (st) say(`${SC[cur].n}. Schritt 1 von ${stepsOf().length}: ${st.m}.`); } };
    if (allowed) { startGL(); armOnce(); }

    return {
      get gl() { return gl; },
      start() { allowed = true; startGL(); armOnce(); },
      play(id) { const i = id == null ? cur : SC.findIndex(z => z.id === id); if (i >= 0) setScene(i, true); },
      step(i) { if (cur >= 0) { stop(); showStep(i); } },
      select(id) { setSel(id); },
      mode(m) { if (m) setMode(m); return mode; },
      redraw2d() { if (mode === '2d') fill2d(); },
      state: () => ({ scene: cur >= 0 ? SC[cur].id : null, step: si, mode, playing }),
      freeze() { clearTimeout(timer); playing = false; progress(0); if (gl3) gl3.freeze(); },
      destroy() {
        if (!alive) return;
        alive = false; clearTimeout(timer); playing = false; remember();
        document.removeEventListener('keydown', onEsc, true);
        if (gl3) gl3.destroy();
      }
    };
  }

  return { has, can, mount, shortOf };
})();
