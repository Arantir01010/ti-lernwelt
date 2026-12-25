// Konsistenzprüfung ohne Browser: node tools/check.mjs
// Prüft Quellen-IDs, Vorwissen-Reihenfolge, Simulationen, 3D-Abläufe, Quiz, Glossar- und Roadmap-Verweise und die Daten des AFO-Labors.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import { pruefeDatensatz } from './wissen-schema.mjs';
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
{ // Landkarte: Verbindungen zeigen auf vorhandene Bausteine, keine steht doppelt da, jeder Szenenschritt läuft auf einer Verbindung
  vm.runInContext(t3, ctx, { filename: 'js/ti3d.js' });
  const { N, EDGES, SCEN } = ctx.TI3D, da = new Map();
  for (const [a, b, , art] of EDGES) {
    if (!N[a] || !N[b]) err.push(`Landkarte: Verbindung ${a}-${b} ohne Baustein`);
    const k = [a, b].sort().join('-'); if (da.has(k)) err.push(`Landkarte: Verbindung ${k} doppelt`); da.set(k, art);
  }
  for (const [k, s] of Object.entries(SCEN)) s.steps.forEach(([a, b], i) => {
    const w = [a, b].sort().join('-'); if (!da.has(w) || da.get(w) === 'org') err.push(`Kartenszene ${k}, Schritt ${i + 1}: keine Verbindung ${a}-${b}`);
  });
}
let uv = 0, cites = 0; const wissenText = [];
for (const [wo, o] of [...Object.entries(TI.zusammen), ...ord.filter(m => m.afoBlick).map(m => ['Modul ' + m.id, m.afoBlick])]) {
  if (!o.text) err.push(`${wo}: Zusammenfassung ohne Text`);
  for (const [id] of o.ids || []) if (!TI.wissenHat(id)) err.push(`${wo}: Einstiegs-AFO ${id} hat keine Erklärung`);
}
const hoerIds = new Set(Object.keys(TI.sprech).map(k => 'komp-' + k));
for (const r of TI.hoer) for (const s of r.gruppen.flatMap(g => g.s)) {
  if (!s.x) { if (!hoerIds.has(s.id)) err.push(`Hörreihe ${r.id}: ${s.id} ohne Text`); continue; }
  if (hoerIds.has(s.id)) err.push(`Hörreihe ${r.id}: ${s.id} doppelt`); hoerIds.add(s.id);
  if (s.afo && !TI.wissenHat(s.afo)) err.push(`Hörreihe ${r.id}: AFO ${s.afo} unbekannt`);
  if (s.st && !TI.produkte[s.st]) err.push(`Hörreihe ${r.id}: Steckbrief ${s.st} unbekannt`);
  if (s.teil && !TI.ebenen[r.knoten].parts.some(p => p.id === s.teil)) err.push(`Hörreihe ${r.id}: Teil ${s.teil} unbekannt`);
}
{ // Computerstimme: passt die Tondatei noch zum Text?
  const { createHash } = await import('node:crypto'), datei = path.join(root, 'audio/stimme/texte.json');
  const summen = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, 'utf8')) : {}, stuecke = Object.fromEntries(TI.hoer.flatMap(r => r.gruppen.flatMap(g => g.s)).map(s => [s.id, s.x]));
  for (const [k, h] of Object.entries(summen)) {
    const m = ord.find(x => x.id === k), t = k.startsWith('st:') ? (TI.zusammen[k.slice(3)] || {}).text : m ? m.narration : stuecke[k];
    if (!t || createHash('sha256').update(t).digest('hex').slice(0, 12) !== h) warn.push(`Computerstimme ${k}: Text geändert, Tondatei neu erzeugen`);
    if (!fs.existsSync(path.join(root, 'audio/stimme', k.replace(':', '-') + '.mp3'))) err.push(`Computerstimme ${k}: Datei fehlt`);
  }
}
for (const k of Object.keys(TI.produkte)) if (!TI.zusammen[k]) warn.push(`Steckbrief ${k} ohne Zusammenfassung`);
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
// AFO-Labor: Index und Datenstücke (data/wissen*, gebaut mit tools/wissen-bauen.mjs)
{
  const dir = path.join(root, 'data/wissen'), W = {}, wo = {}, da = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')) : [];
  const alle = TI.wissenAlle(), soll = new Set(Object.values(TI.produkte || {}).flatMap(p => (p.afos || []).map(r => r[0])).concat(Object.keys(TI.afos)));
  for (const f of da) {
    TI.wissen = d => { for (const id in d) { if (W[id]) err.push(`Wissen: ${id} steht in zwei Datenstücken`); W[id] = d[id]; wo[id] = f.slice(0, -3); } };
    try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: 'data/wissen/' + f }); } catch (e) { err.push(`data/wissen/${f}: ${e.message}`); }
  }
  const imIndex = new Set(alle), erklaert = alle.filter(id => TI.wissenHat(id)), typen = {}, stuecke = new Set(erklaert.map(id => TI.wissenInfo(id).stueck));
  for (const id of erklaert) {
    const r = W[id], w = TI.wissenInfo(id);
    if (!r) { err.push(`Wissen: ${id} fehlt im Datenstück ${w.stueck}`); continue; }
    if (wo[id] !== w.stueck) err.push(`Wissen: ${id} steht in ${wo[id]}, laut Index in ${w.stueck}`);
    const e = pruefeDatensatz(r); if (e) err.push(`Wissen: ${id}: ${e}`);
    if (r.h !== w.thema) err.push(`Wissen: ${id}: Thema im Index weicht ab`);
    if (r.s && r.s.typ !== w.typ) err.push(`Wissen: ${id}: Simulationstyp im Index weicht ab`);
    if (r.s) typen[r.s.typ] = (typen[r.s.typ] || 0) + 1;
  }
  for (const id in W) if (!imIndex.has(id) || !TI.wissenHat(id)) err.push(`Wissen: ${id} steht in einem Datenstück, aber nicht im Index`);
  for (const f of da) if (!stuecke.has(f.slice(0, -3))) err.push(`data/wissen/${f} kommt im Index nicht vor`);
  const neu = [...soll].filter(id => !imIndex.has(id));   // etwa nach einem neuen Steckbrief: Seite läuft weiter, Erklärung fehlt noch
  if (neu.length) warn.push(`${neu.length} AFOs noch nicht im Index des AFO-Labors: ${neu.slice(0, 5).join(', ')}${neu.length > 5 ? ' …' : ''}`);
  if (erklaert.length < alle.length) warn.push(`${alle.length - erklaert.length} von ${alle.length} AFOs noch ohne Erklärung im AFO-Labor`);
  console.log(`AFO-Labor: ${erklaert.length} von ${alle.length} AFOs erklärt, ${da.length} Datenstücke, Simulationen: ${Object.entries(typen).map(([t, n]) => `${t} ${n}`).join(', ') || 'keine'}`);
  for (const id in W) wissenText.push(JSON.stringify(W[id]));
}
// Zugangsschlüssel und eigene Sperrliste: tools/.sperrliste (nicht im Repo), ein regulärer Ausdruck je Zeile, # leitet Kommentare ein
const sperr = [/sk_[a-z0-9]{20,}/i, /xi-api-key\s*[:=]\s*['"][a-z0-9]/i], sperrDatei = path.join(root, 'tools/.sperrliste');
if (fs.existsSync(sperrDatei)) fs.readFileSync(sperrDatei, 'utf8').split(/\r?\n/).map(z => z.trim()).filter(z => z && z[0] !== '#').forEach((z, i) => { try { sperr.push(new RegExp(z, 'i')); } catch (_) { err.push(`tools/.sperrliste: Eintrag ${i + 1} ist kein gültiger regulärer Ausdruck`); } });
const texte = [['Seite und Daten', all], ['AFO-Labor', wissenText.join('\n')], ...['README.md', 'ANLEITUNG-UPDATES.md', ...fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)].filter(f => fs.existsSync(path.join(root, f))).map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')])];
sperr.forEach((re, i) => texte.forEach(([n, t]) => { if (re.test(t)) err.push(`Schlüssel oder gesperrter Begriff gefunden in ${n} (Muster ${i + 1})`); }));
console.log(`${TI.stages.length} Stufen, ${ord.length} Module, ${Object.keys(TI.sources).length} Quellen, ${cites} Zitate, ${uv} ungeprüfte Aussagen, ${TI.glossary.length} Glossarbegriffe, ${ord.reduce((a, m) => a + (m.quiz || []).length, 0)} Quizfragen, ${ord.reduce((a, m) => a + m.minutes, 0)} Minuten`);
ord.forEach(m => console.log(`  ${m.stage}.${m.order} ${m.id.padEnd(16)} ${String(m.minutes).padStart(3)} min  ${m.title}`));
warn.forEach(w => console.log('WARN', w)); err.forEach(e => console.log('FEHLER', e));
process.exit(err.length ? 1 : 0);
