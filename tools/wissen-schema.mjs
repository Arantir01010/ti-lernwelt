// Datenformat der AFO-Erklärungen (data/wissen/*.js), gemeinsam für tools/wissen-bauen.mjs und tools/check.mjs.
// Ausführlich beschrieben in README.md, Abschnitt „AFO-Labor“.
export const THEMEN = ['netz', 'krypto', 'schluessel', 'identitaet', 'zugriff', 'protokoll', 'datenschutz', 'schnittstelle', 'datenformat', 'bedienung', 'fehler', 'betrieb', 'leistung', 'test', 'karten', 'update', 'organisation', 'ablauf'];
export const TYPEN = ['ablauf', 'wert', 'wahl', 'zustand', 'zugriff', 'reihe', 'fall'];
export const VERB = ['', 'MUSS', 'DARF NICHT', 'SOLL', 'SOLL NICHT', 'KANN'];
const ARTEN = new Set(['person', 'app', 'client', 'geraet', 'karte', 'dienst', 'sicher', 'tor', 'speicher', 'netz']);
const REGELN = new Set(['<=', '<', '>=', '>', '=', 'zwischen']);

const n = x => (Array.isArray(x) ? x.length : 0);
const txt = v => typeof v === 'string' && v.trim().length > 0;
const zahl = v => typeof v === 'number' && Number.isFinite(v);

function opts(o, min, max) {
  if (n(o) < min || n(o) > max) return `opt braucht ${min} bis ${max} Einträge`;
  if (!o.every(x => n(x) === 3 && txt(x[0]) && typeof x[1] === 'boolean' && txt(x[2]))) return 'opt: [Text, true oder false, Begründung]';
  if (!o.some(x => x[1]) || !o.some(x => !x[1])) return 'opt: mindestens eine richtige und eine falsche Option';
  return '';
}
// Grobe Prüfung einer Simulation: '' oder eine Fehlermeldung
export function pruefeSim(s) {
  if (!s || typeof s !== 'object') return 'sim fehlt';
  if (s.typ === 'ablauf') {
    const A = s.akteure;
    if (n(A) < 2 || n(A) > 5 || !A.every(a => n(a) === 2 && txt(a[0]) && ARTEN.has(a[1]))) return 'akteure: 2 bis 5 mal [Name, Art]';
    const ok = x => n(x) === 3 && !!A[x[0]] && !!A[x[1]] && x[0] !== x[1] && txt(x[2]);
    if (n(s.schritte) < 1 || n(s.schritte) > 6 || !s.schritte.every(ok)) return 'schritte: 1 bis 6 mal [von, nach, Text]';
    if (!A[s.pruef]) return 'pruef: Index eines Akteurs';
    if (n(s.faelle) < 2 || n(s.faelle) > 4) return 'faelle: 2 bis 4';
    for (const f of s.faelle) {
      if (!f || !txt(f.t) || !txt(f.r) || typeof f.ok !== 'boolean') return 'faelle: t, ok und r';
      if (f.bei != null && !s.schritte[f.bei]) return 'faelle: bei ist kein Schritt';
      if (f.halt && f.bei == null) return 'faelle: halt braucht bei';
      if (f.dann && (n(f.dann) > 2 || !f.dann.every(ok))) return 'faelle: dann höchstens 2 mal [von, nach, Text]';
      if (f.s && !Object.entries(f.s).every(([i, t]) => s.schritte[i] && txt(t))) return 'faelle: s ändert unbekannte Schritte';
    }
    return s.faelle.some(f => f.ok) && s.faelle.some(f => !f.ok) ? '' : 'faelle: mindestens einer mit ok true und einer mit ok false';
  }
  if (s.typ === 'wert') {
    if (!txt(s.g) || typeof s.e !== 'string' || ![s.min, s.max, s.start, s.schritt].every(zahl) || !(s.min <= s.start && s.start <= s.max) || s.min >= s.max || s.schritt <= 0) return 'wert: g, e, min, max, start, schritt';
    const g = [].concat(s.grenze);
    if (!REGELN.has(s.regel) || g.length !== (s.regel === 'zwischen' ? 2 : 1) || !g.every(x => zahl(x) && x >= s.min && x <= s.max)) return 'wert: regel und grenze';
    return txt(s.ok) && txt(s.nok) ? '' : 'wert: ok und nok';
  }
  if (s.typ === 'wahl') return txt(s.frage) ? opts(s.opt, 3, 6) : 'wahl: frage';
  if (s.typ === 'fall') return txt(s.lage) ? opts(s.opt, 2, 4) : 'fall: lage';
  if (s.typ === 'zustand') {
    const K = s.kanten;
    if (n(K) < 2 || n(K) > 8 || !K.every(k => n(k) === 4 && k.every(txt))) return 'kanten: 2 bis 8 mal [von, Ereignis, nach, Erklärung]';
    return K.some(k => k[0] === s.start) ? '' : 'start hat keinen Ausgang';
  }
  if (s.typ === 'zugriff') {
    if (n(s.wer) < 2 || n(s.wer) > 5 || n(s.was) < 1 || n(s.was) > 5 || ![...s.wer, ...s.was].every(txt)) return 'zugriff: wer 2 bis 5, was 1 bis 5';
    const P = new Set(s.wer.flatMap((_, i) => s.was.map((__, j) => i + '-' + j)));
    return Array.isArray(s.ja) && s.ja.every(x => P.has(x)) && Object.keys(s.text || {}).every(x => P.has(x)) ? '' : 'zugriff: ja oder text nennt ein Feld, das es nicht gibt';
  }
  if (s.typ === 'reihe') return txt(s.frage) && n(s.schritte) >= 3 && n(s.schritte) <= 6 && s.schritte.every(txt) && txt(s.r) ? '' : 'reihe: frage, 3 bis 6 schritte, r';
  return `unbekannter Typ ${s.typ}`;
}
// Datensatz mit kurzen Schlüsseln, wie er in data/wissen/*.js steht: k kurz, w was, y warum, o wo, b beleg, h thema, s sim (f andere Fassung)
export function pruefeDatensatz(r) {
  if (!r || typeof r !== 'object') return 'kein Datensatz';
  for (const [k, name] of [['k', 'kurz'], ['w', 'was'], ['y', 'warum'], ['o', 'wo']]) if (!txt(r[k])) return `${name} fehlt`;
  if (n(r.b) < 1 || !r.b.every(txt)) return 'beleg fehlt';
  if (!THEMEN.includes(r.h)) return `thema ${r.h} unbekannt`;
  return pruefeSim(r.s);
}
