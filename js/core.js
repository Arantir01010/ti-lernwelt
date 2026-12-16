/* TI-Lernwelt – Kern: Registry für Stufen, Module, Quellen, Glossar, Roadmap, Simulationen.
   Neues Modul:  TI.module({ id, stage, order, title, minutes, icon, short, goals, pre, key, html, narration, quiz, sources })
   in einer Datei unter modules/ und die Datei in index.html einbinden. Mehr dazu in README.md. */
window.TI = (function () {
  const stages = [], modules = [], sources = {}, glossary = [], roadmap = { items: [], meta: {} }, sims = {}, byId = {}, ebenen = {}, afos = {}, flows = {}, produkte = {};
  const meta = { stand: 'Dezember 2026', expertStage: 6 };
  const arr = v => (Array.isArray(v) ? v : []);
  const AFOSIMS = {};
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
