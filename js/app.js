/* App: Routing, Ansichten, Fortschritt, Quiz, Suche */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const main = $('#main');
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('tiw-' + k)) ?? d; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('tiw-' + k, JSON.stringify(v)); } catch (_) {} }
  };
  let DONE = new Set(store.get('done', [])), SCORE = store.get('score', {});
  const saveDone = () => store.set('done', [...DONE]);
  const ORD = TI.ordered();
  const SRC_IDS = Object.keys(TI.sources);
  const srcNo = id => SRC_IDS.indexOf(id) + 1;
  let mounted = [];
  const cleanup = () => { mounted.forEach(m => m.destroy && m.destroy()); mounted = []; TTS.stop(); };

  // Thema
  const th = store.get('theme', null); if (th) document.documentElement.dataset.theme = th;
  $('#themeBtn').onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; store.set('theme', nx); route();
  };

  function enhance(root) {
    $$('cite.s', root).forEach(c => { const id = c.dataset.s, n = srcNo(id); c.innerHTML = n ? `<a href="#quellen:${id}" title="${esc(TI.sources[id].t)}">[${n}]</a>` : '[?]'; });
    $$('.map3dhost', root).forEach(h => {
      const go = () => mounted.push(TI3D.mount(h, { scenario: h.dataset.scen || null, nodes: h.dataset.nodes ? h.dataset.nodes.split(',') : [], full: !h.dataset.scen && !h.dataset.nodes }));
      if (typeof THREE !== 'undefined') go(); else window.addEventListener('load', go, { once: true });
    });
    $$('.simhost', root).forEach(h => { const f = TI.sims[h.dataset.sim]; if (f) f(h); else h.innerHTML = `<p class="src">Simulation „${esc(h.dataset.sim)}“ fehlt.</p>`; });
    $$('[data-dl=matrix]', root).forEach(b => b.onclick = () => download('pruefmatrix-vorlage.csv', '﻿AFO-ID;Version;Quelldokument;Kapitel;Anforderung (Kurztext);Schlüsselwort;Prüfmethode;Nachweis (Dokument, Version, Kapitel);Bewertung;Feststellung;Maßnahme;Frist;Nachprüfung\nA_00000-01;-01;gemSpec_…;…;…;MUSS;Dokumentenprüfung;…;erfüllt;;;;\n', 'text/csv'));
  }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const stageOf = n => TI.stages.find(s => s.n === n);
  const modsOf = n => ORD.filter(m => m.stage === n);
  const pct = () => Math.round(100 * ORD.filter(m => DONE.has(m.id)).length / ORD.length);
  const nextUp = () => ORD.find(m => !DONE.has(m.id)) || ORD[0];

  /* ---------- Ansichten ---------- */
  const V = {};
  V.start = () => {
    const nu = nextUp();
    main.innerHTML = `
    <section class="hero">
      <div class="eyebrow">Telematikinfrastruktur verstehen</div>
      <h1>Alle TI-Produkte.<br>Ein Lernpfad.</h1>
      <p class="lead">Von der Gesundheitskarte bis Zero Trust, von der Roadmap bis zum Sicherheitsgutachten. Interaktiv, in 3D und mit Quellen.</p>
      <div class="cta"><a class="btn" href="#m/${nu.id}">${pct() ? 'Weiterlernen: ' + esc(nu.title) : 'Lernpfad starten'}</a><a class="btn sec2" href="#karte">3D-Landkarte öffnen</a></div>
      <div class="kpis"><div><b>${TI.stages.length}</b><span>Stufen</span></div><div><b>${ORD.length}</b><span>Module</span></div><div><b>${Object.keys(TI3D.N).length}</b><span>Bausteine in 3D</span></div><div><b>${SRC_IDS.length}</b><span>Quellen</span></div><div><b>${pct()} %</b><span>dein Fortschritt</span></div></div>
    </section>
    <section class="sec"><h2>Die TI in 3D</h2><p>Ziehe zum Drehen, scrolle zum Zoomen, starte einen Ablauf und klicke auf Bausteine.</p><div class="map3dhost"></div></section>
    <section class="sec"><h2>Produkte und Themen</h2><div class="cards">${ORD.filter(m => m.stage >= 2 && m.stage <= 6).map(m => `<a class="card" href="#m/${m.id}"><div class="tile-ico">${m.icon || '•'}</div><h4>${esc(m.title)}</h4><p>${esc(m.short)}</p></a>`).join('')}</div></section>
    <section class="sec"><h2>Was dich erwartet</h2><div class="cards">
      <div class="card"><h4>Aufbauender Lernpfad</h4><p>Acht Stufen, jede baut auf der vorigen auf. Erledigte Module werden grün.</p></div>
      <div class="card"><h4>Simulationen</h4><p>Zertifikate prüfen, Zulassungsschritte ordnen, PoPP nachbauen, Nachweise zuordnen.</p></div>
      <div class="card"><h4>Roadmap 2026/2027</h4><p>Interaktive Zeitleiste nach der gematik-OneRoadmap Q4 2026.</p></div>
      <div class="card"><h4>Gutachter-Perspektive</h4><p>Zulassung, Sicherheits- und Produktgutachten, TR-03161 und der Weg einer ePA-App an den Markt.</p></div>
      <div class="card"><h4>Sprecher</h4><p>Jedes Modul hat einen Sprechertext zum Anhören.</p></div>
      <div class="card"><h4>Quellen</h4><p>Belegte Aussagen mit Fundstelle, ungeprüfte gestrichelt markiert.</p></div></div></section>`;
    enhance(main);
  };
  V.pfad = () => {
    main.innerHTML = `<section class="sec narrow" style="max-width:1080px"><div class="eyebrow">Lernpfad</div><h1>Schritt für Schritt</h1>
      <p>Dein Fortschritt: ${pct()} %</p><div class="bar"><i style="width:${pct()}%"></i></div>
      <div class="stages">${TI.stages.map(s => { const ms = modsOf(s.n), d = ms.every(m => DONE.has(m.id)); return `
        <div class="stage ${d ? 'done' : ''}"><div class="num">${d ? '✓' : s.n}</div><div><h3>${esc(s.title)}</h3><p>${esc(s.sub)}</p>
        <div class="mods">${ms.map(m => `<a class="mod ${DONE.has(m.id) ? 'done' : ''}" href="#m/${m.id}"><span class="dot"></span>${esc(m.title)} <small>${m.minutes} min</small></a>`).join('')}</div></div></div>`; }).join('')}</div>
      <div class="actions"><button class="btn small ghost" id="reset">Fortschritt zurücksetzen</button></div></section>`;
    $('#reset').onclick = () => { if (confirmInline($('#reset'))) { DONE.clear(); SCORE = {}; saveDone(); store.set('score', {}); route(); } };
  };
  function confirmInline(btn) { if (btn.dataset.sure) return true; btn.dataset.sure = 1; btn.textContent = 'Wirklich zurücksetzen? Nochmal klicken.'; return false; }
  V.karte = () => {
    main.innerHTML = `<section class="sec"><div class="eyebrow">3D-Landkarte</div><h1>Die Telematikinfrastruktur</h1><p>Fünf Zonen, ${Object.keys(TI3D.N).length} Bausteine, ${Object.keys(TI3D.SCEN).length} Abläufe. Wähle einen Ablauf oder klicke auf ein Element.</p><div class="map3dhost"></div>
    <p class="src">Vereinfachte Lerndarstellung, keine vollständige Architektur. Die Platzierung des sektoralen IdP in der Plattform-Zone dient der Übersicht; betrieben wird er von bzw. für die Krankenkasse.</p></section>`;
    enhance(main);
  };
  V.roadmap = () => {
    main.innerHTML = `<section class="sec"><div class="eyebrow">Roadmap</div><h1>Was 2026 bis 2028 kommt</h1><p>Nach der gematik-OneRoadmap Q4 2026 (Stand ${TI.roadmap.meta.stand}). Klicke auf eine Karte, um zum passenden Modul zu kommen. Mehr zur Lesart im Modul <a href="#m/roadmap-lesen">Die gematik-Roadmap lesen</a>.</p><div class="simhost" data-sim="roadmap"></div></section>`;
    enhance(main);
  };
  V.glossar = () => {
    const g = TI.glossary.slice().sort((a, b) => a.t.localeCompare(b.t, 'de'));
    main.innerHTML = `<section class="sec"><div class="eyebrow">Glossar</div><h1>Begriffe von A bis Z</h1><p><input id="gf" type="search" placeholder="Begriff filtern …" style="padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--panel);width:min(360px,100%)"></p>
      <dl class="gl">${g.map(x => `<div data-t="${esc((x.t + ' ' + x.d).toLowerCase())}"><dt>${esc(x.t)}</dt><dd>${esc(x.d)}${x.mod && TI.byId[x.mod] ? ` <a href="#m/${x.mod}">Modul</a>` : ''}</dd></div>`).join('')}</dl></section>`;
    $('#gf').oninput = e => { const q = e.target.value.toLowerCase(); $$('.gl > div').forEach(d => d.hidden = !d.dataset.t.includes(q)); };
  };
  V.quellen = (focus) => {
    main.innerHTML = `<section class="sec narrow"><div class="eyebrow">Quellen</div><h1>Quellenverzeichnis</h1>
      <p>Primärquellen sind Dokumente von gematik, BSI, BMG und Gesetzestexte. Sekundärquellen (Presse, Beratungsunternehmen) sind nur dort verwendet, wo keine Primärquelle eingesehen wurde, und sollten vor einer Verwendung in Gutachten durch das Original ersetzt werden.</p>
      <ol class="srcs">${SRC_IDS.map(id => { const s = TI.sources[id]; const used = ORD.filter(m => m.sources.includes(id)); return `<li id="src-${id}"><b>${esc(s.t)}</b>. ${esc(s.p)}, ${esc(s.v)}. <span class="chip ${s.k === 'primär' ? 'g' : 'o'}">${s.k}</span><br><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.u)}</a>${used.length ? `<br><span class="src">Verwendet in: ${used.map(m => `<a href="#m/${m.id}">${esc(m.title)}</a>`).join(', ')}</span>` : ''}</li>`; }).join('')}</ol></section>`;
    if (focus) { const el = $('#src-' + focus); if (el) { el.scrollIntoView({ block: 'center' }); el.style.background = 'var(--panel)'; } }
  };
  V.sprecher = () => {
    main.innerHTML = `<section class="sec narrow"><div class="eyebrow">Sprecher</div><h1>Sprechertexte</h1>
      <p>Jedes Modul hat einen Sprechertext. Ohne Aufnahmen liest die Sprachausgabe deines Browsers vor. Sind unter <code>audio/</code> vorproduzierte Dateien vorhanden (etwa mit ElevenLabs erzeugt, siehe README), spielt die Seite diese automatisch ab.</p>
      <div class="actions"><button class="btn small" id="dlall">Alle Texte als Datei herunterladen</button></div>
      ${ORD.map(m => `<h3>${esc(m.title)} <button class="btn small ghost" data-say="${m.id}">▶ Anhören</button> ${window.TIW_AUDIO && TIW_AUDIO.files[m.id] ? '<span class="chip g">Aufnahme vorhanden</span>' : ''}</h3><div class="narr">${esc(m.narration || '')}</div>`).join('')}</section>`;
    $$('[data-say]').forEach(b => b.onclick = () => { const m = TI.byId[b.dataset.say]; TTS.open(m.id, m.title, m.narration); });
    $('#dlall').onclick = () => download('sprechertexte.txt', ORD.map(m => `### ${m.id} – ${m.title}\n\n${m.narration}\n`).join('\n'));
  };

  /* Modul */
  function quizHTML(qs) {
    return `<div class="quiz" aria-live="polite"><h3>Quiz</h3>${qs.map((q, i) => `<div class="qq" data-i="${i}"><p>${i + 1}. ${esc(q.q)}</p><div class="qa">${q.a.map((a, j) => `<button data-j="${j}">${esc(a)}</button>`).join('')}</div><div class="qe" hidden></div></div>`).join('')}<p class="qscore"></p></div>`;
  }
  function bindQuiz(root, qs, m, need) {
    let answered = 0, right = 0;
    $$('.qq', root).forEach(el => {
      const q = qs[+el.dataset.i];
      $$('button', el).forEach(b => b.onclick = () => {
        if (el.dataset.done) return; el.dataset.done = 1; answered++;
        const j = +b.dataset.j; if (j === q.c) right++;
        b.classList.add(j === q.c ? 'right' : 'wrong'); $$('button', el)[q.c].classList.add('right');
        const e = $('.qe', el); e.hidden = false; e.textContent = (j === q.c ? 'Richtig. ' : 'Nicht ganz. ') + (q.e || '');
        if (answered === qs.length) {
          const p = Math.round(100 * right / qs.length); SCORE[m.id] = Math.max(SCORE[m.id] || 0, p); store.set('score', SCORE);
          const ok = p >= need; if (ok) { DONE.add(m.id); saveDone(); updDone(m); }
          $('.qscore', root).innerHTML = `${right} von ${qs.length} richtig (${p} %). ${ok ? 'Bestanden, Modul erledigt.' : `Ab ${need} % gilt das Modul als erledigt.`} <button class="btn small ghost qagain">Nochmal</button>`;
          $('.qagain', root).onclick = () => route();
        }
      });
    });
  }
  function updDone(m) {
    const b = $('#doneBtn'); if (b) b.textContent = DONE.has(m.id) ? '✓ Erledigt' : 'Als erledigt markieren';
    $$('.side a').forEach(a => a.classList.toggle('done', DONE.has(a.dataset.id)));
  }
  V.m = (id) => {
    const m = TI.byId[id]; if (!m) return V.start();
    const i = ORD.indexOf(m), prev = ORD[i - 1], next = ORD[i + 1], st = stageOf(m.stage);
    let qs = m.quiz;
    if (m.finalQuiz) { const all = ORD.filter(x => !x.finalQuiz).flatMap(x => x.quiz); for (let k = all.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [all[k], all[r]] = [all[r], all[k]]; } qs = all.slice(0, 15); }
    main.innerHTML = `<div class="mwrap"><nav class="side" aria-label="Module">${TI.stages.map(s => `<h4>${s.n} · ${esc(s.title)}</h4>${modsOf(s.n).map(x => `<a href="#m/${x.id}" data-id="${x.id}" class="${DONE.has(x.id) ? 'done' : ''}" ${x.id === id ? 'aria-current="true"' : ''}><span class="dot"></span>${esc(x.title)}</a>`).join('')}`).join('')}</nav>
      <article><header class="mhead"><div class="eyebrow">Stufe ${m.stage} · ${esc(st ? st.title : '')}</div><h1 style="font-size:clamp(30px,4.4vw,48px)">${esc(m.title)}</h1>
        <div class="meta"><span class="chip">${m.minutes} Minuten</span>${m.sources.length ? `<span class="chip">${m.sources.length} Quellen</span>` : ''}${SCORE[m.id] != null ? `<span class="chip g">Quiz bestes Ergebnis ${SCORE[m.id]} %</span>` : ''}</div>
        <div class="actions">${m.narration ? '<button class="btn small" id="sayBtn">▶ Anhören</button>' : ''}<button class="btn small ghost" id="doneBtn"></button></div></header>
        ${m.html}
        ${m.sources.length ? `<h3>Quellen dieses Moduls</h3><ol class="srcs">${m.sources.map(s => TI.sources[s] ? `<li value="${srcNo(s)}"><a href="${esc(TI.sources[s].u)}" target="_blank" rel="noopener">${esc(TI.sources[s].t)}</a> <span class="src">(${esc(TI.sources[s].p)}, ${esc(TI.sources[s].v)})</span></li>` : '').join('')}</ol>` : ''}
        ${qs.length ? quizHTML(qs) : ''}
        <nav class="pager">${prev ? `<a href="#m/${prev.id}"><small>Zurück</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#m/${next.id}" style="text-align:right"><small>Weiter</small>${esc(next.title)}</a>` : `<a href="#pfad"><small>Fertig</small>Zum Lernpfad</a>`}</nav></article></div>`;
    updDone(m);
    $('#doneBtn').onclick = () => { DONE.has(m.id) ? DONE.delete(m.id) : DONE.add(m.id); saveDone(); updDone(m); };
    if (m.narration) $('#sayBtn').onclick = () => TTS.open(m.id, m.title, m.narration);
    enhance(main);
    if (qs.length) bindQuiz(main, qs, m, m.finalQuiz ? 80 : 70);
    store.set('last', id);
  };

  /* Suche */
  const IDX = [
    ...ORD.map(m => ({ h: '#m/' + m.id, t: m.title, s: 'Modul · ' + m.short, x: (m.title + ' ' + m.short + ' ' + m.html.replace(/<[^>]+>|\$\{[^}]+\}/g, ' ')).toLowerCase() })),
    ...TI.glossary.map(g => ({ h: g.mod ? '#m/' + g.mod : '#glossar', t: g.t, s: 'Glossar · ' + g.d, x: (g.t + ' ' + g.d).toLowerCase() })),
    ...TI.roadmap.items.map(r => ({ h: '#roadmap', t: r.n, s: 'Roadmap ' + r.h + ' · ' + r.d, x: (r.n + ' ' + r.d).toLowerCase() }))
  ];
  const q = $('#q'), res = $('#results');
  q.oninput = () => {
    const v = q.value.trim().toLowerCase(); if (v.length < 2) { res.hidden = true; return; }
    const words = v.split(/\s+/);
    const hits = IDX.map(e => ({ e, sc: words.every(w => e.x.includes(w)) ? (e.t.toLowerCase().includes(v) ? 2 : 1) : 0 })).filter(h => h.sc).sort((a, b) => b.sc - a.sc).slice(0, 12);
    res.innerHTML = hits.length ? hits.map(h => `<a href="${h.e.h}">${esc(h.e.t)}<small>${esc(h.e.s.slice(0, 120))}</small></a>`).join('') : '<p class="src" style="padding:10px">Nichts gefunden.</p>';
    res.hidden = false;
  };
  q.onkeydown = e => { if (e.key === 'Escape') { q.value = ''; res.hidden = true; } if (e.key === 'Enter') { const a = $('a', res); if (a) location.hash = a.getAttribute('href'); } };
  res.onclick = () => { res.hidden = true; q.value = ''; };
  document.addEventListener('click', e => { if (!e.target.closest('.results,.search')) res.hidden = true; });

  /* Router */
  function route() {
    cleanup();
    const h = decodeURIComponent(location.hash.slice(1)) || 'start';
    const [view, arg] = h.startsWith('m/') ? ['m', h.slice(2)] : h.includes(':') ? h.split(':') : [h, null];
    (V[view] || V.start)(arg);
    $$('.topnav a').forEach(a => { if (a.dataset.nav === (view === 'm' ? 'pfad' : view)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!(view === 'quellen' && arg)) window.scrollTo(0, 0);
    const m = view === 'm' && TI.byId[arg];
    document.title = (m ? m.title + ' – ' : '') + 'TI-Lernwelt';
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  route();
})();
