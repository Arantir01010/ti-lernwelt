// Konsistenzprüfung ohne Browser: node tools/check.mjs
// Prüft Quellen-IDs, Vorwissen-Reihenfolge, Simulationen, 3D-Abläufe, Quiz, Glossar- und Roadmap-Verweise.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console, document: undefined, navigator: {}, matchMedia: () => ({ matches: false }) }; ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="((?:js\/icons|js\/core|data|modules)[^"]+)"/g)].map(m => m[1]);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const (S|U|GUT|WARN|BOX|DEEP|ZUL|ML|SIM|MAP3D|FLOW) =/gm, 'var $1 ='), ctx, { filename: f });
const TI = ctx.TI, ord = TI.ordered(), err = [], warn = [];
const pos = Object.fromEntries(ord.map((m, i) => [m.id, i]));
const simSrc = fs.readFileSync(path.join(root, 'js/sims.js'), 'utf8');
const sims = new Set([...simSrc.matchAll(/TI\.sim\('([a-z0-9-]+)'/g)].map(m => m[1]));
const t3 = fs.readFileSync(path.join(root, 'js/ti3d.js'), 'utf8');
const scen = new Set([...t3.slice(t3.indexOf('const SCEN')).matchAll(/^\s{4}([a-z0-9]+): \{ n:/gm)].map(m => m[1]));
const nodeMods = [...t3.slice(t3.indexOf('const N = {'), t3.indexOf('const EDGES')).matchAll(/'(?:phone|card|house|box|rack|core|gate|server)', '([a-z0-9-]+)'/g)].map(m => m[1]);
let uv = 0, cites = 0;
for (const m of ord) {
  const h = m.html || '';
  for (const [, id] of h.matchAll(/data-s="([^"]+)"/g)) { cites++; if (!TI.sources[id]) err.push(`${m.id}: Quelle ${id} fehlt`); else if (!m.sources.includes(id)) warn.push(`${m.id}: ${id} zitiert, aber nicht in sources[]`); }
  for (const id of m.sources) if (!TI.sources[id]) err.push(`${m.id}: sources[] enthält unbekannte Quelle ${id}`);
  for (const p of m.pre || []) { if (!(p in pos)) err.push(`${m.id}: Vorwissen ${p} existiert nicht`); else if (pos[p] >= pos[m.id]) err.push(`${m.id}: Vorwissen ${p} liegt nicht davor`); }
  for (const [, id] of h.matchAll(/data-sim="([^"]+)"/g)) if (!sims.has(id)) err.push(`${m.id}: Simulation ${id} fehlt`);
  for (const [, id] of h.matchAll(/data-ml="([^"]+)"/g)) if (!(id in pos)) err.push(`${m.id}: Modul-Link ${id} fehlt`);
  for (const [, id] of h.matchAll(/data-scen="([^"]*)"/g)) if (id && !scen.has(id)) err.push(`${m.id}: 3D-Ablauf ${id} fehlt`);
  if (m.sim && !sims.has(m.sim)) err.push(`${m.id}: sim ${m.sim} fehlt`);
  (m.quiz || []).forEach((q, i) => { if (!(q.c >= 0 && q.c < q.a.length)) err.push(`${m.id}: Quizfrage ${i + 1} hat ungültige Lösung`); if (!q.e) warn.push(`${m.id}: Quizfrage ${i + 1} ohne Erklärung`); });
  if (!m.finalQuiz && (m.quiz || []).length < 3) warn.push(`${m.id}: weniger als 3 Quizfragen`);
  if (!m.goals || !m.goals.length) warn.push(`${m.id}: keine Lernziele`);
  if (!m.key || !m.key.length) warn.push(`${m.id}: kein „Das Wichtigste“`);
  if (!m.narration) warn.push(`${m.id}: kein Sprechertext`);
  if (/<h2>/.test(h) === false && !m.finalQuiz) warn.push(`${m.id}: keine h2-Überschrift`);
  uv += (h.match(/class="uv"/g) || []).length;
}
for (const g of TI.glossary) if (g.mod && !(g.mod in pos)) err.push(`Glossar ${g.t}: Modul ${g.mod} fehlt`);
for (const r of TI.roadmap.items) if (r.mod && !(r.mod in pos)) err.push(`Roadmap ${r.n}: Modul ${r.mod} fehlt`);
for (const r of TI.roadmap.later || []) if (r.mod && !(r.mod in pos)) err.push(`Roadmap ${r.n}: Modul ${r.mod} fehlt`);
for (const id of nodeMods) if (!(id in pos)) err.push(`3D-Knoten: Modul ${id} fehlt`);
const used = new Set(ord.flatMap(m => m.sources)); used.add(TI.roadmap.meta.src); used.add(TI.roadmap.meta.srcPhase);
for (const id of Object.keys(TI.sources)) if (!used.has(id)) warn.push(`Quelle ${id} wird nirgends verwendet`);
const all = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n') + fs.readFileSync(path.join(root, 'js/sims.js'), 'utf8') + t3 + fs.readFileSync(path.join(root, 'js/app.js'), 'utf8') + html;
for (const re of [/j(ö|oe)rg/i, /asma/i, /cryptshare/i, /techniker/i, /\bTK\b/, /sk_[a-z0-9]{20,}/i, /xi-api-key\s*[:=]\s*['"][a-z0-9]/i]) if (re.test(all)) err.push(`Verbotener Begriff oder Schlüssel gefunden: ${re}`);
console.log(`${TI.stages.length} Stufen, ${ord.length} Module, ${Object.keys(TI.sources).length} Quellen, ${cites} Zitate, ${uv} ungeprüfte Aussagen, ${TI.glossary.length} Glossarbegriffe, ${ord.reduce((a, m) => a + (m.quiz || []).length, 0)} Quizfragen, ${ord.reduce((a, m) => a + m.minutes, 0)} Minuten`);
ord.forEach(m => console.log(`  ${m.stage}.${m.order} ${m.id.padEnd(16)} ${String(m.minutes).padStart(3)} min  ${m.title}`));
warn.forEach(w => console.log('WARN', w)); err.forEach(e => console.log('FEHLER', e));
process.exit(err.length ? 1 : 0);
