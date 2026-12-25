/* Quellenstand und AFO-Listen der Steckbriefe in der Oberfläche (Daten aus tools/quellen-update.mjs, Anleitung: ANLEITUNG-UPDATES.md).
   QUELLEN.standHinweis()                    Hinweis oben auf der Quellenseite: Datum der letzten Prüfung, Link zur Anleitung
   QUELLEN.standTag(id)                      kleines Etikett je Quelle: aktuell, neuere Version verfügbar, Seite geändert …
   QUELLEN.produktFilter(cur)                Auswahl „Produkt“ im AFO-Verzeichnis (leer ohne TI.produkte)
   QUELLEN.produktArg(arg, ST)               #afo:p=<Steckbrief> öffnet die Produktansicht
   QUELLEN.produktZeilen(sb, by)             Zeilen eines Steckbriefs für die Liste (js/ebenen.js)
   QUELLEN.produktKopf(ST, alle, vor)        Kopf der Produktansicht mit Fortschritt und Auswahl nach Stand
   QUELLEN.produktUebersicht()               alle Steckbriefe mit Fortschritt
   QUELLEN.afoHinweis(id)                    Hinweis auf der Einzelseite, wenn Titel oder Endung in einer anderen Fassung abweichen
   QUELLEN.pruefListe(id)                    Prüfverfahren je Produkt auf der Einzelseite
   QUELLEN.originalLink(id, dok, w)          Link auf die AFO im Originaldokument
   Daten nur lesend: TI.stand, TI.produkte, TI.register, TI.afos, TI.sources. Fehlen sie, bleibt alles wie bisher. */
window.QUELLEN = (function () {
  'use strict';

  /* ---------- Helfer ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (window.ICON ? ICON(n, c) : '');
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
  // Link auf eine AFO im Original; w: Angaben aus data/wissen-index.js (TI.wissenInfo) mit Version, Abschnitt und Rang des Dokuments
  const IG = { gemIG_ePA_Basic: 'epa', gemIG_ePA_MHD: 'epa-mhd', gemIG_ePA_Medication: 'epa-medication', gemIG_TI_Common: 'ti', gemIG_MIO_Laborbefund: 'mio-lab' };
  function originalLink(id, dok, w) {
    if (IG[dok]) { const s = w && /^([A-Za-z0-9-]+): /.exec(w.abs); return w && w.ver ? `https://gematik.de/fhir/${IG[dok]}/${w.ver}/${s ? s[1] + '.html#' + encodeURIComponent(id) : ''}` : ''; }
    const typ = docTyp(dok); if (!typ || !/^[A-Za-z0-9_.-]+$/.test(dok)) return '';
    // Steht die AFO nur in einer älteren Version des Dokuments, führt der Link dorthin, sonst zur aktuellen
    const D = w && TI.wissenDocs()[w.di], alt = D && w.ver && w.ver !== D[1];
    return `https://gemspec.gematik.de/docs/${typ}/${dok}/${alt ? `${dok}_V${w.ver}` : 'latest'}/#${encodeURIComponent(id)}`;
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
  const statusVon = id => EBENEN.statusOf(id), lern = () => EBENEN.lern;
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

  /* ---------- AFO-Verzeichnis: Produktansicht (die Liste selbst zeichnet js/ebenen.js) ---------- */
  // Zeilen eines Steckbriefs: die Zeilen des Verzeichnisses mit Titel und Prüfverfahren aus diesem Steckbrief
  const PZ = {};
  function produktZeilen(sb, by) {
    if (PZ[sb]) return PZ[sb];
    const m = new Map();
    ((PR()[sb] || {}).afos || []).forEach(r => {
      if (!Array.isArray(r) || !r[0] || !by.has(r[0])) return;
      let x = m.get(r[0]); if (!x) { x = Object.assign({}, by.get(r[0]), { cats: [], _x: '' }); if (r[1]) x.t = r[1]; m.set(r[0], x); }
      const pv = pvName(r[3]); if (pv && !x.cats.includes(pv)) x.cats.push(pv);
    });
    return (PZ[sb] = [...m.values()].sort((a, b) => natural(a.id, b.id)));
  }
  // Kopf: Produkt, Steckbrief, Fassung, Fortschritt und Auswahl nach Stand; alle: ganzer Steckbrief, vor: nach Suche und Filtern
  // Einstiegs-AFOs einer Zusammenfassung: [[AFO, Merksatz], …], auch vom Modul genutzt (js/app.js)
  const einstiege = ids => ((ids || []).length ? `<ul class="afo-ein">${ids.map(([i, k]) => `<li><a href="#afo:${encodeURIComponent(i)}"><span>${esc(k)}</span><small class="mono">${esc(i)}</small>${ic('chevron')}</a></li>`).join('')}</ul>` : '');
  function produktKopf(ST, alle, vor) {
    const zs = TI.zusammen[ST.p];
    const p = PR()[ST.p] || {}, E = k => (k && TI.ebenen[k]) || null, total = alle.length, L = lern();
    const typ = docTyp(ST.p), reg = (TI.register && TI.register.docs && TI.register.docs[ST.p]) || {};
    const knoten = p.knoten || reg.knoten, url = p.url || reg.url_latest;
    const sd = (stand() && obj(stand().docs) && stand().docs[ST.p]) || null;
    const neuer = !!(sd && sd.datum && p.datum && sd.datum > p.datum);   // Liste stammt aus einer älteren Fassung als der zuletzt gefundenen
    const nf = n => n.toLocaleString('de-DE'), pc = v => (total ? Math.round(1000 * v / total) / 10 : 0);
    const sE = alle.filter(x => x.st === 'e').length, sV = L.count(alle.map(x => x.id)), offen = total - sE;
    const zahl = s => (s === 'v' ? vor.filter(x => L.has(x.id)).length : s === 'u' ? vor.filter(x => !L.has(x.id)).length : vor.filter(x => x.st === s).length);
    const btn = (v, n, t) => `<button type="button" class="q-sb${v ? ' q-' + v : ''}" data-ps="${v}" aria-pressed="${ST.ps === v}"><b>${nf(n)}</b><span>${t}</span></button>`;
    return `<section class="q-prod" aria-labelledby="qpT">
      <p class="q-pk">Steckbrief <span class="mono">${esc(ST.p)}</span></p>
      <h2 id="qpT">${esc(p.produkt || ST.p)}</h2>
      ${fassung(p, typ) ? `<p class="q-pv">${esc(fassung(p, typ))}</p>` : ''}
      ${zs && zs.text ? `<div class="q-zus"><p>${esc(zs.text)}</p>${window.HOER ? HOER.knopf('st:' + ST.p) : ''}${einstiege(zs.ids)}</div>` : ''}
      <div class="q-fort"><p><b>${nf(sV)} von ${nf(total)} AFOs verstanden</b><span>${offen ? `${nf(sE)} sind erklärt, ${nf(offen)} noch nicht` : 'alle sind erklärt'}</span></p><div class="q-bar" aria-hidden="true"><i class="q-v" style="width:${pc(sV)}%"></i></div></div>
      <p class="q-pl">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Steckbrief im Original ${ic('external')}</a>` : ''}${knoten && E(knoten) ? `<a href="#karte:${esc(knoten)}">${esc(E(knoten).title)} in der Landkarte ${ic('chevron')}</a>` : ''}</p>
      ${neuer ? `<p class="q-aus q-warn">${ic('warn')}<span>Auf gemspec gibt es eine neuere ${esc(fassung(sd, typ))}. Die Liste unten stammt aus der älteren Fassung.</span></p>` : ''}
      ${p.vollstaendig ? '' : `<p class="q-aus">${ic('info')}<span><b>Auszug.</b> Hier stehen ${plural(total, 'AFO', 'AFOs')} aus dem Steckbrief, Herkunft: ${esc(String(p.herkunft || 'unbekannt').replace(/^Auszug:\s*/, ''))}. Die nächste automatische Prüfung lädt die vollständige Liste.</span></p>`}
      <div class="q-stats" role="group" aria-label="Nach Stand auswählen">${btn('', vor.length, 'alle')}${btn('u', zahl('u'), 'noch offen')}${btn('v', zahl('v'), 'verstanden')}${offen ? btn('e', zahl('e'), 'erklärt') : ''}${offen && alle.some(x => x.st === 'o') ? btn('o', zahl('o'), 'eingeordnet') : ''}${offen && alle.some(x => x.st === 'n') ? btn('n', zahl('n'), 'nur im Steckbrief') : ''}</div>
      <p class="q-leg">Öffne eine Gruppe und dann eine AFO. Auf ihrer Seite blätterst du mit den Pfeilen durch die Gruppe und markierst, was du verstanden hast. Gespeichert wird nur in diesem Browser. Was die Prüfverfahren bedeuten, erklären die Module <a href="#m/zulassung">Zulassungsverfahren der gematik</a> und <a href="#m/gutachten">Gutachten bewerten</a>.</p>
    </section>`;
  }

  /* ---------- AFO-Verzeichnis: Übersicht aller Steckbriefe mit Fortschritt ---------- */
  function produktUebersicht() {
    const P = PR(), keys = mitAfos();
    if (!keys.length) return '';
    const stat = k => {
      const ids = [...new Set(P[k].afos.map(r => Array.isArray(r) && r[0]).filter(Boolean))];
      return { n: ids.length, e: ids.filter(id => statusVon(id) === 'e').length, v: lern().count(ids) };
    };
    const S = {}; keys.forEach(k => (S[k] = stat(k)));
    const byName = (a, b) => natural(P[a].produkt || a, P[b].produkt || b);
    const known = new Set(TYPG.map(g => g[0]));
    const groups = TYPG.map(([t, l]) => [l, keys.filter(k => docTyp(k) === t)]).concat([['Weitere', keys.filter(k => !known.has(docTyp(k)))]]).filter(g => g[1].length);
    const pc = (v, n) => (n ? Math.round(1000 * v / n) / 10 : 0);
    const item = k => {
      const s = S[k];
      return `<li><a href="#afo:p=${encodeURIComponent(k)}"><span class="q-on"><b>${esc(P[k].produkt || k)}</b><small class="mono">${esc(k)}</small></span><span class="q-op"><span class="q-bar" aria-hidden="true"><i class="q-v" style="width:${pc(s.v, s.n)}%"></i></span><span class="q-ot">${s.v ? `${s.v} von ${plural(s.n, 'AFO', 'AFOs')} verstanden` : s.e < s.n ? `${s.e} von ${s.n} erklärt` : plural(s.n, 'AFO', 'AFOs')}</span></span>${ic('chevron')}</a></li>`;
    };
    const auszug = keys.some(k => !P[k].vollstaendig);
    return `<details class="q-ov"><summary><span class="q-os"><b>Nach Produkt ansehen</b><small>${plural(keys.length, 'Steckbrief', 'Steckbriefe')}, je Produkt mit deinem Fortschritt</small></span>${ic('chevron-down', 'q-oi')}</summary>
      <div class="q-ob"><p class="q-oh">Ein Steckbrief der gematik listet für einen Produkttyp die AFOs und wie sie nachgewiesen werden. Der Balken zeigt, wie viele davon du als verstanden markiert hast.${auszug ? ' Die Listen sind Auszüge aus den Steckbriefen.' : ''}</p>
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
    const zeile = o => {
      const p = P[o.sb], klein = [o.pv.join(', '), o.sb, o.id !== id ? `dort als ${o.id}` : '', p.vollstaendig ? '' : 'Auszug'].filter(Boolean).map(esc).join(' · ');
      return `<li><a href="#afo:p=${encodeURIComponent(o.sb)}">${ic('doc')}<span><b>${esc(p.produkt || o.sb)}</b><small>${klein}</small></span>${ic('chevron')}</a></li>`;
    };
    const ul = l => `<ul class="afo-places">${l.map(zeile).join('')}</ul>`;
    return list.length <= 8 ? ul(list) : `${ul(list.slice(0, 6))}<details class="q-mehr"><summary>${list.length - 6} weitere Produkte ${ic('chevron-down')}</summary>${ul(list.slice(6))}</details>`;
  }
  // Abschnitt „Prüfverfahren je Produkt“ der Einzelseite: jeder Steckbrief mit dieser AFO; lange Listen klappen auf
  function pruefListe(id) {
    const occ = vorkommen()[id]; if (!occ && !verwandt(id, vorkommen()).length) return '';
    return steckbriefListe(id, !occ);
  }

  return { einstiege, standHinweis, standTag, produktFilter, produktArg, produktZeilen, produktKopf, produktUebersicht, afoHinweis, pruefListe, originalLink, vorkommen, rang };
})();
