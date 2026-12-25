/* App: Routing, Ansichten, Fortschritt, Quiz, Suche, Popover */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = (n, c) => ICON(n, c);
  const main = $('#main');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('tiw-' + k)); return v == null ? d : v; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('tiw-' + k, JSON.stringify(v)); } catch (_) {} }
  };
  let DONE = new Set(store.get('done', [])), SCORE = store.get('score', {});
  const saveDone = () => store.set('done', [...DONE]);
  const ORD = TI.ordered();
  const SRC_IDS = Object.keys(TI.sources);
  const srcNo = id => SRC_IDS.indexOf(id) + 1;
  // Alte Emoji-Icons werden nie angezeigt, sondern auf Linien-Icons abgebildet (unbekannt: 'doc').
  const LEGACY = { '🧭': 'compass', '🗺': 'map', '🏛': 'building', '📚': 'book', '🔐': 'lock', '🔒': 'lock', '🛣': 'road', '🛡': 'shield', '📍': 'pin', '☁': 'cloud', '💳': 'card', '🪪': 'person', '🔌': 'plug', '🗂': 'folder', '📁': 'folder', '💊': 'pill', '✉': 'mail', '📧': 'mail', '💬': 'chat', '🧩': 'grid', '✅': 'check', '🔎': 'magnifier', '🔍': 'magnifier', '📱': 'phone', '🚀': 'rocket', '🧰': 'wrench', '🔧': 'wrench', '🏁': 'flag', '🔑': 'key', '📜': 'seal', '📄': 'doc', '📋': 'list', '🖥': 'server', '📅': 'calendar' };
  const iconOf = m => { if (!m) return 'doc'; if (ICON.has(m.icon)) return m.icon; return LEGACY[String(m.icon || '').replace(/[\uFE0F\u200D]/g, '')] || 'doc'; };
  const stageOf = n => TI.stages.find(s => s.n === n);
  const modsOf = n => ORD.filter(m => m.stage === n);
  const doneOf = list => list.filter(m => DONE.has(m.id)).length;
  const pct = () => (ORD.length ? Math.round(100 * doneOf(ORD) / ORD.length) : 0);
  const nextUp = () => ORD.find(m => !DONE.has(m.id)) || ORD[0];
  const minutesOf = list => list.reduce((n, m) => n + (m.minutes || 0), 0);
  const fmtMin = n => (n >= 60 ? `${Math.floor(n / 60)} Std.${n % 60 ? ' ' + (n % 60) + ' Min.' : ''}` : `${n} Min.`);
  const fmtHours = n => String(Math.round(n / 30) / 2).replace('.', ',') + ' Std.';
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const TITLES = { pfad: 'Lernpfad', karte: 'Landkarte', simulator: 'Ablauf-Simulator', pruefstand: 'AFO-Prüfstand', afo: 'AFO-Verzeichnis', roadmap: 'Roadmap', glossar: 'Glossar', quellen: 'Quellen', sprecher: 'Sprechertexte' };
  /* Seitentitel im Format „Teil – TI-Lernwelt“. Der Router setzt den Titel der Ansicht, bevor er sie aufbaut.
     Ansichten mit Unterseiten (Landkarte, AFO-Seiten, Abläufe, Prüfstand) verfeinern ihn danach, z. B. TIW_TITLE('HSK · TI-Gateway · Landkarte'). */
  window.TIW_TITLE = t => { document.title = (t ? t + ' – ' : '') + 'TI-Lernwelt'; };

  function ring(p, size, sw, label, cls) {
    size = size || 34; sw = sw || 3.5; p = Math.max(0, Math.min(100, Math.round(p || 0)));
    const h = size / 2, r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - p / 100);
    return `<svg class="ring${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${p} Prozent"><circle class="rt" cx="${h}" cy="${h}" r="${r}" fill="none" stroke-width="${sw}"/>${p ? `<circle class="rv" cx="${h}" cy="${h}" r="${r}" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>` : ''}${label ? `<text x="${h}" y="${h}" text-anchor="middle" dominant-baseline="central" style="font-size:${Math.max(10, size / 4.4)}px">${p}%</text>` : ''}</svg>`;
  }

  /* ---------- Kopf, Thema ---------- */
  $('#searchBtn .sb-i').innerHTML = I('search'); $('.sd-i').innerHTML = I('search');
  $('#searchClose').innerHTML = I('x'); $('#menuBtn').innerHTML = I('menu'); $('#sheetClose').innerHTML = I('x');
  if ($('#standFoot') && TI.meta.stand) $('#standFoot').textContent = TI.meta.stand;
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  function paintTheme() {
    const d = isDark(), b = $('#themeBtn');
    b.innerHTML = I(d ? 'sun' : 'moon'); b.setAttribute('aria-label', d ? 'Helles Erscheinungsbild' : 'Dunkles Erscheinungsbild'); b.title = b.getAttribute('aria-label');
    if (document.documentElement.dataset.theme) $$('meta[name=theme-color]').forEach(mt => mt.setAttribute('content', d ? '#111113' : '#ffffff'));
  }
  $('#themeBtn').onclick = () => { const nx = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; store.set('theme', nx); paintTheme(); rerenderMaps(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!document.documentElement.dataset.theme) { paintTheme(); rerenderMaps(); } });
  paintTheme();
  $('#skip').onclick = e => { e.preventDefault(); main.focus(); };

  /* ---------- Einbettungen ---------- */
  let mounted = [];
  function mountMap(h) {
    if (h.dataset.main) return;
    const opt = { scenario: h.dataset.scen || null, nodes: h.dataset.nodes ? h.dataset.nodes.split(',').filter(Boolean) : [], full: !h.dataset.scen && !h.dataset.nodes };
    mounted.push({ h, opt, inst: TI3D.mount(h, opt) });
  }
  function rerenderMaps() { mounted.forEach(r => { if (!r.opt) return; try { r.inst.destroy(); } catch (_) {} r.inst = TI3D.mount(r.h, r.opt); if (r.main) curMap = r.inst; }); }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function enhance(root) {
    $$('cite.s', root).forEach(c => {
      const id = c.dataset.s, s = TI.sources[id], n = srcNo(id);
      c.innerHTML = s ? `<a href="#quellen:${id}" data-src="${id}" aria-label="Quelle ${n}: ${esc(s.t)}">[${n}]</a>` : '<span title="Quelle fehlt im Verzeichnis">[?]</span>';
    });
    $$('.uv', root).forEach(u => u.removeAttribute('title'));
    $$('.map3dhost', root).forEach(mountMap);
    $$('.flowhost', root).forEach(h => { if (window.FLOWS && FLOWS.embed) { try { mounted.push({ h, opt: null, inst: FLOWS.embed(h, h.dataset.flow) || { destroy() {} } }); } catch (e) { console.error(e); h.innerHTML = '<p class="src">Der Ablauf konnte nicht geladen werden.</p>'; } } });
    $$('.simhost', root).forEach(h => {
      const f = TI.sims[h.dataset.sim];
      if (!f) { h.innerHTML = `<p class="src">Übung „${esc(h.dataset.sim)}“ fehlt.</p>`; return; }
      try { f(h); } catch (e) { console.error(e); h.innerHTML = '<p class="src">Die Übung konnte nicht geladen werden.</p>'; }
    });
    $$('[data-dl=matrix]', root).forEach(b => b.onclick = () => download('pruefmatrix-vorlage.csv', '﻿AFO-ID;Bezeichnung;Quelle (Referenz);Kapitel im Steckbrief (Nachweisart);Verbindlichkeit (MUSS/SOLL/KANN);Prüfmethode (DOK/DA/SCA/BE/IB/INF/TP/TP+/PEN/ZER);Nachweis (Dokument, Version, Kapitel);Umsetzungsstatus (Umgesetzt/Teilweise umgesetzt/Nicht umgesetzt/Nicht anwendbar);Begründung;Sicherheitsbewertung (OK/NC-A/NC-B/PI);Feststellung;Maßnahme;Nachprüfung\nA_00000-01;…;gemSpec_…;…;MUSS;DOK, BE;…;Umgesetzt;;OK;;;\n', 'text/csv'));
    $$('.prose table', root).forEach(t => {
      if (t.closest('.simhost')) return;
      const rows = [...t.rows]; if (!rows.length) return;
      const head = t.tHead ? t.tHead.rows[0] : ([...rows[0].cells].every(c => c.tagName === 'TH') ? rows[0] : null);
      if (!head) return;
      if (!t.tHead) head.classList.add('th-row');
      const labels = [...head.cells].map(c => c.textContent.trim());
      rows.forEach(r => { if (r === head || r.parentNode.tagName === 'THEAD') return; [...r.cells].forEach((c, i) => { if (!c.dataset.l && labels[i]) c.dataset.l = labels[i]; }); });
      t.classList.add('stack');
    });
    // AFO-Labor: Erklärungen und Simulationen der Einzelseiten, dazu Kurzfassungen in Karten (js/afolab.js)
    if (window.AFOLAB) {
      try { AFOLAB.mountAll(root || main).forEach(inst => mounted.push({ h: root || main, opt: null, inst })); AFOLAB.fuelle(root || main); } catch (e) { console.error(e); }
    }
    // AFO-Prüfstände, die in Seiten eingebettet sind (js/afosim.js)
    if (window.AFOSIM && AFOSIM.mountAll) {
      try { (AFOSIM.mountAll(root || main) || []).forEach(inst => { if (inst && inst.destroy && !mounted.some(r => r.inst === inst)) mounted.push({ h: root || main, opt: null, inst }); }); } catch (e) { console.error(e); }
    }
  }

  /* ---------- Ansichten ---------- */
  const V = {};
  const stageRow = s => {
    const ms = modsOf(s.n), d = doneOf(ms), all = ms.length && d === ms.length;
    return `<li><a class="srow" href="#pfad:${s.n}"><span class="sbadge${all ? ' done' : ''}">${all ? I('tick') : s.n}</span><span class="stext"><b>${esc(s.title)}</b><span>${esc(s.sub || '')}</span></span><span class="smeta">${plural(ms.length, 'Modul', 'Module')} · ${fmtMin(minutesOf(ms))}</span>${ring(ms.length ? 100 * d / ms.length : 0, 30, 3)}${I('chevron')}</a></li>`;
  };
  V.start = () => {
    const nu = nextUp(), p = pct(), started = DONE.size > 0, learn = ORD.filter(m => !m.finalQuiz);
    const R = TI.roadmap.meta || {}, prs = prList(), nAfo = TI.wissenAlle().length || Object.keys(TI.afos).length, nLab = TI.wissenAlle().filter(TI.wissenHat).length, nf = n => n.toLocaleString('de-DE');
    const map2d = TI3D.svg2d(), toKarte = /href="#karte:/.test(map2d);
    const tools = [
      ['#karte', 'cube', 'Landkarte', `${TI3D.ZONES.length} Zonen, ${Object.keys(TI3D.N).length} Bausteine und ${Object.keys(TI3D.SCEN).length} animierte Abläufe. Fast jeder Baustein hat eine Innenansicht bis zu den AFOs.`],
      ['#simulator', 'play', 'Ablauf-Simulator', `${Object.keys(TI.flows).length} Abläufe Schritt für Schritt: was in der App passiert und was zwischen den Diensten, mit den passenden AFOs.`],
      window.AFOSIM && ['#pruefstand', 'wrench', 'AFO-Prüfstand', `${prs.length ? plural(prs.length, 'Prüfstand', 'Prüfstände') + '. ' : ''}Stelle ein, was bei einem Produkt ankommt, und sieh, welche AFO entscheidet.`],
      ['#afo', 'list', 'AFO-Verzeichnis', `${nf(nAfo)} Anforderungen der gematik, nach Produkt, Thema oder Dokument geordnet. ${nLab ? (nLab === nAfo ? 'Jede' : nf(nLab)) + ' mit Erklärung und Simulation.' : ''}`],
      ['#roadmap', 'calendar', 'Roadmap', R.stand ? `Planung der gematik laut OneRoadmap, Stand ${R.stand}.` : 'Planung der gematik als Zeitleiste.'],
      ['#glossar', 'book', 'Glossar', `${TI.glossary.length} Begriffe und Abkürzungen von A bis Z.`],
      ['#quellen', 'doc', 'Quellen', `${SRC_IDS.length} Quellen mit Version und Stand.`],
      ['#sprecher', 'speaker', 'Sprechertexte', 'Bausteine und Module zum Anhören oder Nachlesen.']
    ].filter(Boolean);
    // Raster mit vier Spalten, auf dem Tablet zwei: Bei 3, 7, 11 … Kacheln wird die erste breit, damit keine Kachel allein steht.
    const wideFirst = tools.length % 4 === 3;
    main.innerHTML = `
    <section class="hero">
      <p class="eyebrow">Telematikinfrastruktur verstehen</p>
      <h1>Alle <span class="nw">TI-Produkte.</span><br>Ein Lernpfad.</h1>
      <p class="lead">Von der Gesundheitskarte bis Zero Trust, von der Roadmap bis zum Sicherheitsgutachten. Aufbauend, interaktiv und mit Quellen belegt.</p>
      <div class="cta"><a class="btn lg" href="#m/${nu.id}">${started ? 'Weiterlernen' : 'Lernpfad starten'}</a><a class="btn lg ghost" href="#karte">Landkarte erkunden</a></div>
      <ul class="stats"><li><b>${TI.stages.length}</b><span>Stufen</span></li><li><b>${ORD.length}</b><span>Module</span></li><li><b>${fmtHours(minutesOf(learn))}</b><span>Lernzeit</span></li><li><b>${SRC_IDS.length}</b><span>Quellen</span></li></ul>
    </section>
    ${started ? `<div class="wrap"><div class="resume">${ring(p, 52, 5, true)}<div><b>${doneOf(ORD)} von ${ORD.length} Modulen erledigt</b><span>Als Nächstes: ${esc(nu.title)}</span></div><a class="btn" href="#m/${nu.id}">Weiter ${I('arrow-right')}</a></div></div>` : ''}
    <section class="hsec alt"><div class="wrap">
      <div class="sec-h"><h2>Der Lernpfad</h2><p>${TI.stages.length} Stufen, die aufeinander aufbauen. Jedes Modul nennt seine Lernziele, das nötige Vorwissen und endet mit einem kurzen Quiz.</p></div>
      <ol class="slist">${TI.stages.map(stageRow).join('')}</ol>
    </div></section>
    <section class="hsec"><div class="wrap">
      <div class="sec-h"><h2>Die TI auf einen Blick</h2><p>${toKarte
        ? 'Von den Versicherten links bis zu den Fachdiensten rechts. Wähle einen Baustein, um in der Landkarte seine Innenansicht zu öffnen: seine Teile und die Anforderungen der gematik dazu, kurz AFOs.'
        : 'Von den Versicherten links bis zu den Fachdiensten rechts. Jeder Baustein führt zum passenden Modul. In der Landkarte hat jeder Baustein außerdem eine Innenansicht mit seinen Teilen und den Anforderungen der gematik dazu, kurz AFOs.'}</p></div>
      <p class="teaser-hint" id="teaserHint" hidden>${I('arrow-right')}Die Skizze ist breiter als der Bildschirm und lässt sich seitlich verschieben.</p>
      <div class="teaser-wrap"><div class="teaser-map" tabindex="0" role="group" aria-label="Skizze der TI">${map2d}</div></div>
      <div class="actions"><a class="btn sec" href="#karte">${I('cube')} Landkarte öffnen</a></div>
    </div></section>
    <section class="hsec alt"><div class="wrap">
      <div class="sec-h"><h2>Werkzeuge</h2><p>Zum Entdecken und Nachschlagen neben dem Lernpfad.</p></div>
      <div class="tools">${tools.map((t, i) => `<a class="tool${wideFirst && !i ? ' wide' : ''}" href="${t[0]}"><span class="tool-i">${I(t[1])}</span><b>${t[2]}</b><span>${esc(t[3])}</span></a>`).join('')}</div>
    </div></section>
    <section class="hsec"><div class="wrap">
      <div class="sec-h"><h2>So lernst du hier</h2></div>
      <div class="feat">
        <div>${I('target')}<h3>Lernziele und Vorwissen</h3><p>Jedes Modul sagt vorab, was du danach kannst und was du dafür kennen solltest. Am Ende steht „Das Wichtigste“.</p></div>
        <div>${I('check')}<h3>Quiz und Fortschritt</h3><p>Ein Modul gilt als erledigt, wenn du das Quiz bestehst oder es abhakst. Gespeichert wird nur in deinem Browser.</p></div>
        <div>${I('speaker')}<h3>Zum Anhören</h3><p>Jedes Modul hat einen Sprechertext, den die Sprachausgabe deines Browsers vorliest.</p></div>
        <div>${I('layers')}<h3>Von der Karte bis zur AFO</h3><p>Die Landkarte zeigt jeden Baustein der TI. Seine Innenansicht führt über die einzelnen Teile bis zu den AFOs, die für sie gelten.</p><p><a class="link-more" href="#karte">Zur Landkarte ${I('chevron')}</a></p></div>
        <div>${I('play')}<h3>Abläufe zum Durchklicken</h3><p>Der Ablauf-Simulator zeigt Schritt für Schritt, was in der App passiert und welche Nachrichten zwischen den Diensten laufen. Fehlerfälle zeigen, was bei einer Störung oder einem Angriff geschieht.</p><p><a class="link-more" href="#simulator">Zum Ablauf-Simulator ${I('chevron')}</a></p></div>
        ${nLab ? `<div>${I('list')}<h3>Jede AFO einzeln verstehen</h3><p>${nLab === nAfo ? 'Zu jeder AFO' : `Zu ${nf(nLab)} AFOs`} gibt es eine Erklärung mit Beispiel und eine Simulation. Wähle ein Produkt, blättere durch seine AFOs und markiere, was du verstanden hast.</p><p><a class="link-more" href="#afo">Zum AFO-Verzeichnis ${I('chevron')}</a></p></div>` : ''}
        ${window.AFOSIM && !nLab ? `<div>${I('wrench')}<h3>AFO-Prüfstand</h3><p>Am Prüfstand stellst du selbst ein, was bei einem Produkt ankommt, und siehst, an welcher Stelle welche AFO entscheidet.</p><p><a class="link-more" href="#pruefstand">Zum Prüfstand ${I('chevron')}</a></p></div>` : ''}
        <div>${I('magnifier')}<h3>Prüfblick</h3><p>Kästen mit dem Blick aus Prüfung und Begleitung: worauf es bei Zulassung und Gutachten in der Praxis ankommt.</p></div>
        <div>${I('book')}<h3>Belegte Aussagen</h3><p>Hochgestellte Zahlen führen zur Quelle mit Version und Stand. Primärquellen haben Vorrang.</p></div>
        <div>${I('help')}<h3>Ehrlich markiert</h3><p><span class="uv-demo">Gestrichelte</span> Aussagen sind nicht gegen eine Primärquelle geprüft. Wähle eine solche Aussage aus, um den Grund zu sehen.</p></div>
      </div>
    </div></section>`;
    enhance(main);
    // Vorschau: Hinweis und Randschatten nur, wenn die Skizze breiter ist als ihr Rahmen
    const tm = $('.teaser-map', main), tw = tm.parentNode, th = $('#teaserHint');
    const edges = () => {
      const max = tm.scrollWidth - tm.clientWidth, over = max > 4;
      th.hidden = !over; tw.classList.toggle('more-l', over && tm.scrollLeft > 4); tw.classList.toggle('more-r', over && tm.scrollLeft < max - 4);
    };
    tm.addEventListener('scroll', edges, { passive: true });
    if (window.ResizeObserver) { const ro = new ResizeObserver(edges); ro.observe(tm); mounted.push({ h: tm, opt: null, inst: { destroy() { ro.disconnect(); } } }); }
    edges();
  };

  const modRow = m => {
    const pre = m.pre.filter(id => TI.byId[id]).map(id => TI.byId[id].title), d = DONE.has(m.id);
    return `<li><a class="mrow${d ? ' done' : ''}" href="#m/${m.id}"><span class="mico">${I(iconOf(m))}</span><span class="mtext"><b>${esc(m.title)}</b><span>${esc(m.short || '')}</span>${pre.length ? `<small>Vorwissen: ${esc(pre.join(', '))}</small>` : ''}</span><span class="mmeta">${m.minutes} Min.</span><span class="mstat" role="img" aria-label="${d ? 'erledigt' : 'offen'}">${d ? I('tick') : ''}</span></a></li>`;
  };
  V.pfad = arg => {
    const ex = stageOf(TI.meta.expertStage);
    main.innerHTML = `<div class="wrap page">
      <header class="page-h"><p class="eyebrow">Lernpfad</p><h1>Schritt für Schritt</h1><p class="lead">${TI.stages.length} Stufen mit ${ORD.length} Modulen. Jede Stufe baut auf den vorigen auf.</p></header>
      <div class="overall">${ring(pct(), 56, 5, true)}<div><b>${doneOf(ORD)} von ${ORD.length} Modulen erledigt</b><span>Rund ${fmtHours(minutesOf(ORD))} Lernzeit insgesamt</span></div></div>
      ${ex ? `<div class="note">${I('info')}<span><b>Du kennst die TI schon?</b> Dann starte mit <a href="#pfad:${ex.n}">Stufe ${ex.n}: ${esc(ex.title)}</a> und springe über die Vorwissen-Hinweise gezielt zurück.</span></div>` : ''}
      ${TI.stages.map(s => {
        const ms = modsOf(s.n), d = doneOf(ms), all = ms.length && d === ms.length;
        return `<section class="stage" id="stage-${s.n}"><header class="stage-h"><span class="sbadge${all ? ' done' : ''}">${all ? I('tick') : s.n}</span><div><h2>${esc(s.title)}</h2><p>${esc(s.sub || '')}</p></div><div class="stage-p">${ring(ms.length ? 100 * d / ms.length : 0, 22, 3)}<span>${d}/${ms.length}</span></div></header><ul class="mlist">${ms.map(modRow).join('')}</ul></section>`;
      }).join('')}
      <div class="reset-row"><button class="btn small ghost" id="reset" type="button">${I('reset')} Fortschritt zurücksetzen</button></div>
    </div>`;
    const rb = $('#reset');
    rb.onclick = () => {
      if (!rb.dataset.sure) { rb.dataset.sure = '1'; rb.innerHTML = `${I('warn')} Wirklich alles zurücksetzen? Zum Bestätigen noch einmal wählen.`; return; }
      DONE.clear(); SCORE = {}; saveDone(); store.set('score', {}); if (window.EBENEN && EBENEN.lern) EBENEN.lern.reset(); route();
    };
    if (arg != null) { const el = $('#stage-' + arg); if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); }
  };

  /* Landkarte mit Innenansicht (js/ebenen.js). Verlauf: Jeder Eintrag merkt sich in history.state seinen Pfad (kp),
     die Pfade der Einträge davor (chain) und die Scrollposition (y). Hochgehen springt im Verlauf zurück, statt einen
     neuen Eintrag anzulegen. So verlässt die Zurück-Taste des Browsers die Karte in höchstens so vielen Schritten,
     wie man hineingegangen ist. */
  V.karte = arg => {
    const nZ = TI3D.ZONES.length, nB = Object.keys(TI3D.N).length, nS = Object.keys(TI3D.SCEN).length;
    main.innerHTML = `<div class="wrap wide page eb-page">
      <header class="page-h eb-head"><p class="eyebrow">Landkarte</p><h1>Die Telematik&shy;infrastruktur in 3D</h1>
        <div class="eb-hx"><p class="lead">${nZ} Zonen, ${nB} Bausteine, ${nS} Kartenszenen. Spiel eine Szene ab oder öffne einen Baustein bis zu seinen AFOs.</p>
        <details class="eb-howto"><summary>${I('help')}<span>So funktioniert die Landkarte</span>${I('chevron-down', 'eb-oi')}</summary>
          <div class="eb-hb"><ol>
            <li>Die Übersicht zeigt alle Bausteine der TI in ihren Zonen. Wähle einen Baustein und öffne seine Innenansicht. Eine Kartenszene spielt einen typischen Weg durch die TI ab.</li>
            <li>Ebene 1 zeigt einen Baustein mit seinen Teilen. Eine Linie verbindet Teile, die direkt zusammenarbeiten. Am Rand stehen die Nachbarn.</li>
            <li>Ebene 2 zeigt einen Teil mit seinen wichtigsten AFOs, nach Gruppen geordnet.</li>
            <li>Ebene 3 zeigt eine AFO mit Dokument, Erklärung in eigenen Worten, Prüfverfahren und den Stellen, an denen sie im Simulator vorkommt.</li>
          </ol>
          <p>„Zurück“ in der Leiste über der Karte führt eine Ebene höher, ebenso die Taste Esc. Wie Daten zwischen den Bausteinen fließen, zeigt der <a href="#simulator">Ablauf-Simulator</a> Schritt für Schritt.</p></div>
        </details></div>
      </header>
      <div class="map3dhost" data-main="1"></div>
      <p class="src">Vereinfachte Lerndarstellung, keine vollständige Architektur. Sektoraler IdP und Krankenkasse stehen nur der Übersicht halber in der Plattform-Zone; den IdP betreibt die Krankenkasse selbst oder ein Dienstleister für sie.</p>
    </div>`;
    const h = $('.map3dhost', main), page = $('.eb-page', main), path0 = arg || '';
    const st = () => { const s = history.state; return s && typeof s === 'object' && typeof s.kp === 'string' ? s : null; };
    const put = (fn, s, p) => { try { if (p == null) history[fn](s, ''); else history[fn](s, '', '#karte' + (p ? ':' + p : '')); } catch (_) { /* ohne Verlauf */ } };
    const s0 = st();
    if (!s0 || s0.kp !== path0) put('replaceState', Object.assign({}, history.state && typeof history.state === 'object' ? history.state : {}, { kp: path0, chain: [], y: null }));
    // Zustand des Eintrags, auf dem man zuletzt stand; ein neuer Eintrag ohne Zustand (Link auf #karte:…) hängt sich daran
    let last = st();
    const keep = () => { const s = st(); if (s) last = s; };
    window.addEventListener('popstate', keep);
    const opt = {
      full: true, path: path0,
      y: s0 && s0.kp === path0 && typeof s0.y === 'number' ? s0.y : null,      // Rückkehr von einer anderen Seite: Scrollposition wiederherstellen
      onNav(p, wie) {
        const s = st() || { kp: opt.path, chain: [] }, was = s.kp, chain = Array.isArray(s.chain) ? s.chain : [];
        opt.path = p;
        if (wie === 'up') {
          const i = chain.lastIndexOf(p);
          if (i >= 0) history.go(i - chain.length);
          else put('replaceState', { kp: p, chain, y: null }, p);
        } else if (wie === 'replace') put('replaceState', Object.assign({}, s, { kp: p, chain, y: null }), p);
        else {
          put('replaceState', Object.assign({}, s, { kp: was, chain, y: Math.round(window.scrollY) }));
          put('pushState', { kp: p, chain: chain.concat(was), y: null }, p);
        }
        keep();
      },
      onView(v) {
        page.classList.toggle('eb-deep', v.level > 0);                       // Seitenkopf in der Innenansicht einklappen
        TIW_TITLE((v.names || []).concat('Landkarte').join(' · '));
        if (!st()) put('replaceState', { kp: v.path, chain: last && last.kp !== v.path ? (Array.isArray(last.chain) ? last.chain : []).concat(last.kp) : [], y: null });
        keep();
      }
    };
    // Scrollposition im aktuellen Eintrag merken, damit die Rückkehr von einer anderen Seite an dieselbe Stelle führt
    let yt = 0;
    const onScroll = () => { clearTimeout(yt); yt = setTimeout(() => { const s = st(); if (s && s.kp === opt.path && location.hash.startsWith('#karte')) put('replaceState', Object.assign({}, s, { y: Math.round(window.scrollY) })); }, 400); };
    window.addEventListener('scroll', onScroll, { passive: true });
    const sr = 'scrollRestoration' in history ? history.scrollRestoration : null;
    if (sr) history.scrollRestoration = 'manual';
    mounted.push({ h: main, opt: null, inst: { destroy() { window.removeEventListener('scroll', onScroll); window.removeEventListener('popstate', keep); clearTimeout(yt); if (sr) history.scrollRestoration = sr; } } });
    const r = { h, opt, main: true, inst: TI3D.mount(h, opt) }; mounted.push(r); curMap = r.inst;
    enhance(main);
  };
  V.simulator = arg => {
    if (window.FLOWS && FLOWS.page) { const inst = FLOWS.page(main, arg || '', { enhance }); if (inst) mounted.push({ h: main, opt: null, inst }); return; }
    main.innerHTML = '<div class="wrap page"><p class="src">Der Ablauf-Simulator wird gerade gebaut.</p></div>';
  };
  V.afo = arg => {
    if (window.EBENEN && EBENEN.afoPage) { EBENEN.afoPage(main, arg || '', { enhance }); return; }
    main.innerHTML = '<div class="wrap page"><p class="src">Das AFO-Verzeichnis wird gerade gebaut.</p></div>';
  };
  /* AFO-Prüfstand (js/afosim.js): #pruefstand, #pruefstand:<id>, #pruefstand:<id>/<AFO>. Ohne Prüfstände steht ein Hinweis da. */
  const prList = () => { try { return (window.AFOSIM && AFOSIM.list && AFOSIM.list()) || []; } catch (e) { console.error(e); return []; } };
  V.pruefstand = arg => {
    main.innerHTML = `<div class="wrap page">
      <header class="page-h"><p class="eyebrow">AFO-Prüfstand</p><h1>Der Prüfstand entsteht gerade</h1><p class="lead">Am Prüfstand stellst du bald selbst ein, was bei einem Produkt ankommt, und siehst, an welcher Stelle welche AFO entscheidet. Bis dahin findest du jede Anforderung im AFO-Verzeichnis und ihren Platz in den Abläufen im Simulator.</p></header>
      <div class="actions"><a class="btn" href="#afo">Zum AFO-Verzeichnis</a><a class="btn ghost" href="#simulator">Zum Ablauf-Simulator</a></div>
    </div>`;
    if (!(window.AFOSIM && AFOSIM.page)) return;
    // Titel der Einzelseite: „AFO · Prüfstand · AFO-Prüfstand“
    const [id, afo] = String(arg || '').split('/'), def = id && prList().find(p => p.id === id);
    if (def) TIW_TITLE(`${afo ? afo + ' · ' : ''}${def.title} · AFO-Prüfstand`);
    try { const inst = AFOSIM.page(main, arg || '', { enhance }); if (inst && inst.destroy) mounted.push({ h: main, opt: null, inst }); }
    catch (e) { console.error(e); }
  };
  V.roadmap = () => {
    const R = TI.roadmap.meta || {}, rl = TI.byId['roadmap-lesen'];
    main.innerHTML = `<div class="wrap wide page">
      <header class="page-h"><p class="eyebrow">Roadmap</p><h1>Was die gematik plant</h1><p class="lead">Nach der OneRoadmap der gematik${R.stand ? ` (Stand ${esc(R.stand)})` : ''}. Wähle einen Eintrag, um Details und das passende Modul zu sehen.${rl ? ` Wie man die Roadmap liest, erklärt das Modul <a href="#m/${rl.id}">${esc(rl.title)}</a>.` : ''}</p></header>
      <div class="simhost" data-sim="roadmap"></div>
    </div>`;
    enhance(main);
  };
  V.glossar = () => {
    const g = TI.glossary.slice().sort((a, b) => a.t.localeCompare(b.t, 'de', { sensitivity: 'base' }));
    const letterOf = t => { const ch = (t.trim()[0] || '#').toUpperCase().normalize('NFD')[0]; return /[A-Z]/.test(ch) ? ch : '#'; };
    const groups = {}; g.forEach(x => (groups[letterOf(x.t)] = groups[letterOf(x.t)] || []).push(x));
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    main.innerHTML = `<div class="wrap page">
      <header class="page-h"><p class="eyebrow">Glossar</p><h1>Begriffe von A bis Z</h1><p class="lead">${g.length} Begriffe und Abkürzungen aus der TI, jeweils mit Verweis auf das Modul, das sie erklärt.</p></header>
      <div class="gl-tools"><label class="fld">${I('search')}<span class="sr">Begriffe filtern</span><input id="gf" type="search" placeholder="Begriff filtern" autocomplete="off"></label></div>
      <nav class="letters" aria-label="Buchstaben">${letters.map(l => groups[l] ? `<a href="#glossar" data-l="${l}">${l}</a>` : `<span aria-hidden="true">${l}</span>`).join('')}</nav>
      <div class="gl">${Object.keys(groups).sort().map(l => `<section class="gl-group" id="gl-${l}"><h2>${l}</h2><dl>${groups[l].map(x => `<div class="gl-item" data-t="${esc((x.t + ' ' + x.d).toLowerCase())}"><dt>${esc(x.t)}</dt><dd>${esc(x.d)}${x.mod && TI.byId[x.mod] ? ` <a href="#m/${x.mod}">Zum Modul ${I('chevron')}</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
      <p class="sd-empty" id="glEmpty" hidden>Kein Begriff gefunden.</p>
    </div>`;
    $$('.letters a').forEach(a => a.onclick = e => { e.preventDefault(); const t = $('#gl-' + a.dataset.l); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); });
    $('#gf').oninput = e => {
      const q = e.target.value.trim().toLowerCase(); let any = false;
      $$('.gl-group').forEach(sec => { let vis = 0; $$('.gl-item', sec).forEach(d => { const show = !q || d.dataset.t.includes(q); d.hidden = !show; if (show) vis++; }); sec.hidden = !vis; if (vis) any = true; });
      $('#glEmpty').hidden = any;
    };
  };
  const groupsOf = ids => { const m = new Map(); ids.forEach(id => { const g = TI.sources[id].g || 'Weitere Quellen'; if (!m.has(g)) m.set(g, []); m.get(g).push(id); }); return [...m.entries()]; };
  V.quellen = focus => {
    const usedIn = id => ORD.filter(m => m.sources.includes(id));
    main.innerHTML = `<div class="wrap page">
      <header class="page-h"><p class="eyebrow">Quellen</p><h1>Quellenverzeichnis</h1><p class="lead">Primärquellen sind Dokumente von gematik, BSI, Ministerien und Gesetzestexte. Sekundärquellen wie Presse oder Beratungsunternehmen sind nur dort verwendet, wo keine Primärquelle eingesehen wurde, und sollten vor einer Verwendung in einem Gutachten durch das Original ersetzt werden.</p></header>
      ${window.QUELLEN ? QUELLEN.standHinweis() : ''}
      <div class="seg" role="group" aria-label="Quellen filtern"><button type="button" data-k="" aria-pressed="true">Alle</button><button type="button" data-k="primär" aria-pressed="false">Primärquellen</button><button type="button" data-k="sekundär" aria-pressed="false">Sekundärquellen</button></div>
      ${groupsOf(SRC_IDS).map(([g, ids]) => `<section class="srcg"><h2>${esc(g)}</h2><ol class="srcs">${ids.map(id => {
        const s = TI.sources[id], used = usedIn(id), prim = s.k === 'primär';
        return `<li id="src-${id}" data-k="${esc(s.k)}"><span class="sn">[${srcNo(id)}]</span><div><b>${esc(s.t)}</b><span class="chip${prim ? '' : ' o'}">${prim ? 'Primärquelle' : 'Sekundärquelle'}</span><span class="sm">${esc(s.p)}${s.v ? ' · ' + esc(s.v) : ''}</span>${window.QUELLEN ? QUELLEN.standTag(id) : ''}<a class="su" href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.u)} ${I('external')}</a>${used.length ? `<span class="used">Verwendet in: ${used.map(m => `<a href="#m/${m.id}">${esc(m.title)}</a>`).join(', ')}</span>` : ''}</div></li>`;
      }).join('')}</ol></section>`).join('')}
    </div>`;
    $$('.seg button').forEach(b => b.onclick = () => { $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); const k = b.dataset.k; $$('.srcs > li').forEach(li => li.hidden = !!k && li.dataset.k !== k); $$('.srcg').forEach(sec => sec.hidden = !$$('.srcs > li', sec).some(li => !li.hidden)); });
    if (focus) { const el = $('#src-' + focus); if (el) { requestAnimationFrame(() => { el.scrollIntoView({ block: 'center' }); el.classList.add('focus'); setTimeout(() => el.classList.remove('focus'), 2600); }); } }
  };
  V.sprecher = arg => {
    const A = window.TIW_AUDIO || { files: {} }, komp = Object.keys(TI.sprech).filter(k => TI.ebenen[k]);
    main.innerHTML = `<div class="wrap page">
      <header class="page-h"><p class="eyebrow">Sprecher</p><h1>Sprechertexte</h1><p class="lead">Jedes Modul und die wichtigsten Bausteine der Landkarte haben einen Sprechertext. Zum Basis-Consumer gibt es eine eigene Hörreihe. Wo „Aufnahme“ steht, hörst du eine mit KI erzeugte Sprecherstimme. Die übrigen Stücke spricht eine einfachere Computerstimme. Bei einzelnen AFOs liest dein Browser vor.</p></header>
      <div class="actions"><button class="btn small sec" id="dlall" type="button">${I('download')} Alle Texte herunterladen</button></div>
      ${window.HOER ? TI.hoer.map(HOER.reiheHTML).join('') : ''}
      ${komp.length ? `<h2>Bausteine der Landkarte</h2>${komp.map(k => `<div class="narr-h"><h3>${esc(TI.ebenen[k].title)}</h3><span>${A.files['komp-' + k] ? '<span class="chip g">Aufnahme</span> ' : ''}<button class="btn small sec" data-komp="${k}" type="button">${I('play')} Anhören</button></span></div><div class="narr">${esc(TI.sprech[k])}</div>`).join('')}<h2>Module des Lernpfads</h2>` : ''}
      ${ORD.filter(m => m.narration).map(m => `<div class="narr-h"><h3>${esc(m.title)}</h3><span>${A.files[m.id] ? '<span class="chip g">Aufnahme</span> ' : ''}<button class="btn small sec" data-say="${m.id}" type="button">${I('play')} Anhören</button></span></div><div class="narr">${esc(m.narration)}</div>`).join('')}
    </div>`;
    $$('[data-say]').forEach(b => b.onclick = () => { const m = TI.byId[b.dataset.say]; TTS.open(m.id, m.title, m.narration); });
    if (arg) { const ziel = document.getElementById('hoer-' + arg); if (ziel) requestAnimationFrame(() => ziel.scrollIntoView({ block: 'start' })); }
    $$('[data-komp]').forEach(b => b.onclick = () => { const k = b.dataset.komp; TTS.open('komp-' + k, TI.ebenen[k].title, TI.sprech[k]); });
    $('#dlall').onclick = () => download('sprechertexte.txt', TI.hoer.flatMap(r => (window.HOER ? HOER.stuecke(r) : [])).map(s => `### ${s.id} – ${s.title}\n\n${s.text}\n`).join('\n') + '\n' + ORD.filter(m => m.narration).map(m => `### ${m.id} – ${m.title}\n\n${m.narration}\n`).join('\n'));
  };

  /* ---------- Modul ---------- */
  function navHTML(cur) {
    return `<a class="mnav-h" href="#pfad">${I('chevron-left')} Lernpfad</a>` + TI.stages.map(s => {
      const ms = modsOf(s.n), d = doneOf(ms), all = ms.length && d === ms.length;
      return `<details class="ng"${cur && s.n === cur.stage ? ' open' : ''}><summary><span class="ng-n${all ? ' done' : ''}">${s.n}</span><span class="ng-t">${esc(s.title)}</span><span class="ng-c">${d}/${ms.length}</span></summary><ul>${ms.map(x => `<li><a href="#m/${x.id}" data-id="${x.id}" class="${DONE.has(x.id) ? 'done' : ''}"${cur && x.id === cur.id ? ' aria-current="page"' : ''}><span class="st"></span><span>${esc(x.title)}</span></a></li>`).join('')}</ul></details>`;
    }).join('');
  }
  function quizSet(m) {
    if (!m.finalQuiz) return m.quiz;
    /* Abschlussquiz: 8 Fragen aus Zulassung, Gutachten, Praxis und Grundbegriffen, 7 aus den übrigen Stufen, ohne Dubletten */
    const mix = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [a[k], a[r]] = [a[r], a[k]]; } return a; };
    const seen = new Set(), uniq = a => a.filter(q => !seen.has(q.q) && seen.add(q.q));
    const pool = ORD.filter(x => !x.finalQuiz && x.id !== 'start-hier'), isFocus = x => x.stage >= 6 || x.id === 'grundbegriffe';
    const focus = uniq(mix(pool.filter(isFocus).flatMap(x => x.quiz))).slice(0, 8);
    const rest = uniq(mix(pool.filter(x => !isFocus(x)).flatMap(x => x.quiz))).slice(0, 15 - focus.length);
    return mix(focus.concat(rest));
  }
  function quizHTML(m, qs, need) {
    return `<h2>${m.finalQuiz ? 'Abschlussquiz' : 'Quiz'}</h2><p class="qintro">${plural(qs.length, 'Frage', 'Fragen')} · ab ${need} % gilt ${m.finalQuiz ? 'das Abschlussquiz als bestanden' : 'das Modul als erledigt'}.</p>
      ${qs.map((q, i) => `<div class="qcard" data-i="${i}"><p class="qn">Frage ${i + 1} von ${qs.length}</p><p class="qq">${esc(q.q)}</p><div class="qa" role="group" aria-label="Antworten zu Frage ${i + 1}">${q.a.map((a, j) => `<button type="button" data-j="${j}"><span class="qk">${'ABCDEFG'[j]}</span><span>${esc(a)}</span></button>`).join('')}</div><p class="qe" hidden aria-live="polite"></p></div>`).join('')}
      <div class="qres" hidden aria-live="polite"></div>`;
  }
  function mountQuiz(m) {
    const host = $('#quiz'); if (!host) return;
    const qs = quizSet(m), need = m.finalQuiz ? 80 : 70;
    if (!qs.length) { host.hidden = true; return; }
    host.innerHTML = quizHTML(m, qs, need);
    let answered = 0, right = 0;
    $$('.qcard', host).forEach(card => {
      const q = qs[+card.dataset.i], qa = $('.qa', card), btns = $$('button', qa);
      btns.forEach(b => b.onclick = () => {
        if (qa.classList.contains('answered')) return;
        qa.classList.add('answered'); answered++;
        const j = +b.dataset.j, ok = j === q.c; if (ok) right++;
        btns.forEach(x => x.setAttribute('aria-disabled', 'true'));
        b.classList.add(ok ? 'right' : 'wrong'); $('.qk', b).innerHTML = I(ok ? 'tick' : 'x');
        if (!ok && btns[q.c]) { btns[q.c].classList.add('right'); $('.qk', btns[q.c]).innerHTML = I('tick'); }
        const e = $('.qe', card); e.hidden = false; e.innerHTML = `<b>${ok ? 'Richtig.' : 'Nicht ganz.'}</b> ${esc(q.e || '')}`;
        if (answered === qs.length) {
          const p = Math.round(100 * right / qs.length), pass = p >= need;
          SCORE[m.id] = Math.max(SCORE[m.id] || 0, p); store.set('score', SCORE);
          if (pass && !DONE.has(m.id)) { DONE.add(m.id); saveDone(); updDone(m); }
          const res = $('.qres', host); res.hidden = false;
          res.innerHTML = `${ring(p, 64, 6, true, pass ? '' : 'bad')}<div><b>${right} von ${qs.length} richtig</b><p>${pass ? (m.finalQuiz ? 'Bestanden. Du hast die Lernwelt abgeschlossen.' : 'Bestanden. Das Modul ist als erledigt markiert.') : `Ab ${need} % gilt ${m.finalQuiz ? 'das Abschlussquiz' : 'das Modul'} als bestanden. Lies die Erklärungen und versuche es noch einmal.`}</p><button class="btn small ghost" type="button" id="qagain">${I('reset')} ${m.finalQuiz ? 'Neue Fragen' : 'Nochmal'}</button></div>`;
          $('#qagain').onclick = () => { mountQuiz(m); $('#quiz').scrollIntoView({ block: 'start' }); };
        }
      });
    });
  }
  function updDone(m) {
    const b = $('#doneBtn'); if (b) { const d = DONE.has(m.id); b.className = 'btn small ' + (d ? 'done' : 'ghost'); b.innerHTML = d ? `${I('tick')} Erledigt` : 'Als erledigt markieren'; b.setAttribute('aria-pressed', d ? 'true' : 'false'); }
    $$('.ng a[data-id]').forEach(a => a.classList.toggle('done', DONE.has(a.dataset.id)));
  }
  let scrollState = null, ticking = false;
  function onScroll() {
    if (!scrollState) return;
    const { art, heads, links, bar } = scrollState;
    const r = art.getBoundingClientRect(), total = Math.max(1, art.offsetHeight - innerHeight * 0.6);
    bar.style.width = (100 * Math.min(1, Math.max(0, -r.top / total))) + '%';
    let act = null; for (const h of heads) { if (h.getBoundingClientRect().top < 140) act = h; else break; }
    links.forEach((a, id) => a.classList.toggle('on', !!act && act.id === id));
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); hidePop(); }); } }, { passive: true });
  function buildToc(m) {
    const art = $('#art'), prose = $('#prose'), toc = $('#toc');
    const hs = $$('h2, h3', prose).filter(h => !h.closest('.simhost, .map3dhost, .box, .zul, .deep, .card, .sim'));
    const hasH2 = hs.some(h => h.tagName === 'H2');
    const extra = $$('.key .lbl, #quiz > h2', art);
    const all = [...hs, ...extra].filter(h => h.textContent.trim());
    const used = new Set();
    const slug = t => { const b = t.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'abschnitt'; let s = b, i = 2; while (used.has(s) || document.getElementById(s)) s = b + '-' + i++; used.add(s); return s; };
    all.forEach(h => { if (!h.id) h.id = slug(h.textContent.trim()); });
    if (toc) {
      toc.innerHTML = all.map(h => `<li><a href="#m/${m.id}" data-to="${h.id}" class="${hasH2 && h.tagName === 'H3' ? 'l2' : ''}">${esc(h.textContent.trim())}</a></li>`).join('');
      $$('a', toc).forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); });
      if (!all.length) toc.closest('.mtoc').hidden = true;
    }
    const links = new Map(toc ? $$('a', toc).map(a => [a.dataset.to, a]) : []);
    const bar = $('#rp i'); $('#rp').hidden = false;
    scrollState = { art, heads: all, links, bar }; onScroll();
  }
  // Unbekanntes Modul (#m/<id>): eigene Fehlerseite statt der Startseite, mit ähnlichen Modulen
  function moduleNotFound(id) {
    const words = norm(id || '').split(/[^a-z0-9]+/).filter(w => w.length > 2);
    const like = words.length ? ORD.map(m => ({ m, n: words.filter(w => norm(`${m.id} ${m.title}`).includes(w)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.m) : [];
    main.innerHTML = `<div class="wrap page">
      <p class="nf-crumb"><a class="crumb" href="#pfad">${I('chevron-left')} Lernpfad</a></p>
      <header class="page-h"><h1>Dieses Modul gibt es nicht</h1><p class="lead">Das Modul „${esc(id)}“ steht nicht im Lernpfad. Vielleicht hat sich der Link geändert. Im Lernpfad findest du alle Module, über die Suche auch Bausteine, Abläufe und Begriffe.</p></header>
      ${like.length ? `<section class="nf-like"><h2>Ähnliche Module</h2><ul class="mlist">${like.map(modRow).join('')}</ul></section>` : ''}
      <div class="actions"><a class="btn" href="#pfad">Zum Lernpfad</a><button class="btn ghost" type="button" id="nfSearch">${I('search')} Suche öffnen</button></div>
    </div>`;
    // Suche mit dem längsten Wort aus dem Link vorbelegen
    $('#nfSearch').onclick = () => openSearch(String(id || '').split(/[^A-Za-z0-9äöüÄÖÜß]+/).reduce((a, w) => (w.length > a.length ? w : a), ''));
  }
  V.m = id => {
    const m = TI.byId[id]; if (!m) return moduleNotFound(id);
    const i = ORD.indexOf(m), prev = ORD[i - 1], next = ORD[i + 1], st = stageOf(m.stage), sm = modsOf(m.stage);
    const uv = (m.html.match(/class="uv"/g) || []).length;
    main.innerHTML = `<div class="mlayout">
      <nav class="mnav" aria-label="Module">${navHTML(m)}</nav>
      <article class="mart" id="art">
        <div class="mbar"><button class="btn small ghost" type="button" id="openNav">${I('list')} Module</button><span class="mbar-t">Stufe ${m.stage} · Modul ${sm.indexOf(m) + 1} von ${sm.length}</span></div>
        <header class="mhead">
          <a class="crumb" href="#pfad:${m.stage}">Stufe ${m.stage} · ${esc(st ? st.title : '')}</a>
          <h1>${esc(m.title)}</h1>
          ${m.short ? `<p class="mlead">${esc(m.short)}</p>` : ''}
          <div class="mchips"><span class="chip">${I('clock')} ${m.minutes} Min.</span>${m.sources.length ? `<a class="chip" href="#m/${m.id}" id="toSrc">${I('book')} ${plural(m.sources.length, 'Quelle', 'Quellen')}</a>` : ''}${uv ? `<span class="chip o" title="Gestrichelt markierte Aussagen sind nicht gegen eine Primärquelle geprüft.">${I('help')} ${plural(uv, 'ungeprüfte Aussage', 'ungeprüfte Aussagen')}</span>` : ''}${SCORE[m.id] != null ? `<span class="chip g">${I('tick')} Quiz ${SCORE[m.id]} %</span>` : ''}</div>
          <div class="mact">${m.narration ? `<button class="btn small sec" type="button" id="sayBtn">${I('play')} Anhören</button>` : ''}<button class="btn small ghost" type="button" id="doneBtn"></button></div>
        </header>
        ${m.goals.length ? `<section class="goals" aria-label="Lernziele"><h2 class="lbl">${I('target')} Lernziele</h2><ul>${m.goals.map(g => `<li>${I('tick')}<span>${g}</span></li>`).join('')}</ul></section>` : ''}
        ${m.pre.filter(p => TI.byId[p]).length ? `<p class="pre"><span>Vorwissen</span>${m.pre.filter(p => TI.byId[p]).map(p => `<a class="chip${DONE.has(p) ? ' g' : ''}" href="#m/${p}">${DONE.has(p) ? I('tick') : ''}${esc(TI.byId[p].title)}</a>`).join('')}</p>` : ''}
        <div class="prose mbody" id="prose">${m.html}</div>
        ${m.afoBlick ? `<section class="afob"><h2 class="lbl">${I('list')} Was die AFOs verlangen</h2><p>${esc(m.afoBlick.text)}</p>${QUELLEN.einstiege(m.afoBlick.ids)}</section>` : ''}
        ${m.key.length ? `<section class="key"><h2 class="lbl">${I('bulb')} Das Wichtigste</h2><ul>${m.key.map(k => `<li>${k}</li>`).join('')}</ul></section>` : ''}
        ${m.sources.length ? `<section class="msrc" id="msrc"><h2>Quellen dieses Moduls</h2><ol>${m.sources.filter(s => TI.sources[s]).sort((a, b) => srcNo(a) - srcNo(b)).map(s => `<li value="${srcNo(s)}"><a href="${esc(TI.sources[s].u)}" target="_blank" rel="noopener">${esc(TI.sources[s].t)}</a> <span>(${esc(TI.sources[s].p)}${TI.sources[s].v ? ', ' + esc(TI.sources[s].v) : ''})</span></li>`).join('')}</ol></section>` : ''}
        <section class="quiz" id="quiz"></section>
        <nav class="pager" aria-label="Blättern">${prev ? `<a class="pg prev" href="#m/${prev.id}"><small>${I('arrow-left')} Zurück</small><b>${esc(prev.title)}</b></a>` : ''}${next ? `<a class="pg next" href="#m/${next.id}"><small>Weiter ${I('arrow-right')}</small><b>${esc(next.title)}</b></a>` : `<a class="pg next" href="#pfad"><small>Geschafft ${I('arrow-right')}</small><b>Zum Lernpfad</b></a>`}</nav>
      </article>
      <aside class="mtoc" aria-label="Auf dieser Seite"><p class="lbl2">Auf dieser Seite</p><ul id="toc"></ul></aside>
    </div>`;
    updDone(m);
    $('#doneBtn').onclick = () => { DONE.has(m.id) ? DONE.delete(m.id) : DONE.add(m.id); saveDone(); updDone(m); };
    if (m.narration) $('#sayBtn').onclick = () => TTS.open(m.id, m.title, m.narration);
    if ($('#toSrc')) $('#toSrc').onclick = e => { e.preventDefault(); $('#msrc').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); };
    $('#openNav').onclick = () => openSheet('Module', `<div class="mnav">${navHTML(m)}</div>`, true);
    enhance(main);
    mountQuiz(m);
    buildToc(m);
    store.set('last', id);
  };

  /* ---------- Dialoge: Suche, Menü ---------- */
  const sheet = $('#sheet');
  function openSheet(title, html, side) {
    $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = html;
    sheet.classList.toggle('side', !!side);
    if (!sheet.open) sheet.showModal();
    const cur = $('[aria-current=page]', sheet); if (cur) cur.scrollIntoView({ block: 'center' });
  }
  $('#sheetClose').onclick = () => sheet.close();
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('a[href]')) sheet.close(); });
  $('#menuBtn').onclick = () => {
    const cur = (location.hash.slice(1) || 'start').split(/[:/]/)[0], key = cur === 'm' ? 'pfad' : cur;
    const items = [['start', 'compass', 'Start'], ['pfad', 'list', 'Lernpfad'], ['karte', 'cube', 'Landkarte'], ['simulator', 'play', 'Ablauf-Simulator'], ['pruefstand', 'wrench', 'AFO-Prüfstand'], ['afo', 'check', 'AFO-Verzeichnis'], ['roadmap', 'calendar', 'Roadmap'], ['glossar', 'book', 'Glossar'], ['quellen', 'doc', 'Quellen'], ['sprecher', 'speaker', 'Sprechertexte']];
    openSheet('Menü', `<nav class="sheet-nav">${items.map(([h, ic, t]) => `<a href="#${h}"${h === key ? ' aria-current="page"' : ''}>${I(ic)}${t}</a>`).join('')}</nav>`, false);
  };

  const sdlg = $('#searchDlg'), q = $('#q'), res = $('#results'), live = $('#sdLive');
  const norm = s => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + ' …' : s);
  /* Suche über Module, Landkarte, Abläufe (mit Schritten und Fehlerfällen), Prüfstände, AFOs, Glossar und Roadmap.
     Punkte: 6 Titel oder AFO-Nummer genau, 5 Titel beginnt mit der Eingabe, 4 ein Wort im Titel beginnt damit, 3 Titel enthält sie,
     2 Kurztext enthält sie, 1 nur der übrige Text. Gleichstand: Reihenfolge in GROUPS, dann Reihenfolge im Index.
     Ganz oben steht der beste Treffer, danach die Gruppen nach ihrem besten Treffer. */
  const GROUPS = ['Module', 'Landkarte', 'Abläufe', 'AFO-Prüfstand', 'AFOs', 'Glossar', 'Roadmap'], PER_GROUP = 5;
  // Link ins AFO-Verzeichnis mit Suchbegriff (js/ebenen.js liest #afo:q=<Suchbegriff>); ohne diese Funktion steht nur die Anzahl da
  const AFO_SEARCH = q => '#afo:q=' + encodeURIComponent(q);
  let IDX = null, act = -1, items = [], liveT = 0;
  const openGroups = new Set();
  const buildIdx = () => {
    const afos = a => (Array.isArray(a) ? a.join(' ') : '');
    IDX = [
      ...ORD.map(m => ({ g: 'Module', k: 'Modul', h: '#m/' + m.id, t: m.title, s: m.short || '', x: `${m.title} ${m.short} ${m.goals.join(' ')} ${m.key.join(' ')} ${strip(m.html)}` })),
      ...Object.values(TI.ebenen).flatMap(e => [{ g: 'Landkarte', k: 'Baustein', h: '#karte:' + e.node, t: e.title, s: e.summary || '', x: `${e.title} ${e.summary || ''}` },
        ...(e.parts || []).map(p => ({ g: 'Landkarte', k: 'Teil eines Bausteins', h: `#karte:${e.node}/${p.id}`, t: `${p.n} (${e.title})`, s: p.d || '', x: `${p.n} ${p.sub || ''} ${e.title} ${p.d || ''}` }))]),
      ...Object.values(TI.flows).flatMap(f => [
        { g: 'Abläufe', k: 'Ablauf', h: '#simulator:' + f.id, t: f.title, s: f.short || '', x: `${f.title} ${f.short || ''}` },
        ...(f.steps || []).map((st, i) => ({ g: 'Abläufe', k: 'Schritt in einem Ablauf', h: `#simulator:${f.id}/${i + 1}`, t: st.m, s: `Schritt ${i + 1} im Ablauf „${f.title}“`, x: `${st.m} ${strip(st.d || '')} ${afos(st.afo)} ${f.title}` })),
        ...(f.faults || []).map(fa => ({ g: 'Abläufe', k: 'Fehlerfall', h: `#simulator:${f.id}/${fa.id}`, t: `Fehlerfall: ${fa.n}`, s: `Im Ablauf „${f.title}“. ${strip(fa.d || '')}`, x: `Fehlerfall ${fa.n} ${strip(fa.d || '')} ${(fa.steps || []).map(st => `${st.m} ${afos(st.afo)}`).join(' ')} ${f.title}` }))
      ]),
      ...prList().map(p => ({ g: 'AFO-Prüfstand', k: 'Prüfstand', h: '#pruefstand:' + p.id, t: p.title, s: [p.product, Array.isArray(p.afos) && p.afos.length ? plural(p.afos.length, 'AFO', 'AFOs') : ''].filter(Boolean).join(' · '), x: `${p.title} ${p.product || ''} ${afos(p.afos)}` })),
      ...(window.EBENEN && EBENEN.rows ? EBENEN.rows() : []).map(r => ({ g: 'AFOs', k: 'AFO', h: '#afo:' + r.id, id: r.id, t: `${r.id} ${r.t}`, s: `${r.doc}${r.a && r.a.what ? ' · ' + r.a.what : r.abs ? ' · Abschnitt ' + r.abs : ''}`, x: `${r.id} ${r.id.replace(/[-_]/g, ' ')} ${r.id.replace(/[-_]/g, '')} ${r.t} ${r.doc} ${r.abs} ${(r.a && r.a.what) || ''}` })),
      ...TI.glossary.map(g => ({ g: 'Glossar', k: 'Begriff', h: g.mod && TI.byId[g.mod] ? '#m/' + g.mod : '#glossar', t: g.t, s: g.d, x: `${g.t} ${g.d}` })),
      ...TI.roadmap.items.map(r => ({ g: 'Roadmap', k: 'Roadmap', h: '#roadmap', t: r.n, s: `${r.h} · ${r.d}`, x: `${r.n} ${r.d}` }))
    ];
    IDX.forEach((e, i) => { e.i = i; e.x = norm(e.x); e.xw = ' ' + e.x.replace(/[^a-z0-9]+/g, ' '); e.n = norm(e.t); e.w = ' ' + e.n.replace(/[^a-z0-9]+/g, ' '); e.ns = norm(e.s); e.gi = GROUPS.indexOf(e.g); e.ni = e.id ? norm(e.id) : null; });
  };
  function scoreOf(e, v, vw, words) {
    // kurze Wörter (bis 3 Zeichen, z. B. eAU, HSK) nur am Wortanfang, sonst trifft „eau“ auch „beauftragt“
    if (!words.every(w => (w.length <= 3 && /^[a-z0-9]+$/.test(w) ? e.xw.includes(' ' + w) : e.x.includes(w)))) return 0;
    if (e.n === v || e.ni === v) return 6;
    if (e.n.startsWith(v) || (e.ni && e.ni.startsWith(v))) return 5;
    if (vw && e.w.includes(' ' + vw)) return 4;
    if (e.n.includes(v) || (words.length > 1 && words.every(w => e.n.includes(w)))) return 3;
    return e.ns.includes(v) || (words.length > 1 && words.every(w => e.ns.includes(w))) ? 2 : 1;
  }
  function announce(t) { clearTimeout(liveT); liveT = setTimeout(() => { live.textContent = t || ''; }, 700); }
  function renderResults(keep) {
    const raw = q.value.trim(), v = norm(raw);
    let n = 0, html = '', said = '';
    const opt = (e, best) => `<a href="${esc(e.h)}" role="option" id="sdo-${n++}" aria-selected="false">${best ? `<span class="sd-k">${esc(e.k)}</span>` : ''}<b>${esc(e.t)}</b>${e.s ? `<small>${esc(clip(e.s, 170))}</small>` : ''}</a>`;
    const group = (id, label, body) => `<div class="sd-grp${id === 'best' ? ' sd-best' : ''}" role="group" aria-labelledby="sdg-${id}"><div class="sd-g" id="sdg-${id}" role="presentation">${label}</div>${body}</div>`;
    if (v.length < 2) {
      const nu = nextUp(), last = TI.byId[store.get('last', '')];
      const sug = [nu && { h: '#m/' + nu.id, t: nu.title, s: 'Als Nächstes im Lernpfad' }, last && last !== nu && { h: '#m/' + last.id, t: last.title, s: 'Zuletzt geöffnet' }, { h: '#pfad', t: 'Lernpfad', s: 'Alle Stufen und Module' }, { h: '#karte', t: 'Landkarte', s: 'Alle Bausteine der TI mit Innenansicht' }, { h: '#simulator', t: 'Ablauf-Simulator', s: 'Abläufe Schritt für Schritt' }, { h: '#glossar', t: 'Glossar', s: 'Begriffe von A bis Z' }].filter(Boolean);
      html = group('sug', 'Vorschläge', sug.map(it => opt(it)).join(''));
    } else {
      if (!IDX) buildIdx();
      const words = v.split(/\s+/).filter(Boolean), vw = v.replace(/[^a-z0-9]+/g, ' ').trim(), hits = [];
      IDX.forEach(e => { const sc = scoreOf(e, v, vw, words); if (sc) hits.push({ e, sc }); });
      hits.sort((a, b) => b.sc - a.sc || a.e.gi - b.e.gi || a.e.i - b.e.i);
      if (!hits.length) { html = `<p class="sd-empty">Keine Treffer für „${esc(raw)}“.</p>`; said = 'Keine Treffer.'; }
      else {
        const best = hits[0], rest = hits.slice(1);
        const groups = GROUPS.map(g => [g, rest.filter(h => h.e.g === g)]).filter(([, l]) => l.length).sort((a, b) => b[1][0].sc - a[1][0].sc || GROUPS.indexOf(a[0]) - GROUPS.indexOf(b[0]));
        html = group('best', 'Bester Treffer', opt(best.e, true));
        groups.forEach(([g, l], gi) => {
          const shown = openGroups.has(g) ? l : l.slice(0, PER_GROUP), more = l.length > shown.length;
          let body = shown.map(h => opt(h.e)).join('');
          if (more && g === 'AFOs') body += AFO_SEARCH ? `<a class="sd-more" href="${esc(AFO_SEARCH(raw))}" role="option" id="sdo-${n++}" aria-selected="false">Alle Treffer im AFO-Verzeichnis anzeigen ${I('chevron')}</a>` : `<p class="sd-cnt" role="presentation">${shown.length} von ${l.length} AFOs. Genauer suchen, um die übrigen zu sehen.</p>`;
          else if (more) body += `<a class="sd-more" href="#" data-more="${esc(g)}" role="option" id="sdo-${n++}" aria-selected="false">Alle ${l.length} anzeigen ${I('chevron-down')}</a>`;
          html += group(gi, `${esc(g)} <span class="sd-n">${l.length}</span>`, body);
        });
        said = `${hits.length} Treffer. Bester Treffer: ${best.e.t}.`;
      }
    }
    res.innerHTML = html;
    items = $$('[role=option]', res);
    if (keep) return;
    res.scrollTop = 0; setAct(0, true); announce(said);
  }
  // „Alle n anzeigen“: Gruppe aufklappen, der erste neue Treffer wird aktiv
  function expand(g, focusIt) {
    const k = act, top = res.scrollTop;
    openGroups.add(g); renderResults(true);
    res.scrollTop = top; setAct(k);
    if (focusIt && items[act]) items[act].focus({ preventScroll: true });
  }
  // Aktiver Treffer: sichtbar markiert und per aria-activedescendant am Eingabefeld
  function setAct(k, quiet) {
    if (!items.length) { act = -1; q.removeAttribute('aria-activedescendant'); return; }
    act = (k + items.length) % items.length;
    items.forEach((a, j) => { a.classList.toggle('active', j === act); a.setAttribute('aria-selected', j === act ? 'true' : 'false'); });
    q.setAttribute('aria-activedescendant', items[act].id);
    if (!quiet) items[act].scrollIntoView({ block: 'nearest' });
  }
  function openSearch(pre) { if (sdlg.open) return; q.value = typeof pre === 'string' ? pre : ''; openGroups.clear(); renderResults(); sdlg.showModal(); q.focus(); }
  $('#searchBtn').onclick = () => openSearch();
  $('#searchClose').onclick = () => sdlg.close();
  q.addEventListener('input', () => { openGroups.clear(); renderResults(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
    else if (e.key === 'Enter') {
      const a = items[act >= 0 ? act : 0]; if (!a) return;
      e.preventDefault();
      if (a.dataset.more) expand(a.dataset.more, false);
      else { sdlg.close(); location.hash = a.getAttribute('href'); }
    }
  });
  res.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.more) { e.preventDefault(); act = items.indexOf(a); expand(a.dataset.more, true); return; }
    sdlg.close();
  });
  sdlg.addEventListener('close', () => { clearTimeout(liveT); live.textContent = ''; });
  sdlg.addEventListener('click', e => { if (e.target === sdlg) sdlg.close(); });
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openSearch(); }
    else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openSearch(); }
  });

  /* ---------- Popover für Quellen und ungeprüfte Aussagen ---------- */
  const pop = $('#pop'); let pinned = null;
  function showPop(el, html, cls) {
    pop.className = 'pop' + (cls ? ' ' + cls : ''); pop.innerHTML = html; pop.hidden = false;
    const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    const x = Math.min(innerWidth - pw - 12, Math.max(12, r.left + r.width / 2 - pw / 2));
    let y = r.top - ph - 8; if (y < 64) y = r.bottom + 8;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function hidePop() { pop.hidden = true; pinned = null; }
  const srcPop = a => { const s = TI.sources[a.dataset.src]; if (s) showPop(a, `<span class="pop-k">Quelle ${srcNo(a.dataset.src)}${s.k === 'sekundär' ? ' · Sekundärquelle' : ''}</span><b>${esc(s.t)}</b><br>${esc(s.p)}${s.v ? ' · ' + esc(s.v) : ''}`); };
  const uvPop = u => showPop(u, `<span class="pop-k">Nicht gegen eine Primärquelle geprüft</span>${esc(u.dataset.why || '')}`, 'uvp');
  document.addEventListener('mouseover', e => { const a = e.target.closest('cite.s a'); if (a) srcPop(a); const u = e.target.closest('.uv'); if (u && !pinned) uvPop(u); });
  document.addEventListener('mouseout', e => { if ((e.target.closest('cite.s a') || e.target.closest('.uv')) && !pinned) hidePop(); });
  document.addEventListener('focusin', e => { const a = e.target.closest && e.target.closest('cite.s a'); if (a) srcPop(a); const u = e.target.closest && e.target.closest('.uv'); if (u) uvPop(u); });
  document.addEventListener('focusout', e => { if (e.target.closest && (e.target.closest('cite.s a') || e.target.closest('.uv'))) hidePop(); });
  document.addEventListener('click', e => {
    const u = e.target.closest('.uv');
    if (u) { if (pinned === u) hidePop(); else { uvPop(u); pinned = u; } return; }
    if (!e.target.closest('#pop')) hidePop();
  });
  document.addEventListener('keydown', e => { const u = e.target.closest && e.target.closest('.uv'); if (u && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (pinned === u) hidePop(); else { uvPop(u); pinned = u; } } if (e.key === 'Escape') hidePop(); });
  window.addEventListener('resize', hidePop);

  /* ---------- Router ---------- */
  function cleanup() {
    mounted.forEach(r => { try { r.inst.destroy(); } catch (_) {} }); mounted = [];
    TTS.stop(); hidePop(); scrollState = null; $('#rp').hidden = true;
    if (sheet.open) sheet.close(); if (sdlg.open) sdlg.close();
  }
  let curView = null, curMap = null;
  function route() {
    const raw = decodeURIComponent(location.hash.slice(1)) || 'start';
    let view = raw, arg = null;
    if (raw.startsWith('m/')) { view = 'm'; arg = raw.slice(2); }
    else if (raw.includes(':')) { const k = raw.indexOf(':'); view = raw.slice(0, k); arg = raw.slice(k + 1); }
    if (!V[view]) view = 'start';
    // Landkarte: Wechsel der Ebene ohne Neuaufbau der 3D-Szene (Zurück-Taste des Browsers)
    if (view === 'karte' && curView === 'karte' && curMap && curMap.go) { curMap.go(arg || ''); return; }
    cleanup(); curMap = null;
    // Titel vor dem Aufbau setzen, damit Ansichten ihn mit TIW_TITLE verfeinern können
    TIW_TITLE(view === 'm' ? (TI.byId[arg] ? TI.byId[arg].title : 'Modul nicht gefunden') : TITLES[view] || '');
    V[view](arg); curView = view;
    const key = view === 'm' ? 'pfad' : view;
    $$('.topnav a').forEach(a => { if (a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!((view === 'quellen' || view === 'pfad' || view === 'sprecher') && arg)) window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  route();
})();
