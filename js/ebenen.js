/* Ebenen-Ansicht der Landkarte (Drill-down): Landkarte → Baustein → Teil → AFO.
   EBENEN.attach(cfg)                      hängt die Ebenen an eine Bühne aus js/ti3d.js (Pfadleiste, Auswahl, Innenansicht)
   EBENEN.afoCard(id, ctx?)                HTML einer AFO-Karte (auch für den Ablauf-Simulator)
   EBENEN.afoPage(main, arg, { enhance })  AFO-Verzeichnis (#afo) und Einzelseite (#afo:<ID>)
   Daten nur lesend: TI.ebenen, TI.afos, TI.sources, TI.flows, TI3D.N, TI3D.SCEN. */
window.EBENEN = (function () {
  'use strict';

  /* ---------- Helfer ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (window.ICON ? ICON(n, c) : '');
  const mq = q => !!(window.matchMedia && matchMedia(q).matches);
  const reduced = () => mq('(prefers-reduced-motion: reduce)');
  const finePtr = () => mq('(hover: hover) and (pointer: fine)');
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const natural = (a, b) => a.localeCompare(b, 'de', { numeric: true, sensitivity: 'base' });
  const href = path => '#karte' + (path ? ':' + path : '');
  const pathOf = (k, p, a) => [k, p, a].filter(Boolean).join('/');
  const modKey = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0;
  // kurze Animation über die Web Animations API (bei reduzierter Bewegung keine)
  const anim = (el, frames, ms, easing) => (el && el.animate && ms && !reduced() ? el.animate(frames, { duration: ms, easing: easing || 'cubic-bezier(.2,.7,.2,1)' }) : null);

  /* ---------- Daten ---------- */
  const N = k => (window.TI3D && TI3D.N[k]) || null;
  const E = k => (k && TI.ebenen[k]) || null;
  const partOf = (e, id) => (e && id && e.parts.find(p => p.id === id)) || null;
  const extOf = (e, id) => e.ext.find(x => x.id === id) || null;
  const afosOf = p => p.groups.flatMap(g => g.a);
  const afoTotal = e => e.parts.reduce((s, p) => s + afosOf(p).length, 0);
  const modOf = k => { const n = N(k); return n && TI.byId[n[6]] ? TI.byId[n[6]] : null; };
  const zoneOf = k => { const n = N(k); return n ? TI3D.ZONES[n[4]] : null; };
  const zoneCss = z => '#' + z.c.toString(16).padStart(6, '0');
  const nameOf = (e, id) => { if (id.startsWith('ext:')) { const x = extOf(e, id.slice(4)); return x ? x.n : id; } const p = partOf(e, id); return p ? p.n : id; };

  // Verbindungen eines Bausteins als ungerichtete Kanten [a, b] (Teile oder 'ext:<id>')
  function edgesOf(e) {
    const seen = new Set(), out = [];
    e.parts.forEach(p => p.links.forEach(l => {
      const ok = l.startsWith('ext:') ? !!extOf(e, l.slice(4)) : !!partOf(e, l);
      if (!ok || l === p.id) return;
      const key = [p.id, l].sort().join('|');
      if (!seen.has(key)) { seen.add(key); out.push([p.id, l]); }
    }));
    return out;
  }
  const linkedTo = (edges, id) => new Set(edges.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a)));

  // Fundorte: AFO → Teile in der Landkarte und Schritte im Ablauf-Simulator (einmal berechnet)
  let IDX = null;
  function index() {
    if (IDX) return IDX;
    const map = {}, flow = {};
    Object.keys(TI.ebenen).forEach(k => TI.ebenen[k].parts.forEach(p => p.groups.forEach(g => g.a.forEach(a => (map[a] = map[a] || []).push({ k, p: p.id, g: g.g })))));
    Object.values(TI.flows || {}).forEach(f => (f.steps || []).forEach((s, i) => (s.afo || []).forEach(a => {
      const l = (flow[a] = flow[a] || []); if (!l.some(x => x.f === f.id && x.i === i)) l.push({ f: f.id, i });
    })));
    return (IDX = { map, flow });
  }

  // Abläufe mit einem Baustein: animierte Abläufe der Karte und Ablauf-Simulator
  const scensOf = k => Object.keys(TI3D.SCEN).filter(s => TI3D.SCEN[s].steps.some(st => st[0] === k || st[1] === k));
  function flowsOf(k) {
    const e = E(k), own = new Set(e ? e.parts.flatMap(afosOf) : []);
    return Object.values(TI.flows || {}).filter(f => {
      if (Array.isArray(f.nodes)) return f.nodes.includes(k);       // Abläufe nennen ihre Bausteine selbst
      return f.node === k || (f.steps || []).some(s => (s.afo || []).some(a => own.has(a)));
    }).sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  const flowStep = (f, i) => { const fl = TI.flows[f]; if (!fl) return null; const s = (fl.steps || [])[i] || {}; const t = String(s.m || s.title || s.t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return { title: fl.title || f, text: t.length > 90 ? t.slice(0, 88).replace(/\s+\S*$/, '') + ' …' : t }; };

  // Quellenverweise fertig gerendert (gleiches Format wie enhance() in app.js, mit data-s)
  let SRC = null;
  const srcNo = id => (SRC || (SRC = Object.keys(TI.sources))).indexOf(id) + 1;
  const cite = ids => (ids || []).filter(id => TI.sources[id]).map(id => `<cite class="s" data-s="${esc(id)}"><a href="#quellen:${esc(id)}" data-src="${esc(id)}" aria-label="Quelle ${srcNo(id)}: ${esc(TI.sources[id].t)}">[${srcNo(id)}]</a></cite>`).join('');

  // Prüfverfahren laut Steckbrief in Kategorien zerlegen (Dokumentnamen in Klammern entfallen)
  function checkCats(s) {
    if (!s) return [];
    return [...new Set(String(s).split(';').flatMap(x => x.split(/\s+und\s+/)).map(x => x.replace(/\s*\(gem[^)]*\)/g, '').trim()).filter(Boolean))];
  }
  const TYPE = { AFO: 'Anforderung', Anwendungsfall: 'Anwendungsfall', Merkmal: 'Merkmal' };
  // AFO-Nummern in Fließtext verlinken
  const linkAfos = txt => esc(txt).replace(/\b((?:[A-Z][A-Za-z0-9]*-)?A[F]?_\d{3,6}(?:-\d{2})?|ML-\d{4,7})\b/g, m => (TI.afos[m] ? `<a href="#afo:${m}" class="mono">${m}</a>` : m));

  /* ---------- AFO-Karte (Ebene 3, Verzeichnis, Ablauf-Simulator) ----------
     ctx: { k, p } aktueller Fundort (wird bei „Kommt auch vor in“ ausgelassen), h: Überschriftenebene, also: false ohne Fundorte */
  function afoCard(id, ctx) {
    ctx = ctx || {};
    const a = TI.afos[id], h = Math.min(6, Math.max(1, ctx.h || 3)), h2 = Math.min(6, h + 1);
    if (!a) return `<article class="afo-card afo-miss"><p>Die Anforderung <span class="mono">${esc(id)}</span> steht nicht im Verzeichnis.</p><p><a href="#afo">Zum AFO-Verzeichnis</a></p></article>`;
    const s = TI.sources[a.src], same = s && s.t.split(' – ')[0].trim() === a.doc;
    const cats = checkCats(a.check);
    const ver = () => `<span class="afo-v">${s.v ? esc(s.v) : 'Quelle'}${cite([a.src])}</span>`;
    const doc = same
      ? `<div><dt>Dokument</dt><dd><b>${esc(s.t)}</b>${ver()}</dd></div>`
      : `<div><dt>Dokument</dt><dd><b>${esc(a.doc)}</b></dd></div>${s ? `<div><dt>Nummer und Titel belegt in</dt><dd>${esc(s.t)}${ver()}</dd></div>` : ''}`;
    let also = '';
    if (ctx.also !== false) {
      const I = index();
      const locs = (I.map[id] || []).filter(l => !(l.k === ctx.k && l.p === ctx.p));
      const steps = (I.flow[id] || []).filter(x => !(x.f === ctx.flow && x.i === ctx.step));
      const li = [
        ...locs.map(l => { const e = E(l.k), p = partOf(e, l.p); return `<li><a href="${href(pathOf(l.k, l.p, id))}">${esc(e.title)} › ${esc(p ? p.n : l.p)}</a><small>Landkarte · Gruppe „${esc(l.g)}“</small></li>`; }),
        ...steps.map(x => { const st = flowStep(x.f, x.i); return st ? `<li><a href="#simulator:${esc(x.f)}/${x.i + 1}">${esc(st.title)}, Schritt ${x.i + 1}</a><small>Ablauf-Simulator${st.text ? ' · ' + esc(st.text) : ''}</small></li>` : ''; })
      ].filter(Boolean);
      if (li.length) also = `<section class="afo-sec"><h${h2}>Kommt auch vor in</h${h2}><ul class="afo-also">${li.join('')}</ul></section>`;
    }
    return `<article class="afo-card" data-afo="${esc(id)}">
      <p class="afo-top"><span class="afo-id">${esc(id)}</span><span class="afo-type${a.type && a.type !== 'AFO' ? ' x' : ''}">${esc(TYPE[a.type] || a.type || 'Anforderung')}</span></p>
      <h${h} class="afo-t" tabindex="-1">${esc(a.t)}</h${h}>
      <dl class="afo-meta">${doc}</dl>
      ${s && s.u ? `<p class="afo-orig"><a href="${esc(s.u)}" target="_blank" rel="noopener">Im Original nachlesen ${ic('external')}</a></p>` : ''}
      ${a.what ? `<section class="afo-sec afo-what"><h${h2}>Kurz erklärt</h${h2}><p class="afo-own">Eigene Worte, nicht der Originaltext.</p><p>${esc(a.what)}</p></section>` : ''}
      ${cats.length ? `<section class="afo-sec"><h${h2}>Prüfverfahren laut Steckbrief</h${h2}><p class="afo-chk">${esc(a.check)}</p></section>` : ''}
      ${also}
    </article>`;
  }

  /* ---------- Anordnung der Innenansicht ----------
     Teile auf 1 oder 2 Spalten verteilen, so dass Linien kurz bleiben und wenig kreuzen (alle Varianten durchprobieren, höchstens 720). */
  function arrange(e, stack) {
    const P = e.parts, n = P.length, edges = edgesOf(e);
    const L = e.ext.filter(x => x.side === 'left'), R = e.ext.filter(x => x.side !== 'left');
    const sideOf = id => (L.some(x => 'ext:' + x.id === id) ? 'l' : R.some(x => 'ext:' + x.id === id) ? 'r' : '');
    const orderExt = (list, pos) => list.map((x, i) => {
      const rows = edges.filter(([a, b]) => a === 'ext:' + x.id || b === 'ext:' + x.id).map(([a, b]) => pos[a.startsWith('ext:') ? b : a].row);
      return { x, i, y: rows.length ? rows.reduce((s, r) => s + r, 0) / rows.length : 99 };
    }).sort((a, b) => a.y - b.y || a.i - b.i).map(o => o.x);
    if (stack) {
      const pos = {}; P.forEach((p, i) => (pos[p.id] = { col: 1, row: i + 1 }));
      return { cols: 1, cells: P.map(p => ({ p, ...pos[p.id] })), left: L, right: R, edges };
    }
    const cols = n <= 3 ? 1 : 2, r1 = Math.ceil(n / cols);
    const slots = []; for (let c = 1; c <= cols; c++) for (let r = 1; r <= (c === 1 ? r1 : n - r1); r++) slots.push({ col: c, row: r });
    const extY = (list, x) => (list.length <= 1 ? (r1 + 1) / 2 : 1 + (r1 - 1) * list.indexOf(x) / (list.length - 1));
    function cost(pos) {
      let c = 0;
      const lo = orderExt(L, pos), ro = orderExt(R, pos);
      edges.forEach(([a, b]) => {
        const ea = a.startsWith('ext:'), eb = b.startsWith('ext:');
        if (ea || eb) {
          const pid = ea ? b : a, xid = ea ? a : b, side = sideOf(xid), q = pos[pid];
          const list = side === 'l' ? lo : ro, x = list.find(o => 'ext:' + o.id === xid);
          if (cols === 2 && ((side === 'l' && q.col === 2) || (side === 'r' && q.col === 1))) c += 3;
          c += Math.abs(q.row - extY(list, x)) * 0.6;
        } else {
          const A = pos[a], B = pos[b], d = Math.abs(A.row - B.row);
          c += A.col === B.col ? (d <= 1 ? 0.2 : 0.5 + 1.5 * (d - 1)) : 0.3 + 0.7 * d;
        }
      });
      P.forEach((p, i) => { const q = pos[p.id]; c += Math.abs((q.row - 1) * cols + (q.col - 1) - i) * 0.08; });
      return c;
    }
    let best = null, bestC = Infinity;
    const idx = P.map((_, i) => i), used = new Array(n).fill(false), cur = [];
    (function perm() {
      if (cur.length === n) { const pos = {}; cur.forEach((pi, s) => (pos[P[pi].id] = slots[s])); const c = cost(pos); if (c < bestC - 1e-9) { bestC = c; best = pos; } return; }
      for (const i of idx) if (!used[i]) { used[i] = true; cur.push(i); perm(); cur.pop(); used[i] = false; }
    })();
    // Reihenfolge im DOM wie gelesen (Zeile für Zeile), damit die Tabulator-Reihenfolge zum Bild passt
    return { cols, cells: P.map(p => ({ p, ...best[p.id] })).sort((a, b) => a.row - b.row || a.col - b.col), left: orderExt(L, best), right: orderExt(R, best), edges };
  }

  /* ---------- Steuerung einer Bühne ---------- */
  let LAST = null, UID = 0;

  function attach(cfg) {
    const { wrap, body, st3, bar, opt } = cfg;
    const uid = 'eb' + (++UID);
    const S = { k: null, p: null, a: null, sel0: null, sel1: null, from: null, hot: null, layout: '', api: null, tok: 0, tid: 0, edges: [], lines: null };
    const view = document.createElement('div'); view.className = 'eb-view'; view.hidden = true; body.appendChild(view);
    const sel = document.createElement('section'); sel.className = 'eb-sel'; sel.hidden = true; st3.appendChild(sel);
    const live = document.createElement('div'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); wrap.appendChild(live);
    const level = () => (S.a ? 3 : S.p ? 2 : S.k ? 1 : 0);
    const cur = () => pathOf(S.k, S.p, S.a);
    const say = t => { live.textContent = ''; if (t) setTimeout(() => (live.textContent = t), 30); };
    const ctl = {};

    function parse(path) {
      const [k, p, a] = String(path || '').split('/');
      const e = E(k);
      if (!e || !N(k)) return { k: null, p: null, a: null };
      const pt = partOf(e, p);
      if (!pt) return { k, p: null, a: null };
      return { k, p, a: a && afosOf(pt).includes(a) ? a : null };
    }
    function layoutNow() { const w = wrap.clientWidth || 1000; return w >= 980 ? 'wide' : w >= 620 ? 'medium' : 'narrow'; }

    /* Navigation: nav() kommt vom Nutzer und meldet den Pfad an app.js, go() nur anzeigen (Zurück-Taste des Browsers) */
    function nav(path, how) {
      LAST = ctl;
      const t = parse(path), np = pathOf(t.k, t.p, t.a);
      if (np !== cur() && typeof opt.onNav === 'function') opt.onNav(np);
      show(t, how || {});
    }
    function show(t, how) {
      const from = level(), prevK = S.k, prevP = S.p, prevA = S.a;
      const to = t.a ? 3 : t.p ? 2 : t.k ? 1 : 0;
      opt.path = pathOf(t.k, t.p, t.a);
      if (to === 0) {
        S.k = S.p = S.a = S.sel1 = null; renderBar();
        if (from > 0) closeView(prevK, how);
        return;
      }
      // Beim Hochgehen wird der Teil markiert, aus dem man kommt (ohne ihn auszuwählen)
      S.sel1 = null;
      S.from = to === 1 && prevK === t.k ? prevP : null;
      S.k = t.k; S.p = t.p; S.a = t.a; S.hot = null;
      renderBar();
      if (from === 0) openView(how);
      else if (t.k !== prevK) { renderView(); enter(how.dir === 'left' ? 'left' : how.dir === 'right' ? 'right' : 'fade'); after(how, from, prevK, prevP, prevA); }
      else { updateView(to > from ? 'in' : to < from ? 'out' : how.dir === 'prev' ? 'out' : 'in'); after(how, from, prevK, prevP, prevA); }
    }
    function up() {
      const lv = level();
      if (lv === 3) nav(pathOf(S.k, S.p), { back: true });
      else if (lv === 2) nav(S.k, { back: true });
      else if (lv === 1) nav('', { back: true });
    }

    /* ---------- Pfadleiste ---------- */
    function renderBar() {
      const e = E(S.k), p = partOf(e, S.p);
      const items = [['TI-Landkarte', '']];
      if (e) items.push([e.title, S.k]);
      if (p) items.push([p.n, pathOf(S.k, S.p)]);
      if (S.a) items.push([S.a, cur(), 1]);
      const upTo = items.length > 1 ? items[items.length - 2] : null;
      const tip = twoD() ? (finePtr() ? ['Klick auf einen Baustein öffnet seine Innenansicht', 'Klick öffnet einen Baustein'] : ['Tippen auf einen Baustein öffnet seine Innenansicht', 'Baustein antippen'])
        : finePtr() ? ['Doppelklick auf einen Baustein öffnet seine Innenansicht', 'Doppelklick öffnet einen Baustein'] : ['Baustein antippen, dann „Innenansicht öffnen“', 'Baustein antippen'];
      const label = (it, i) => (i === 0 ? `${ic('cube', 'eb-c0i')}<span class="eb-c0">${esc(it[0])}</span>` : `<span class="eb-cl">${esc(it[0])}</span>`);
      bar.innerHTML = `${upTo ? `<button class="eb-back" type="button" aria-label="Zurück zu ${esc(upTo[0])}">${ic('chevron-left')}<span>Zurück</span></button>` : ''}
        <nav class="eb-crumbs" aria-label="Ebenen der Landkarte"><ol>${items.map((it, i) => i === items.length - 1
          ? `<li><span aria-current="page"${it[2] ? ' class="mono"' : ''}>${label(it, i)}</span></li>`
          : `<li><a href="${href(it[1])}" data-path="${esc(it[1])}" title="${esc(it[0])}">${label(it, i)}</a></li>`).join('')}</ol></nav>
        ${items.length === 1 ? `<span class="eb-tip"><span class="l">${esc(tip[0])}</span><span class="s">${esc(tip[1])}</span></span>` : ''}`;
    }
    bar.addEventListener('click', e => {
      if (e.target.closest('.eb-back')) { up(); return; }
      const a = e.target.closest('a[data-path]');
      if (a && !modKey(e)) { e.preventDefault(); nav(a.dataset.path, { back: true }); }
    });

    /* ---------- Ebene 0: Auswahl auf der 3D-Karte ---------- */
    function setSel0(k, ev) {
      ev = ev || {};
      S.sel0 = k || null;
      if (S.api && S.api.select) S.api.select(S.sel0);
      st3.classList.toggle('eb-has-sel', !!k && !ev.quiet);
      if (!k || ev.quiet) { sel.hidden = true; return; }
      const n = N(k), e = E(k), z = zoneOf(k), m = modOf(k), w = st3.clientWidth || 1;
      sel.classList.toggle('left', ev.x != null && ev.x > w * 0.56);
      sel.setAttribute('aria-label', `Ausgewählt: ${n[2]}`);
      sel.innerHTML = `<button class="ibtn eb-x" type="button" aria-label="Auswahl schließen">${ic('x')}</button>
        <p class="eb-k">${z ? `<i style="background:${zoneCss(z)}"></i>${esc(z.n)}` : ''}</p>
        <h3 class="eb-h">${esc(n[2])}</h3><p class="eb-sub">${esc(n[3])}</p>
        <p class="eb-d">${esc(n[7])}</p>
        ${e ? `<p class="eb-count">Innen: ${plural(e.parts.length, 'Teil', 'Teile')} mit ${plural(afoTotal(e), 'Anforderung', 'Anforderungen')} (AFOs)</p>
        <div class="eb-acts"><button class="btn eb-open" type="button">Innenansicht öffnen ${ic('chevron')}</button>${finePtr() ? '<span class="eb-or">oder doppelklicken</span>' : ''}</div>` : ''}
        ${m ? `<a class="eb-mod" href="#m/${esc(m.id)}">${ic('book')}<span>Modul: ${esc(m.title)}</span>${ic('chevron')}</a>` : ''}`;
      sel.hidden = false;
      anim(sel, [{ opacity: 0, transform: 'translateY(6px) scale(.98)' }, { opacity: 1, transform: 'none' }], 160);
      say(`${n[2]} ausgewählt.${e ? ' Innenansicht öffnen mit dem Knopf oder der Eingabetaste.' : ''}`);
      if (ev.kbd) { const b = sel.querySelector('.eb-open') || sel.querySelector('.eb-x'); if (b) b.focus({ preventScroll: true }); }
    }
    sel.addEventListener('click', e => {
      if (e.target.closest('.eb-x')) { const k = S.sel0; setSel0(null); focusLabel(k); return; }
      if (e.target.closest('.eb-open') && S.sel0) nav(S.sel0);
    });
    function focusLabel(k) { const el = k && S.api && S.api.label ? S.api.label(k) : null; if (el && el.focus) el.focus({ preventScroll: true }); }

    /* ---------- Übergang Karte ↔ Innenansicht ---------- */
    function setFlow(on) {
      if (on && !wrap.classList.contains('eb-flow')) wrap.style.setProperty('--st3-h', (st3.offsetHeight || 340) + 'px');
      wrap.classList.toggle('eb-flow', !!on);
    }
    // Bühne wächst mit dem Inhalt: schmale Bildschirme und die 2D-Skizze ohne WebGL
    const twoD = () => !cfg.gl || !!(S.api && S.api.flow);
    const flowMode = () => S.layout !== 'wide' || twoD();
    function openView(how) {
      const tok = ++S.tok, k = S.k, api = S.api;
      setSel0(k, { quiet: true });
      S.layout = layoutNow();
      renderView();
      const vr = wrap.getBoundingClientRect(), off = vr.bottom < 90 || vr.top > innerHeight - 90;   // Bühne nicht im Blick: sofort zeigen und hinscrollen
      const quick = how.instant || off || reduced() || !api || !api.fly;
      const reveal = () => {
        if (tok !== S.tok) return;
        const o = api && api.screen ? api.screen(k) : null;
        setFlow(flowMode());
        wrap.classList.add('eb-in');
        view.hidden = false;
        drawLines();
        if (o && !quick) {
          view.style.transformOrigin = `${Math.round(o.x)}px ${Math.round(o.y)}px`;
          const a = anim(view, [{ opacity: 0, transform: 'scale(.12)' }, { opacity: 1, transform: 'scale(1)' }], 300, 'cubic-bezier(.2,.75,.25,1)');
          if (a) a.onfinish = () => { if (tok === S.tok) { cover(); drawLines(); } }; else cover();
        } else cover();
        after(how, 0);
      };
      const cover = () => { wrap.classList.add('eb-cover'); if (api && api.pause) api.pause(); };
      if (quick) { if (api && api.snap) api.snap(k); reveal(); return; }
      if (!flowMode()) fitStage();
      api.fly(k, 460);
      setTimeout(reveal, 270);
    }
    function closeView(prevK, how) {
      const tok = ++S.tok, api = S.api, quick = how.instant || reduced() || !api;
      if (api && api.resume) api.resume();
      if (api && api.snap && prevK) api.snap(prevK);
      wrap.classList.remove('eb-cover');
      setSel0(prevK, { quiet: true });
      const o = api && api.screen && prevK ? api.screen(prevK) : null;
      const done = () => {
        if (tok !== S.tok) return;
        view.hidden = true; view.innerHTML = ''; view.style.transformOrigin = '';
        wrap.classList.remove('eb-in');
        S.lines = null;
      };
      setFlow(false);
      if (api && api.home) api.home(quick ? 0 : 480);
      if (!quick && o) {
        view.style.transformOrigin = `${Math.round(o.x)}px ${Math.round(o.y)}px`;
        const a = anim(view, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.12)' }], 220, 'cubic-bezier(.4,0,.7,.2)');
        if (a) a.onfinish = done; else done();
      } else done();
      say('Übersicht der TI-Landkarte.' + (prevK ? ` ${N(prevK)[2]} ist markiert.` : ''));
      if (how.back || how.kbd) focusLabel(prevK);
      keepInView();
    }

    /* ---------- Innenansicht: Aufbau ---------- */
    function renderView() {
      const e = E(S.k); if (!e) return;
      S.layout = layoutNow();
      const L = S.layout, lay = arrange(e, L === 'narrow');
      S.edges = lay.edges; S.cols = lay.cols;
      const hint = `<span class="sr" id="${uid}-ph">Leertaste wählt den Teil, Eingabetaste öffnet ihn.</span>`;
      const dia = diagram(e, lay, L === 'narrow' ? 'stack' : 'side');
      view.dataset.layout = L;
      view.innerHTML = L === 'wide'
        ? `<div class="eb-grid"><div class="eb-dwrap">${dia}</div><aside class="eb-panel" aria-label="Details">${pane('all')}</aside></div>${hint}`
        : `<div class="eb-flowv"><div class="eb-ptop">${pane('top')}</div><p class="eb-dcap">${dcap()}</p>${dia}<div class="eb-pbot">${pane('bot')}</div></div>${hint}`;
      applyState();
      requestAnimationFrame(drawLines);
    }
    const howTxt = e => `${plural(e.parts.length, 'Teil', 'Teile')} mit ihren wichtigsten Anforderungen der gematik (AFOs). ${finePtr() ? 'Klick wählt einen Teil, Doppelklick öffnet ihn.' : 'Tippe auf einen Teil, dann auf „Teil öffnen“.'}`;
    const dcap = () => { const e = E(S.k); return level() >= 2 ? `Alle Teile von ${esc(e.title)}. ${finePtr() ? 'Klick' : 'Tippen'} wechselt den Teil.` : howTxt(e); };

    function diagram(e, lay, mode) {
      const n = N(e.node);
      const ext = x => { const tgt = x.node && E(x.node) && x.node !== e.node ? x.node : null;
        return tgt ? `<a class="eb-ext go" data-n="ext:${esc(x.id)}" href="${href(tgt)}" data-path="${esc(tgt)}" data-dir="${x.side === 'left' ? 'left' : 'right'}" aria-label="${esc(x.n)}: zur Innenansicht ${esc(E(tgt).title)}"><span>${esc(x.n)}</span>${ic('chevron')}</a>`
          : `<span class="eb-ext" data-n="ext:${esc(x.id)}">${esc(x.n)}</span>`; };
      const card = c => { const p = c.p, cnt = afosOf(p).length;
        return `<li class="eb-pi" style="grid-column:${c.col};grid-row:${c.row}"><button class="eb-part" type="button" data-n="${esc(p.id)}" data-p="${esc(p.id)}" aria-describedby="${uid}-ph">
          <span class="eb-pn">${esc(p.n)}</span><span class="eb-ps">${esc(p.sub)}</span><span class="eb-pc">${plural(cnt, 'AFO', 'AFOs')}</span></button>${mode === 'stack' ? `<div class="eb-px" data-for="${esc(p.id)}" hidden></div>` : ''}</li>`; };
      const head = `<div class="eb-fh"><h3 class="eb-ft" tabindex="-1">${esc(e.title)}</h3><span>${esc(n[3])}</span></div>`;
      const parts = `<ul class="eb-parts" style="--cols:${lay.cols}" aria-label="Teile von ${esc(e.title)}">${lay.cells.map(card).join('')}</ul>`;
      if (mode === 'stack') return `<div class="eb-dia stack">
        ${lay.left.length ? `<div class="eb-row" role="group" aria-label="Nachbarn"><span class="eb-xl">Nachbarn</span>${lay.left.map(ext).join('')}</div>` : ''}
        <section class="eb-frame">${head}${parts}</section>
        ${lay.right.length ? `<div class="eb-row" role="group" aria-label="Weitere Nachbarn"><span class="eb-xl">Nachbarn</span>${lay.right.map(ext).join('')}</div>` : ''}</div>`;
      return `<div class="eb-dia side" data-cols="${lay.cols}"><svg class="eb-lines" aria-hidden="true" focusable="false"></svg>
        <div class="eb-col l" role="group" aria-label="Nachbarn">${lay.left.length ? `<span class="eb-xl">Nachbarn</span>${lay.left.map(ext).join('')}` : ''}</div>
        <section class="eb-frame">${head}${parts}</section>
        <div class="eb-col r" role="group" aria-label="Nachbarn">${lay.right.length ? `<span class="eb-xl">Nachbarn</span>${lay.right.map(ext).join('')}` : ''}</div>
        ${S.layout === 'medium' ? '<div class="eb-strip" hidden></div>' : ''}<p class="eb-legend"><i class="li"></i>Verbindung innen <i class="lx"></i>zu Nachbarn</p></div>`;
    }

    /* Inhalt des Infofelds je Ebene. where: 'all' (Seitenleiste), 'top' oder 'bot' (über und unter dem Diagramm) */
    function pane(where) {
      const e = E(S.k), lv = level();
      if (lv === 1) {
        if (where === 'all' && S.sel1 && partOf(e, S.sel1)) return panePreview(e, partOf(e, S.sel1));
        return where === 'top' ? overviewHead(e) : where === 'bot' ? overviewMore(e) : overviewHead(e) + overviewMore(e);
      }
      if (where === 'bot') return '';
      const p = partOf(e, S.p);
      return lv === 2 ? panePart(e, p) : paneAfo(e, p, S.a);
    }
    function overviewHead(e) {
      const k = e.node, n = N(k), z = zoneOf(k);
      const audio = window.TIW_AUDIO && TIW_AUDIO.files && TIW_AUDIO.files['komp-' + k];
      return `<div class="eb-ph"><p class="eb-k">${z ? `<i style="background:${zoneCss(z)}"></i>${esc(z.n)}` : 'Baustein'}</p><h3 class="eb-h" tabindex="-1">${esc(e.title)}</h3><p class="eb-sub">${esc(n[3])}</p></div>
        ${audio ? `<p class="eb-say"><button class="btn small sec" type="button" data-act="say">${ic('play')} Anhören</button></p>` : ''}
        ${S.layout === 'wide' ? `<div class="eb-sum"><p>${esc(e.summary)}${cite(e.src)}</p></div><p class="eb-how">${ic('info')}<span>${howTxt(e)}</span></p>` : more(esc(e.summary) + cite(e.src), e.summary.length, S.layout === 'narrow' ? 3 : 4)}`;
    }
    function overviewMore(e) {
      const k = e.node, m = modOf(k);
      const sc = scensOf(k).filter(s => (cfg.scenKeys || []).includes(s)), fl = flowsOf(k);
      return `${m ? `<section class="eb-sec"><h4>Im Lernpfad</h4><a class="eb-go" href="#m/${esc(m.id)}">${ic('book')}<span>${esc(m.title)}</span>${ic('chevron')}</a></section>` : ''}
        ${sc.length || fl.length ? `<section class="eb-sec"><h4>Abläufe mit diesem Baustein</h4>
          ${sc.length ? `<p class="eb-sl">Auf der Karte abspielen</p><div class="eb-chips">${sc.map(s => `<button type="button" class="eb-chip" data-act="scen" data-scen="${esc(s)}">${ic('play')}${esc(TI3D.SCEN[s].n)}</button>`).join('')}</div>` : ''}
          ${fl.length ? `<p class="eb-sl">Im Ablauf-Simulator</p><ul class="eb-links">${fl.map(f => `<li><a class="eb-go" href="#simulator:${esc(f.id)}">${ic('play')}<span>${esc(f.title)}</span>${ic('chevron')}</a></li>`).join('')}</ul>` : ''}</section>` : ''}
        ${e.open && e.open.length ? `<details class="eb-unk"><summary><span>Was wir nicht prüfen konnten</span><span class="eb-n">${e.open.length}</span>${ic('chevron-down', 'eb-oi')}</summary><ul>${e.open.map(o => `<li>${linkAfos(o)}</li>`).join('')}</ul></details>` : ''}`;
    }
    function conn(e, p, act) {
      const ids = [...linkedTo(S.edges, p.id)];
      if (!ids.length) return '';
      return `<div class="eb-conn"><span class="eb-sl">Verbunden mit</span><div class="eb-chips">${ids.map(id => {
        if (id.startsWith('ext:')) { const x = extOf(e, id.slice(4)), tgt = x && x.node && E(x.node) && x.node !== e.node ? x.node : null;
          return tgt ? `<a class="eb-chip x" href="${href(tgt)}" data-path="${esc(tgt)}" data-dir="${x.side === 'left' ? 'left' : 'right'}" data-hl="${esc(id)}">${esc(x.n)}</a>` : `<span class="eb-chip x off" data-hl="${esc(id)}">${esc(x ? x.n : id)}</span>`; }
        const q = partOf(e, id);
        return `<button type="button" class="eb-chip" data-act="${act}" data-p="${esc(id)}" data-hl="${esc(id)}">${esc(q.n)}</button>`;
      }).join('')}</div></div>`;
    }
    function groupsLine(p) { return `${plural(afosOf(p).length, 'Anforderung', 'Anforderungen')} in ${plural(p.groups.length, 'Gruppe', 'Gruppen')}: ${p.groups.map(g => esc(g.g)).join(', ')}.`; }
    function panePreview(e, p) {
      return `<div class="eb-ph"><p class="eb-k">Teil von ${esc(e.title)}</p><h3 class="eb-h" tabindex="-1">${esc(p.n)}</h3><p class="eb-sub">${esc(p.sub)}</p>
        <button class="ibtn eb-x" type="button" data-act="unsel" aria-label="Auswahl aufheben, zurück zur Übersicht">${ic('x')}</button></div>
        <p class="eb-d">${esc(p.d)}${cite(p.src)}</p>
        <p class="eb-meta">${groupsLine(p)}</p>
        <div class="eb-acts"><button class="btn eb-openp" type="button" data-act="open" data-p="${esc(p.id)}">Teil öffnen ${ic('chevron')}</button>${finePtr() ? '<span class="eb-or">oder doppelklicken</span>' : ''}</div>
        ${conn(e, p, 'sel')}`;
    }
    function expandHTML(e, p) {
      return `<p class="eb-d">${esc(p.d)}${cite(p.src)}</p><p class="eb-meta">${groupsLine(p)}</p>
        <div class="eb-acts"><button class="btn eb-openp" type="button" data-act="open" data-p="${esc(p.id)}">Teil öffnen ${ic('chevron')}</button></div>${conn(e, p, 'sel')}`;
    }
    function afoRow(e, p, id) {
      const a = TI.afos[id] || { t: 'Titel fehlt im Verzeichnis' }, path = pathOf(e.node, p.id, id);
      const tags = [a.type && a.type !== 'AFO' ? `<span class="eb-tag t">${esc(a.type)}</span>` : '', ...checkCats(a.check).map(c => `<span class="eb-tag">${esc(c)}</span>`)].join('');
      return `<li><a class="eb-ar" href="${href(path)}" data-path="${esc(path)}" data-afo="${esc(id)}"><span class="eb-ai">${esc(id)}</span><span class="eb-at">${esc(a.t)}</span>${tags ? `<span class="eb-tags">${tags}</span>` : ''}${ic('chevron', 'eb-ac')}</a></li>`;
    }
    // Langer Text: auf wenige Zeilen gekürzt, „Weiterlesen“ klappt ihn auf
    function more(html, len, lines) {
      const id = `${uid}-t${++S.tid}`, long = len > (lines > 3 ? 320 : 190);
      return `<div class="eb-sum${long ? ' clamp' : ''}" id="${id}" style="--lines:${lines}"><p>${html}</p></div>${long ? `<button class="eb-more" type="button" data-act="more" aria-expanded="false" aria-controls="${id}">Weiterlesen</button>` : ''}`;
    }
    function panePart(e, p) {
      return `<div class="eb-ph"><p class="eb-k">Teil von ${esc(e.title)}</p><h3 class="eb-h" tabindex="-1">${esc(p.n)}</h3><p class="eb-sub">${esc(p.sub)}</p></div>
        ${more(esc(p.d) + cite(p.src), p.d.length, 3)}
        <h4 class="eb-gh">Wichtige Anforderungen (AFOs)</h4>
        ${p.groups.map(g => `<section class="eb-grp"><h5>${esc(g.g)}<span class="eb-n">${g.a.length}</span></h5><ul class="eb-afos">${g.a.map(a => afoRow(e, p, a)).join('')}</ul></section>`).join('')}
        <p class="eb-foot">${ic('info')}<span>Nummer und Titel stehen so in den Originaldokumenten der gematik. Ein Klick zeigt Dokument, Erklärung und Prüfverfahren.</span></p>
        ${conn(e, p, 'part')}`;
    }
    function paneAfo(e, p, id) {
      const list = afosOf(p), i = list.indexOf(id), prev = list[i - 1], next = list[i + 1], g = p.groups.find(x => x.a.includes(id));
      const pg = (x, dir, label) => (x ? `<a class="eb-pg" href="${href(pathOf(e.node, p.id, x))}" data-path="${esc(pathOf(e.node, p.id, x))}" data-dir="${dir}" aria-label="${label}: ${esc(x)}">${ic(dir === 'prev' ? 'chevron-left' : 'chevron')}</a>` : `<span class="eb-pg off" aria-hidden="true">${ic(dir === 'prev' ? 'chevron-left' : 'chevron')}</span>`);
      return `<nav class="eb-pager" aria-label="Anforderungen von ${esc(p.n)}">${pg(prev, 'prev', 'Vorherige Anforderung')}<span class="eb-pgt"><b>${i + 1} von ${list.length}</b><small>${esc(g ? g.g : p.n)}</small></span>${pg(next, 'next', 'Nächste Anforderung')}</nav>
        ${afoCard(id, { k: e.node, p: p.id, h: 3 })}
        <p class="eb-dir"><a class="eb-go" href="#afo:${esc(id)}">${ic('list')}<span>Im AFO-Verzeichnis öffnen</span>${ic('chevron')}</a></p>`;
    }

    /* ---------- Innenansicht: Zustand, Hervorhebung, Linien ---------- */
    function applyState() {
      const lv = level(), curP = lv >= 2 ? S.p : null, selP = lv === 1 ? S.sel1 : null, e = E(S.k);
      view.querySelectorAll('.eb-part').forEach(b => {
        const p = b.dataset.p;
        b.classList.toggle('is-cur', p === curP); b.classList.toggle('is-sel', p === selP); b.classList.toggle('is-from', lv === 1 && !selP && p === S.from);
        b.setAttribute('aria-pressed', p === selP ? 'true' : 'false');
        if (p === curP) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      view.querySelectorAll('.eb-px').forEach(x => {
        const on = !!selP && x.dataset.for === selP;
        if (on && !x.innerHTML) x.innerHTML = expandHTML(e, partOf(e, selP));
        if (!on) x.innerHTML = '';
        x.hidden = !on;
      });
      const strip = view.querySelector('.eb-strip');
      if (strip) { strip.hidden = !selP; strip.innerHTML = selP ? `<h4>${esc(partOf(e, selP).n)}</h4>${expandHTML(e, partOf(e, selP))}` : ''; }
      const cap = view.querySelector('.eb-dcap'); if (cap) cap.innerHTML = dcap();
      hl();
    }
    function hl() {
      const id = S.hot || (level() >= 2 ? S.p : S.sel1), lk = id ? linkedTo(S.edges, id) : null;
      view.querySelectorAll('.eb-dia [data-n]').forEach(el => {
        const n = el.dataset.n;
        el.classList.toggle('is-hot', !!id && n === id);
        el.classList.toggle('is-link', !!id && lk.has(n));
        el.classList.toggle('is-far', !!id && n !== id && !lk.has(n));
      });
      view.querySelectorAll('.eb-lines g').forEach(g => { const on = !!id && (g.dataset.a === id || g.dataset.b === id); g.classList.toggle('on', on); g.classList.toggle('off', !!id && !on); });
    }
    function setHot(id) { if (S.hot === id) return; S.hot = id; hl(); }
    function setSel1(p, how) {
      how = how || {};
      S.sel1 = p || null; S.from = null;
      applyState();
      const e = E(S.k), panel = view.querySelector('.eb-panel');
      if (panel) swap(panel, pane('all'), 'fade');
      requestAnimationFrame(drawLines);
      if (p) {
        say(`${partOf(e, p).n} ausgewählt. ${plural(afosOf(partOf(e, p)).length, 'Anforderung', 'Anforderungen')}. Eingabetaste öffnet den Teil.`);
        if (S.layout !== 'wide') {
          const x = view.querySelector(`.eb-px[data-for="${p}"]`) || view.querySelector('.eb-strip');
          if (x && x.scrollIntoView) requestAnimationFrame(() => { const r = x.getBoundingClientRect(); if (r.bottom > innerHeight - 12) x.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); });
        }
      }
      if (how.focus) { const b = view.querySelector(`.eb-part[data-p="${how.focus}"]`); if (b) b.focus({ preventScroll: true }); }
    }

    // Verbindungslinien als SVG; Koordinaten aus dem Layout (Skalierung während der Zoom-Animation herausgerechnet)
    function drawLines() {
      const dia = view.querySelector('.eb-dia.side'); if (!dia || view.hidden) return;
      const svg = dia.querySelector('.eb-lines'), R = dia.getBoundingClientRect();
      if (!R.width || !dia.offsetWidth) return;
      const f = dia.offsetWidth / R.width, W = dia.offsetWidth, H = dia.offsetHeight;
      const box = id => { const el = dia.querySelector(`[data-n="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect();
        const b = { l: (r.left - R.left) * f, t: (r.top - R.top) * f, w: r.width * f, h: r.height * f }; b.r = b.l + b.w; b.b = b.t + b.h; b.cx = b.l + b.w / 2; b.cy = b.t + b.h / 2; return b; };
      const spread = (A, B) => Math.max(-A.h * 0.3, Math.min(A.h * 0.3, (B.cy - A.cy) * 0.18));
      const curve = (x1, y1, x2, y2) => { const dx = (x2 - x1) * 0.5; return `M${x1.toFixed(1)},${y1.toFixed(1)} C${(x1 + dx).toFixed(1)},${y1.toFixed(1)} ${(x2 - dx).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`; };
      const out = S.edges.map(([a, b]) => {
        let A = box(a), B = box(b), ia = a, ib = b;
        if (!A || !B) return '';
        if (ia.startsWith('ext:')) { [A, B] = [B, A]; [ia, ib] = [ib, ia]; }
        let d, x1, y1, x2, y2;
        if (ib.startsWith('ext:')) {
          const left = B.cx < A.cx;
          x1 = left ? A.l : A.r; y1 = A.cy + spread(A, B); x2 = left ? B.r : B.l; y2 = B.cy + spread(B, A) * 0.5;
          d = curve(x1, y1, x2, y2);
        } else if (Math.abs(A.cx - B.cx) > Math.min(A.w, B.w) / 2) {
          const [P, Q] = A.cx < B.cx ? [A, B] : [B, A];
          x1 = P.r; y1 = P.cy + spread(P, Q); x2 = Q.l; y2 = Q.cy + spread(Q, P);
          d = curve(x1, y1, x2, y2);
        } else {
          const [T, U] = A.cy < B.cy ? [A, B] : [B, A];
          if (U.t - T.b < 40) { x1 = x2 = T.cx; y1 = T.b; y2 = U.t; d = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`; }
          else { // Bogen außen am Rahmen vorbei, damit er keine Karte kreuzt
            const outer = S.cols === 2 && T.cx < W / 2 ? -1 : 1, x = outer < 0 ? T.l : T.r, bulge = 16 + (U.cy - T.cy) * 0.06;
            x1 = x2 = x; y1 = T.cy; y2 = U.cy;
            d = `M${x.toFixed(1)},${y1.toFixed(1)} C${(x + outer * bulge).toFixed(1)},${y1.toFixed(1)} ${(x + outer * bulge).toFixed(1)},${y2.toFixed(1)} ${x.toFixed(1)},${y2.toFixed(1)}`;
          }
        }
        return `<g data-a="${esc(a)}" data-b="${esc(b)}" class="${a.startsWith('ext:') || b.startsWith('ext:') ? 'x' : 'i'}"><path d="${d}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.6"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.6"/></g>`;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = out;
      hl();
    }

    /* ---------- Innenansicht: Wechsel innerhalb eines Bausteins ---------- */
    function updateView(dir) {
      if (layoutNow() !== S.layout) { renderView(); enter('fade'); return; }
      applyState();
      if (S.layout === 'wide') swap(view.querySelector('.eb-panel'), pane('all'), dir);
      else { swap(view.querySelector('.eb-ptop'), pane('top'), dir); const b = view.querySelector('.eb-pbot'); if (b) b.innerHTML = pane('bot'); }
      requestAnimationFrame(drawLines);
    }
    function swap(el, html, dir) {
      if (!el) return;
      el.innerHTML = html;
      if (el.classList.contains('eb-panel')) el.scrollTop = 0;
      const dx = dir === 'in' ? 18 : dir === 'out' ? -18 : 0;
      anim(el, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], dir === 'fade' ? 140 : 190);
    }
    function enter(dir) {
      view.hidden = false;
      const g = view.firstElementChild, dx = dir === 'left' ? -28 : dir === 'right' ? 28 : 0;
      anim(g, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], 220);
    }
    // Nach jedem Wechsel: Ansage, Fokus, sichtbar halten
    function after(how, from, prevK, prevP, prevA) {
      const lv = level(), e = E(S.k), p = partOf(e, S.p);
      const msg = lv === 1 ? `Innenansicht ${e.title}: ${plural(e.parts.length, 'Teil', 'Teile')}.` : lv === 2 ? `Teil ${p.n} von ${e.title}: ${plural(afosOf(p).length, 'Anforderung', 'Anforderungen')}.` : `Anforderung ${S.a}: ${(TI.afos[S.a] || {}).t || ''}`;
      say(msg);
      let f = null;
      if (how.back && lv === 1 && prevP && S.k === prevK) f = view.querySelector(`.eb-part[data-p="${prevP}"]`);
      else if (how.back && lv === 2 && prevA) f = view.querySelector(`.eb-ar[data-afo="${prevA}"]`);
      else if (lv === 3 && (how.dir === 'prev' || how.dir === 'next')) f = view.querySelector(`a.eb-pg[data-dir="${how.dir}"]`); // Blättern: Fokus bleibt auf dem Pfeil
      if (!f) f = lv === 1 ? view.querySelector('.eb-ft') : lv === 2 ? view.querySelector('.eb-ptop .eb-h, .eb-panel .eb-h') : view.querySelector('.afo-t');
      if (f && f.focus && from !== undefined) f.focus({ preventScroll: true });
      keepInView();
    }
    // Breit: ragt die Bühne aus dem Fenster, beim Öffnen ganz zeigen
    function fitStage() {
      const r = wrap.getBoundingClientRect(), top = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 64) + 8;
      if (r.top >= top && r.bottom <= innerHeight - 8) return;
      window.scrollBy({ top: r.top - top, behavior: reduced() ? 'auto' : 'smooth' });
    }
    // Auf dem Handy: Pfadleiste nach einem Wechsel wieder in den Blick holen
    function keepInView() {
      requestAnimationFrame(() => {
        const r = bar.getBoundingClientRect(), top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 64;
        if (r.top < top - 4 || r.top > innerHeight * 0.6) wrap.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
      });
    }

    /* ---------- Bedienung in der Innenansicht ---------- */
    view.addEventListener('click', ev => {
      const t = ev.target;
      const a = t.closest('a[data-path]');
      if (a) { if (modKey(ev)) return; ev.preventDefault(); nav(a.dataset.path, { dir: a.dataset.dir }); return; }
      const kl = t.closest('a[href^="#karte:"]');          // Links in der AFO-Karte („Kommt auch vor in“)
      if (kl) { if (modKey(ev)) return; ev.preventDefault(); nav(kl.getAttribute('href').slice(7)); return; }
      const b = t.closest('button');
      if (b) {
        if (b.classList.contains('eb-part')) { const p = b.dataset.p; if (level() >= 2) { if (p !== S.p) nav(pathOf(S.k, p)); } else if (S.sel1 !== p) setSel1(p); return; }
        const act = b.dataset.act;
        if (act === 'open') nav(pathOf(S.k, b.dataset.p));
        else if (act === 'sel') setSel1(b.dataset.p, { focus: b.dataset.p });
        else if (act === 'part') nav(pathOf(S.k, b.dataset.p));
        else if (act === 'unsel') { const p = S.sel1; setSel1(null); const c = view.querySelector(`.eb-part[data-p="${p}"]`); if (c) c.focus({ preventScroll: true }); }
        else if (act === 'more') { const s = document.getElementById(b.getAttribute('aria-controls')); if (!s) return; const open = s.classList.toggle('clamp') === false; b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'Weniger anzeigen' : 'Weiterlesen'; }
        else if (act === 'say') { const e = E(S.k); if (window.TTS) TTS.open('komp-' + S.k, e.title, e.summary); }
        else if (act === 'scen') { const s = b.dataset.scen; nav('', { back: true }); setTimeout(() => { if (S.api && S.api.scen) S.api.scen(s); if (!flowMode()) fitStage(); }, reduced() ? 0 : 260); }
        return;
      }
      if (level() === 1 && S.sel1 && !t.closest('.eb-panel, .eb-ptop, .eb-pbot, .eb-px, .eb-strip, a, summary')) setSel1(null);   // Klick ins Leere hebt die Auswahl auf
    });
    view.addEventListener('dblclick', ev => { const b = ev.target.closest('.eb-part'); if (b) { ev.preventDefault(); nav(pathOf(S.k, b.dataset.p)); } });
    view.addEventListener('keydown', ev => {
      const b = ev.target.closest('.eb-part');
      if (b && ev.key === 'Enter') { ev.preventDefault(); nav(pathOf(S.k, b.dataset.p), { kbd: true }); }
    });
    view.addEventListener('pointerover', ev => { const el = ev.target.closest('[data-n], [data-hl]'); setHot(el ? (el.dataset.n || el.dataset.hl) : null); });
    view.addEventListener('pointerleave', () => setHot(null));
    view.addEventListener('focusin', ev => { const el = ev.target.closest('[data-n], [data-hl]'); setHot(el ? (el.dataset.n || el.dataset.hl) : null); });
    view.addEventListener('focusout', ev => { if (!view.contains(ev.relatedTarget)) setHot(null); });

    // Escape: erst Auswahl aufheben, dann eine Ebene hoch
    function onKey(ev) {
      if (ev.key !== 'Escape' || ev.defaultPrevented || document.querySelector('dialog[open]')) return;
      const ae = document.activeElement, inside = wrap.contains(ae);
      if (!inside) {
        if (LAST !== ctl || (ae && ae !== document.body && ae.id !== 'main')) return;
        const r = wrap.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      }
      const lv = level();
      if (lv === 0) { if (!S.sel0 || sel.hidden) return; const k = S.sel0; setSel0(null); focusLabel(k); ev.preventDefault(); return; }
      ev.preventDefault();
      if (lv === 1 && S.sel1) { const p = S.sel1; setSel1(null); const c = view.querySelector(`.eb-part[data-p="${p}"]`); if (c) c.focus({ preventScroll: true }); return; }
      up();
    }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('pointerdown', () => (LAST = ctl));
    wrap.addEventListener('focusin', () => (LAST = ctl));

    // Größe: Layout wechseln (Seitenleiste ↔ untereinander) und Linien neu zeichnen
    let rz = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => {
        if (level() === 0 || view.hidden) return;
        if (layoutNow() !== S.layout) { const f = document.activeElement; renderView(); setFlow(flowMode()); if (f && !document.contains(f)) { const h = view.querySelector('.eb-ft'); if (h) h.focus({ preventScroll: true }); } }
        else drawLines();
      });
    });
    ro.observe(wrap);

    /* ---------- Schnittstelle für js/ti3d.js und app.js ---------- */
    Object.assign(ctl, {
      level,
      // 3D-Karte (oder 2D-Skizze) ist bereit
      set3D(api) {
        S.api = api;
        if (api.flow) renderBar();
        if (level() > 0) { if (api.snap) api.snap(S.k); if (api.select) api.select(S.k); if (api.pause) api.pause(); setFlow(flowMode()); wrap.classList.add('eb-cover'); }
        else if (S.sel0 && api.select) api.select(S.sel0);
      },
      // Klick oder Tippen auf einen Baustein der Karte (k = null: ins Leere)
      pick(k, ev) {
        LAST = ctl;
        if (level() > 0) return;
        if (!k) { if (S.sel0) setSel0(null); return; }
        setSel0(k, ev || {});
      },
      // Doppelklick, Eingabetaste oder Liste: Innenansicht öffnen
      open(k, ev) { LAST = ctl; if (!E(k)) { setSel0(k, ev || {}); return; } nav(k, ev || {}); },
      go(path) { show(parse(path), { instant: false }); },
      destroy() {
        S.tok++; ro.disconnect(); document.removeEventListener('keydown', onKey);
        if (LAST === ctl) LAST = null;
      }
    });
    renderBar();
    const start = parse(opt.path || '');
    if (start.k) { S.layout = layoutNow(); show(start, { instant: true }); }
    return ctl;
  }

  /* ---------- AFO-Verzeichnis (#afo) und Einzelseite (#afo:<ID>) ---------- */
  const ST = { q: '', k: '', d: '', c: '', g: 'k', y: 0, p: '', ps: '' };      // Suche und Filter bleiben beim Zurückkehren erhalten (p, ps: Produkt und Stand, js/quellen.js)
  let ROWS = null;
  function rows() {
    if (ROWS) return ROWS;
    const I = index();
    return (ROWS = Object.keys(TI.afos).sort(natural).map(id => {
      const a = TI.afos[id], locs = I.map[id] || [];
      const flows = [...new Set((I.flow[id] || []).map(x => (TI.flows[x.f] || {}).title).filter(Boolean))];
      return { id, a, locs, flows, cats: checkCats(a.check), x: norm([id, id.replace(/[-_]/g, ''), a.t, a.doc, a.what || '', ...locs.map(l => E(l.k).title), ...flows].join(' ')) };
    }));
  }
  function mark(text, words) {
    if (!words.length) return esc(text);
    const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return String(text).split(re).map((s, i) => (i % 2 ? `<mark>${esc(s)}</mark>` : esc(s))).join('');
  }

  function afoPage(main, arg, o) {
    const enhance = (o && o.enhance) || (() => {});
    const fromDetail = !!main.querySelector('.afo-detail');
    if (window.QUELLEN && arg) arg = QUELLEN.produktArg(arg, ST);   // #afo:p=<Steckbrief>
    if (arg) { afoDetail(main, arg, enhance); return; }
    const R = rows(), total = R.length, I = index();
    const nodes = Object.keys(TI3D.N).filter(k => E(k));
    const cnt = k => R.filter(r => r.locs.some(l => l.k === k)).length;
    const docs = [...new Set(R.map(r => r.a.doc))].sort(natural);
    const catN = {}; R.forEach(r => r.cats.forEach(c => (catN[c] = (catN[c] || 0) + 1)));
    const cats = Object.keys(catN).sort((a, b) => catN[b] - catN[a] || natural(a, b));
    const noLoc = R.filter(r => !r.locs.length).length, noChk = R.filter(r => !r.cats.length).length;
    const opt = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`;
    main.innerHTML = `<div class="wrap page afo-page">
      <header class="page-h"><p class="eyebrow">AFO-Verzeichnis</p><h1>Anforderungen der gematik</h1>
        <p class="lead">Eine AFO ist eine einzelne, nummerierte Anforderung in einem Dokument der gematik, etwa einer Spezifikation. Hier stehen die ${total} AFOs aus Landkarte und Ablauf-Simulator.</p></header>
      <p class="afo-intro">${ic('info')}<span>Nummer, Titel, Dokument und Prüfverfahren sind aus den Originalen übernommen. Prüfverfahren stehen in den Steckbriefen der gematik, die für jeden Produkttyp auflisten, welche AFOs gelten und wie sie nachgewiesen werden. Die Erklärungen sind eigene Worte und als solche markiert.</span></p>
      <div class="afo-tools">
        <label class="fld afo-q">${ic('search')}<span class="sr">Suchen nach Nummer, Titel, Dokument oder Erklärung</span><input id="afoQ" type="search" placeholder="Nummer, Titel oder Stichwort" autocomplete="off" spellcheck="false" value="${esc(ST.q)}"></label>
        <details class="afo-more"${mq('(max-width: 620px)') && !(ST.k || ST.d || ST.c) ? '' : ' open'}><summary>${ic('list')}<span>Filter</span><span class="afo-fn" id="afoFn"></span>${ic('chevron-down', 'afo-mi')}</summary>
        <div class="afo-fs">${window.QUELLEN ? QUELLEN.produktFilter(ST.p) : ''}
          <label class="afo-f"><span>Baustein</span><select id="afoK">${opt('', 'Alle Bausteine', ST.k)}${nodes.map(k => opt(k, `${E(k).title} (${cnt(k)})`, ST.k)).join('')}${noLoc ? opt('-', `Nur im Ablauf-Simulator (${noLoc})`, ST.k) : ''}</select></label>
          <label class="afo-f"><span>Dokument</span><select id="afoD">${opt('', 'Alle Dokumente', ST.d)}${docs.map(d => opt(d, `${d} (${R.filter(r => r.a.doc === d).length})`, ST.d)).join('')}</select></label>
          <label class="afo-f"><span>Prüfverfahren</span><select id="afoC">${opt('', 'Alle Prüfverfahren', ST.c)}${cats.map(c => opt(c, `${c} (${catN[c]})`, ST.c)).join('')}${noChk ? opt('-', `Ohne Angabe (${noChk})`, ST.c) : ''}</select></label>
        </div></details>
        <div class="afo-bar2"><span class="afo-ol" aria-hidden="true">Ordnen nach</span><div class="seg" role="group" aria-label="Ordnen nach">${[['k', 'Baustein'], ['d', 'Dokument'], ['n', 'Nummer']].map(([v, t]) => `<button type="button" data-g="${v}" aria-pressed="${ST.g === v}">${t}</button>`).join('')}</div>
          <p class="afo-count" id="afoN" aria-live="polite"></p><button class="btn small ghost" type="button" id="afoReset" hidden>${ic('reset')} Filter zurücksetzen</button></div>
      </div>
      <div class="afo-res" id="afoRes"></div>
    </div>`;
    const $ = s => main.querySelector(s), res = $('#afoRes');
    function render() {
      if (window.QUELLEN && QUELLEN.produktListe(main, ST)) return;   // Produkt gewählt: AFOs des Steckbriefs
      const words = ST.q.trim().toLowerCase().split(/\s+/).filter(Boolean), nw = norm(ST.q.trim()).split(/\s+/).filter(Boolean);
      const hit = R.filter(r => nw.every(w => r.x.includes(w)) && (!ST.k || (ST.k === '-' ? !r.locs.length : r.locs.some(l => l.k === ST.k))) && (!ST.d || r.a.doc === ST.d) && (!ST.c || (ST.c === '-' ? !r.cats.length : r.cats.includes(ST.c))));
      const active = !!(ST.q.trim() || ST.k || ST.d || ST.c);
      $('#afoN').textContent = active ? `${hit.length} von ${total} Anforderungen` : `${total} Anforderungen`;
      $('#afoReset').hidden = !active;
      const nf = [ST.k, ST.d, ST.c].filter(Boolean).length; $('#afoFn').textContent = nf ? `${nf} aktiv` : '';
      const row = (r, k) => {
        const loc = k ? r.locs.filter(l => l.k === k) : r.locs;
        const where = k ? loc.map(l => partOf(E(l.k), l.p).n).join(', ') : r.locs.length ? [...new Set(r.locs.map(l => E(l.k).title))].join(', ') : r.flows.length ? 'Ablauf: ' + r.flows.join(', ') : '';
        const meta = [where, r.a.doc, r.cats.join(', '), r.a.type !== 'AFO' ? r.a.type : ''].filter(Boolean).map(esc).join(' · ');
        return `<li><a class="afo-row" href="#afo:${esc(r.id)}"><span class="afo-id">${mark(r.id, words)}</span><span class="afo-tt">${mark(r.a.t, words)}</span><span class="afo-rm">${meta}</span>${ic('chevron', 'afo-rc')}</a></li>`;
      };
      let groups;
      if (ST.g === 'k') {
        groups = nodes.filter(k => !ST.k || ST.k === k).map(k => [E(k).title, hit.filter(r => r.locs.some(l => l.k === k)), k, '#karte:' + k]);
        if (!ST.k || ST.k === '-') groups.push(['Nur im Ablauf-Simulator', hit.filter(r => !r.locs.length), '', '#simulator']);
      } else if (ST.g === 'd') groups = docs.map(d => [d, hit.filter(r => r.a.doc === d), '', '']);
      else groups = [['', hit, '', '']];
      groups = groups.filter(g => g[1].length);
      res.innerHTML = hit.length ? groups.map(([t, list, k, link]) => `<section class="afo-grp">${t ? `<h2>${esc(t)}<span class="afo-gn">${list.length}</span>${link ? `<a class="afo-gl" href="${link}">${k ? 'In der Landkarte' : 'Zum Simulator'} ${ic('chevron')}</a>` : ''}</h2>` : ''}<ul class="afo-list">${list.map(r => row(r, k)).join('')}</ul></section>`).join('')
        : `<div class="afo-empty"><p><b>Keine Anforderung gefunden.</b> Prüfe die Schreibweise oder setze die Filter zurück.</p><button class="btn small sec" type="button" data-reset="1">${ic('reset')} Filter zurücksetzen</button></div>`;
    }
    const sync = () => { $('#afoQ').value = ST.q; $('#afoK').value = ST.k; $('#afoD').value = ST.d; $('#afoC').value = ST.c; if ($('#afoP')) $('#afoP').value = ST.p; main.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === ST.g ? 'true' : 'false')); };
    const reset = () => { ST.q = ST.k = ST.d = ST.c = ST.p = ''; sync(); render(); $('#afoQ').focus(); };
    $('#afoQ').addEventListener('input', e => { ST.q = e.target.value; render(); });
    $('#afoK').addEventListener('change', e => { ST.k = e.target.value; render(); });
    $('#afoD').addEventListener('change', e => { ST.d = e.target.value; render(); });
    $('#afoC').addEventListener('change', e => { ST.c = e.target.value; render(); });
    if ($('#afoP')) $('#afoP').addEventListener('change', e => { ST.p = e.target.value; render(); });
    main.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { ST.g = b.dataset.g; sync(); render(); }));
    $('#afoReset').addEventListener('click', reset);
    res.addEventListener('click', e => { if (e.target.closest('[data-reset]')) reset(); else if (e.target.closest('a.afo-row')) ST.y = window.scrollY; });
    render();
    enhance(main);
    // Zurück aus einer Einzelseite: Liste an derselben Stelle zeigen (app.js scrollt erst nach oben)
    if (fromDetail && ST.y) { const y = ST.y; requestAnimationFrame(() => window.scrollTo(0, y)); }
  }

  function afoDetail(main, id, enhance) {
    const a = TI.afos[id];
    if (!a && window.QUELLEN && QUELLEN.nurSteckbrief(main, id, enhance)) return;   // nur in einem Steckbrief (data/produkte.js)
    if (!a) {
      const base = id.replace(/-\d{2}$/, ''), digits = (id.match(/\d{3,}/) || [''])[0];
      const near = Object.keys(TI.afos).filter(x => x !== id && (x.replace(/-\d{2}$/, '') === base || (digits && x.includes(digits)))).sort(natural).slice(0, 8);
      main.innerHTML = `<div class="wrap page afo-detail afo-404">
        <nav class="afo-crumb" aria-label="Pfad"><a href="#afo">AFO-Verzeichnis</a><span aria-hidden="true">›</span><span aria-current="page" class="mono">${esc(id)}</span></nav>
        <h1>Diese Anforderung kennen wir nicht</h1>
        <p class="lead">„${esc(id)}“ steht nicht im AFO-Verzeichnis dieser Lernwelt. Vielleicht ist die Nummer anders geschrieben, oder sie hat eine andere Endung wie -01.</p>
        ${near.length ? `<h2 class="afo-h2">Ähnliche Nummern</h2><ul class="afo-list">${near.map(x => `<li><a class="afo-row" href="#afo:${esc(x)}"><span class="afo-id">${esc(x)}</span><span class="afo-tt">${esc(TI.afos[x].t)}</span><span class="afo-rm">${esc(TI.afos[x].doc)}</span>${ic('chevron', 'afo-rc')}</a></li>`).join('')}</ul>` : ''}
        <form class="afo-find" role="search"><label class="fld">${ic('search')}<span class="sr">Im Verzeichnis suchen</span><input type="search" name="q" value="${esc(id)}" autocomplete="off" spellcheck="false"></label><button class="btn" type="submit">Im Verzeichnis suchen</button></form>
      </div>`;
      main.querySelector('.afo-find').addEventListener('submit', e => { e.preventDefault(); ST.q = e.target.q.value.trim(); ST.k = ST.d = ST.c = ST.p = ''; ST.y = 0; location.hash = '#afo'; });
      enhance(main);
      return;
    }
    const I = index(), locs = I.map[id] || [], steps = I.flow[id] || [];
    main.innerHTML = `<div class="wrap page afo-detail">
      <nav class="afo-crumb" aria-label="Pfad"><a href="#afo">AFO-Verzeichnis</a><span aria-hidden="true">›</span><span aria-current="page" class="mono">${esc(id)}</span></nav>
      ${window.QUELLEN ? QUELLEN.afoHinweis(id) : ''}
      ${afoCard(id, { h: 1, also: false })}
      <section class="afo-where"><h2 class="afo-h2">Fundorte</h2>
        <h3>In der Landkarte</h3>
        ${locs.length ? `<ul class="afo-places">${locs.map(l => { const e = E(l.k), p = partOf(e, l.p); return `<li><a href="${href(pathOf(l.k, l.p, id))}">${ic('cube')}<span><b>${esc(e.title)} › ${esc(p.n)}</b><small>Gruppe „${esc(l.g)}“</small></span>${ic('chevron')}</a></li>`; }).join('')}</ul>` : '<p class="afo-none">Kommt in keinem Baustein der Landkarte vor.</p>'}
        <h3>Im Ablauf-Simulator</h3>
        ${steps.length ? `<ul class="afo-places">${steps.map(x => { const st = flowStep(x.f, x.i); return st ? `<li><a href="#simulator:${esc(x.f)}/${x.i + 1}">${ic('play')}<span><b>${esc(st.title)}, Schritt ${x.i + 1}</b>${st.text ? `<small>${esc(st.text)}</small>` : ''}</span>${ic('chevron')}</a></li>` : ''; }).join('')}</ul>` : '<p class="afo-none">Kommt in keinem Ablauf des Simulators vor.</p>'}
        ${window.QUELLEN ? QUELLEN.afoInSteckbriefen(id) : ''}
      </section>
      <p class="afo-backl"><a class="btn small ghost" href="#afo">${ic('chevron-left')} Zum AFO-Verzeichnis</a></p>
    </div>`;
    enhance(main);
  }

  return { attach, afoCard, afoPage, checkCats, index };
})();
