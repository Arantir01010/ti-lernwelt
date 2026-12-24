// Baut das Datenpaket der AFO-Erklärungen: node tools/wissen-bauen.mjs <Ordner mit jsonl> [rec.json]
//   <Ordner>   *.jsonl, eine AFO je Zeile: {id, kurz, was, warum, wo, beleg, thema, sim} (doppelte IDs: die letzte gewinnt)
//   <rec.json> Liste aller AFOs mit i (Nummer), d (Dokument), v (Version), k (Abschnitt), sev (Verbindlichkeit), fass (andere Fassung)
// Ohne rec.json wird der vorhandene Stand (data/wissen-index.js, data/wissen/*.js) um die Zeilen aus dem Ordner ergänzt.
// Steht eine AFO noch nicht im Index, gehören in ihre Zeile zusätzlich dok, version, abschnitt und verb (MUSS, DARF NICHT, SOLL, SOLL NICHT, KANN).
// Schreibt data/wissen/*.js (Erklärungen und Simulationen, erst bei Bedarf geladen) und data/wissen-index.js (sofort geladen).
// Der Originaltext der gematik (Feld x) wird nie übernommen. Läuft auch, wenn noch nicht alle AFOs erklärt sind.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { THEMEN, TYPEN, VERB, pruefeDatensatz } from './wissen-schema.mjs';
const [, , dir, recFile] = process.argv;
if (!dir) { console.error('Aufruf: node tools/wissen-bauen.mjs <Ordner mit jsonl> [rec.json]'); process.exit(2); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), MAX = 250 * 1024;
// Implementation Guides unter dem Namen, den die Steckbriefe verwenden
const IG = { 'IG epa': 'gemIG_ePA_Basic', 'IG epa-mhd': 'gemIG_ePA_MHD', 'IG epa-medication': 'gemIG_ePA_Medication', 'IG ti': 'gemIG_TI_Common', 'IG mio-lab': 'gemIG_MIO_Laborbefund' };
const SEV = { SHALL: 'MUSS', 'SHALL NOT': 'DARF NICHT', SHOULD: 'SOLL', 'SHOULD NOT': 'SOLL NICHT', MAY: 'KANN' };

/* Einlesen */
const data = new Map(), fehler = [], ort = new Map(), alt = []; let zeilen = 0, doppelt = 0;
if (!recFile) {   // vorhandenen Stand als Grundlage nehmen
  const c = {}; c.window = c; c.TI = { wissenIndex(x) { c.I = x; }, wissen(o) { for (const id in o) data.set(id, o[id]); } }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(root, 'data/wissen-index.js'), 'utf8'), c);
  for (const n of c.I.stuecke) vm.runInContext(fs.readFileSync(path.join(root, 'data/wissen', n + '.js'), 'utf8'), c);
  for (const [d, v, abs] of c.I.d) for (const [k, l, ver] of abs) for (const z of l.split(' ')) { const i = z.slice(0, z.lastIndexOf(':')); alt.push({ i, d, dv: v, v: ver || v, k, sev: VERB[+z.slice(-1)], fass: (data.get(i) || {}).f || '' }); }
}
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.jsonl')).sort()) {
  fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    if (!l.trim()) return; zeilen++;
    let o; try { o = JSON.parse(l); } catch (e) { fehler.push(`${f}:${i + 1}: kein gültiges JSON`); return; }
    const r = { k: o.kurz, w: o.was, y: o.warum, o: o.wo, b: o.beleg, h: o.thema, s: o.sim }, m = o.id ? pruefeDatensatz(r) : 'id fehlt';
    if (m) { fehler.push(`${f}:${i + 1} ${o.id || ''}: ${m}`); return; }
    if (ort.has(o.id)) doppelt++;
    data.delete(o.id); ort.set(o.id, o);
    data.set(o.id, r);
  });
}
const rec = recFile ? JSON.parse(fs.readFileSync(recFile, 'utf8')) : alt;
if (!recFile) { const da = new Set(alt.map(r => r.i)); ort.forEach((o, id) => { if (da.has(id) || !o.dok) return; if (!VERB.includes(o.verb)) fehler.push(`${id}: verb fehlt oder ist unbekannt`); const D = alt.find(r => r.d === o.dok); alt.push({ i: id, d: o.dok, dv: D ? D.dv : o.version || '', v: o.version || (D ? D.dv : ''), k: o.abschnitt || '', sev: o.verb, fass: '' }); }); }
const bekannt = new Set(rec.map(r => r.i));
const fremd = [...data.keys()].filter(id => !bekannt.has(id));

/* Gliederung: Dokument → Abschnitt → AFO, in der Reihenfolge von rec.json */
const docs = new Map();
for (const r of rec) {
  const d0 = String(r.d || 'Ohne Dokument').split('@')[0], d = IG[d0] || d0;
  if (!docs.has(d)) docs.set(d, { d, v: r.dv ?? (r.v || ''), abs: new Map() });
  const D = docs.get(d); if (!D.v && r.v && r.dv == null) D.v = r.v;
  // Der Text einzelner AFOs stammt aus einer anderen Version des Dokuments als der Rest
  const k = r.k || '', ver = String(r.d).includes('@') || (r.v && r.v !== D.v) ? r.v || '' : '', key = ver + '\u0001' + k;
  if (!D.abs.has(key)) D.abs.set(key, { k, ver, l: [] });
  D.abs.get(key).l.push(r);
}

// Abschnitte nach ihrer Nummer ordnen (3.2.1 vor 3.10), Abschnitte ohne Nummer behalten ihre Reihenfolge am Ende
const nr = k => (/^\d+(\.\d+)*/.exec(k) || [''])[0].split('.').filter(Boolean).map(Number);
const vgl = (a, b) => { const x = nr(a.k), y = nr(b.k); if (!x.length || !y.length) return (y.length ? 1 : 0) - (x.length ? 1 : 0); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1); return 0; };
for (const D of docs.values()) D.abs = new Map([...D.abs.entries()].sort((a, b) => vgl(a[1], b[1])));

/* Stücke schreiben */
const out = path.join(root, 'data/wissen'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const stuecke = [], zu = new Map(), hash = crypto.createHash('sha1');
const js = s => s.replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
for (const D of docs.values()) {
  const teile = []; let cur = [], size = 0;
  for (const A of D.abs.values()) for (const r of A.l) {
    const x = data.get(r.i); if (!x) continue;
    if (r.fass && r.fass !== r.i) x.f = r.fass;
    const z = js(`${JSON.stringify(r.i)}:${JSON.stringify(x)}`), b = Buffer.byteLength(z) + 2;
    if (cur.length && size + b > MAX) { teile.push(cur); cur = []; size = 0; }
    cur.push([r.i, z]); size += b;
  }
  if (cur.length) teile.push(cur);
  teile.forEach((t, i) => {
    let name = slug(D.d) + (teile.length > 1 ? '-' + (i + 1) : ''); while (stuecke.includes(name)) name += '-x';
    const body = `TI.wissen({\n${t.map(x => x[1]).join(',\n')}\n});\n`;
    fs.writeFileSync(path.join(out, name + '.js'), body); hash.update(body);
    t.forEach(([id]) => zu.set(id, stuecke.length)); stuecke.push(name);
  });
}

/* Index: je Abschnitt eine Zeichenkette „NUMMER:SSTAV …“, SS Stück (36er-System, -- ohne Erklärung), T Thema, A Art der Simulation, V Verbindlichkeit */
const abc = i => (i < 0 ? '-' : i.toString(36));
const code = r => {
  const x = data.get(r.i), sev = SEV[r.sev] || r.sev, v = Math.max(0, VERB.indexOf(sev));
  return x ? zu.get(r.i).toString(36).padStart(2, '0') + abc(THEMEN.indexOf(x.h)) + abc(TYPEN.indexOf(x.s.typ)) + v : '----' + v;
};
const d = [...docs.values()].map(D => [D.d, D.v, [...D.abs.values()].map(A => [A.k, A.l.map(r => r.i + ':' + code(r)).join(' '), ...(A.ver ? [A.ver] : [])])]);
const idx = { stand: hash.digest('hex').slice(0, 8), stuecke, themen: THEMEN, typen: TYPEN, verb: VERB, d };
const idxJs = js(`/* Erzeugt von tools/wissen-bauen.mjs, nicht von Hand ändern. Aufbau: README.md, Abschnitt „AFO-Labor“ */\nTI.wissenIndex(${JSON.stringify(idx).replace(/\],\["gem/g, '],\n["gem')});\n`);
fs.writeFileSync(path.join(root, 'data/wissen-index.js'), idxJs);

/* Bericht */
const c = { console }; c.window = c; c.TI = { P: {}, produkteAll(o) { Object.assign(c.TI.P, o); } }; vm.createContext(c);
try { vm.runInContext(fs.readFileSync(path.join(root, 'data/produkte.js'), 'utf8'), c); } catch (e) { console.warn('data/produkte.js nicht lesbar:', e.message); }
console.log('Je Produkt (erklärt von gesamt):');
for (const [k, p] of Object.entries(c.TI.P)) { const ids = new Set((p.afos || []).map(r => r[0])); console.log(`  ${k.padEnd(34)} ${String([...ids].filter(i => zu.has(i)).length).padStart(5)} von ${ids.size}`); }
const zt = {}; data.forEach((x, id) => { if (zu.has(id)) zt[x.s.typ] = (zt[x.s.typ] || 0) + 1; });
const kb = stuecke.reduce((a, s) => a + fs.statSync(path.join(out, s + '.js')).size, 0) / 1024;
console.log(`Simulationen: ${Object.entries(zt).map(([k, v]) => `${k} ${v}`).join(', ') || 'keine'}`);
console.log(`${zu.size} von ${rec.length} AFOs erklärt (${zeilen} Zeilen, ${doppelt} doppelt, ${fremd.length} ohne Eintrag in ${recFile ? 'rec.json' : 'Index, bitte dok, version, abschnitt und verb angeben'}${fremd.length ? ': ' + fremd.slice(0, 5).join(', ') : ''}).`);
console.log(`${stuecke.length} Stücke mit ${Math.round(kb)} KB, Index ${Math.round(Buffer.byteLength(idxJs) / 1024)} KB.`);
fehler.slice(0, 50).forEach(e => console.log('FEHLER', e)); if (fehler.length > 50) console.log(`… und ${fehler.length - 50} weitere Fehler`);
process.exit(fehler.length ? 1 : 0);
