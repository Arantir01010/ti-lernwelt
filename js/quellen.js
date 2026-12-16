/* Quellenstand und AFO-Listen der Steckbriefe in der Oberfläche (Daten aus tools/quellen-update.mjs, Anleitung: ANLEITUNG-UPDATES.md).
   QUELLEN.standHinweis()                    Hinweis oben auf der Quellenseite: Datum der letzten Prüfung, Link zur Anleitung
   QUELLEN.standTag(id)                      kleines Etikett je Quelle: aktuell, neuere Version verfügbar, Seite geändert …
   QUELLEN.produktFilter(cur)                Auswahl „Produkt“ im AFO-Verzeichnis (leer ohne TI.produkte)
   QUELLEN.produktArg(arg, ST)               #afo:p=<Steckbrief> öffnet die Produktansicht
   QUELLEN.produktListe(main, ST)            alle AFOs eines Steckbriefs nach Prüfverfahren, mit Stand der Erklärung (true, wenn gezeigt)
   QUELLEN.afoHinweis(id)                    Hinweis auf der Einzelseite, wenn Titel oder Endung in einer anderen Fassung abweichen
   QUELLEN.afoInSteckbriefen(id)             Abschnitt „In Steckbriefen“ der Einzelseite
   QUELLEN.nurSteckbrief(main, id, enhance)  Einzelseite für AFOs, die nur in einem Steckbrief stehen (true, wenn gezeigt)
   Daten nur lesend: TI.stand, TI.produkte, TI.register, TI.afos, TI.sources. Fehlen sie, bleibt alles wie bisher. */
window.QUELLEN = (function () {
  'use strict';

  /* ---------- Helfer ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (window.ICON ? ICON(n, c) : '');
  const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const such = s => (window.EBENEN && EBENEN.fold ? EBENEN.fold(s) : norm(s));   // Suche wie im übrigen Verzeichnis: auch ue für ü
  const natural = (a, b) => String(a).localeCompare(String(b), 'de', { numeric: true, sensitivity: 'base' });
  const de = iso => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const basis = id => String(id).replace(/-\d{2}$/, '');
  const obj = v => (v && typeof v === 'object' ? v : null);
  const stand = () => obj(window.TI && TI.stand);
  const PR = () => obj(window.TI && TI.produkte) || {};
  const pvName = s => String(s || '').replace(/\s*\(gem[^)]*\)/g, '').trim();
  const docTyp = name => (String(name).match(/^(gem[A-Z][A-Za-z]*?)_/) || [])[1] || '';
  const TYPV = { gemProdT: 'Produkttypversion', gemAnbT: 'Anbietertypversion', gemSST: 'Schnittstellenversion', gemAnw: 'Anwendungsversion', gemVZ: 'Anbietertypversion' };
  const TYPG = [['gemProdT', 'Produkttypen'], ['gemAnbT', 'Anbietertypen'], ['gemSST', 'Schnittstellen der Clientsysteme'], ['gemAnw', 'Anwendungen'], ['gemVZ', 'AFO-Verzeichnisse']];
  // Fassung eines Dokuments in Worten, zum Beispiel "Version 1.0.0 vom 27.10.2026 (Produkttypversion 1.10.3-0)"
  const fassung = (d, typ) => {
    if (!d) return '';
    const v = d.version ? `Version ${d.version}` : '', t = d.datum ? `vom ${de(d.datum)}` : '';
    const tv = d.typVersion ? `${TYPV[typ || d.typ] || 'Typversion'} ${d.typVersion}` : '';
    return [[v, t].filter(Boolean).join(' '), tv ? `(${tv})` : ''].filter(Boolean).join(' ');
  };
  // Link auf eine AFO im Original: genaue Fassung, wenn der Steckbrief sie nennt, sonst die aktuelle Fassung
  function originalLink(id, dok, fass) {
    const typ = docTyp(dok); if (!typ || !/^[A-Za-z0-9_.-]+$/.test(dok)) return '';
    const seg = fass && /^\d+(\.\d+)+$/.test(fass) ? `${dok}_V${fass}` : fass && fass.startsWith(dok + '_') && /^[A-Za-z0-9_.-]+$/.test(fass) ? fass : 'latest';
    const reg = window.TI && TI.register && TI.register.docs && TI.register.docs[dok];
    const base = seg === 'latest' && reg && reg.url_latest ? reg.url_latest : `https://gemspec.gematik.de/docs/${typ}/${dok}/${seg}/`;
    return `${base}#${encodeURIComponent(id)}`;
  }

  /* ---------- Quellenseite ---------- */
  // Anleitung: auf GitHub Pages die gerenderte Datei im Repository (Pages zeigt .md nur als Text), sonst die Datei daneben
  function anleitung() {
    const m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname || '');
    if (!m) return 'ANLEITUNG-UPDATES.md';
    const seg = location.pathname.split('/').filter(Boolean)[0];
    const repo = seg && !/\.html?$/i.test(seg) ? seg : location.hostname;   // Projektseite /<repo>/ oder Benutzerseite <name>.github.io
    return `https://github.com/${m[1]}/${repo}/blob/main/ANLEITUNG-UPDATES.md`;
  }
  // Seite hat sich geändert, und noch niemand hat die Änderung bestätigt (bestaetigt im Register)
  const offenGeaendert = w => !!(w && w.geaendert && !(w.bestaetigt && w.bestaetigt >= w.geaendert));
  function standHinweis() {
    const s = stand(); if (!s || !s.geprueft) return '';
    const q = Object.values(obj(s.quellen) || {}), w = Object.values(obj(s.weitere) || {});
    const n = st => q.filter(x => x && x.status === st && !x.bewusst).length;
    const akt = n('aktuell'), neu = n('neuer'), ge = w.filter(offenGeaendert).length;
    const teile = [akt ? `${plural(akt, 'Quelle ist', 'Quellen sind')} auf dem neuesten Stand` : '', neu ? `für ${plural(neu, 'Quelle', 'Quellen')} gibt es eine neuere Version` : '', ge ? `${plural(ge, 'Seite hat', 'Seiten haben')} sich geändert` : ''].filter(Boolean);
    const erst = s.modus === 'erstbefuellung';
    return `<aside class="note q-stand" aria-label="Stand der Quellen">${ic('refresh')}<div>
      <p><b>Quellen geprüft am ${esc(de(s.geprueft))}.</b>${teile.length ? ' ' + esc(teile.join(', ')) + '.' : ''}</p>
      <p>${erst ? 'Diese erste Prüfung stammt aus der Recherche. Ab jetzt sieht ein Skript jede Woche nach, ob die gematik neuere Versionen veröffentlicht hat.' : 'Ein Skript sieht jede Woche nach, ob die gematik neuere Versionen veröffentlicht hat und ob sich Gesetze oder Seiten von BSI und Fachportal geändert haben.'} Quellen ohne Etikett werden nicht oder noch nicht automatisch geprüft. <a href="${esc(anleitung())}" target="_blank" rel="noopener">So funktioniert die Prüfung</a></p>
    </div></aside>`;
  }
  const tag = (cls, txt, extra) => `<span class="q-tag${cls ? ' ' + cls : ''}">${esc(txt)}${extra || ''}</span>`;
  let WURL = null;
  function standTag(id) {
    const s = stand(); if (!s) return '';
    const q = obj(s.quellen) && s.quellen[id];
    if (q) {
      const d = (obj(s.docs) || {})[q.doc] || {}, am = de(d.geprueft || s.geprueft);
      const fehl = d.fehler ? `, letzte Prüfung am ${de(d.versuch)} fehlgeschlagen` : '';
      const src = window.TI && TI.sources[id];
      const neuLink = d.url && (!src || src.u !== d.url) ? ` <a href="${esc(d.url)}" target="_blank" rel="noopener">Aktuelle Fassung</a>` : '';
      if (q.status === 'aktuell') return tag('ok', `aktuell, geprüft am ${am}${fehl}`);
      if (q.status === 'neuer' && q.bewusst) return tag('alt', `ältere Fassung bewusst zitiert, aktuell ist ${fassung(d)}.`, neuLink);
      if (q.status === 'neuer') return tag('neu', `neuere ${fassung(d)} verfügbar.`, neuLink);
      if (q.status === 'unklar') return tag('', `Version nicht eindeutig zuzuordnen, geprüft am ${am}`);
      if (q.status === 'fehler') return tag('', `Prüfung fehlgeschlagen${d.versuch ? ' am ' + de(d.versuch) : ''}`);
      return '';
    }
    // weitere Quellen: über die ID oder dieselbe Adresse (eine Adresse wird nur einmal geprüft)
    const W = obj(s.weitere) || {};
    let w = W[id];
    if (!w) {
      const src = window.TI && TI.sources[id];
      if (!WURL) { WURL = {}; Object.values(W).forEach(x => { if (x && x.url) WURL[x.url] = x; }); }
      w = src && WURL[src.u];
    }
    if (!w) return '';
    const fehl = w.fehler && w.status !== 'fehler' ? `, letzte Prüfung am ${de(w.versuch)} fehlgeschlagen` : '';
    if (offenGeaendert(w)) return tag('neu', `Seite am ${de(w.geaendert)} geändert, Inhalt noch nicht geprüft${fehl}`);
    if (w.status === 'geaendert' || w.status === 'unveraendert') return tag('ok', `unverändert${w.seit ? ' seit ' + de(w.seit) : ''}, geprüft am ${de(w.geprueft)}${fehl}`);
    if (w.status === 'erfasst') return tag('ok', `erfasst am ${de(w.seit || w.geprueft)}, wird ab jetzt auf Änderungen geprüft${fehl}`);
    if (w.status === 'fehler') return tag('', `Prüfung fehlgeschlagen${w.versuch ? ' am ' + de(w.versuch) : ''}`);
    return '';
  }

  /* ---------- Steckbriefe: Vorkommen je AFO ---------- */
  let BYID = null;
  // AFO → Vorkommen in Steckbriefen [{ sb, id, titel, dok, fass, pv: [..] }]
  function vorkommen() {
    if (BYID) return BYID;
    BYID = {};
    const P = PR();
    Object.keys(P).forEach(sb => {
      const seen = {};
      ((obj(P[sb]) || {}).afos || []).forEach(r => {
        if (!Array.isArray(r) || !r[0]) return;
        if (!seen[r[0]]) { seen[r[0]] = { sb, id: r[0], titel: r[1] || '', dok: r[2] || '', fass: r[4] || '', pv: [] }; (BYID[r[0]] = BYID[r[0]] || []).push(seen[r[0]]); }
        const pv = pvName(r[3]); if (pv && !seen[r[0]].pv.includes(pv)) seen[r[0]].pv.push(pv);
      });
    });
    return BYID;
  }
  // gleiche Nummer mit anderer Endung (zum Beispiel A_23004 und A_23004-01)
  const verwandt = (id, pool) => Object.keys(pool).filter(x => x !== id && basis(x) === basis(id)).sort(natural);
  // Stand einer AFO in der Lernwelt: e erklärt (mit eigener Erklärung), o eingeordnet (im Verzeichnis, ohne Erklärung), n nur im Steckbrief
  const statusVon = id => { const a = TI.afos[id]; return a ? (a.what ? 'e' : 'o') : 'n'; };
  const ST_TXT = { e: 'erklärt', o: 'eingeordnet', n: 'nur im Steckbrief' };
  // Reihenfolge der Prüfverfahren wie in den Steckbriefen (funktional, sicherheitstechnisch, betrieblich)
  const REIHE = ['Produkttest/Produktübergreifender Test', 'Herstellererklärung funktionale Eignung', 'Anbietererklärung funktionale Eignung', 'Produktgutachten', 'CC-Evaluierung oder Produktgutachten', 'Prüfung durch CC-Prüfstelle', 'Beschleunigte Sicherheitszertifizierung (BSZ)', 'Herstellererklärung sicherheitstechnische Eignung', 'Anbietererklärung sicherheitstechnische Eignung', 'Sicherheitsgutachten', 'Prozessprüfung betriebliche Eignung', 'Anbietererklärung betriebliche Eignung', 'Herstellererklärung betriebliche Eignung', 'Betriebshandbuch betriebliche Eignung', 'Konformitätsbestätigung', 'Herstellererklärung'];
  const rang = pv => { const i = REIHE.indexOf(pv); return i < 0 ? 99 : i; };

  /* ---------- AFO-Verzeichnis: Auswahl „Produkt“ ---------- */
  const mitAfos = () => { const P = PR(); return Object.keys(P).filter(k => obj(P[k]) && Array.isArray(P[k].afos) && P[k].afos.length); };
  function produktFilter(cur) {
    const P = PR(), keys = mitAfos();
    if (!keys.length) return '';
    const anz = k => new Set(P[k].afos.map(r => r && r[0])).size;
    const opt = k => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(P[k].produkt || k)} (${anz(k)})</option>`;
    const byName = (a, b) => natural(P[a].produkt || a, P[b].produkt || b);
    const known = new Set(TYPG.map(g => g[0]));
    const groups = TYPG.map(([t, l]) => [l, keys.filter(k => docTyp(k) === t).sort(byName)]).concat([['Weitere', keys.filter(k => !known.has(docTyp(k))).sort(byName)]]).filter(g => g[1].length);
    return `<label class="afo-f q-pf"><span>Produkt</span><select id="afoP"><option value=""${cur ? '' : ' selected'}>Alle Produkte</option>${groups.map(([l, ks]) => `<optgroup label="${esc(l)}">${ks.map(opt).join('')}</optgroup>`).join('')}</select></label>`;
  }
  function produktArg(arg, ST) {
    const m = /^p=(.*)$/.exec(arg || '');
    if (!m) return arg;
    ST.p = PR()[m[1]] ? m[1] : '';
    return '';
  }
  // Die Adresse der Liste (#afo:p=…&q=…) schreibt js/ebenen.js nach jedem Aufbau, auch für Produkt und Stand.
  // Auswahllisten (Baustein, Dokument, Prüfverfahren) in der Produktansicht auf den Steckbrief umstellen, danach wiederherstellen
  const ORIG = new WeakMap();
  function auswahl(sel, opts, ST, key, tag) {
    if (!sel) return;
    if (opts) {
      if (!ORIG.has(sel)) ORIG.set(sel, sel.innerHTML);
      const cur = ST[key] || '';
      if (sel.dataset.qFor === tag + '\u0001' + cur) return;
      if (cur && !opts.some(o => o[0] === cur)) opts.push([cur, `${cur === '-' ? 'Ohne Angabe' : cur} (0)`]);
      sel.innerHTML = opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
      sel.value = cur; sel.dataset.qFor = tag + '\u0001' + cur;
    } else {
      if (ORIG.has(sel)) { sel.innerHTML = ORIG.get(sel); ORIG.delete(sel); delete sel.dataset.qFor; }
      // ein Wert aus der Produktansicht, den die ganze Liste nicht kennt, gilt nicht weiter
      if (ST[key] && ![...sel.options].some(o => o.value === ST[key])) ST[key] = '';
      if (sel.value !== ST[key]) sel.value = ST[key];
    }
  }
  function ordnenText(main, p) {
    const b = main.querySelector('.afo-ord .seg button[data-g="k"], .afo-bar2 .seg button[data-g="k"]'); if (!b) return;
    if (b.dataset.qText == null) b.dataset.qText = b.textContent;
    b.textContent = p ? 'Prüfverfahren' : b.dataset.qText;
  }

  /* ---------- AFO-Verzeichnis: Produktansicht ---------- */
  function produktListe(main, ST) {
    const page = main.querySelector('.afo-page'), res = main.querySelector('#afoRes');
    if (ST.p && !obj(PR()[ST.p])) ST.p = '';
    if (!ST.p) ST.ps = '';                                  // Stand gilt nur mit Produkt; beim Wechsel des Produkts setzt js/ebenen.js ihn zurück
    const p = ST.p ? PR()[ST.p] : null, $ = s => main.querySelector(s);
    if (page) page.classList.toggle('q-pmode', !!p);
    if (!p || !res) {
      ['afoK', 'afoD', 'afoC'].forEach((s, i) => auswahl($('#' + s), null, ST, 'kdc'[i]));
      ordnenText(main, false);
      return false;
    }
    const I = window.EBENEN && EBENEN.index ? EBENEN.index() : { map: {}, flow: {} };
    const E = k => (k && TI.ebenen[k]) || null;
    // Zeilen je AFO zusammenfassen (eine AFO kann unter mehreren Prüfverfahren stehen)
    const by = new Map();
    (p.afos || []).forEach(r => {
      if (!Array.isArray(r) || !r[0]) return;
      let x = by.get(r[0]);
      if (!x) { x = { id: r[0], titel: r[1] || '', dok: r[2] || '', pv: [], st: statusVon(r[0]), a: TI.afos[r[0]] || null }; by.set(r[0], x); }
      const pv = pvName(r[3]); if (pv && !x.pv.includes(pv)) x.pv.push(pv);
    });
    const alle = [...by.values()].sort((a, b) => natural(a.id, b.id));
    alle.forEach(x => {
      x.locs = I.map[x.id] || [];
      x.rel = x.a ? [] : verwandt(x.id, TI.afos);
      x.x = such([x.id, x.id.replace(/[-_]/g, ''), x.titel, x.dok, x.pv.join(' '), x.a ? x.a.t : '', x.a && x.a.what ? x.a.what : ''].join(' '));
    });
    // Auswahllisten mit den Werten dieses Steckbriefs
    const zaehl = f => { const m = new Map(); alle.forEach(x => f(x).forEach(v => m.set(v, (m.get(v) || 0) + 1))); return m; };
    const kN = zaehl(x => [...new Set(x.locs.map(l => l.k))]), dN = zaehl(x => (x.dok ? [x.dok] : [])), cN = zaehl(x => x.pv);
    const reihe = window.TI3D && TI3D.N ? Object.keys(TI3D.N) : Object.keys(TI.ebenen);
    const ohneOrt = alle.filter(x => !x.locs.length).length, ohnePv = alle.filter(x => !x.pv.length).length;
    auswahl($('#afoK'), [['', 'Alle Bausteine'], ...reihe.filter(k => kN.has(k) && E(k)).map(k => [k, `${E(k).title} (${kN.get(k)})`]), ...(ohneOrt ? [['-', `Nicht in der Landkarte (${ohneOrt})`]] : [])], ST, 'k', ST.p);
    auswahl($('#afoD'), [['', 'Alle Dokumente'], ...[...dN.keys()].sort(natural).map(d => [d, `${d} (${dN.get(d)})`])], ST, 'd', ST.p);
    auswahl($('#afoC'), [['', 'Alle Prüfverfahren'], ...[...cN.keys()].sort((a, b) => rang(a) - rang(b) || natural(a, b)).map(c => [c, `${c} (${cN.get(c)})`]), ...(ohnePv ? [['-', `Ohne Angabe (${ohnePv})`]] : [])], ST, 'c', ST.p);
    ordnenText(main, true);
    // Suche und Filter
    const roh = ST.q.trim().split(/\s+/).filter(Boolean), words = such(ST.q.trim()).split(/\s+/).filter(Boolean);
    const passt = x => words.every(w => x.x.includes(w)) && (!ST.k || (ST.k === '-' ? !x.locs.length : x.locs.some(l => l.k === ST.k))) && (!ST.d || x.dok === ST.d || (x.a && x.a.doc === ST.d)) && (!ST.c || (ST.c === '-' ? !x.pv.length : x.pv.includes(ST.c)));
    const vor = alle.filter(passt);                       // nach Suche und Filtern, vor der Auswahl des Stands
    const hit = ST.ps ? vor.filter(x => x.st === ST.ps) : vor;
    const zahl = s => vor.filter(x => x.st === s).length;
    const total = alle.length, aktiv = !!(ST.q.trim() || ST.k || ST.d || ST.c || ST.ps);
    const setz = (s, f) => { const el = $(s); if (el) f(el); };   // Elemente des Verzeichnisses (js/ebenen.js), falls vorhanden
    setz('#afoN', el => { el.textContent = aktiv ? `${hit.length} von ${plural(total, 'AFO', 'AFOs')} im Steckbrief` : `${plural(total, 'AFO', 'AFOs')} im Steckbrief`; });
    setz('#afoReset', el => { el.hidden = false; });
    const nf = [ST.p, ST.k, ST.d, ST.c].filter(Boolean).length; setz('#afoFn', el => { el.innerHTML = nf ? `${nf}<span class="sr"> aktiv</span>` : ''; });
    // Kopf: Produkt, Steckbrief, Fassung, Herkunft und Zähler als Auswahl
    const typ = docTyp(ST.p), reg = (TI.register && TI.register.docs && TI.register.docs[ST.p]) || {};
    const knoten = p.knoten || reg.knoten, url = p.url || reg.url_latest;
    const sd = (stand() && obj(stand().docs) && stand().docs[ST.p]) || null;
    const neuer = !!(sd && sd.datum && p.datum && sd.datum > p.datum);   // Liste stammt aus einer älteren Fassung als der zuletzt gefundenen
    const btn = (v, n, t) => `<button type="button" class="q-sb${v ? ' q-' + v : ''}" data-ps="${v}" aria-pressed="${ST.ps === v}"><b>${n}</b><span>${t}</span></button>`;
    // Fortschritt über den ganzen Steckbrief (unabhängig von Suche und Filtern)
    const sE = alle.filter(x => x.st === 'e').length, sO = alle.filter(x => x.st === 'o').length, sN = total - sE - sO;
    const pc = v => (total ? Math.round(1000 * v / total) / 10 : 0);
    const head = `<section class="q-prod" aria-labelledby="qpT">
      <p class="q-pk">Steckbrief <span class="mono">${esc(ST.p)}</span></p>
      <h2 id="qpT">${esc(p.produkt || ST.p)}</h2>
      ${fassung(p, typ) ? `<p class="q-pv">${esc(fassung(p, typ))}</p>` : ''}
      <div class="q-fort"><p><b>${sE} von ${plural(total, 'AFO', 'AFOs')} erklärt</b><span>${sO} eingeordnet, ${sN} nur im Steckbrief</span></p><div class="q-bar" aria-hidden="true"><i class="q-e" style="width:${pc(sE)}%"></i><i class="q-o" style="width:${pc(sO)}%"></i></div></div>
      <p class="q-pl">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Steckbrief im Original ${ic('external')}</a>` : ''}${knoten && E(knoten) ? `<a href="#karte:${esc(knoten)}">${esc(E(knoten).title)} in der Landkarte ${ic('chevron')}</a>` : ''}</p>
      ${neuer ? `<p class="q-aus q-warn">${ic('warn')}<span>Auf gemspec gibt es eine neuere ${esc(fassung(sd, typ))}. Die Liste unten stammt aus der älteren Fassung.</span></p>` : ''}
      ${p.vollstaendig ? '' : `<p class="q-aus">${ic('info')}<span><b>Auszug.</b> Hier stehen ${plural(total, 'AFO', 'AFOs')} aus dem Steckbrief, Herkunft: ${esc(String(p.herkunft || 'unbekannt').replace(/^Auszug:\s*/, ''))}. Die nächste automatische Prüfung lädt die vollständige Liste.</span></p>`}
      <div class="q-stats" role="group" aria-label="Nach Stand der Erklärung auswählen">${btn('', vor.length, 'alle')}${btn('e', zahl('e'), 'erklärt')}${btn('o', zahl('o'), 'eingeordnet')}${btn('n', zahl('n'), 'nur im Steckbrief')}</div>
      <p class="q-leg"><b>Erklärt</b> heißt: Es gibt eine Erklärung in eigenen Worten, nicht den Originaltext. Sie steht in der Liste unter dem Titel. <b>Eingeordnet</b> heißt: in Landkarte oder Ablauf-Simulator verortet, noch ohne Erklärung. <b>Nur im Steckbrief</b> heißt: in der Lernwelt noch nicht eingeordnet. Was die Prüfverfahren bedeuten, erklären die Module <a href="#m/zulassung">Zulassungsverfahren der gematik</a> und <a href="#m/gutachten">Gutachten bewerten</a>.</p>
    </section>`;
    // Gruppen: nach Prüfverfahren (Reihenfolge des Steckbriefs), nach Dokument oder eine Liste nach Nummer
    let groups;
    if (ST.g === 'd') groups = [...new Set(hit.map(x => x.dok || 'Ohne Angabe'))].sort(natural).map(d => [d, hit.filter(x => (x.dok || 'Ohne Angabe') === d)]);
    else if (ST.g === 'n') groups = [['', hit]];
    else {
      const pvs = [...new Set(hit.flatMap(x => (x.pv.length ? x.pv : ['Ohne Angabe'])))].sort((a, b) => rang(a) - rang(b) || natural(a, b));
      groups = pvs.map(pv => [pv, hit.filter(x => (x.pv.length ? x.pv : ['Ohne Angabe']).includes(pv))]);
    }
    // Markierung wie im übrigen Verzeichnis (auch ohne Umlaute eingegeben), sonst einfache Suche
    const mark = t => {
      if (window.EBENEN && EBENEN.mark) return EBENEN.mark(t, words);
      if (!roh.length) return esc(t);
      const re = new RegExp('(' + roh.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return String(t).split(re).map((s, i) => (i % 2 ? `<mark>${esc(s)}</mark>` : esc(s))).join('');
    };
    // Stand als Etikett mit Text und eigener Form (nicht nur Farbe): erklärt mit Haken, eingeordnet gerahmt, nur im Steckbrief gestrichelt
    const stTag = s => `<span class="q-st q-${s}">${s === 'e' ? ic('check') : ''}<span>${ST_TXT[s]}</span></span>`;
    const row = x => {
      const anders = x.a && x.a.t && x.titel && norm(x.a.t).replace(/\W+/g, '') !== norm(x.titel).replace(/\W+/g, '');
      const wo = [...new Set(x.locs.map(l => (E(l.k) || {}).title).filter(Boolean))].join(', ');
      const meta = [ST.g === 'd' ? '' : esc(x.dok), ST.g === 'k' ? '' : esc(x.pv.join(', ')), esc(wo),
        anders ? 'Titel im Verzeichnis anders' : '', x.rel.length ? `im Verzeichnis als ${x.rel.map(esc).join(', ')}` : ''].filter(Boolean).join(' · ');
      const wh = x.a && x.a.what ? `<span class="q-wh">${mark(x.a.what)}</span>` : '';
      return `<li><a class="afo-row q-row" href="#afo:${esc(x.id)}"><span class="afo-id">${mark(x.id)}</span><span class="afo-tt">${mark(x.titel || (x.a ? x.a.t : x.id))}</span><span class="afo-rm">${stTag(x.st)}${meta ? `<span>${meta}</span>` : ''}</span>${wh}${ic('chevron', 'afo-rc')}</a></li>`;
    };
    const liste = groups.map(([t, list]) => {
      const e = list.filter(x => x.st === 'e').length;
      return `<section class="afo-grp q-grp" data-key="${esc('q:' + (t || 'alle'))}" data-t="${esc(t)}" data-n="${list.length}">${t ? `<div class="afo-gh"><h3 tabindex="-1">${esc(t)}<span class="afo-gn">${list.length}</span></h3><span class="q-gs">${e ? `${e} von ${list.length} erklärt` : 'noch keine erklärt'}</span></div>` : ''}<ul class="afo-list">${list.map(row).join('')}</ul></section>`;
    }).join('');
    res.innerHTML = head + (hit.length ? liste : `<div class="afo-empty"><p><b>Keine AFO passt zu Suche und Filtern.</b> Wähle oben „alle“ oder setze die Filter zurück.</p><button class="btn small sec" type="button" data-reset="1">${ic('reset')} Filter zurücksetzen</button></div>`);
    // Die Knöpfe [data-ps] (Stand) wertet js/ebenen.js aus, damit Adresse, Sprungleiste und Titel mitgehen.
    return true;
  }

  /* ---------- AFO-Verzeichnis: Übersicht aller Steckbriefe mit Fortschritt ---------- */
  function produktUebersicht() {
    const P = PR(), keys = mitAfos();
    if (!keys.length) return '';
    const stat = k => {
      const ids = [...new Set(P[k].afos.map(r => Array.isArray(r) && r[0]).filter(Boolean))];
      const e = ids.filter(id => statusVon(id) === 'e').length, o = ids.filter(id => statusVon(id) === 'o').length;
      return { n: ids.length, e, o };
    };
    const S = {}; keys.forEach(k => (S[k] = stat(k)));
    const byName = (a, b) => natural(P[a].produkt || a, P[b].produkt || b);
    const known = new Set(TYPG.map(g => g[0]));
    const groups = TYPG.map(([t, l]) => [l, keys.filter(k => docTyp(k) === t)]).concat([['Weitere', keys.filter(k => !known.has(docTyp(k)))]]).filter(g => g[1].length);
    const pc = (v, n) => (n ? Math.round(1000 * v / n) / 10 : 0);
    const item = k => {
      const s = S[k];
      return `<li><a href="#afo:p=${encodeURIComponent(k)}"><span class="q-on"><b>${esc(P[k].produkt || k)}</b><small class="mono">${esc(k)}</small></span><span class="q-op"><span class="q-bar" aria-hidden="true"><i class="q-e" style="width:${pc(s.e, s.n)}%"></i><i class="q-o" style="width:${pc(s.o, s.n)}%"></i></span><span class="q-ot">${s.e} von ${plural(s.n, 'AFO', 'AFOs')} erklärt</span></span>${ic('chevron')}</a></li>`;
    };
    const auszug = keys.some(k => !P[k].vollstaendig);
    return `<details class="q-ov"><summary><span class="q-os"><b>Nach Produkt ansehen</b><small>${plural(keys.length, 'Steckbrief', 'Steckbriefe')}, je Produkt mit Stand der Erklärungen</small></span>${ic('chevron-down', 'q-oi')}</summary>
      <div class="q-ob"><p class="q-oh">Ein Steckbrief der gematik listet für einen Produkttyp die AFOs und wie sie nachgewiesen werden. Der Balken zeigt, wie viele davon die Lernwelt schon in eigenen Worten erklärt (grün) und wie viele sie ohne Erklärung in Landkarte oder Simulator eingeordnet hat (grau).${auszug ? ' Die Listen sind Auszüge aus den Steckbriefen.' : ''}</p>
      ${groups.map(([l, ks]) => `<h3>${esc(l)}</h3><ul class="q-ol">${ks.sort(byName).map(item).join('')}</ul>`).join('')}</div></details>`;
  }

  /* ---------- Einzelseite ---------- */
  function afoHinweis(id) {
    const s = stand(); if (!s || !Array.isArray(s.afoAenderungen)) return '';
    const li = s.afoAenderungen.filter(x => x && x.id === id).map(x => {
      const wo = (x.in || []).map(q => `<span class="mono">${esc(q)}</span>`).join(', ') || 'einem Dokument der gematik';
      if (x.art === 'titel') return `<li><b>Anderer Titel.</b> In ${wo} lautet der Titel „${esc(x.neu)}“. Prüfe im Original, ob sich die Anforderung geändert hat.</li>`;
      if (x.art === 'endung' && x.richtung === 'neuer') return `<li><b>Neuere Fassung.</b> In ${wo} steht diese Anforderung als <span class="mono">${esc(x.neu)}</span>. Die Angaben hier beziehen sich auf <span class="mono">${esc(id)}</span>.</li>`;
      if (x.art === 'endung') return `<li><b>Andere Endung.</b> ${wo} nennt noch die ältere Fassung <span class="mono">${esc(x.neu)}</span>.</li>`;
      if (x.art === 'entfallen') return `<li><b>Nicht mehr gefunden.</b> In der aktuellen Fassung von ${wo} steht diese Anforderung nicht mehr.</li>`;
      return '';
    }).filter(Boolean);
    if (!li.length) return '';
    return `<aside class="note q-hw" aria-label="Hinweis zur Fassung">${ic('warn')}<div><p>Abgleich mit den Dokumenten der gematik vom ${esc(de(s.geprueft))}:</p><ul>${li.join('')}</ul></div></aside>`;
  }
  function steckbriefListe(id, mitVerwandten) {
    const V = vorkommen(), P = PR();
    const list = (V[id] || []).slice();
    if (mitVerwandten) verwandt(id, V).forEach(x => list.push(...V[x]));
    if (!list.length) return '';
    list.sort((a, b) => natural(P[a.sb].produkt || a.sb, P[b.sb].produkt || b.sb));
    return `<ul class="afo-places">${list.map(o => {
      const p = P[o.sb], klein = [o.sb, o.pv.join(', '), o.id !== id ? `dort als ${o.id}` : '', p.vollstaendig ? '' : 'Auszug'].filter(Boolean).map(esc).join(' · ');
      return `<li><a href="#afo:p=${encodeURIComponent(o.sb)}">${ic('doc')}<span><b>${esc(p.produkt || o.sb)}</b><small>${klein}</small></span>${ic('chevron')}</a></li>`;
    }).join('')}</ul>`;
  }
  function afoInSteckbriefen(id) {
    if (!mitAfos().length) return '';
    const l = steckbriefListe(id, true);
    return `<h3>In Steckbriefen</h3>${l || '<p class="afo-none">Steht in keinem der erfassten Steckbriefe.</p>'}`;
  }
  function nurSteckbrief(main, id, enhance) {
    const occ = vorkommen()[id];
    if (!occ || !occ.length) return false;
    const pick = f => (occ.find(x => x[f]) || occ[0])[f];
    const titel = pick('titel'), dok = pick('dok'), fass = pick('fass');
    const link = originalLink(id, dok, fass);
    const pvs = [...new Set(occ.flatMap(x => x.pv))];
    const rel = verwandt(id, TI.afos);
    const typ = /^AF_/.test(id) ? 'Anwendungsfall' : /^ML-/.test(id) ? 'Merkmal' : 'Anforderung';
    main.innerHTML = `<div class="wrap page afo-detail q-only">
      <nav class="afo-crumb" aria-label="Pfad"><a href="#afo">AFO-Verzeichnis</a><span aria-hidden="true">›</span><span aria-current="page" class="mono">${esc(id)}</span></nav>
      ${afoHinweis(id)}
      <article class="afo-card" data-afo="${esc(id)}">
        <p class="afo-top"><span class="afo-id">${esc(id)}</span><span class="afo-type">${typ}</span><span class="q-st q-n">nur im Steckbrief</span></p>
        <h1 class="afo-t" tabindex="-1">${esc(titel || id)}</h1>
        <dl class="afo-meta">${dok ? `<div><dt>Dokument</dt><dd><b>${esc(dok)}</b>${fass && /^\d/.test(fass) ? `<span class="afo-v">Version ${esc(fass)}</span>` : ''}</dd></div>` : ''}<div><dt>Nummer und Titel laut Steckbrief</dt><dd>${occ.map(x => esc(x.sb)).join(', ')}</dd></div></dl>
        ${link ? `<p class="afo-orig"><a href="${esc(link)}" target="_blank" rel="noopener">Im Original nachlesen ${ic('external')}</a></p>` : ''}
        <section class="afo-sec"><h2>Noch nicht erklärt</h2><p>Diese Anforderung steht im Steckbrief, ist in der Lernwelt aber noch nicht eingeordnet und hat noch keine Erklärung in eigenen Worten. Nummer, Titel, Dokument und Prüfverfahren stammen aus dem Steckbrief.</p></section>
        ${pvs.length ? `<section class="afo-sec"><h2>Prüfverfahren laut Steckbrief</h2><p class="afo-chk">${esc(pvs.join('; '))}</p></section>` : ''}
        ${rel.length ? `<section class="afo-sec"><h2>Verwandt im Verzeichnis</h2><p>Gleiche Nummer mit anderer Endung: ${rel.map(x => `<a class="mono" href="#afo:${esc(x)}">${esc(x)}</a>`).join(', ')}.</p></section>` : ''}
      </article>
      <section class="afo-where"><h2 class="afo-h2">Fundorte</h2><h3>In Steckbriefen</h3>${steckbriefListe(id, false)}</section>
      <p class="afo-backl"><a class="btn small ghost" href="#afo">${ic('chevron-left')} Zum AFO-Verzeichnis</a></p>
    </div>`;
    if (typeof enhance === 'function') enhance(main);
    return true;
  }

  return { standHinweis, standTag, produktFilter, produktArg, produktListe, produktUebersicht, afoHinweis, afoInSteckbriefen, nurSteckbrief };
})();
