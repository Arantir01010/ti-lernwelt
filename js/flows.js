/* Ablauf-Simulator: Übersicht (#simulator), ein Ablauf (#simulator:<id>, #simulator:<id>/<schritt>,
   #simulator:<id>/<fehlerfall>, #simulator:<id>/<fehlerfall>/<schritt>) und Einbettung in Module (FLOW('id')).
   FLOWS.page(main, arg, { enhance })  baut Übersicht oder Ablauf und gibt { destroy() } zurück
   FLOWS.embed(host, id)               baut den Simulator in ein Modul ein und gibt { destroy() } zurück
   Daten nur lesend: TI.flows (data/flows.js), TI.afos, TI.sources, TI.byId, TI3D.N, EBENEN.afoCard. */
window.FLOWS = (function () {
  'use strict';

  /* ---------- Helfer ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (window.ICON ? ICON(n, c) : '');
  const mq = q => !!(window.matchMedia && matchMedia(q).matches);
  const reduced = () => mq('(prefers-reduced-motion: reduce)');
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const natural = (a, b) => a.localeCompare(b, 'de', { numeric: true, sensitivity: 'base' });
  const WORDS = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
  const GROUPS = ['TI 2.0', 'E-Rezept', 'DiGA'];
  const AFO_RE = /\b(?:AF|A)_\d{5}(?:-\d{2})?\b|\bML-\d{6}\b/g;
  const SEV = { red: 'Bricht ab', orange: 'Geht anders weiter' };
  let SRC_IDS = null, UID = 0;
  const srcNo = id => (SRC_IDS || (SRC_IDS = Object.keys(TI.sources))).indexOf(id) + 1;
  // gleiches Markup wie enhance() in js/app.js, damit Quellen auch in nachgeladenen Teilen funktionieren
  const cite = ids => [...new Set(ids || [])].filter(id => TI.sources[id]).map(id => `<cite class="s" data-s="${esc(id)}"><a href="#quellen:${esc(id)}" data-src="${esc(id)}" aria-label="Quelle ${srcNo(id)}: ${esc(TI.sources[id].t)}">[${srcNo(id)}]</a></cite>`).join('');
  const nodeTitle = k => (window.TI3D && TI3D.N && TI3D.N[k] ? TI3D.N[k][2] : k);
  const hasNode = k => !!(window.TI3D && TI3D.N && TI3D.N[k]);
  // AFO-Nummern im Fließtext werden zu Knöpfen für die Vorschau
  // AFO-Nummern im Text werden zu Knöpfen; Klammer und Satzzeichen bleiben mit der Nummer in einer Zeile
  const AFO_RICH = new RegExp(`(\\(?)(${AFO_RE.source})(\\)?[.,;:]?)`, 'g');
  const rich = t => esc(t).replace(AFO_RICH, (all, a, m, z) => (TI.afos[m] ? `<span class="fl-nw">${a}<button type="button" class="fl-ref" data-afo="${m}" aria-haspopup="dialog">${m}</button>${z}</span>` : all));
  const typing = el => { const t = (el && el.tagName || '').toLowerCase(); return t === 'input' || t === 'textarea' || t === 'select' || (el && el.isContentEditable); };

  /* ---------- Daten ---------- */
  const all = () => Object.values(TI.flows || {}).sort((a, b) => ((GROUPS.indexOf(a.group) + 1 || 99) - (GROUPS.indexOf(b.group) + 1 || 99)) || ((a.order || 99) - (b.order || 99)));
  const laneOf = (f, id) => f.lanes.find(l => l.id === id) || { id, n: id, grp: 'sys' };
  const isApp = (f, id) => laneOf(f, id).grp === 'app';
  const isSelf = s => s.f === s.t;
  const isBetween = (f, s) => !isSelf(s) && !(isApp(f, s.f) && isApp(f, s.t));
  // app: in der App · svc: innerhalb eines Dienstes · box: zwischen Teilen eines Dienstes · x: zwischen Anwendungen
  function kind(f, s) {
    if (isApp(f, s.f) && isApp(f, s.t)) return 'app';
    if (isSelf(s)) return 'svc';
    const a = laneOf(f, s.f), b = laneOf(f, s.t);
    return a.box && a.box === b.box ? 'box' : 'x';
  }
  function kindLabel(f, s) {
    const k = kind(f, s);
    if (k === 'app') return f.appLabel || 'In der App';
    if (k === 'svc') return laneOf(f, s.f).inn || 'Im Dienst';
    if (k === 'box') return 'Im ' + laneOf(f, s.f).box;
    return 'Zwischen Anwendungen';
  }
  // Überschrift der Teilschritte: eigene Angabe, sonst die Spalte des Schritts, bei Nachrichten die App-Spalte, zwischen Diensten der Empfänger
  function innOf(f, s) {
    if (s.inn) return s.inn;
    const id = isSelf(s) || isApp(f, s.f) ? s.f : s.t, l = laneOf(f, id);
    return l.grp === 'app' ? (f.appLabel || 'In der App') : (l.inn || 'Im Dienst');
  }
  function afosOf(f) {
    const set = new Set();
    const scan = t => String(t || '').replace(AFO_RE, m => { set.add(m); return m; });
    const add = s => { (s.afo || []).forEach(a => set.add(a)); scan(s.d); scan(s.gut); (s.app || []).forEach(scan); };
    f.steps.forEach(add);
    (f.faults || []).forEach(x => { scan(x.d); (x.steps || []).forEach(add); });
    return [...set].filter(id => TI.afos[id]).sort(natural);
  }
  function sourcesOf(f) {
    const ids = [...(f.sources || [])];
    [...f.steps, ...(f.faults || []).flatMap(x => x.steps || [])].forEach(s => (s.src || []).forEach(id => ids.push(id)));
    return [...new Set(ids)].filter(id => TI.sources[id]);
  }
  // Spalten im Modus „Nur zwischen Anwendungen“: alle App-Spalten werden zu einer
  function lanesFor(f, btw) {
    if (!btw) return f.lanes;
    const app = f.lanes.filter(l => l.grp === 'app');
    return [{ id: '@app', n: f.appOne || 'App', sub: app.map(l => l.n).join(' und '), grp: 'app' }, ...f.lanes.filter(l => l.grp !== 'app')];
  }
  const mapLane = (f, id, btw) => (btw && isApp(f, id) ? '@app' : id);
  // Spur: normaler Ablauf oder Schritte 1 bis at und danach der Fehlerzweig; abs ist die Nummer im ganzen Ablauf
  function trackOf(f, faultId, btw) {
    const fault = faultId ? (f.faults || []).find(x => x.id === faultId) || null : null;
    let items = f.steps.map((s, i) => ({ s, fx: false, abs: i + 1 }));
    if (fault) items = items.slice(0, fault.at).concat((fault.steps || []).map((s, j) => ({ s, fx: true, abs: fault.at + j + 1 })));
    if (btw) {
      const keep = items.filter(it => isBetween(f, it.s));
      // bleibt vom Fehlerzweig nichts übrig, zeigt der Simulator ihn trotzdem
      items = fault && !keep.some(it => it.fx) ? keep.concat(items.filter(it => it.fx)) : keep;
    }
    items.forEach((it, n) => (it.no = n + 1));
    return { fault, items };
  }
  function boxes(L) {
    const out = [];
    L.forEach((l, j) => { if (!l.box) return; const b = out[out.length - 1]; if (b && b.n === l.box && b.hi === j - 1) b.hi = j; else out.push({ n: l.box, lo: j, hi: j }); });
    return out;
  }
  const stickyTop = () => {
    let y = 0; const top = document.querySelector('.top'), mb = document.querySelector('.mbar');
    if (top) y += top.offsetHeight;
    if (mb && mb.offsetParent !== null && getComputedStyle(mb).position === 'sticky') y += mb.offsetHeight;
    return y;
  };

  /* ---------- Vorschau einer AFO (eigenes Popover, unabhängig von #pop) ---------- */
  const P = { el: null, anchor: null, wired: false };
  function popEl() {
    if (P.el) return P.el;
    const el = document.createElement('div');
    el.className = 'fl-pop'; el.id = 'fl-pop'; el.setAttribute('role', 'dialog'); el.hidden = true;
    // Tab bleibt in der Vorschau, Escape oder Schließen führt zurück zum Knopf
    el.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const fs = [...el.querySelectorAll('a[href], button:not([disabled])')].filter(x => x.offsetParent !== null);
      if (!fs.length) return;
      const first = fs[0], last = fs[fs.length - 1], act = document.activeElement;
      if (e.shiftKey && (act === first || !fs.includes(act))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
    });
    P.el = el;
    if (!P.wired) {
      P.wired = true;
      document.addEventListener('click', e => { if (P.anchor && !P.el.contains(e.target) && !(e.target.closest && e.target.closest('[data-afo]'))) closeAfo(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && P.anchor) { e.preventDefault(); closeAfo(true); } });
      document.addEventListener('scroll', () => { if (P.anchor) requestAnimationFrame(placeAfo); }, true);
      window.addEventListener('resize', () => { if (P.anchor) placeAfo(); });
    }
    return el;
  }
  function fallbackCard(id) {
    const a = TI.afos[id];
    if (!a) return `<p>Die Anforderung <span class="mono">${esc(id)}</span> steht nicht im Verzeichnis.</p>`;
    return `<article class="afo-card"><p class="afo-top"><span class="afo-id">${esc(id)}</span></p><h3 class="afo-t" tabindex="-1">${esc(a.t)}</h3><p>${esc(a.doc || '')}${cite([a.src])}</p>${a.what ? `<p><b>Kurz erklärt, eigene Worte:</b> ${esc(a.what)}</p>` : ''}${a.check ? `<p><b>Prüfverfahren:</b> ${esc(a.check)}</p>` : ''}</article>`;
  }
  function openAfo(btn, id) {
    if (P.anchor === btn) { closeAfo(true); return; }
    closeAfo();
    const el = popEl();
    let card = '';
    try { card = window.EBENEN && EBENEN.afoCard ? EBENEN.afoCard(id, { h: 3, also: false }) : ''; } catch (e) { console.error(e); }
    el.innerHTML = `<button type="button" class="fl-pop-x" aria-label="Vorschau schließen">${ic('x')}</button>
      <div class="fl-pop-b">${card || fallbackCard(id)}</div>
      <p class="fl-pop-f"><a class="btn small sec" href="#afo:${esc(id)}">Im AFO-Verzeichnis öffnen${ic('chevron')}</a></p>`;
    const h = el.querySelector('.afo-t');
    if (h) { h.id = 'fl-pop-t'; el.setAttribute('aria-labelledby', 'fl-pop-t'); } else el.setAttribute('aria-label', 'Anforderung ' + id);
    el.querySelector('.fl-pop-x').onclick = () => closeAfo(true);
    document.body.appendChild(el);
    el.hidden = false; P.anchor = btn;
    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', 'fl-pop');
    placeAfo();
    (h || el.querySelector('.fl-pop-x')).focus({ preventScroll: true });
  }
  function placeAfo() {
    const el = P.el, a = P.anchor;
    if (!el || !a || el.hidden) return;
    if (!a.isConnected) { closeAfo(); return; }
    const sheet = innerWidth < 600;
    el.classList.toggle('is-sheet', sheet);
    if (sheet) { el.style.left = ''; el.style.top = ''; return; }
    const r = a.getBoundingClientRect(), top = stickyTop();
    if (r.bottom < top || r.top > innerHeight) { closeAfo(); return; }
    const pw = el.offsetWidth, ph = el.offsetHeight;
    const x = Math.min(innerWidth - pw - 12, Math.max(12, r.left));
    let y = r.bottom + 8;
    if (y + ph > innerHeight - 12) y = r.top - ph - 8;
    if (y < top + 8) y = Math.max(top + 8, Math.min(innerHeight - ph - 12, r.bottom + 8));
    el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
  }
  function closeAfo(refocus) {
    const el = P.el, a = P.anchor;
    if (!el || !a) return;
    const inside = el.contains(document.activeElement);
    el.hidden = true; el.remove(); P.anchor = null;
    a.removeAttribute('aria-expanded'); a.removeAttribute('aria-controls');
    if ((refocus || inside) && a.isConnected) a.focus({ preventScroll: true });
  }

  /* ---------- Bausteine der Oberfläche ---------- */
  const laneChip = (l, cls) => `<span class="fl-lc${l.grp === 'app' ? ' is-app' : ''}${cls ? ' ' + cls : ''}">${esc(l.n)}</span>`;
  const dot = sev => `<span class="fl-dot is-${sev}" aria-hidden="true"></span>`;

  // kleine Skizze der Spalten und der ersten Pfeile für die Karten der Übersicht
  function sketch(f) {
    const L = f.lanes, K = L.length, A = L.filter(l => l.grp === 'app').length, W = 240, H = 78, px = 6, cw = (W - 2 * px) / K;
    const rows = Math.min(f.steps.length, 9), y0 = 10, dy = (H - y0 - 6) / rows, cx = j => px + cw * (j + 0.5), at = id => L.findIndex(l => l.id === id);
    let s = `<svg class="fl-sk" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><rect class="fl-sk-band" x="${px}" y="2" width="${(cw * A).toFixed(1)}" height="${H - 4}" rx="7"/>`;
    for (let j = 0; j < K; j++) s += `<line class="fl-sk-life" x1="${cx(j).toFixed(1)}" x2="${cx(j).toFixed(1)}" y1="5" y2="${H - 4}"/>`;
    for (let k = 0; k < rows; k++) {
      const st = f.steps[k], a = at(st.f), b = at(st.t), y = (y0 + dy * k + 2).toFixed(1);
      if (a < 0 || b < 0) continue;
      if (a === b) { s += `<rect class="fl-sk-self" x="${(cx(a) - 3).toFixed(1)}" y="${(y - 3.5).toFixed(1)}" width="6" height="7" rx="2"/>`; continue; }
      const x1 = cx(a), x2 = cx(b), d = x2 > x1 ? 1 : -1, xe = x2 - d * 1.5;
      s += `<line class="fl-sk-arr${st.ans ? ' is-ans' : ''}" x1="${x1.toFixed(1)}" x2="${xe.toFixed(1)}" y1="${y}" y2="${y}"/><path class="fl-sk-head" d="M${(xe - d * 4).toFixed(1)} ${(y - 3).toFixed(1)}L${xe.toFixed(1)} ${y}L${(xe - d * 4).toFixed(1)} ${(+y + 3).toFixed(1)}"/>`;
    }
    return s + '</svg>';
  }

  /* ---------- Der Simulator selbst (Seite und Einbettung) ---------- */
  function player(host, f, o) {
    o = o || {};
    const hl = o.hl || 2, uid = 'fl' + (++UID);
    const st = { fault: null, btw: false, pos: 0, playing: false, layout: '' };
    let T = trackOf(f, null, false), rowsEls = [], pan = null, ctl = null, timer = 0, dead = false, ro = null, resizeT = 0;

    host.innerHTML = `<div class="fl" id="${uid}">
      <div class="fl-top">
        <button type="button" class="fl-sw" role="switch" aria-checked="false" data-act="btw"><span class="fl-sw-k" aria-hidden="true"></span><span>Nur zwischen Anwendungen</span></button>
        ${(f.faults || []).length ? `<button type="button" class="fl-go-wi" data-act="whatif">${ic('warn')}<span>Was wäre wenn …?</span></button>` : ''}
      </div>
      <p class="fl-hint" data-slot="hint" hidden></p>
      <div data-slot="stage"></div>
      ${whatIfHTML()}
      <p class="sr" aria-live="polite" data-slot="live"></p>
    </div>`;
    const root = host.firstElementChild, $ = s => root.querySelector(s);
    const stage = $('[data-slot=stage]'), live = $('[data-slot=live]'), hint = $('[data-slot=hint]');

    function whatIfHTML() {
      const F = f.faults || [];
      if (!F.length) return '';
      return `<section class="fl-wi" aria-labelledby="${uid}-wi">
        <h${hl} class="fl-wi-h" id="${uid}-wi" tabindex="-1">Was wäre wenn …?</h${hl}>
        <p class="fl-wi-p">Hier siehst du, was die Anwendungen tun müssen, wenn etwas schiefgeht. ${dot('red')}Rot heißt: Der Ablauf bricht ab. ${dot('orange')}Orange heißt: Er geht auf einem anderen Weg weiter.</p>
        <ul class="fl-wi-l">${F.map(x => `<li><button type="button" class="fl-wb is-${x.sev}" data-fault="${esc(x.id)}" aria-pressed="false">${dot(x.sev)}<span class="fl-wb-x"><b>${esc(x.n)}</b><small>${esc(SEV[x.sev] || '')} · biegt nach „${esc((f.steps[x.at - 1] || {}).m || '')}“ ab · ${plural((x.steps || []).length, 'Schritt', 'Schritte')}</small></span>${ic('chevron')}</button></li>`).join('')}</ul>
      </section>`;
    }

    /* ----- Aufbau je nach Breite ----- */
    function pickLayout() {
      const w = root.clientWidth || host.clientWidth || 0, K = lanesFor(f, st.btw).length;
      if (o.page && w >= 600 + K * 84) return 'wide';
      if (w >= 148 + K * 68) return 'lanes';
      return 'list';
    }
    function ctlHTML(where) {
      return `<div class="fl-ctl is-${where}">
        <span class="fl-prog" aria-hidden="true"><i data-slot="bar"></i></span>
        <div class="fl-ctl-r">
          <button type="button" class="fl-b is-i" data-act="restart" aria-label="Neustart" title="Neustart">${ic('refresh')}</button>
          <button type="button" class="fl-b is-prev" data-act="prev" aria-label="Zurück">${ic('chevron-left')}<span class="fl-bl">Zurück</span></button>
          <button type="button" class="fl-b is-play" data-act="play" aria-label="Abspielen">${ic('play')}<span class="fl-bl">Abspielen</span></button>
          <span class="fl-cnt" data-slot="cnt"></span>
          <button type="button" class="fl-b is-next" data-act="next"><span class="fl-bl">Weiter<span class="fl-bl-x"></span></span>${ic('chevron')}</button>
        </div>
        ${o.page && where === 'side' ? '<p class="fl-keys">Pfeiltasten: Schritt wechseln. Leertaste: Abspielen oder anhalten.</p>' : ''}
      </div>`;
    }
    function keyHTML(lay) {
      const app = `<li><i class="fl-k-app" aria-hidden="true"></i>${esc(st.btw ? f.appOne || f.appLabel : f.appLabel)}</li>`;
      if (lay === 'list') return `<ul class="fl-key">${app}<li><i class="fl-k-sys" aria-hidden="true"></i>andere Anwendung oder Dienst</li></ul>`;
      return `<ul class="fl-key">${app}<li><i class="fl-k-msg" aria-hidden="true"></i>Nachricht</li><li><i class="fl-k-ans" aria-hidden="true"></i>Antwort</li><li><i class="fl-k-self" aria-hidden="true"></i>Arbeit innerhalb einer Anwendung</li></ul>`;
    }
    function rowLabel(it) {
      const s = it.s, a = laneOf(f, s.f), b = laneOf(f, s.t);
      return `Schritt ${it.no}${it.fx ? ', Fehlerfall' : ''}: ${s.m}. ${isSelf(s) ? 'Innerhalb von ' + a.n : (s.ans ? 'Antwort von ' : 'Von ') + a.n + ' an ' + b.n}`;
    }
    function splitHTML(F) { return `<li class="fl-split is-${F.sev}" aria-hidden="true"><span>${ic('warn')}Was wäre wenn: ${esc(F.n)}</span></li>`; }
    function arrowHTML(s, L) {
      const a = L.findIndex(l => l.id === mapLane(f, s.f, st.btw)), b = L.findIndex(l => l.id === mapLane(f, s.t, st.btw));
      if (a < 0 || b < 0) return '';
      if (a === b) return `<span class="fl-ar is-self" style="grid-column:${3 + a}"><i class="fl-act"></i></span>`;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      return `<span class="fl-ar${b < a ? ' is-l' : ''}${s.ans ? ' is-ans' : ''}" style="grid-column:${3 + lo} / ${4 + hi};--n:${hi - lo + 1}">${s.pk ? `<span class="fl-pk">${esc(s.pk)}</span>` : ''}<i class="fl-ln"></i></span>`;
    }
    function diagHTML(L) {
      const K = L.length, A = L.filter(l => l.grp === 'app').length, bx = boxes(L), R = bx.length ? 3 : 2;
      let head = `<div class="fl-head" style="grid-template-rows:${R === 3 ? 'auto 22px auto' : 'auto auto'}" aria-hidden="true"><span class="fl-band" style="grid-column:3 / ${3 + A};grid-row:1 / -1"></span>`;
      if (!st.btw) head += `<span class="fl-hg is-app" style="grid-column:3 / ${3 + A};grid-row:1">${esc(f.appLabel)}</span>`;
      if (K > A) head += `<span class="fl-hg" style="grid-column:${3 + A} / ${3 + K};grid-row:1">Andere Anwendungen und Dienste</span>`;
      bx.forEach(b => (head += `<span class="fl-hb" style="grid-column:${3 + b.lo} / ${4 + b.hi};grid-row:2 / -1">${esc(b.n)}</span>`));
      head += `<span class="fl-ht" style="grid-row:${R}">Schritt</span>`;
      L.forEach((l, j) => (head += `<span class="fl-hl${l.grp === 'app' ? ' is-app' : ''}" style="grid-column:${3 + j};grid-row:${R}"><b>${esc(l.n)}</b>${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</span>`));
      head += '</div>';
      let bg = `<div class="fl-bg" aria-hidden="true"><span class="fl-band" style="grid-column:3 / ${3 + A}"></span>`;
      bx.forEach(b => (bg += `<span class="fl-box" style="grid-column:${3 + b.lo} / ${4 + b.hi}"></span>`));
      L.forEach((l, j) => (bg += `<span class="fl-life" style="grid-column:${3 + j}"></span>`));
      bg += '</div>';
      let rows = '';
      T.items.forEach((it, i) => {
        if (it.fx && (i === 0 || !T.items[i - 1].fx)) rows += splitHTML(T.fault);
        rows += `<li class="fl-r is-${kind(f, it.s)}${it.fx ? ' is-fx is-' + T.fault.sev : ''}" data-i="${i}"><button type="button" class="fl-rb" data-go="${i}" aria-label="${esc(rowLabel(it))}"><span class="fl-no">${it.no}</span><span class="fl-rt">${esc(it.s.m)}</span>${arrowHTML(it.s, L)}</button></li>`;
      });
      return `<div class="fl-diag" style="--k:${K}">${head}<div class="fl-body">${bg}<ol class="fl-rows">${rows}</ol></div></div>`;
    }
    function listHTML() {
      let h = '';
      T.items.forEach((it, i) => {
        const s = it.s, a = laneOf(f, s.f), b = laneOf(f, s.t);
        const A = st.btw && a.grp === 'app' ? { n: f.appOne, grp: 'app' } : a, B = st.btw && b.grp === 'app' ? { n: f.appOne, grp: 'app' } : b;
        if (it.fx && (i === 0 || !T.items[i - 1].fx)) h += splitHTML(T.fault);
        const route = isSelf(s) || (st.btw && a.grp === 'app' && b.grp === 'app')
          ? `${laneChip(A)}<span class="fl-tin">innerhalb</span>`
          : `${laneChip(A)}<span class="fl-tar${s.ans ? ' is-ans' : ''}" aria-hidden="true"><i class="fl-tln"></i></span>${laneChip(B)}${s.ans ? '<span class="fl-tin">Antwort</span>' : ''}`;
        h += `<li class="fl-ti is-${kind(f, s)}${it.fx ? ' is-fx is-' + T.fault.sev : ''}" data-i="${i}"><button type="button" class="fl-tb" data-go="${i}" aria-label="${esc(rowLabel(it))}"><span class="fl-no">${it.no}</span><span class="fl-tx"><span class="fl-tt">${esc(s.m)}</span><span class="fl-tr">${route}</span></span></button></li>`;
      });
      return `<ol class="fl-tl">${h}</ol>`;
    }
    function build() {
      closeAfo();
      const L = lanesFor(f, st.btw), lay = st.layout;
      root.classList.toggle('is-btw', st.btw);
      root.dataset.layout = lay;
      if (lay === 'wide') stage.innerHTML = `<div class="fl-stage is-wide"><div class="fl-l">${keyHTML(lay)}${diagHTML(L)}</div><aside class="fl-side" aria-label="Schritt im Detail">${ctlHTML('side')}<div class="fl-pan" data-slot="pan"></div></aside></div>`;
      else stage.innerHTML = `<div class="fl-stage is-${lay}">${keyHTML(lay)}${lay === 'lanes' ? diagHTML(L) : listHTML()}${ctlHTML('bar')}</div>`;
      rowsEls = [...stage.querySelectorAll('[data-i]')];
      ctl = stage.querySelector('.fl-ctl');
      pan = stage.querySelector('[data-slot=pan]');
      if (!pan) { pan = document.createElement('div'); pan.className = 'fl-pan is-card'; }
      root.style.setProperty('--fl-top', stickyTop() + 'px');
      paintTop();
    }
    function paintTop() {
      const sw = $('[data-act=btw]');
      sw.setAttribute('aria-checked', String(st.btw));
      const apps = f.lanes.filter(l => l.grp === 'app').map(l => l.n);
      hint.hidden = !st.btw;
      hint.innerHTML = st.btw ? `${ic('info')}<span>Du siehst nur die Nachrichten zwischen Anwendungen. ${esc(apps.join(' und '))} stehen zusammen in der Spalte „${esc(f.appOne || 'App')}“. Schritte innerhalb einer Anwendung sind ausgeblendet.</span>` : '';
      root.querySelectorAll('[data-fault]').forEach(b => b.closest('.fl-wi') && b.setAttribute('aria-pressed', String(b.dataset.fault === st.fault)));
    }

    /* ----- Inhalt des aktiven Schritts ----- */
    function faultsAt(i) {
      // Fehlerfälle, die nach diesem Schritt abbiegen (im Modus „Nur zwischen Anwendungen“: nach dem letzten sichtbaren Schritt davor)
      if (T.fault) return [];
      const it = T.items[i], nx = T.items[i + 1], lo = it.abs, hi = nx ? nx.abs : Infinity;
      return (f.faults || []).filter(x => x.at >= lo && x.at < hi);
    }
    function faultButtons(list) { return `<ul class="fl-wi-l is-in">${list.map(x => `<li><button type="button" class="fl-wb is-${x.sev}" data-fault="${esc(x.id)}">${dot(x.sev)}<span class="fl-wb-x"><b>${esc(x.n)}</b><small>${esc(SEV[x.sev] || '')}</small></span>${ic('chevron')}</button></li>`).join('')}</ul>`; }
    function panelHTML(i) {
      const it = T.items[i], s = it.s, F = T.fault, k = kind(f, s), a = laneOf(f, s.f), b = laneOf(f, s.t), n = T.items.length, ph = hl;
      let h = '';
      if (F) h += `<div class="fl-fb is-${F.sev}"><p class="fl-fb-k">${dot(F.sev)}Was wäre wenn …? · ${esc(SEV[F.sev] || '')}</p><p class="fl-fb-t">${esc(F.n)}</p><p class="fl-fb-d">${rich(F.d)}</p><p class="fl-fb-m">${it.fx ? 'Dieser Schritt gehört zum Fehlerfall.' : `Bis „${esc((f.steps[F.at - 1] || {}).m || '')}“ läuft alles wie gewohnt, danach biegt der Ablauf ab.`}</p><button type="button" class="fl-fb-b" data-act="normal">${ic('arrow-left')}Zurück zum normalen Ablauf</button></div>`;
      h += `<p class="fl-pk-k"><span class="fl-kind is-${k}">${esc(kindLabel(f, s))}</span>${it.fx ? `<span class="fl-kind is-fx is-${F.sev}">Fehlerfall</span>` : ''}${s.draft ? '<span class="fl-draft" title="Aus dem Entwurf gemILF_ZETA_API 2.0.0-draft-1">Entwurf</span>' : ''}</p>`;
      h += `<h${ph} class="fl-pt" tabindex="-1">${esc(s.m)}</h${ph}>`;
      h += isSelf(s) ? `<p class="fl-route">${laneChip(a)}<span class="fl-route-t">arbeitet für sich, ohne Nachricht nach außen</span></p>`
        : `<p class="fl-route">${laneChip(a)}${ic('arrow-right', 'fl-route-i')}<span class="sr"> an </span>${laneChip(b)}${s.ans ? '<span class="fl-route-t">Antwort</span>' : ''}</p>`;
      h += `<div class="fl-sec"><p class="fl-sh">Was passiert? <span class="fl-own">Kurz erklärt, eigene Worte</span></p><p class="fl-d">${rich(s.d)}</p></div>`;
      if (s.app && s.app.length) h += `<div class="fl-sec fl-in"><p class="fl-sh">${esc(innOf(f, s))}</p><ol class="fl-sub">${s.app.map(x => `<li>${rich(x)}</li>`).join('')}</ol></div>`;
      if (s.msg) h += `<div class="fl-sec fl-msg"><p class="fl-sh">Nachricht <span class="fl-own">Lernbeispiel, Werte erfunden</span></p><pre class="fl-pre"><code>${esc(s.msg)}</code></pre>${s.draft ? '<p class="fl-dn">Endpunkt und Felder stammen aus dem Entwurf gemILF_ZETA_API 2.0.0-draft-1 und können sich noch ändern.</p>' : ''}</div>`;
      else if (s.draft) h += '<p class="fl-dn">Dieser Schritt stammt aus dem Entwurf gemILF_ZETA_API 2.0.0-draft-1 und kann sich noch ändern.</p>';
      const afos = (s.afo || []).filter(id => TI.afos[id]);
      if (afos.length) h += `<div class="fl-sec"><p class="fl-sh">AFOs zu diesem Schritt <span class="fl-own">${afos.length}</span></p><ul class="fl-afos">${afos.map(id => `<li><button type="button" class="fl-afo" data-afo="${id}" aria-haspopup="dialog"><span class="fl-afo-id">${id}</span><span class="fl-afo-t">${esc(TI.afos[id].t)}</span></button></li>`).join('')}</ul></div>`;
      if (s.gut) h += `<aside class="box gut fl-gut"><div class="box-l">${ic('magnifier')}<span>Prüfblick</span></div><p>${rich(s.gut)}</p></aside>`;
      if (s.src && s.src.length) h += `<p class="fl-src">Belegt in ${cite(s.src)}</p>`;
      const here = faultsAt(i);
      if (i === n - 1) {
        h += F ? `<div class="fl-end"><p><b>Ende des Fehlerfalls.</b> Im normalen Ablauf geht es an dieser Stelle anders weiter.</p><button type="button" class="btn small" data-act="normal">${ic('arrow-left')}Zurück zum normalen Ablauf</button></div>`
          : `<div class="fl-end"><p><b>Ende des Ablaufs.</b> ${(f.faults || []).length ? 'Probier jetzt aus, was passiert, wenn etwas schiefgeht.' : ''}</p>${(f.faults || []).length ? faultButtons(f.faults) : ''}<button type="button" class="btn small ghost" data-act="restart">${ic('refresh')}Von vorn</button></div>`;
      } else if (here.length) h += `<div class="fl-here"><p class="fl-sh">${ic('warn')}Was wäre wenn …?</p><p class="fl-here-p">Nach diesem Schritt kann der Ablauf auch anders weitergehen:</p>${faultButtons(here)}</div>`;
      return h;
    }
    function urlFor(it) { return '#simulator:' + f.id + (T.fault ? '/' + T.fault.id : '') + '/' + it.abs; }

    /* ----- Schritt anzeigen ----- */
    function show(i, opt) {
      opt = opt || {};
      const n = T.items.length;
      if (!n) return;
      i = Math.max(0, Math.min(n - 1, i | 0));
      const focusIn = pan && pan.contains(document.activeElement);
      closeAfo();
      st.pos = i;
      const it = T.items[i];
      rowsEls.forEach((el, k) => {
        el.classList.toggle('is-on', k === i); el.classList.toggle('is-done', k < i);
        const b = el.firstElementChild;
        if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      stage.querySelectorAll('.fl-pkt').forEach(x => x.remove());
      const row = rowsEls[i];
      const ln = row && row.querySelector('.fl-ln, .fl-tln');
      if (ln) ln.insertAdjacentHTML('beforeend', `<b class="fl-pkt" aria-hidden="true">${ic('mail')}</b>`);
      pan.innerHTML = panelHTML(i);
      if (st.layout !== 'wide' && row) row.appendChild(pan);
      else { const sd = pan.parentElement; if (sd) sd.scrollTop = 0; }
      paintCtl();
      if (opt.url !== false && o.onStep) o.onStep(urlFor(it));
      live.textContent = `Schritt ${it.no} von ${n}${it.fx ? ', Fehlerfall' : ''}: ${it.s.m}`;
      if (opt.reveal) reveal(row);
      if (opt.focus || focusIn) { const t = pan.querySelector('.fl-pt'); if (t) t.focus({ preventScroll: true }); }
    }
    function paintCtl() {
      if (!ctl) return;
      const n = T.items.length, i = st.pos, last = i >= n - 1;
      const q = s => ctl.querySelector(s);
      q('[data-act=prev]').disabled = i <= 0;
      const nx = q('[data-act=next]');
      nx.disabled = last && !T.fault;
      const back = !!(last && T.fault);
      nx.querySelector('.fl-bl-x').textContent = back ? ' im normalen Ablauf' : '';
      if (back) nx.setAttribute('aria-label', 'Weiter im normalen Ablauf'); else nx.removeAttribute('aria-label');
      const pl = q('[data-act=play]');
      pl.innerHTML = st.playing ? `${ic('pause')}<span class="fl-bl">Pause</span>` : `${ic('play')}<span class="fl-bl">Abspielen</span>`;
      pl.setAttribute('aria-label', st.playing ? 'Pause' : 'Abspielen');
      pl.classList.toggle('is-on', st.playing);
      q('[data-slot=cnt]').innerHTML = `${T.fault ? `<span class="fl-cnt-f is-${T.fault.sev}"><span>Fehlerfall</span></span>` : ''}<span><span class="fl-cnt-l">Schritt </span>${T.items[i].no} von ${n}</span>`;
      const bar = q('[data-slot=bar]');
      bar.style.width = (100 * (i + 1) / n).toFixed(2) + '%';
      bar.className = T.fault ? 'is-' + T.fault.sev : '';
      fitCtl();
    }
    /* Leiste unten: Beschriftungen nur zeigen, wenn alles in eine Zeile passt */
    function fitCtl() {
      if (!ctl || dead) return;
      root.classList.remove('is-tight');
      if (st.layout === 'wide') return;
      const r = ctl.querySelector('.fl-ctl-r');
      if (r.scrollWidth > r.clientWidth + 1) root.classList.add('is-tight');
    }
    function reveal(el) {
      if (!el || dead) return;
      const top = stickyTop() + (st.layout === 'list' ? 0 : (($('.fl-head') || {}).offsetHeight || 0)) + 8;
      const bar = st.layout === 'wide' || !ctl ? 0 : ctl.offsetHeight;
      const target = st.layout === 'wide' ? el.firstElementChild : el;
      const r = target.getBoundingClientRect(), bottom = innerHeight - bar - 8;
      // breit: auch der Anfang der Spalte rechts (Steuerung, Fehlerfall-Hinweis) muss oben im Bild stehen
      const sd = st.layout === 'wide' && stage.querySelector('.fl-side'), sr = sd && sd.getBoundingClientRect();
      const sideOk = !sr || (sr.top >= stickyTop() - 1 && sr.top <= innerHeight * 0.55);
      if (r.top >= top && r.bottom <= bottom && sideOk) return;
      let y;
      if (st.layout === 'wide') {
        // Zeile ins obere Drittel, aber das Ende des Diagramms bleibt unten im Bild, damit der Schritt rechts ganz sichtbar ist
        const sb = stage.getBoundingClientRect();
        y = scrollY + r.top - top - Math.max(0, (bottom - top - r.height) * 0.3);
        const maxY = scrollY + sb.bottom - innerHeight + 24;
        if (y > maxY) y = Math.max(maxY, scrollY + r.bottom - bottom);
      } else {
        y = scrollY + r.top - top;
        if (r.top >= top && r.height <= bottom - top) y = scrollY + r.bottom - bottom;
      }
      window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: reduced() ? 'auto' : 'smooth' });
    }

    /* ----- Steuerung ----- */
    const dwell = it => Math.max(4200, Math.min(9500, 2400 + String(it.s.d || '').length * 20));
    function tick() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (dead || !st.playing) return;
        if (st.pos < T.items.length - 1) { show(st.pos + 1, { reveal: true }); tick(); } else stop();
      }, dwell(T.items[st.pos]));
    }
    function play() { if (st.pos >= T.items.length - 1) show(0, { reveal: true }); st.playing = true; paintCtl(); tick(); }
    function stop() { if (!st.playing) return; st.playing = false; clearTimeout(timer); paintCtl(); }
    const toggle = () => (st.playing ? stop() : play());
    function next() {
      if (st.pos < T.items.length - 1) show(st.pos + 1, { reveal: true });
      else if (T.fault) setFault(null);
    }
    function nearest(abs) { const k = T.items.findIndex(x => x.abs >= abs); return k < 0 ? T.items.length - 1 : k; }
    function setFault(id, pos) {
      stop();
      const was = T.fault;
      st.fault = id && (f.faults || []).some(x => x.id === id) ? id : null;
      T = trackOf(f, st.fault, st.btw);
      let p = 0;
      if (pos != null) p = pos;
      else if (st.fault) { p = T.items.findIndex(x => x.fx); if (p < 0) p = 0; }
      else if (was) p = nearest(Math.min(was.at + 1, f.steps.length));
      if (st.layout !== pickLayout()) st.layout = pickLayout();
      build();
      show(p, { reveal: true, focus: pos == null });
    }
    function setBtw(on) {
      stop();
      const cur = T.items[st.pos];
      st.btw = !!on;
      T = trackOf(f, st.fault, st.btw);
      st.layout = pickLayout();
      build();
      show(cur ? nearest(cur.abs) : 0, { reveal: true });
    }
    function goWhatIf() {
      const h = root.querySelector('.fl-wi-h');
      if (!h) return;
      const y = scrollY + h.getBoundingClientRect().top - stickyTop() - 16;
      window.scrollTo({ top: Math.max(0, y), behavior: reduced() ? 'auto' : 'smooth' });
      h.focus({ preventScroll: true });
    }

    root.addEventListener('click', e => {
      const t = e.target.closest('[data-act],[data-go],[data-fault],[data-afo]');
      if (!t || !root.contains(t)) return;
      if (t.dataset.afo) { stop(); openAfo(t, t.dataset.afo); return; }
      if (t.dataset.go != null) { stop(); show(+t.dataset.go, { reveal: true }); return; }
      if (t.dataset.fault) { setFault(t.dataset.fault === st.fault ? null : t.dataset.fault); return; }
      switch (t.dataset.act) {
        case 'prev': stop(); show(st.pos - 1, { reveal: true }); break;
        case 'next': stop(); next(); break;
        case 'play': toggle(); break;
        case 'restart': stop(); show(0, { reveal: true }); break;
        case 'btw': setBtw(!st.btw); break;
        case 'normal': setFault(null); break;
        case 'whatif': goWhatIf(); break;
      }
    });
    function onKey(e) {
      if (dead || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (typing(t) || document.querySelector('dialog[open]')) return;
      if (P.el && P.el.contains(t)) return;
      if (!o.page && !root.contains(t)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); show(st.pos - 1, { reveal: true }); }
      else if (e.key === ' ' || e.key === 'Spacebar') {
        if (t.closest && t.closest('button, a, summary, [role=button], [role=switch], [tabindex]:not([tabindex="-1"])')) return;
        e.preventDefault(); toggle();
      }
    }
    const keyHost = o.page ? document : root;
    keyHost.addEventListener('keydown', onKey);
    const onVis = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onVis);
    const relayout = () => {
      if (dead) return;
      root.style.setProperty('--fl-top', stickyTop() + 'px');
      const lay = pickLayout();
      if (lay !== st.layout) { st.layout = lay; build(); show(st.pos, { url: false }); }
      else fitCtl();
    };
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { clearTimeout(resizeT); resizeT = setTimeout(relayout, 60); }); ro.observe(root); }
    else window.addEventListener('resize', relayout);

    /* ----- Start ----- */
    const init = o.init || {};
    if (init.fault && (f.faults || []).some(x => x.id === init.fault)) { st.fault = init.fault; T = trackOf(f, st.fault, false); }
    let p0 = 0;
    if (init.step) p0 = Math.max(0, Math.min(T.items.length - 1, init.step - 1));
    else if (st.fault) p0 = Math.max(0, T.items.findIndex(x => x.fx));
    st.layout = pickLayout();
    build();
    show(p0, { url: false });
    if (p0 > 0 || st.fault) setTimeout(() => { if (!dead) reveal(rowsEls[st.pos]); }, 120);

    return {
      root,
      destroy() {
        dead = true; clearTimeout(timer); clearTimeout(resizeT); closeAfo();
        keyHost.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onVis);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', relayout);
      }
    };
  }

  /* ---------- Seiten ---------- */
  function card(f) {
    const nodes = (f.nodes || []).filter(hasNode), nf = (f.faults || []).length;
    return `<li class="fl-card">
      ${sketch(f)}
      <h3 class="fl-card-t"><a href="#simulator:${esc(f.id)}">${esc(f.title)}</a></h3>
      <p class="fl-card-s">${esc(f.short)}</p>
      <p class="fl-card-m">${plural(f.steps.length, 'Schritt', 'Schritte')} · ${plural(afosOf(f).length, 'AFO', 'AFOs')} · ${plural(nf, 'Fehlerfall', 'Fehlerfälle')}</p>
      ${nodes.length ? `<p class="fl-card-tags"><span class="fl-card-tl">Auf der Landkarte:</span>${nodes.map(k => `<a class="chip" href="#karte:${esc(k)}">${esc(nodeTitle(k))}</a>`).join('')}</p>` : ''}
    </li>`;
  }
  function overview(main, enhance) {
    const F = all(), groups = [...GROUPS, ...new Set(F.map(f => f.group).filter(g => !GROUPS.includes(g)))];
    const count = F.length <= 12 ? (WORDS[F.length] === 'ein' ? 'Ein Ablauf zeigt' : WORDS[F.length].charAt(0).toUpperCase() + WORDS[F.length].slice(1) + ' Abläufe zeigen') : F.length + ' Abläufe zeigen';
    main.innerHTML = `<div class="wrap wide page fl-ov">
      <header class="page-h">
        <p class="eyebrow">Ablauf-Simulator</p>
        <h1>Abläufe Schritt für Schritt</h1>
        <p class="lead">Was passiert in einer App, und welche Nachrichten laufen zwischen den Anwendungen? ${count} es Schritt für Schritt, jeweils mit den Anforderungen (AFOs) der gematik.</p>
      </header>
      <details class="fl-sit fl-howd"${innerWidth >= 768 ? ' open' : ''}>
      <summary><span>So funktioniert der Simulator</span>${ic('chevron-down', 'fl-sit-i')}</summary>
      <ul class="fl-how">
        <li>${ic('play')}<div><b>Schritt für Schritt</b><p>Mit „Weiter“ und „Zurück“ oder den Pfeiltasten gehst du durch den Ablauf. „Abspielen“ läuft von allein.</p></div></li>
        <li>${ic('layers')}<div><b>In der App und dazwischen</b><p>Grau hinterlegt ist alles, was in der App oder im Primärsystem passiert. „Nur zwischen Anwendungen“ blendet diese Innensicht aus.</p></div></li>
        <li>${ic('warn')}<div><b>Was wäre wenn …?</b><p>Jeder Ablauf hat Fehlerfälle. Sie zeigen, was die Anwendungen tun müssen, wenn etwas schiefgeht.</p></div></li>
        <li>${ic('check')}<div><b>Mit den AFOs</b><p>Zu den Schritten stehen die passenden Anforderungen der gematik. Ein Klick zeigt Titel und Dokument, meist auch das Prüfverfahren.</p></div></li>
      </ul>
      </details>
      <div class="fl-groups">${groups.map(g => { const list = F.filter(f => f.group === g), gid = 'fl-g-' + g.replace(/\W+/g, ''); return list.length ? `<section class="fl-grp n${Math.min(3, list.length)}" aria-labelledby="${esc(gid)}"><h2 id="${esc(gid)}">${esc(g)}</h2><ul class="fl-cards">${list.map(card).join('')}</ul></section>` : ''; }).join('')}</div>
      <p class="src fl-ov-n">Vereinfachte Lerndarstellung: Die Abläufe zeigen die wichtigen Schritte, nicht jede einzelne Nachricht. Beispielnachrichten sind gekürzt, alle Werte darin sind erfunden. Verbindlich sind die Spezifikationen der gematik in der jeweils genannten Version.</p>
    </div>`;
    if (enhance) enhance(main);
    return { destroy() {} };
  }
  function moreHTML(f) {
    const mods = [...new Set([f.module, ...(f.modules || [])])].filter(id => id && TI.byId[id]);
    const nodes = (f.nodes || []).filter(hasNode), afos = afosOf(f), srcs = sourcesOf(f);
    const others = all().filter(x => x.id !== f.id);
    const link = (h, t, sub) => `<li><a href="${h}"><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${ic('chevron')}</a></li>`;
    return `<section class="fl-more" aria-labelledby="fl-more-h">
      <h2 class="fl-more-h" id="fl-more-h">Weiterlernen</h2>
      <div class="fl-more-g">
        ${mods.length ? `<div class="fl-more-c"><h3>${ic('book')}Im Lernpfad</h3><ul class="fl-links">${mods.map(id => link('#m/' + id, TI.byId[id].title, id === f.module ? 'Modul zu diesem Ablauf' : '')).join('')}</ul></div>` : ''}
        ${nodes.length ? `<div class="fl-more-c"><h3>${ic('cube')}Auf der Landkarte</h3><ul class="fl-links">${nodes.map(k => link('#karte:' + k, nodeTitle(k), '')).join('')}</ul></div>` : ''}
        ${others.length ? `<div class="fl-more-c"><h3>${ic('play')}Weitere Abläufe</h3><ul class="fl-links">${others.map(x => link('#simulator:' + x.id, x.title, x.group)).join('')}</ul></div>` : ''}
      </div>
      ${afos.length ? `<details class="fl-all"><summary><span>Alle AFOs dieses Ablaufs</span><span class="fl-all-n">${afos.length}</span>${ic('chevron-down', 'fl-all-i')}</summary><ul class="fl-all-l">${afos.map(id => `<li><a href="#afo:${id}"><span class="fl-all-id">${id}</span><span>${esc(TI.afos[id].t)}</span></a></li>`).join('')}</ul></details>` : ''}
      <h2 class="fl-more-h">Quellen</h2>
      <ul class="fl-srcs">${srcs.map(id => { const s = TI.sources[id]; return `<li><span><b>${esc(s.t)}</b>${s.v ? `<small>${esc(s.p ? s.p + ' · ' : '')}${esc(s.v)}</small>` : ''}</span>${cite([id])}</li>`; }).join('')}</ul>
      <p class="src">Vereinfachte Lerndarstellung. Beispielnachrichten sind gekürzt und alle Werte darin erfunden. Verbindlich sind die Spezifikationen der gematik in der genannten Version.</p>
    </section>`;
  }
  function flowPage(main, f, init, enhance) {
    const nf = (f.faults || []).length;
    main.innerHTML = `<div class="wrap wide page fl-page">
      <p class="fl-crumb"><a class="crumb" href="#simulator">${ic('chevron-left')}Alle Abläufe</a></p>
      <header class="fl-ph">
        <p class="eyebrow">Ablauf-Simulator · ${esc(f.group)}</p>
        <h1>${esc(f.title)}</h1>
        <p class="lead">${esc(f.short)}</p>
        <p class="fl-meta">${plural(f.steps.length, 'Schritt', 'Schritte')} · ${plural(afosOf(f).length, 'AFO', 'AFOs')} · ${plural(nf, 'Fehlerfall', 'Fehlerfälle')}</p>
        <details class="fl-sit"${innerWidth >= 768 ? ' open' : ''}>
          <summary><span>Ausgangslage${f.note ? ' und Hinweis' : ''}</span>${ic('chevron-down', 'fl-sit-i')}</summary>
          <div class="fl-sit-b${f.note ? ' has-note' : ''}">
            <p class="fl-intro">${esc(f.intro)}</p>
            ${f.note ? `<p class="fl-note">${ic('info')}<span>${esc(f.note)}</span></p>` : ''}
          </div>
        </details>
      </header>
      <div class="fl-host"></div>
      ${moreHTML(f)}
    </div>`;
    const inst = player(main.querySelector('.fl-host'), f, {
      page: true, hl: 2, init,
      onStep: h => { try { history.replaceState(history.state, '', h); } catch (_) {} }
    });
    if (enhance) enhance(main);
    Promise.resolve().then(() => { if (main.contains(inst.root)) document.title = f.title + ' – Ablauf-Simulator – TI-Lernwelt'; });
    return inst;
  }
  function notFound(main, id) {
    main.innerHTML = `<div class="wrap page fl-page"><p class="fl-crumb"><a class="crumb" href="#simulator">${ic('chevron-left')}Alle Abläufe</a></p><h1 class="fl-nf">Diesen Ablauf gibt es nicht</h1><p>Der Ablauf „${esc(id)}“ steht nicht im Simulator. In der Übersicht findest du alle Abläufe.</p><p><a class="btn" href="#simulator">Zur Übersicht</a></p></div>`;
    return { destroy() {} };
  }
  // arg: '' | 'id' | 'id/5' | 'id/fehlerfall' | 'id/fehlerfall/5'
  function parse(arg) {
    const parts = String(arg || '').split('/').filter(Boolean), id = parts.shift() || '';
    const init = {};
    if (parts.length && !/^\d+$/.test(parts[0])) init.fault = parts.shift();
    if (parts.length && /^\d+$/.test(parts[0])) init.step = +parts[0];
    return { id, init };
  }

  return {
    page(main, arg, ctx) {
      const enhance = ctx && ctx.enhance;
      const { id, init } = parse(arg);
      if (!id) return overview(main, enhance);
      const f = TI.flows && TI.flows[id];
      if (!f) return notFound(main, id);
      return flowPage(main, f, init, enhance);
    },
    embed(host, id) {
      const f = TI.flows && TI.flows[id];
      if (!f) { host.innerHTML = `<p class="src">Der Ablauf „${esc(id)}“ fehlt im Simulator.</p>`; return { destroy() {} }; }
      host.innerHTML = `<section class="fl-emb" aria-label="Ablauf-Simulator: ${esc(f.title)}">
        <div class="fl-emb-h">
          <div><p class="fl-emb-k">${ic('play')}Ablauf-Simulator</p><h3 class="fl-emb-t">${esc(f.title)}</h3></div>
          <a class="btn small sec fl-emb-o" href="#simulator:${esc(f.id)}">Groß öffnen${ic('chevron')}</a>
        </div>
        <p class="fl-emb-s">${esc(f.short)}</p>
        ${f.note ? `<p class="fl-emb-n">${ic('info')}<span>${esc(f.note)}</span></p>` : ''}
        <div class="fl-host"></div>
      </section>`;
      return player(host.querySelector('.fl-host'), f, { page: false, hl: 4 });
    },
    // für Tests und andere Ansichten
    afosOf, trackOf
  };
})();
