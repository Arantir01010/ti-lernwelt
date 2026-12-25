/* TI-Lernwelt – AFO-Labor: Erklärung und Simulation zu jeder einzelnen AFO.
   Daten: data/wissen/*.js, erst bei Bedarf geladen über TI.wissenLaden(id) (js/core.js). Format: README.md, Abschnitt „AFO-Labor“.
     AFOLAB.has(id)                → true, wenn es zu der AFO eine Erklärung mit Simulation gibt
     AFOLAB.mount(host, id, opt)   → { id, destroy() }; opt.teil: 'alles' (Standard), 'text', 'sim' oder 'beleg'; opt.h: Überschriftenebene (Standard 2)
     AFOLAB.mountAll(root)         → bindet jedes <div class="afolabhost" data-afo="…" data-teil="…"> unter root ein
     AFOLAB.fuelle(root)           → füllt Kurzfassungen in AFO-Karten ([data-wissen]) und Merksätze in Listen ([data-ks]), Letztere erst, wenn sie sichtbar sind
   Simulationen: ablauf (3D-Bühne aus js/afosim.js, sonst Schema), wert, wahl, fall, zustand, zugriff, reihe. */
(function () {
  'use strict';
  const D = document, W = window, TI = W.TI;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (typeof W.ICON === 'function' ? W.ICON(n, c) : '');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const RM = () => !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const now = () => performance.now();
  let UID = 0;

  /* Stabil gemischte Reihenfolge, aus der AFO-Nummer abgeleitet: bei jedem Besuch gleich, aber die richtige Antwort steht nicht immer oben */
  function mix(n, seed) {
    let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* Ergebniskasten im Stil der Prüfstände (css/afosim.css) */
  const verdict = (ok, k, t, m) => `<div class="as-v is-${ok ? 'ok' : 'drop'}"><span class="as-v-i" aria-hidden="true">${ic(ok ? 'tick' : 'x')}</span><div class="as-v-b"><p class="as-v-k">${esc(k)}</p><p class="as-v-t">${esc(t)}</p>${m ? `<p class="as-v-m">${esc(m)}</p>` : ''}</div></div>`;

  /* ================= ablauf ================= */
  const KIND = { person: 'person', app: 'app', client: 'pc', geraet: 'device', karte: 'card', dienst: 'service', sicher: 'safe', tor: 'gate', speicher: 'store', netz: 'net' };
  const ART = { person: 'Person', app: 'App', client: 'Computer', geraet: 'Gerät', karte: 'Karte', dienst: 'Dienst', sicher: 'geschützter Bereich', tor: 'Netzgrenze', speicher: 'Speicher', netz: 'Netz' };
  /* Plätze je Anzahl der Akteure; welcher Akteur wohin kommt, entscheidet place(): kurze Wege, keine Kreuzung, kein Weg durch einen Dritten, Leserichtung von links */
  const SLOTS = {
    2: [[[-3.4, 0], [3.4, 0]]],
    3: [[[-4.4, 1.3], [0, -1.7], [4.4, 1.3]]],
    4: [[[-5, 0], [0, -2.9], [0, 2.9], [5, 0]], [[-5.4, 1.4], [-1.9, -2], [1.9, 2], [5.4, -1.4]]],
    5: [[[-5.4, -0.4], [-2.6, 3.4], [2.6, 3.4], [5.4, -0.4], [0, -3.2]], [[-5.6, 0], [0, -3.8], [0, 3.8], [5.6, 0], [0, 0]]]
  };
  function place(n, pairs) {
    const seg = (p, q, r) => { const dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((r[0] - p[0]) * dx + (r[1] - p[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(p[0] + t * dx - r[0], p[1] + t * dz - r[1]); };
    const ccw = (a, b, c) => (c[1] - a[1]) * (b[0] - a[0]) - (b[1] - a[1]) * (c[0] - a[0]);
    const cross = (a, b, c, d) => ccw(a, b, c) * ccw(a, b, d) < 0 && ccw(c, d, a) * ccw(c, d, b) < 0;
    let best = null, bc = Infinity;
    SLOTS[n].forEach(S => {
      const used = S.map(() => false), cur = [];
      (function perm() {
        if (cur.length === n) {
          const P = cur.map(i => S[i]); let c = 0;
          pairs.forEach(([a, b], i) => {
            c += Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) * 0.5;
            for (let k = 0; k < n; k++) if (k !== a && k !== b && seg(P[a], P[b], P[k]) < 1.7) c += 9;
            for (let j = i + 1; j < pairs.length; j++) if (![a, b].some(x => pairs[j].includes(x)) && cross(P[a], P[b], P[pairs[j][0]], P[pairs[j][1]])) c += 4;
          });
          for (let i = 1; i < n; i++) if (P[i][0] < P[i - 1][0]) c += 0.9;
          if (c < bc - 1e-9) { bc = c; best = P; }
          return;
        }
        for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); perm(); cur.pop(); used[i] = false; }
      })();
    });
    return best;
  }
  function simAblauf(host, id, s, h) {
    const u = 'al' + (++UID), A = s.akteure, name = i => A[i][0];
    const pairs = [], seenP = new Set();
    s.schritte.concat(...s.faelle.map(f => f.dann || [])).forEach(([a, b]) => { const k = [a, b].sort().join('|'); if (!seenP.has(k)) { seenP.add(k); pairs.push([a, b]); } });
    const P = place(A.length, pairs), S3 = W.AFOSIM;
    const def = { actors: {}, links: pairs.map(([a, b]) => ['a' + a, 'a' + b]), zones: [{ x: P[s.pruef][0], z: P[s.pruef][1], w: 3.4, d: 3.2, c: 'accent' }] };
    A.forEach(([t, k], i) => (def.actors['a' + i] = { t, s: i === s.pruef ? 'hier greift die AFO' : '', x: P[i][0], z: P[i][1], k: KIND[k] || 'device' }));

    /* Schritte eines Falls: bis zum Halt, danach die Folgeschritte */
    const runs = s.faelle.map(f => {
      const stop = f.bei != null ? f.bei : -1, main = s.schritte.map((x, i) => ({ a: x[0], b: x[1], t: (f.s && f.s[i]) || x[2], kind: 'info' }));
      const go = main.slice(0, stop >= 0 ? stop + 1 : main.length), dann = (f.dann || []).map(x => ({ a: x[0], b: x[1], t: x[2], kind: f.ok ? 'info' : 'drop', dann: true }));
      if (stop >= 0) { const e = go[go.length - 1]; e.kind = f.ok ? (f.halt ? 'note' : 'ok') : 'drop'; e.halt = f.halt || !f.ok; } else if (!dann.length) go[go.length - 1].kind = f.ok ? 'ok' : 'drop';
      if (dann.length && stop < 0) dann[dann.length - 1].kind = f.ok ? 'ok' : 'drop';
      const steps = go.concat(dann);
      const legs = S3.legs(def, steps.map(x => ({ path: ['a' + x.a, 'a' + x.b], kind: x.kind, t: x.t })));
      legs.forEach(L => (L.dur = clamp(L.len / 4.2, 1.3, 2.4)));
      return { f, main, steps, legs, stop, n: steps.length };
    });
    let fi = 0, pos = 0, playing = false, anim = null, timer = 0, three = null, dead = false, view = S3.hasGL() ? '3d' : '2d';
    const seen = new Set();
    host.innerHTML = `<div class="al-ab">
      <div class="al-cases" role="group" aria-label="Fall auswählen">${s.faelle.map((f, i) => `<button type="button" class="al-case" data-f="${i}" aria-pressed="false"><span class="al-case-n" aria-hidden="true">${i + 1}</span><span class="al-case-t">${esc(f.t)}</span><span class="al-case-s"></span></button>`).join('')}</div>
      <div class="al-stagew">
        <div class="as-stage al-stage" role="group" aria-roledescription="Szene" aria-label="Szene mit ${esc(A.map(a => a[0]).join(', '))}. Mit den Pfeiltasten drehen, mit Plus und Minus zoomen, mit 0 zurücksetzen. Alle Schritte stehen auch in der Schrittliste.">
          <canvas class="as-cv" hidden></canvas><div class="as-lbl" aria-hidden="true"></div><div class="al-2d" aria-hidden="true" hidden></div>
          <p class="as-load" hidden>3D-Ansicht wird geladen.</p>
        </div>
      </div>
      <div class="al-bar">
        <div class="al-tr" role="group" aria-label="Ablauf steuern">
          <button type="button" class="btn ghost al-b" data-op="back">${ic('chevron-left')}<span>Zurück</span></button>
          <button type="button" class="btn al-b al-play" data-op="play"></button>
          <button type="button" class="btn ghost al-b" data-op="next"><span>Schritt</span>${ic('chevron')}</button>
        </div>
        <div class="al-vw"><div class="seg as-view" role="group" aria-label="Darstellung"><button type="button" data-view="3d">3D</button><button type="button" data-view="2d">Schema</button></div>${S3.camHTML()}</div>
      </div>
      <p class="al-key"><i aria-hidden="true"></i>Orange markiert: Hier greift die AFO (${esc(name(s.pruef))}).</p>
      <div class="al-2c">
        <section aria-labelledby="${u}s"><h${h} class="as-h" id="${u}s">Schritte</h${h}><ol class="al-steps"></ol></section>
        <section aria-labelledby="${u}r"><h${h} class="as-h" id="${u}r">Ergebnis</h${h}><div class="al-res" role="status"></div></section>
      </div>
      <p class="sr" aria-live="polite" data-live></p>
    </div>`;
    const $ = q => host.querySelector(q), stage = $('.al-stage'), flat = $('.al-2d'), live = $('[data-live]');
    const cur = () => runs[fi];

    /* Schema ohne 3D: gleiche Anordnung von oben gesehen, auf schmalen Bühnen gedreht */
    let F = null;
    function buildFlat() {
      const nar = stage.clientWidth < 560, xs = P.map(p => (nar ? p[1] : p[0])), ys = P.map(p => (nar ? p[0] : p[1]));
      const sc = (v, l, a, b) => { const lo = Math.min(...l), hi = Math.max(...l); return hi - lo < 0.01 ? 50 : a + (b - a) * (v - lo) / (hi - lo); };
      const Q = P.map((_, i) => [sc(xs[i], xs, nar ? 18 : 13, nar ? 82 : 87), sc(ys[i], ys, 14, 86)]);
      flat.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${pairs.map(([a, b]) => `<line x1="${Q[a][0]}" y1="${Q[a][1]}" x2="${Q[b][0]}" y2="${Q[b][1]}"/>`).join('')}<line class="is-cur" hidden/></svg>${A.map((a, i) => `<div class="al-n${i === s.pruef ? ' is-rel' : ''}" style="left:${Q[i][0]}%;top:${Q[i][1]}%"><b>${esc(a[0])}</b><small>${ART[a[1]] || ''}</small></div>`).join('')}<div class="al-dot" hidden></div><div class="al-dl" hidden></div>`;
      F = { Q, nar, line: flat.querySelector('.is-cur'), dot: flat.querySelector('.al-dot'), dl: flat.querySelector('.al-dl'), n: [...flat.querySelectorAll('.al-n')] };
    }
    const flatApi = {
      clear() { if (!F) return; F.line.style.display = 'none'; F.dot.hidden = F.dl.hidden = true; F.n.forEach(n => n.classList.remove('is-ok', 'is-drop', 'is-note')); },
      packet(x, p) {
        if (!F) return; const a = F.Q[x.a], b = F.Q[x.b], X = a[0] + (b[0] - a[0]) * p, Y = a[1] + (b[1] - a[1]) * p;
        F.line.style.display = ''; [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]].forEach(([k, v]) => F.line.setAttribute(k, v));
        F.dot.hidden = F.dl.hidden = false; F.dot.className = 'al-dot is-' + x.kind; F.dl.className = 'al-dl is-' + x.kind; F.dl.textContent = x.t;
        F.dot.style.left = X + '%'; F.dot.style.top = Y + '%'; F.dl.style.left = clamp(X, 24, 76) + '%'; F.dl.style.top = Y + '%';
      },
      end(x) { if (F && x.kind !== 'info') F.n[x.b].classList.add('is-' + x.kind); }
    };

    const SG = S3.stage(stage, def, {
      ready(t) { three = t; three.select(new Set(['a' + s.pruef])); paintStage(); },
      fail() { three = null; view = '2d'; setView(view); },
      frame,
      resize() { if (F && F.nar !== (stage.clientWidth < 560)) { buildFlat(); paintStage(); } },
      gone: () => destroy()
    });
    function setView(v) {
      if (v === '3d' && SG.failed()) v = '2d';
      view = v; SG.show(v === '3d'); flat.hidden = v !== '2d';
      host.querySelectorAll('[data-view]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.view === v)); if (b.dataset.view === '3d' && SG.failed()) { b.disabled = true; b.title = '3D ist in diesem Browser nicht verfügbar'; } });
      $('.as-cam').hidden = v !== '3d';
      if (v === '2d') buildFlat();
      paintStage(); SG.request();
    }
    /* Bühne auf den Stand nach pos Schritten bringen, ohne Flug */
    function paintStage() {
      const R = cur(), done = R.legs.slice(0, pos), end = pos >= R.n;
      if (three) { three.clearRun(); three.route(pos ? done : R.legs, !!pos); if (end) three.final(R.legs); else done.forEach(L => { if (L.kind !== 'info') three.legEnd(L); }); }
      flatApi.clear();
      if (F && pos) { const x = R.steps[pos - 1]; flatApi.packet(x, end ? 1 : 0.985); F.dot.hidden = true; R.steps.slice(0, pos).forEach(flatApi.end); }
      SG.request();
    }
    function stepHTML(x, i, st) {
      const no = x.dann ? '' : i + 1;
      return `<li class="al-st is-${st}${st === 'done' ? ' k-' + x.kind : ''}"><button type="button" data-go="${i}"${st === 'cur' ? ' aria-current="step"' : ''}><span class="al-st-n" aria-hidden="true">${st === 'done' && x.kind === 'drop' ? ic('x') : st === 'done' && x.kind === 'note' ? ic('stop') : st === 'done' ? ic('tick') : no || ic('arrow-right')}</span><span class="al-st-b"><span class="al-st-w">${esc(name(x.a))} ${ic('arrow-right')}<span class="sr">an</span> ${esc(name(x.b))}</span><span class="al-st-t">${esc(x.t)}</span>${st === 'done' && x.halt ? '<span class="al-st-h">Hier hält der Ablauf an.</span>' : ''}${st === 'skip' ? '<span class="al-st-h">Nicht mehr erreicht.</span>' : ''}</span></button></li>`;
    }
    function paint() {
      const R = cur(), flying = anim ? anim.i : -1, end = pos >= R.n, k = R.stop >= 0 ? R.stop + 1 : R.main.length, halted = R.stop >= 0 && pos >= k;
      const st = i => (i === flying ? 'cur' : i < pos ? 'done' : 'todo');
      $('.al-steps').innerHTML = R.main.map((x, i) => (i < k ? stepHTML(R.steps[i], i, st(i)) : halted ? stepHTML(x, i, 'skip') : stepHTML(x, i, 'todo'))).join('')
        + (R.stop < 0 || halted ? R.steps.slice(k).map((x, j) => stepHTML(x, k + j, st(k + j))).join('') : '');
      host.querySelectorAll('.al-case').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === fi));
        const f = s.faelle[i], e = b.querySelector('.al-case-s'), v = seen.has(i) ? (f.ok ? 'ok' : 'drop') : '';
        if (b.dataset.v !== v) { b.dataset.v = v; e.innerHTML = v ? `${ic(f.ok ? 'tick' : 'x')}<span class="sr">${f.ok ? 'zulässig' : 'nicht zulässig'}</span>` : ''; }
      });
      const pb = $('.al-play'), mode = playing ? 'pause' : end ? 'again' : 'play';
      if (pb.dataset.m !== mode) { pb.dataset.m = mode; pb.innerHTML = mode === 'pause' ? `${ic('pause')}<span>Anhalten</span>` : mode === 'again' ? `${ic('reset')}<span>Nochmal</span>` : `${ic('play')}<span>Abspielen</span>`; }
      dis($('[data-op=back]'), !pos && !anim); dis($('[data-op=next]'), end);
      const f = R.f, res = $('.al-res'), key = end ? fi + 'e' : 'offen';
      if (res.dataset.k !== key) {
        res.dataset.k = key;
        res.innerHTML = end ? verdict(f.ok, f.ok ? 'Zulässig' : 'Nicht zulässig', f.ok ? (f.halt ? 'Richtig angehalten. So verlangt es die AFO.' : 'So ist die AFO erfüllt.') : 'So passt es nicht zur AFO.', f.r)
          + `<p class="al-more">${seen.size < s.faelle.length ? `${seen.size} von ${s.faelle.length} Fällen angesehen. Probiere auch die anderen.` : 'Du hast alle Fälle gesehen.'}</p>`
          : '<p class="al-wait">Überlege vorher: Ist das zulässig? Die Auflösung erscheint am Ende des Ablaufs.</p>';
      }
    }
    /* aria-disabled statt disabled, damit der Fokus nicht verloren geht */
    const dis = (b, v) => { b.setAttribute('aria-disabled', String(!!v)); };
    const say = t => { live.textContent = t; };
    function arrive() {
      const R = cur(), x = R.steps[pos - 1], end = pos >= R.n;
      if (three) three.legEnd(R.legs[pos - 1]);
      flatApi.end(x); if (F) F.dot.hidden = true;
      if (end) { seen.add(fi); playing = false; if (three) { three.packetOff(); three.final(R.legs); } }
      say(`Schritt ${pos} von ${R.n}: ${name(x.a)} an ${name(x.b)}: ${x.t}.`);
      paint();
      if (playing) { clearTimeout(timer); timer = setTimeout(() => fly(pos), RM() ? 1300 : 260); }
    }
    function fly(i) {
      const R = cur(); if (dead || i >= R.n) return;
      clearTimeout(timer); pos = i;
      if (three) { three.clearRun(); R.legs.slice(0, i).forEach(L => { if (L.kind !== 'info') three.legEnd(L); }); three.route([R.legs[i]], true); }
      flatApi.clear(); if (F) R.steps.slice(0, i).forEach(flatApi.end);
      if (RM()) { pos = i + 1; flatApi.packet(R.steps[i], 1); if (F) F.dot.hidden = true; arrive(); SG.request(); return; }
      anim = { i, t0: now(), dur: R.legs[i].dur * 1000 };
      paint(); SG.request();
    }
    function frame(t) {
      if (!anim) return false;
      const R = cur(), p = clamp((t - anim.t0) / anim.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
      if (three) three.packet(R.legs[anim.i], anim.i, e);
      flatApi.packet(R.steps[anim.i], e);
      if (p >= 1) { pos = anim.i + 1; anim = null; arrive(); }
      return true;
    }
    const halt = () => { clearTimeout(timer); playing = false; anim = null; };
    function pick(i, start) { halt(); fi = i; pos = 0; paintStage(); if (start) { playing = true; fly(0); } else paint(); }
    function reveal() {
      const r = stage.getBoundingClientRect(), top = parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--topH')) || 52;
      if (Math.min(r.bottom, innerHeight) - Math.max(r.top, top) < r.height * 0.6) stage.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' });
    }
    const onClick = e => {
      const b = e.target.closest('button'); if (!b || !host.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
      const R = cur();
      if (b.dataset.f != null) { reveal(); pick(+b.dataset.f, true); }
      else if (b.dataset.view) setView(b.dataset.view);
      else if (b.dataset.cam) SG.cam(b.dataset.cam);
      else if (b.dataset.go != null) { const i = Math.min(+b.dataset.go, R.n - 1); halt(); reveal(); fly(i); const nb = host.querySelector(`[data-go="${b.dataset.go}"]`); if (nb) nb.focus({ preventScroll: true }); }
      else if (b.dataset.op === 'play') { if (playing) { const i = anim ? anim.i : pos; halt(); pos = i; paintStage(); paint(); } else { if (pos >= R.n) pos = 0; reveal(); playing = true; fly(pos); } }
      else if (b.dataset.op === 'next') { if (anim) { const i = anim.i; halt(); pos = i + 1; if (pos < R.n) fly(pos); else { paintStage(); arrive(); } } else { halt(); fly(pos); } }
      else if (b.dataset.op === 'back') { const i = anim ? anim.i : Math.max(0, pos - 1); halt(); pos = i; paintStage(); paint(); say(pos ? `Zurück auf Schritt ${pos} von ${R.n}.` : 'Wieder am Anfang.'); }
    };
    host.addEventListener('click', onClick);
    function destroy() { if (dead) return; dead = true; halt(); host.removeEventListener('click', onClick); SG.destroy(); three = null; }
    setView(view); paint();
    return { destroy };
  }

  /* ================= wert ================= */
  function simWert(host, id, s) {
    const u = 'al' + (++UID), g = [].concat(s.grenze), dec = Math.max(0, ...[s.schritt, s.min, s.max, s.start, ...g].map(v => (String(v).split('.')[1] || '').length));
    const port = /port|jahr|nummer/i.test(s.g) && !s.e, nf = v => (port ? String(v) : Number(v).toLocaleString('de-DE', { maximumFractionDigits: Math.max(dec, 3) })), E = s.e ? ' ' + s.e : '';
    const ok = v => { const e = 1e-9; switch (s.regel) { case '<=': return v <= g[0] + e; case '<': return v < g[0] - e; case '>=': return v >= g[0] - e; case '>': return v > g[0] + e; case '=': return Math.abs(v - g[0]) < e; default: return v >= g[0] - e && v <= g[1] + e; } };
    const rule = { '<=': `höchstens ${nf(g[0])}${E}`, '<': `weniger als ${nf(g[0])}${E}`, '>=': `mindestens ${nf(g[0])}${E}`, '>': `mehr als ${nf(g[0])}${E}`, '=': `genau ${nf(g[0])}${E}`, zwischen: `von ${nf(g[0])} bis ${nf(g[1])}${E}` }[s.regel];
    const pc = v => 100 * (v - s.min) / (s.max - s.min), rd = v => +(+v).toFixed(Math.max(dec, 0));
    const zone = s.regel === '<=' || s.regel === '<' ? [0, pc(g[0])] : s.regel === '>=' || s.regel === '>' ? [pc(g[0]), 100] : s.regel === '=' ? [pc(g[0]), pc(g[0])] : [pc(g[0]), pc(g[1])];
    /* Schnellwahl rund um die Grenze */
    const q = [], add = (t, v) => { v = rd(v); if (v >= s.min && v <= s.max && !q.some(x => x[1] === v)) q.push([t, v]); };
    g.forEach((x, i) => { const n = g.length > 1 ? (i ? 'oberen ' : 'unteren ') : ''; add(`Knapp unter der ${n}Grenze`, x - s.schritt); add(`Genau auf der ${n}Grenze`, x); add(`Knapp über der ${n}Grenze`, x + s.schritt); });
    let v = s.start;
    host.innerHTML = `<div class="al-we">
      <p class="al-rule"><span>Vorgabe</span><b>${esc(s.g)}: ${esc(rule)}</b></p>
      <div class="al-in"><label for="${u}n">${esc(s.g)}</label><span class="al-num"><input type="number" id="${u}n" inputmode="decimal" min="${s.min}" max="${s.max}" step="any" value="${s.start}">${s.e ? `<span aria-hidden="true">${esc(s.e)}</span>` : ''}</span></div>
      <div class="al-scale">
        <div class="al-track" aria-hidden="true"><i class="al-zone${s.regel === '=' ? ' is-pt' : ''}" style="left:${zone[0]}%;width:${zone[1] - zone[0]}%"></i>${g.map(x => `<i class="al-lim" style="left:${pc(x)}%"></i>`).join('')}</div>
        <input type="range" class="al-range" min="${s.min}" max="${s.max}" step="${s.schritt}" value="${s.start}" aria-label="${esc(s.g)} einstellen" aria-describedby="${u}l">
        <div class="al-ticks" aria-hidden="true"><span class="is-l">${nf(s.min)}</span>${g.map((x, i) => `<b style="left:${clamp(pc(x), 0, 100)}%" class="${pc(x) < 22 ? 'is-l' : pc(x) > 78 ? 'is-r' : ''}${g.length > 1 && i && pc(g[1]) - pc(g[0]) < 30 ? ' is-2' : ''}">Grenze ${nf(x)}${esc(E)}</b>`).join('')}<span class="is-r">${nf(s.max)}${esc(E)}</span></div>
        <p class="al-leg" id="${u}l"><span><i class="is-ok" aria-hidden="true"></i>zulässig: ${esc(rule)}</span><span><i class="is-no" aria-hidden="true"></i>nicht zulässig</span></p>
      </div>
      ${q.length ? `<div class="al-q" role="group" aria-label="Werte an der Grenze">${q.map(x => `<button type="button" class="btn ghost small" data-v="${x[1]}">${x[0]}: ${nf(x[1])}${esc(E)}</button>`).join('')}</div>` : ''}
      <div class="al-res" role="status"></div></div>`;
    const num = host.querySelector('input[type=number]'), rg = host.querySelector('.al-range'), res = host.querySelector('.al-res');
    let last = null, t = 0;
    function set(x, from) {
      v = x; const good = ok(v);
      if (from !== rg) rg.value = v; if (from !== num) num.value = v;
      rg.setAttribute('aria-valuetext', `${nf(v)}${E}, ${good ? 'zulässig' : 'nicht zulässig'}`);
      rg.classList.toggle('is-ok', good); rg.classList.toggle('is-no', !good);
      host.querySelectorAll('.al-q button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
      const draw = () => { res.innerHTML = verdict(good, good ? 'Zulässig' : 'Nicht zulässig', `${nf(v)}${E} ${good ? 'hält die Vorgabe ein' : 'verletzt die Vorgabe'}`, good ? s.ok : s.nok); };
      // Urteil sofort; beim Ziehen im selben Bereich nur die Zahl austauschen, damit Vorleseprogramme nicht jede Zwischenstufe melden
      if (last !== good || !res.firstChild) { last = good; draw(); } else { res.setAttribute('aria-busy', 'true'); draw(); clearTimeout(t); t = setTimeout(() => res.removeAttribute('aria-busy'), 500); }
    }
    rg.addEventListener('input', () => set(+rg.value, rg));
    num.addEventListener('input', () => { const x = parseFloat(String(num.value).replace(',', '.')); if (Number.isFinite(x)) set(clamp(x, s.min, s.max), num); });
    num.addEventListener('change', () => { num.value = v; });
    host.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) set(+b.dataset.v); });
    set(v);
    return { destroy() { clearTimeout(t); } };
  }

  /* ================= wahl und fall ================= */
  function simWahl(host, id, s) {
    const fall = s.typ === 'fall', o = mix(s.opt.length, id).map(i => s.opt[i]), need = o.filter(x => x[1]).length, open = new Set();
    let miss = 0, auto = false;
    const word = ok => (fall ? (ok ? 'Richtige Entscheidung' : 'Keine gute Entscheidung') : ok ? 'Richtig' : 'Falsch');
    host.innerHTML = `<div class="al-wa">
      ${fall ? `<div class="al-lage"><p class="al-ey">Die Lage</p><p>${esc(s.lage)}</p></div><p class="al-frage">Was tust du?</p>` : `<p class="al-frage">${esc(s.frage)}</p>`}
      <p class="al-hint">${need > 1 ? `${need} von ${o.length} Antworten sind richtig.` : `Eine von ${o.length} Antworten ist richtig.`} Wähle aus, die Begründung erscheint sofort.</p>
      <ul class="al-opts">${o.map((x, i) => `<li class="al-opt" data-i="${i}"><button type="button" aria-expanded="false" aria-controls="${'al' + UID}o${i}"><span class="al-opt-i" aria-hidden="true">${'ABCDEF'[i]}</span><span class="al-opt-t">${esc(x[0])}</span></button><div class="al-opt-r" id="${'al' + UID}o${i}" hidden></div></li>`).join('')}</ul>
      <p class="al-act"><button type="button" class="btn ghost small" data-all>Alle auflösen</button><button type="button" class="btn ghost small" data-re hidden>${ic('reset')}<span>Von vorn</span></button></p>
      <div class="al-res" role="status"></div><p class="sr" aria-live="polite" data-live></p></div>`;
    UID++;
    const li = i => host.querySelector(`.al-opt[data-i="${i}"]`), res = host.querySelector('.al-res'), live = host.querySelector('[data-live]');
    function show(i) {
      if (open.has(i)) return; open.add(i);
      const x = o[i], l = li(i), r = l.querySelector('.al-opt-r'), b = l.querySelector('button');
      l.classList.add(x[1] ? 'is-ok' : 'is-no'); l.querySelector('.al-opt-i').innerHTML = ic(x[1] ? 'tick' : 'x');
      b.setAttribute('aria-expanded', 'true'); r.hidden = false; r.innerHTML = `<b>${word(x[1])}.</b> ${esc(x[2])}`;
    }
    function finish() {
      const found = o.every((x, i) => !x[1] || open.has(i)); if (!found) return;
      const tapped = open.size; o.forEach((_, i) => show(i));
      host.querySelector('[data-all]').hidden = true; host.querySelector('[data-re]').hidden = false;
      const good = o.filter(x => x[1]).map(x => x[0]), clean = !miss && !auto;
      res.innerHTML = verdict(true, 'Zusammenfassung', auto ? 'Alles aufgelöst.' : clean ? (tapped === 1 ? 'Auf Anhieb richtig.' : 'Alles auf Anhieb gefunden.') : `Gefunden, mit ${plural(miss, 'Fehlversuch', 'Fehlversuchen')}.`, `${good.length > 1 ? 'Richtig sind' : 'Richtig ist'}: ${good.join('; ')}${/[.!?]$/.test(good[good.length - 1]) ? '' : '.'}`);
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.all != null) { auto = true; o.forEach((_, i) => show(i)); finish(); host.querySelector('[data-re]').focus({ preventScroll: true }); return; }
      if (b.dataset.re != null) { const a = host.parentNode; host.replaceChildren(); simWahlRe(host, id, s); (a.querySelector('.al-opt button') || a).focus({ preventScroll: true }); return; }
      const l = b.closest('.al-opt'); if (!l) return; const i = +l.dataset.i; if (open.has(i)) return;
      show(i); if (!o[i][1]) miss++;
      live.textContent = `${word(o[i][1])}. ${o[i][2]}`; finish();
    });
    return { destroy() {} };
  }
  // Neustart ohne doppelte Ereignisse: der alte Rahmen wird durch einen frischen ersetzt
  function simWahlRe(host, id, s) { const n = D.createElement('div'); n.className = host.className; host.replaceWith(n); simWahl(n, id, s); }

  /* ================= zustand ================= */
  function simZustand(host, id, s, h) {
    const K = s.kanten, Z = [...new Set([s.start, ...K.flatMap(k => [k[0], k[2]])])], gut = new Set(s.gut || []), bad = new Set(s.schlecht || []);
    const lvl = { [s.start]: 0 }, todo = [s.start];
    while (todo.length) { const a = todo.shift(); K.forEach(k => { if (k[0] === a && lvl[k[2]] == null) { lvl[k[2]] = lvl[a] + 1; todo.push(k[2]); } }); }
    Z.forEach(z => { if (lvl[z] == null) lvl[z] = 0; });
    const nL = Math.max(...Z.map(z => lvl[z])) + 1, u = 'al' + (++UID);
    let cur = s.start, hist = [], used = new Set();
    host.innerHTML = `<div class="al-zu">
      <div class="al-dia" style="--n:${nL}" role="img" aria-label="Zustandsdiagramm mit ${plural(Z.length, 'Zustand', 'Zuständen')} und ${plural(K.length, 'Übergang', 'Übergängen')}. Die Übergänge stehen als Knöpfe darunter."><svg aria-hidden="true"><defs>${['a', 'b', 'c'].map(k => `<marker id="${u}${k}" class="m-${k}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 8 4 0 8Z"/></marker>`).join('')}</defs><g></g></svg>
        ${Array.from({ length: nL }, (_, i) => `<div class="al-col${Z.filter(z => lvl[z] === i).length > 2 ? ' is-viele' : ''}">${Z.filter(z => lvl[z] === i).map(z => `<div class="al-z${gut.has(z) ? ' is-gut' : bad.has(z) ? ' is-bad' : ''}" data-z="${esc(z)}">${gut.has(z) ? ic('tick') : bad.has(z) ? ic('x') : ''}<span>${esc(z)}</span></div>`).join('')}</div>`).join('')}</div>
      <p class="al-leg al-zl"><span><i class="is-cur" aria-hidden="true"></i>aktueller Zustand</span>${gut.size ? `<span>${ic('tick')}erwünscht</span>` : ''}${bad.size ? `<span>${ic('x')}unerwünscht</span>` : ''}</p>
      <div class="al-2c">
        <section aria-labelledby="${u}e"><h${h} class="as-h" id="${u}e" tabindex="-1"></h${h}><div class="al-evs"></div><p class="al-act"><button type="button" class="btn ghost small" data-re>${ic('reset')}<span>Zurücksetzen</span></button></p></section>
        <section aria-labelledby="${u}v"><h${h} class="as-h" id="${u}v">Verlauf</h${h}><div class="al-now" role="status"></div><ol class="al-hist"></ol></section>
      </div></div>`;
    const $ = q => host.querySelector(q), dia = $('.al-dia'), G = $('.al-dia g'), box = z => [...host.querySelectorAll('.al-z')].find(e => e.dataset.z === z);
    /* Kanten zwischen den Kästen zeichnen: gerade zum Nachbarn, gebogen bei Gegenrichtung, Parallelen und Sprüngen */
    function edges() {
      // von links nach rechts, solange jeder Zustand genug Breite hat, sonst von oben nach unten
      dia.classList.toggle('is-v', dia.clientWidth / nL < 185);
      dia.style.padding = '';
      const nar = dia.classList.contains('is-v'), R = {}, measure = () => { const O = dia.getBoundingClientRect(); Z.forEach(z => { const b = box(z).getBoundingClientRect(); R[z] = { x: b.left - O.left - dia.clientLeft + b.width / 2, y: b.top - O.top - dia.clientTop + b.height / 2, w: b.width / 2, h: b.height / 2 }; }); };
      measure();
      /* Kanten über mehrere Stufen laufen außen an den Zuständen dazwischen vorbei: vorwärts oben (senkrecht: rechts), rückwärts unten (links) */
      const c = r => (nar ? -r.x : r.y), half = r => (nar ? r.w : r.h);
      const weit = k => {
        const A = lvl[k[0]], B = lvl[k[2]], up = B > A ? -1 : 1, m = (c(R[k[0]]) + c(R[k[2]])) / 2;
        return { up, m, need: Math.max(0, ...Z.filter(z => (lvl[z] - A) * (lvl[z] - B) < 0).map(z => up * (c(R[z]) - m) + half(R[z]) + 17)) };
      };
      const more = { '-1': 0, 1: 0 }, lim = () => (nar ? { '-1': -dia.clientWidth, 1: 0 } : { '-1': 0, 1: dia.clientHeight }), L0 = lim();
      K.forEach(k => { if (Math.abs(lvl[k[0]] - lvl[k[2]]) < 2) return; const w = weit(k); more[w.up] = Math.max(more[w.up], w.need + 15 - w.up * (L0[w.up] - w.m)); });
      if (more['-1'] > 0 || more[1] > 0) {
        const cs = getComputedStyle(dia), add = (p, v) => { if (v > 0) dia.style[p] = parseFloat(cs[p]) + Math.min(v, nar ? 40 : 90) + 'px'; };
        add(nar ? 'paddingRight' : 'paddingTop', more['-1']); add(nar ? 'paddingLeft' : 'paddingBottom', more[1]); measure();
      }
      const wide = dia.clientWidth, high = dia.clientHeight, cnt = {}, put = [];
      G.innerHTML = K.map((k, i) => {
        const a = R[k[0]], b = R[k[2]], cls = `${used.has(i) ? ' is-used' : ''}${hist[0] === i ? ' is-last' : ''}${k[0] === cur ? ' is-out' : ''}`, m = hist[0] === i ? 'c' : k[0] === cur ? 'b' : 'a';
        const key = k[0] + '\u0001' + k[2], nth = (cnt[key] = (cnt[key] || 0) + 1) - 1;
        let d, mx, my;
        if (k[0] === k[2]) {   // Schleife an der Ecke des Kastens
          const all = K.filter(q => q[0] === k[0] && q[2] === k[0]).length, x = all < 2 ? a.x + a.w * 0.45 : a.x + (nth - (all - 1) / 2) * clamp(2 * a.w / all, 26, 44), y = a.y - a.h, r = all > 2 ? 9 : 14;
          const li = a.x <= wide / 2, X = li ? a.x - a.w : a.x + a.w, S = li ? -1 : 1;
          if (nar && all === 1 && nL > 1 && (li ? X : wide - X) > 38) { d = `M${X} ${a.y - 12}C${X + S * 32} ${a.y - 20} ${X + S * 32} ${a.y + 20} ${X + S} ${a.y + 12}`; mx = X + S * 24; my = a.y; }   // senkrecht: Schleife an der Außenseite
          else if (nar && all === 1 && !K.some(q => q[0] === k[0] && lvl[q[2]] > lvl[k[0]])) { const Y = a.y + a.h; d = `M${x - r} ${Y}C${x - r - 6} ${Y + 34} ${x + r + 6} ${Y + 34} ${x + r} ${Y + 1}`; mx = x; my = Y + 25; }   // oder darunter, wenn dort nichts abgeht
          else { d = `M${x - r} ${y}C${x - r - 6} ${y - 34} ${x + r + 6} ${y - 34} ${x + r} ${y - 1}`; mx = x; my = y - 25; }
        } else {
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = dy / len, ny = -dx / len;
          const back = K.some(q => q[0] === k[2] && q[2] === k[0]), span = Math.abs(lvl[k[0]] - lvl[k[2]]);
          let bend = (back ? 26 : 0) + nth * 34;
          if (span > 1) { const w = weit(k), frei = w.up * (lim()[w.up] - w.m) - (nar ? 24 : 15); bend = Math.max(bend, 2 * Math.min(w.need, frei)) + nth * 30; }
          if (!nth && lvl[k[0]] === lvl[k[2]] && Z.filter(z => lvl[z] === lvl[k[0]]).length > 2 && len > 130) bend = Math.max(bend, 60);
          const cx = (a.x + b.x) / 2 + nx * bend, cy = (a.y + b.y) / 2 + ny * bend;
          // Schnittpunkt mit dem Kastenrand
          const cut = (r, tx, ty, gap) => { const ex = tx - r.x, ey = ty - r.y, t = Math.min(ex ? (r.w + gap) / Math.abs(ex) : 1e9, ey ? (r.h + gap) / Math.abs(ey) : 1e9); return [r.x + ex * Math.min(1, t), r.y + ey * Math.min(1, t)]; };
          const p = cut(a, cx, cy, 0), q = cut(b, cx, cy, 3);
          d = `M${p[0]} ${p[1]}Q${cx} ${cy} ${q[0]} ${q[1]}`; let t = 0.5;
          const at = t => [(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * cx + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * cy + t * t * q[1]];
          for (const c of [0.5, 0.36, 0.64, 0.25, 0.75]) { const [X, Y] = at(c); if (!put.some(o => Math.hypot(o[0] - X, o[1] - Y) < 23)) { t = c; break; } }
          [mx, my] = at(t);
        }
        put.push([mx, my]);
        return `<g class="al-e${cls}"><path d="${d}" marker-end="url(#${u}${m})"/><circle cx="${mx}" cy="${my}" r="10.5"/><text x="${mx}" y="${my}" dy=".35em">${i + 1}</text></g>`;
      }).join('');
    }
    function paint(msg) {
      host.querySelectorAll('.al-z').forEach(e => e.classList.toggle('is-cur', e.dataset.z === cur));
      const out = K.map((k, i) => ({ k, i })).filter(x => x.k[0] === cur);
      $(`#${u}e`).textContent = out.length ? `Was passiert im Zustand „${cur}“?` : `Endzustand „${cur}“`;
      $('.al-evs').innerHTML = out.length ? out.map(({ k, i }) => `<button type="button" class="al-ev" data-k="${i}"><span class="al-ev-n" aria-hidden="true">${i + 1}</span><span>${esc(k[1])}</span>${used.has(i) ? `<span class="al-ev-d">${ic('tick')}<span class="sr">schon ausprobiert</span></span>` : ''}</button>`).join('') : '<p class="al-wait">Von hier führt kein Übergang weiter. Mit „Zurücksetzen“ beginnst du von vorn.</p>';
      $('.al-now').innerHTML = msg || `<p class="al-wait">Start im Zustand „${esc(cur)}“. Löse ein Ereignis aus.</p>`;
      $('.al-hist').innerHTML = hist.slice(1).map(i => `<li><b>${esc(K[i][1])}</b> ${esc(K[i][0])} ${ic('arrow-right')}<span class="sr">nach</span> ${esc(K[i][2])}</li>`).join('');
      edges();
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.re != null) { cur = s.start; hist = []; paint(); return; }
      if (b.dataset.k == null) return;
      const i = +b.dataset.k, k = K[i]; cur = k[2]; hist.unshift(i); hist.length = Math.min(hist.length, 12); used.add(i);
      const c = gut.has(cur) ? 'ok' : bad.has(cur) ? 'drop' : 'neu';
      paint(`<div class="al-nowb is-${c}"><p class="al-ey">${esc(k[1])}</p><p class="al-nowz">${k[0] === k[2] ? `Der Zustand bleibt „${esc(cur)}“` : `Jetzt: „${esc(cur)}“`}</p><p>${esc(k[3])}</p><p class="al-more">${used.size} von ${plural(K.length, 'Übergang', 'Übergängen')} ausprobiert.</p></div>`);
      const nb = host.querySelector('.al-ev') || $('[data-re]'); nb.focus({ preventScroll: true });
    });
    const ro = 'ResizeObserver' in W ? new ResizeObserver(() => edges()) : null; if (ro) ro.observe(dia);
    paint();
    return { destroy() { if (ro) ro.disconnect(); } };
  }

  /* ================= zugriff ================= */
  function simZugriff(host, id, s) {
    const ja = new Set(s.ja), text = s.text || {}, u = 'al' + (++UID), n = s.wer.length * s.was.length, got = {}, all = s.wer.flatMap((_, i) => s.was.map((__, j) => i + '-' + j));
    let sel = null;
    host.innerHTML = `<div class="al-zg"><p class="al-hint">Wähle ein Feld, entscheide selbst und lies dann die Auflösung.</p>
      <table class="al-mx" style="--c:${s.was.length}"><caption class="sr">Wer darf was? Jedes Feld ist ein Knopf.</caption><thead><tr><td></td>${s.was.map(w => `<th scope="col">${esc(w)}</th>`).join('')}</tr></thead>
      <tbody>${s.wer.map((w, i) => `<tr><th scope="row">${esc(w)}</th>${s.was.map((a, j) => `<td><button type="button" class="al-f" data-f="${i}-${j}" aria-pressed="false"><span class="al-f-w">${esc(a)}</span><span class="al-f-s">?</span></button></td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="al-ask" id="${u}a"></div><p class="al-act"><span class="al-score"></span><button type="button" class="btn ghost small" data-all>Alle auflösen</button><button type="button" class="btn ghost small" data-re hidden>${ic('reset')}<span>Von vorn</span></button></p><p class="sr" aria-live="polite" data-live></p></div>`;
    const $ = q => host.querySelector(q), ask = $('.al-ask'), live = $('[data-live]');
    const split = f => f.split('-').map(Number), btn = f => host.querySelector(`[data-f="${f}"]`);
    const next = f => { const k = all.indexOf(f); for (let i = 1; i <= n; i++) { const x = all[(k + i) % n]; if (!got[x]) return x; } return null; };
    function cells() {
      all.forEach(f => {
        const b = btn(f), [i, j] = split(f), g = got[f], y = ja.has(f);
        b.className = `al-f${g ? (y ? ' is-ja' : ' is-nein') : ''}`; b.setAttribute('aria-pressed', String(sel === f));
        b.querySelector('.al-f-s').innerHTML = g ? `${ic(y ? 'tick' : 'x')}<span class="al-f-l">${y ? 'darf' : 'darf nicht'}</span>` : '?';
        b.setAttribute('aria-label', `${s.wer[i]}, ${s.was[j]}: ${g ? (y ? 'darf' : 'darf nicht') : 'noch offen'}`);
      });
      const v = Object.values(got), r = v.filter(x => x === 'r').length, w = v.filter(x => x !== 'a').length, done = v.length === n;
      $('.al-score').textContent = w ? `${r} von ${w} richtig eingeschätzt${done ? '. Alle Felder sind aufgelöst.' : ''}` : done ? 'Alle Felder sind aufgelöst.' : `${n} Felder offen`;
      $('[data-all]').hidden = done; $('[data-re]').hidden = !v.length;
    }
    function panel(focus) {
      if (!sel) { ask.innerHTML = ''; return; }
      const [i, j] = split(sel), g = got[sel], y = ja.has(sel), nx = next(sel), q = `<p class="al-ask-q"><b>${esc(s.wer[i])}</b><span>${esc(s.was[j])}</span></p>`;
      ask.innerHTML = g
        ? q + verdict(y, y ? 'Darf' : 'Darf nicht', g === 'r' ? 'Richtig eingeschätzt.' : g === 'f' ? 'Anders als gedacht.' : y ? 'Erlaubt.' : 'Nicht erlaubt.', text[sel] || (y ? 'Der Zugriff ist vorgesehen.' : 'Dieser Zugriff ist nicht vorgesehen.')) + (nx ? `<p class="al-act"><button type="button" class="btn small" data-nx>Nächstes Feld${ic('chevron')}</button></p>` : '')
        : q + `<div class="al-yn" role="group" aria-label="${esc(s.wer[i])}, ${esc(s.was[j])}: Darf oder darf nicht?"><button type="button" class="btn ghost" data-g="1">${ic('tick')}<span>Darf</span></button><button type="button" class="btn ghost" data-g="0">${ic('x')}<span>Darf nicht</span></button></div>`;
      if (focus) { const b = ask.querySelector('button') || btn(sel); b.focus({ preventScroll: true }); const r = ask.getBoundingClientRect(); if (r.bottom > innerHeight) ask.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }
    }
    host.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f) { sel = b.dataset.f; cells(); panel(!got[sel]); if (got[sel]) live.textContent = text[sel] || ''; }
      else if (b.dataset.g) { const y = ja.has(sel); got[sel] = (b.dataset.g === '1') === y ? 'r' : 'f'; cells(); panel(true); live.textContent = `${got[sel] === 'r' ? 'Richtig eingeschätzt.' : 'Anders als gedacht.'} ${y ? 'Darf.' : 'Darf nicht.'} ${text[sel] || ''}`; }
      else if (b.dataset.nx != null) { sel = next(sel); cells(); panel(true); }
      else if (b.dataset.all != null) { all.forEach(f => (got[f] = got[f] || 'a')); if (!sel) sel = all[0]; cells(); panel(false); $('[data-re]').focus({ preventScroll: true }); }
      else if (b.dataset.re != null) { all.forEach(f => delete got[f]); sel = null; cells(); panel(false); btn(all[0]).focus({ preventScroll: true }); }
    });
    cells();
    return { destroy() {} };
  }

  /* ================= reihe ================= */
  function simReihe(host, id, s) {
    const n = s.schritte.length, start = mix(n, id); if (start.every((x, i) => x === i)) start.push(start.shift());
    let ord = start.slice(), state = '', tries = 0, drag = -1;
    host.innerHTML = `<div class="al-re"><p class="al-frage">${esc(s.frage)}</p><p class="al-hint">Bring die Schritte mit den Pfeilknöpfen in die richtige Reihenfolge. Am Computer kannst du sie auch ziehen.</p><ol class="al-ro"></ol>
      <p class="al-act"><button type="button" class="btn small" data-ck>Reihenfolge prüfen</button><button type="button" class="btn ghost small" data-lo>Lösung zeigen</button><button type="button" class="btn ghost small" data-re>${ic('reset')}<span>Neu mischen</span></button></p>
      <div class="al-res" role="status"></div><p class="sr" aria-live="polite" data-live></p></div>`;
    const ol = host.querySelector('.al-ro'), res = host.querySelector('.al-res'), live = host.querySelector('[data-live]');
    function paint() {
      ol.innerHTML = ord.map((x, i) => {
        const c = state ? (x === i ? ' is-ok' : ' is-no') : '';
        return `<li class="al-ri${c}" data-i="${i}" draggable="true"><span class="al-ri-n">${i + 1}</span><span class="al-ri-t">${esc(s.schritte[x])}${state ? `<span class="al-ri-s">${ic(x === i ? 'tick' : 'x')}${x === i ? 'steht richtig' : 'gehört woanders hin'}</span>` : ''}</span><span class="al-ri-b"><button type="button" class="as-ib" data-m="-1" aria-label="${esc(s.schritte[x])}: nach oben" aria-disabled="${!i}">${ic('chevron')}</button><button type="button" class="as-ib" data-m="1" aria-label="${esc(s.schritte[x])}: nach unten" aria-disabled="${i === n - 1}">${ic('chevron')}</button></span></li>`;
      }).join('');
    }
    function move(i, j) { if (j < 0 || j >= n || i === j) return false; const [x] = ord.splice(i, 1); ord.splice(j, 0, x); state = ''; res.innerHTML = ''; paint(); live.textContent = `${s.schritte[x]}: jetzt an Stelle ${j + 1} von ${n}.`; return true; }
    host.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) {
        const i = +b.closest('li').dataset.i, m = +b.dataset.m, j = i + m; if (!move(i, j)) return;
        const l = ol.children[j]; (l.querySelector(`[data-m="${m}"][aria-disabled=false]`) || l.querySelector('[aria-disabled=false]')).focus({ preventScroll: true });
      } else if (b.dataset.ck != null) {
        tries++; state = 'c'; paint(); const ok = ord.filter((x, i) => x === i).length;
        res.innerHTML = ok === n ? verdict(true, 'Richtig', tries === 1 ? 'Auf Anhieb richtig geordnet.' : 'Jetzt stimmt die Reihenfolge.', s.r) : verdict(false, 'Noch nicht', `${ok} von ${n} Schritten stehen richtig.`, 'Verschiebe die markierten Schritte und prüfe noch einmal.');
      } else if (b.dataset.lo != null) { ord = ord.slice().sort((a, b2) => a - b2); state = 'c'; paint(); res.innerHTML = verdict(true, 'Lösung', 'So ist die Reihenfolge vorgegeben.', s.r); }
      else if (b.dataset.re != null) { ord = start.slice(); state = ''; tries = 0; res.innerHTML = ''; paint(); live.textContent = 'Neu gemischt.'; }
    });
    ol.addEventListener('dragstart', e => { const l = e.target.closest('li'); if (!l) return; drag = +l.dataset.i; l.classList.add('is-drag'); if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); } });
    ol.addEventListener('dragover', e => { const l = e.target.closest('li'); if (drag < 0 || !l) return; e.preventDefault(); [...ol.children].forEach(x => x.classList.toggle('is-over', x === l && +l.dataset.i !== drag)); });
    ol.addEventListener('drop', e => { const l = e.target.closest('li'); if (drag < 0 || !l) return; e.preventDefault(); const i = drag; drag = -1; if (!move(i, +l.dataset.i)) paint(); });
    ol.addEventListener('dragend', () => { drag = -1; [...ol.children].forEach(x => x.classList.remove('is-drag', 'is-over')); });
    paint();
    return { destroy() {} };
  }

  /* ================= Rahmen: Text, Simulation, Prüfpunkte ================= */
  const SIM = { ablauf: simAblauf, wert: simWert, wahl: simWahl, fall: simWahl, zustand: simZustand, zugriff: simZugriff, reihe: simReihe };
  const TITEL = {
    ablauf: ['Spiel den Ablauf durch', 'Wähle einen Fall. Die Bühne zeigt Schritt für Schritt, was zwischen den Beteiligten passiert.'],
    wert: ['Teste die Grenze', 'Verschiebe den Regler oder tippe eine Zahl ein und sieh, ab wann die Vorgabe verletzt ist.'],
    wahl: ['Was passt zur AFO?', ''], fall: ['Entscheide den Praxisfall', ''],
    zustand: ['Löse Ereignisse aus', 'Jedes Ereignis führt in einen neuen Zustand. Probiere alle Wege aus.'],
    zugriff: ['Wer darf was?', ''], reihe: ['Bring die Schritte in Ordnung', '']
  };
  const textHTML = (r, h, id) => `<section class="al-text">
      <p class="al-memo">${esc(r.k)}</p>
      ${id && window.HOER ? HOER.knopf('afo:' + id) : ''}
      <div class="al-g"><section class="al-c is-w"><h${h}>Was verlangt wird</h${h}><p>${esc(r.w)}</p></section><section class="al-c"><h${h}>Warum das wichtig ist</h${h}><p>${esc(r.y)}</p></section><section class="al-c"><h${h}>Wo sie greift</h${h}><p>${esc(r.o)}</p></section></div>
      <p class="al-own">Eigene Worte, nicht der Originaltext.${r.f ? ` Grundlage ist die Fassung <span class="mono">${esc(r.f)}</span>, im Wortlaut kann es Unterschiede geben.` : ''}</p></section>`;
  const belegHTML = (r, h) => `<section class="al-beleg"><h${h}>Woran man es in der Prüfung erkennt</h${h}><p class="al-own">Fachliche Einschätzung, keine gematik-Vorgabe.</p><ul>${r.b.map(x => `<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul></section>`;
  const simHTML = (r, h) => { const t = TITEL[r.s.typ] || ['Simulation', '']; return `<section class="al-sim" data-typ="${esc(r.s.typ)}"><header class="al-sh"><p class="al-ey">Simulation · ${esc((TI.SIMTYPEN || {})[r.s.typ] || r.s.typ)}</p><h${h}>${t[0]}</h${h}>${t[1] ? `<p>${t[1]}</p>` : ''}</header><div class="al-host"></div><p class="al-foot">Szenario und Beispielwerte sind ein Lernmodell. Verbindlich ist der Originaltext.</p></section>`; };

  const LIVE = new Set();
  const has = id => TI.wissenHat(id);
  function mount(host, id, o) {
    o = o || {}; sweep();
    if (host.__afolab) host.__afolab.destroy();
    const teil = o.teil || 'alles', h = clamp(o.h || 2, 2, 5); let sim = null, dead = false;
    const api = { id, host, destroy() { if (dead) return; dead = true; if (sim) { try { sim.destroy(); } catch (e) { /* schon weg */ } } LIVE.delete(api); if (host.__afolab === api) host.__afolab = null; } };
    host.__afolab = api; LIVE.add(api);
    function render(r) {
      host.innerHTML = (teil === 'alles' || teil === 'text' ? textHTML(r, h, id) : '') + (teil === 'alles' || teil === 'sim' ? simHTML(r, h) : '') + (teil === 'alles' || teil === 'beleg' ? belegHTML(r, h) : '');
      host.removeAttribute('aria-busy');
      const box = host.querySelector('.al-host'); if (!box) return;
      try { sim = SIM[r.s.typ](box, id, r.s, Math.min(6, h + 1)); } catch (e) { console.error(e); box.innerHTML = '<p class="al-err">Die Simulation konnte nicht gestartet werden.</p>'; }
    }
    function load() {
      const da = TI.wissenDa(id); if (da) { render(da); return; }
      host.setAttribute('aria-busy', 'true'); host.innerHTML = `<p class="al-load">${teil === 'sim' ? 'Simulation' : 'Erklärung'} wird geladen.</p>`;
      TI.wissenLaden(id).then(r => { if (!dead) render(r); }).catch(() => {
        if (dead) return; host.removeAttribute('aria-busy');
        host.innerHTML = teil === 'beleg' ? '' : `<div class="al-err"><p>${teil === 'sim' ? 'Die Simulation' : 'Die Erklärung'} konnte nicht geladen werden.</p><button type="button" class="btn small sec">${ic('refresh')} Noch einmal versuchen</button></div>`;
        const b = host.querySelector('button'); if (b) b.onclick = load;
      });
    }
    if (has(id)) load(); else host.innerHTML = '<p class="al-err">Zu dieser AFO gibt es noch keine Erklärung in eigenen Worten.</p>';
    return api;
  }
  function sweep() { LIVE.forEach(a => { if (!a.host.isConnected) a.destroy(); }); }
  W.addEventListener('hashchange', () => setTimeout(sweep, 80));
  const mountAll = root => [...(root || D).querySelectorAll('.afolabhost')].map(h => h.__afolab || mount(h, h.dataset.afo, { teil: h.dataset.teil, h: +h.dataset.h || 2 }));

  /* Merksätze in Listen: laden, sobald die Zeile sichtbar ist, höchstens zwei Stücke gleichzeitig */
  let io = null, wait = [], busy = 0;
  const putKs = e => { const r = TI.wissenDa(e.dataset.ks); if (r) { e.textContent = r.k; e.classList.add('is-da'); } return !!r; };
  function pump() {
    while (busy < 2 && wait.length) {
      const e = wait.shift(); if (!e.isConnected || putKs(e)) continue;
      busy++; TI.wissenLaden(e.dataset.ks).then(() => putKs(e)).catch(() => {}).then(() => { busy--; pump(); });
    }
  }
  function fuelle(root) {
    (root || D).querySelectorAll('[data-wissen]:not([data-voll])').forEach(e => {
      e.dataset.voll = '1';
      TI.wissenLaden(e.dataset.wissen).then(r => { const hl = +e.dataset.h || 4; e.innerHTML = `<p class="al-memo">${esc(r.k)}</p><div class="afo-sec afo-what"><h${hl}>Kurz erklärt</h${hl}><p class="afo-own">Eigene Worte, nicht der Originaltext.</p><p>${esc(r.w)}</p><p>${esc(r.y)}</p></div>${belegHTML(r, hl)}`; }).catch(() => { const l = e.querySelector('.al-load'); if (l) l.textContent = 'Die Erklärung konnte nicht geladen werden.'; });
    });
    const rows = [...(root || D).querySelectorAll('[data-ks]:not(.is-da)')].filter(e => !putKs(e)); if (!rows.length) return;
    if (!io) { if (!('IntersectionObserver' in W)) return; io = new IntersectionObserver(es => { es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); wait.push(x.target); } }); pump(); }); }
    rows.forEach(e => io.observe(e));
  }
  W.AFOLAB = { has, mount, mountAll, fuelle };
})();
