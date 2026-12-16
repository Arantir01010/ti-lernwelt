/* TI-Lernwelt – Kern: Registry für Stufen, Module, Quellen, Glossar, Roadmap.
   Neues Modul hinzufügen:  TI.module({ id, stage, order, title, ... })  in einer Datei unter modules/
   und die Datei in index.html einbinden. Mehr dazu in README.md. */
window.TI = (function () {
  const stages = [], modules = [], sources = {}, glossary = [], roadmap = { items: [], meta: {} }, sims = {};
  const byId = {};
  return {
    stages, modules, sources, glossary, roadmap, sims, byId,
    stage(s) { stages.push(s); stages.sort((a, b) => a.n - b.n); },
    module(m) {
      if (byId[m.id]) { console.warn('Modul doppelt:', m.id); return; }
      m.order = m.order ?? 99; m.minutes = m.minutes ?? 8; m.quiz = m.quiz || []; m.sources = m.sources || [];
      modules.push(m); byId[m.id] = m;
    },
    source(id, s) { sources[id] = s; },
    sourcesAll(list) { Object.entries(list).forEach(([k, v]) => (sources[k] = v)); },
    term(t, d, mod) { glossary.push({ t, d, mod }); },
    sim(id, fn) { sims[id] = fn; },
    ordered() {
      return stages.flatMap(s => modules.filter(m => m.stage === s.n).sort((a, b) => a.order - b.order));
    }
  };
})();

/* Schreibhilfen für Modultexte */
const S = (...ids) => ids.map(id => `<cite class="s" data-s="${id}"></cite>`).join('');      // Quellenverweis
const U = (txt, why) => `<span class="uv" title="${(why || 'Nicht gegen eine Primärquelle geprüft. Bitte im Original nachlesen.').replace(/"/g, '&quot;')}">${txt}</span>`; // ungeprüft
const GUT = (html, title) => `<div class="box gut"><div class="gut-label">Blick der Gutachterin, des Gutachters</div>${title ? `<h4>${title}</h4>` : ''}${html}</div>`;
const WARN = (html, title) => `<div class="box warn">${title ? `<h4>${title}</h4>` : ''}${html}</div>`;
const BOX = (html, title) => `<div class="box">${title ? `<h4>${title}</h4>` : ''}${html}</div>`;
const SIM = id => `<div class="simhost" data-sim="${id}"></div>`;
const MAP3D = (scenario, nodes) => `<div class="map3dhost" data-scen="${scenario || ''}" data-nodes="${(nodes || []).join(',')}"></div>`;
