/* TI-Lernwelt – Kern: Registry für Stufen, Module, Quellen, Glossar, Roadmap, Simulationen.
   Neues Modul:  TI.module({ id, stage, order, title, minutes, icon, short, goals, pre, key, html, narration, quiz, sources })
   in einer Datei unter modules/ und die Datei in index.html einbinden. Mehr dazu in README.md. */
window.TI = (function () {
  const stages = [], modules = [], sources = {}, glossary = [], roadmap = { items: [], meta: {} }, sims = {}, byId = {}, ebenen = {}, afos = {}, flows = {}, produkte = {};
  const meta = { stand: 'Dezember 2026', expertStage: 6 };
  const arr = v => (Array.isArray(v) ? v : []);
  const AFOSIMS = {}, zusammen = {}, blicke = {}, sprech = {}, hoer = [];
  const WI = { roh: null, map: null, data: {}, lauf: {} };
  // Index erst beim ersten Zugriff aufschlüsseln (Aufbau: tools/wissen-bauen.mjs)
  function wiMap() {
    if (WI.map) return WI.map;
    const m = {}, R = WI.roh;
    if (R) R.d.forEach(([doc, ver, abs], di) => abs.forEach(([k, ids, v], ai) => ids.split(' ').forEach((s, oi) => {
      const i = s.lastIndexOf(':'), c = s.slice(i + 1), st = c.slice(0, 2);
      m[s.slice(0, i)] = { doc, ver: v || ver, abs: k, di, ai, oi, verb: R.verb[+c[4]] || '', thema: R.themen[parseInt(c[2], 36)] || '', typ: R.typen[parseInt(c[3], 36)] || '', stueck: st === '--' ? '' : R.stuecke[parseInt(st, 36)] };
    })));
    return (WI.map = m);
  }
  return {
    stages, modules, sources, glossary, roadmap, sims, byId, meta, ebenen, afos, flows, produkte,
    setMeta(o) { Object.assign(meta, o || {}); },
    stage(s) { stages.push(s); stages.sort((a, b) => a.n - b.n); },
    module(m) {
      if (byId[m.id]) { console.warn('Modul doppelt:', m.id); return; }
      if (m.order == null) m.order = 99;
      if (m.minutes == null) m.minutes = 8;
      m.quiz = arr(m.quiz); m.sources = arr(m.sources);
      m.goals = arr(m.goals); m.pre = arr(m.pre); m.key = arr(m.key);
      m.html = m.html || ''; m.narration = m.narration || '';
      if (blicke[m.id] && blicke[m.id].text) { m.afoBlick = blicke[m.id]; if (m.narration) m.narration += '\n' + blicke[m.id].text; }
      modules.push(m); byId[m.id] = m;
    },
    source(id, s) { sources[id] = s; },
    sourcesAll(list) { Object.entries(list).forEach(([k, v]) => (sources[k] = v)); },
    term(t, d, mod) { glossary.push({ t, d, mod }); },
    sim(id, fn) { sims[id] = fn; },
    /* Ebenen der Landkarte (data/ebenen.js), AFO-Katalog (data/afos.js), Ablauf-Simulatoren (data/flows.js) */
    ebene(e) { ebenen[e.node] = e; },
    afo(id, a) { if (afos[id] && a.t && afos[id].t !== a.t) console.warn('AFO mit abweichendem Titel:', id); afos[id] = Object.assign(afos[id] || {}, a); },
    afosAll(o) { Object.keys(o).forEach(k => this.afo(k, o[k])); },
    flow(f) { flows[f.id] = f; },
    /* AFO-Prüfstände (data/afosim.js, Engine js/afosim.js): TI.afosim(def) registriert einen Prüfstand, TI.afosimFor(afoId) liefert die IDs der Prüfstände zu einer AFO */
    afosims: AFOSIMS,
    afosim(d) { if (!d || !d.id) return; if (AFOSIMS[d.id]) console.warn('Prüfstand doppelt:', d.id); d.afos = arr(d.afos); AFOSIMS[d.id] = d; },
    afosimFor(id) { return Object.keys(AFOSIMS).filter(k => AFOSIMS[k].afos.includes(id)); },
    /* Komponenten-Simulationen der Landkarte (data/innen*.js, Engine js/innen3d.js): TI.innen({node, szenen:[…]}) je Baustein.
       Mehrere Aufrufe für denselben Baustein hängen ihre Szenen an. */
    innenSim: {},
    innen(d) { if (!d || !d.node) return; const o = this.innenSim[d.node] || (this.innenSim[d.node] = { node: d.node, szenen: [] }); Object.keys(d).forEach(k => { if (k !== 'szenen' && k !== 'node') o[k] = d[k]; }); (d.szenen || []).forEach(z => o.szenen.push(z)); },
    /* AFO-Listen der Steckbriefe (data/produkte.js, erzeugt von tools/quellen-update.mjs); Quellenstand in TI.stand, Register in TI.register */
    produkteAll(o) { Object.keys(o || {}).forEach(k => (produkte[k] = o[k])); },
    /* Zusammenfassungen je Steckbrief und je Modul (data/zusammenfassungen.js, muss vor den Modulen geladen sein) */
    zusammen, zusammenfassungen(o) { Object.assign(zusammen, o); }, afoBlicke(o) { Object.assign(blicke, o); }, sprech, sprechtexte(o) { Object.assign(sprech, o); },
    hoer, hoerreihe(o) { hoer.push(o); },   // Hörreihen zu einem Baustein (data/hoerreihen.js)
    /* AFO-Labor: Erklärung und Simulation je AFO, erzeugt von tools/wissen-bauen.mjs.
       data/wissen-index.js ruft TI.wissenIndex(…) auf und liegt sofort vor, data/wissen/<Stück>.js ruft TI.wissen(…) auf und lädt erst bei Bedarf.
         TI.wissenHat(id)    → true, wenn es zu der AFO eine Erklärung mit Simulation gibt
         TI.wissenInfo(id)   → { doc, ver, abs, di, ai, oi, verb, thema, typ, stueck } oder null (Dokument, Version, Abschnitt, Rang, Verbindlichkeit …)
         TI.wissenDa(id)     → Datensatz, wenn sein Stück schon geladen ist, sonst null
         TI.wissenLaden(id)  → Promise auf den Datensatz { k kurz, w was, y warum, o wo, b beleg, h thema, s sim, f andere Fassung } */
    THEMEN: { netz: 'Netz und Verbindungen', krypto: 'Kryptografie', schluessel: 'Schlüssel und Zertifikate', identitaet: 'Identität und Anmeldung', zugriff: 'Zugriff und Berechtigung', protokoll: 'Protokollierung', datenschutz: 'Datenschutz', schnittstelle: 'Schnittstellen', datenformat: 'Datenformate', bedienung: 'Bedienung und Anzeige', fehler: 'Fehlerbehandlung', betrieb: 'Betrieb', leistung: 'Leistung und Verfügbarkeit', test: 'Test', karten: 'Karten und PIN', update: 'Updates', organisation: 'Organisation und Nachweise', ablauf: 'Fachliche Abläufe' },
    SIMTYPEN: { ablauf: 'Ablauf in 3D', wert: 'Grenzwert', wahl: 'Zulässig oder nicht', zustand: 'Zustände', zugriff: 'Wer darf was', reihe: 'Reihenfolge', fall: 'Praxisfall' },
    wissenIndex(o) { WI.roh = o; WI.map = null; },
    wissen(o) { Object.assign(WI.data, o); },
    wissenDocs() { return WI.roh ? WI.roh.d : []; },
    wissenAlle() { return Object.keys(wiMap()); },
    wissenInfo: id => { const m = wiMap(); return Object.prototype.hasOwnProperty.call(m, id) ? m[id] : null; },
    wissenHat: id => { const m = wiMap(); return !!(Object.prototype.hasOwnProperty.call(m, id) && m[id].stueck); },
    wissenDa: id => (Object.prototype.hasOwnProperty.call(WI.data, id) ? WI.data[id] : null),
    wissenLaden(id) {
      if (this.wissenDa(id)) return Promise.resolve(WI.data[id]);
      const x = this.wissenInfo(id);
      if (!x || !x.stueck) return Promise.reject(new Error('Zu ' + id + ' gibt es noch keine Erklärung'));
      // Script-Element statt fetch, damit die Seite auch per Doppelklick (file://) funktioniert
      const p = WI.lauf[x.stueck] || (WI.lauf[x.stueck] = new Promise((ok, nein) => {
        const s = document.createElement('script');
        s.src = 'data/wissen/' + x.stueck + '.js?v=' + WI.roh.stand; s.async = true;
        s.onload = () => ok(); s.onerror = () => { delete WI.lauf[x.stueck]; s.remove(); nein(new Error('data/wissen/' + x.stueck + '.js konnte nicht geladen werden')); };
        document.head.appendChild(s);
      }));
      return p.then(() => { if (!WI.data[id]) throw new Error(id + ' fehlt in data/wissen/' + x.stueck + '.js'); return WI.data[id]; });
    },
    ordered() {
      return stages.flatMap(s => modules.filter(m => m.stage === s.n).sort((a, b) => a.order - b.order));
    },
    /* interne Helfer für die Schreibhilfen */
    _esc: s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    _icon: (n, c) => (typeof window.ICON === 'function' ? window.ICON(n, c) : '')
  };
})();

/* ---------- Schreibhilfen für Modultexte (geben HTML-Strings zurück) ----------
   S('id', …)          Quellenverweis(e) auf data/sources.js → hochgestellt [n]
   U(text, warum)      ungeprüfte Aussage, gestrichelt; Klick/Tap zeigt die Begründung
   GUT(html, titel?)   Kasten „Prüfblick“: worauf man in Prüfung und Begleitung achtet
   WARN(html, titel?)  Kasten „Achtung“
   BOX(html, titel?)   neutraler Kasten
   DEEP(titel, html)   aufklappbare Vertiefung
   ZUL(rows, titel?)   Tabelle „Zulassung und Nachweise auf einen Blick“; rows = [[Gegenstand, Verfahren, Antragsteller, Nachweise], …]
   ML('id', text)      Link auf ein anderes Modul (wird von tools/check.mjs geprüft)
   SIM('id')           Simulation aus js/sims.js
   MAP3D(ablauf, [knoten])  Ausschnitt der 3D-Landkarte mit Ablauf
   FLOW('id')          Ablauf-Simulator aus data/flows.js (Schritte in der App und zwischen Diensten, mit AFOs)
   In GUT/WARN/BOX/DEEP/ZUL immer Template-Strings (Backticks) verwenden, damit ${S(…)} funktioniert. */
const S = (...ids) => ids.map(id => `<cite class="s" data-s="${id}"></cite>`).join('');
const U = (txt, why) => {
  const w = TI._esc(why || 'Nicht gegen eine Primärquelle geprüft. Bitte im Original nachlesen.');
  return `<span class="uv" tabindex="0" role="button" aria-haspopup="true" data-why="${w}" title="${w}">${txt}<span class="sr"> (ungeprüft)</span></span>`;
};
const GUT = (html, title) => `<aside class="box gut"><div class="box-l">${TI._icon('magnifier')}<span>Prüfblick</span></div>${title ? `<h4>${title}</h4>` : ''}${html}</aside>`;
const WARN = (html, title) => `<aside class="box warn"><div class="box-l">${TI._icon('warn')}<span>Achtung</span></div>${title ? `<h4>${title}</h4>` : ''}${html}</aside>`;
const BOX = (html, title) => `<div class="box">${title ? `<h4>${title}</h4>` : ''}${html}</div>`;
const DEEP = (title, html) => `<details class="deep"><summary><span class="deep-l">Vertiefung</span><span class="deep-t">${title}</span>${TI._icon('chevron-down', 'deep-i')}</summary><div class="deep-b">${html}</div></details>`;
const ZUL = (rows, title) => `<div class="zul"><div class="zul-h">${TI._icon('check')}<span>${title || 'Zulassung und Nachweise auf einen Blick'}</span></div><div class="tw"><table class="zul-t"><thead><tr><th>Gegenstand</th><th>Verfahren</th><th>Antragsteller</th><th>Nachweise</th></tr></thead><tbody>${(rows || []).map(r => `<tr><td data-l="Gegenstand">${r[0] || ''}</td><td data-l="Verfahren">${r[1] || ''}</td><td data-l="Antragsteller">${r[2] || ''}</td><td data-l="Nachweise">${r[3] || ''}</td></tr>`).join('')}</tbody></table></div><p class="zul-f">Versionsangaben, wo genannt: Steckbriefe auf gemspec, Stand Dezember 2026. Zulassungsfähig ist nur eine Version, die das Dokument gemPTV_ATV_Festlegungen nennt.</p></div>`;
const ML = (id, text) => `<a class="ml" href="#m/${id}" data-ml="${id}">${text}</a>`;
const SIM = id => `<div class="simhost" data-sim="${id}"></div>`;
const FLOW = id => `<div class="flowhost" data-flow="${id}"></div>`;
const MAP3D = (scenario, nodes) => `<div class="map3dhost" data-scen="${scenario || ''}" data-nodes="${(nodes || []).join(',')}"></div>`;
