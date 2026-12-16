#!/usr/bin/env node
/* Quellen-Update der TI-Lernwelt (Node 20, ohne Abhängigkeiten). Anleitung: ANLEITUNG-UPDATES.md
   Prüft die Dokumente im Register (data/register.js) auf neue Versionen, liest die AFO-Listen der Steckbriefe
   und erkennt Änderungen weiterer Quellen (Gesetze, BSI, Fachportal) über ETag, Last-Modified oder einen Hash des Textes.
   Schreibt data/stand.js, data/produkte.js und tools/out/bericht.md (dazu tools/out/issue.md und tools/out/ergebnis.json).

     node tools/quellen-update.mjs                          alles online prüfen (so läuft es in GitHub Actions)
     node tools/quellen-update.mjs --nur gemSpec_ZETA       nur ein Dokument, eine Quellen-ID oder eine weitere Quelle
     node tools/quellen-update.mjs --offline tools/fixtures Test mit gespeicherten Seiten, schreibt nach tools/out/offline/
     node tools/quellen-update.mjs --register               Register aus den Quellen neu aufbauen (Einträge von Hand bleiben)
     node tools/quellen-update.mjs --hilfe                  alle Optionen
   Ein Fehler bei einem Dokument bricht den Lauf nicht ab: Der Fehler steht im Bericht, die alten Daten bleiben stehen. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GEMSPEC = 'https://gemspec.gematik.de';
const UA = 'Mozilla/5.0 (compatible; quellen-update/1.0; +Node.js)';
const STECKBRIEF_TYPEN = new Set(['gemProdT', 'gemAnbT', 'gemSST', 'gemAnw', 'gemVZ']);

const HILFE = `Quellen-Update der TI-Lernwelt

  node tools/quellen-update.mjs [Optionen]

  --nur <Name>         nur dieses Dokument (z. B. gemSpec_ZETA), diese Quellen-ID oder weitere Quelle; mehrere mit Komma
  --offline <Ordner>   Seiten aus Testdateien lesen statt aus dem Netz (<Ordner>/<Dokument>.html, weitere/<ID>.html)
                       Ergebnis landet in tools/out/offline/, die echten Daten bleiben unberührt
  --ziel <Ordner>      wohin stand.js und produkte.js geschrieben werden (Standard: data/, offline: tools/out/offline/)
  --bericht <Datei>    Bericht als Markdown (Standard: tools/out/bericht.md)
  --roh <Ordner>       abgerufene Seiten roh speichern (für die Weiterentwicklung des Parsers)
  --roh-alles          auch große Spezifikationen vollständig speichern (sonst nur der Anfang)
  --ohne-weitere       Gesetze, BSI, Fachportal und andere weitere Quellen überspringen
  --ohne-kategorien    Kategorieseiten von gemspec (Suche nach Steckbriefen, die nicht im Register stehen) überspringen
  --pause <ms>         Pause zwischen zwei Abrufen (Standard 400)
  --timeout <s>        Zeitlimit je Abruf (Standard 90)
  --datum <JJJJ-MM-TT> Prüfdatum festlegen (für Tests)
  --register           data/register.js aus den Quellen neu aufbauen und mit dem vorhandenen Register zusammenführen
  --trocken            nichts schreiben, nur Bericht auf der Konsole
  --hilfe              diese Hilfe`;

/* ============ 1 Optionen ============ */
export function optionen(argv) {
  const o = { offline: null, nur: [], ziel: null, bericht: null, roh: null, rohAlles: false, weitere: true, kategorien: true, pause: 400, timeout: 90000, datum: null, register: false, trocken: false, hilfe: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const wert = () => { const v = argv[++i]; if (v == null || v.startsWith('--')) throw new Error(`Option ${a} braucht einen Wert`); return v; };
    switch (a) {
      case '--offline': o.offline = path.resolve(wert()); break;
      case '--nur': o.nur.push(...wert().split(',').map(s => s.trim()).filter(Boolean)); break;
      case '--ziel': o.ziel = path.resolve(wert()); break;
      case '--bericht': o.bericht = path.resolve(wert()); break;
      case '--roh': o.roh = path.resolve(wert()); break;
      case '--roh-alles': o.rohAlles = true; break;
      case '--ohne-weitere': o.weitere = false; break;
      case '--ohne-kategorien': o.kategorien = false; break;
      case '--pause': o.pause = Math.max(0, Number(wert()) || 0); break;
      case '--timeout': o.timeout = Math.max(5, Number(wert()) || 90) * 1000; break;
      case '--datum': o.datum = wert(); if (!/^\d{4}-\d{2}-\d{2}$/.test(o.datum)) throw new Error('--datum braucht die Form JJJJ-MM-TT'); break;
      case '--register': o.register = true; break;
      case '--trocken': o.trocken = true; break;
      case '-h': case '--hilfe': case '--help': o.hilfe = true; break;
      default: throw new Error(`Unbekannte Option: ${a} (Hilfe: --hilfe)`);
    }
  }
  return o;
}

/* ============ 2 Projektdaten laden ============ */
function kontext(extra) {
  const still = () => {};
  const ctx = Object.assign({ console: { log: still, info: still, warn: still, error: still }, document: undefined, navigator: {}, localStorage: undefined, matchMedia: () => ({ matches: false, addEventListener: still }) }, extra || {});
  ctx.window = ctx; vm.createContext(ctx); return ctx;
}
function ausfuehren(ctx, datei) {
  const code = fs.readFileSync(datei, 'utf8').replace(/^const (S|U|GUT|WARN|BOX|DEEP|ZUL|ML|SIM|MAP3D|FLOW) =/gm, 'var $1 =');
  vm.runInContext(code, ctx, { filename: path.relative(ROOT, datei) });
}
/* Quellen, AFO-Katalog, Landkarte und Abläufe wie im Browser laden (ohne Module, ohne frühere Prüfergebnisse) */
export function projektLaden(root = ROOT) {
  const ctx = kontext();
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  let files = [...html.matchAll(/<script src="((?:js\/core|data\/)[^"]*)"/g)].map(m => m[1]);
  if (!files.includes('js/core.js')) files.unshift('js/core.js');
  files = files.filter(f => !/^data\/(register|stand|produkte)\.js$/.test(f));
  for (const f of files) ausfuehren(ctx, path.join(root, f));
  const TI = ctx.TI || {};
  return { sources: TI.sources || {}, afos: TI.afos || {}, ebenen: TI.ebenen || {}, flows: TI.flows || {} };
}
export function registerLaden(datei) {
  if (!fs.existsSync(datei)) return null;
  const ctx = kontext({ TI: {} }); ausfuehren(ctx, datei);
  return ctx.TI.register || null;
}
/* Ergebnis des letzten Laufs (stand.js, produkte.js) aus einem Ordner */
export function vorherLaden(dir) {
  const ctx = kontext({ TI: { produkte: {}, produkteAll(o) { Object.assign(this.produkte, o || {}); } } });
  const meldungen = [];
  for (const f of ['stand.js', 'produkte.js']) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) { try { ausfuehren(ctx, p); } catch (e) { meldungen.push(`${f} konnte nicht gelesen werden: ${e.message}`); } }
  }
  return { stand: ctx.TI.stand || null, produkte: ctx.TI.produkte || {}, meldungen };
}
/* Wortliste aus tools/check.mjs übernehmen, damit die erzeugten Daten die Prüfung bestehen */
function wortliste() {
  try {
    const src = fs.readFileSync(path.join(ROOT, 'tools/check.mjs'), 'utf8');
    const m = src.match(/for \(const re of \[([\s\S]*?)\]\) if \(re\.test\(all\)\)/);
    if (!m) return [];
    return vm.runInNewContext('[' + m[1] + ']').map(re => new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'));
  } catch (_) { return []; }
}

/* ============ 3 Text, HTML, Versionen ============ */
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', ndash: '–', mdash: '—', bdquo: '„', ldquo: '“', rdquo: '”', sbquo: '‚', lsquo: '‘', rsquo: '’', laquo: '«', raquo: '»', lsaquo: '‹', rsaquo: '›', hellip: '…', sect: '§', para: '¶', copy: '©', reg: '®', trade: '™', euro: '€', deg: '°', middot: '·', bull: '•', times: '×', minus: '−', shy: '­', zwnj: '', zwj: '', thinsp: ' ', ensp: ' ', emsp: ' ', eacute: 'é', egrave: 'è', aacute: 'á', agrave: 'à', oacute: 'ó', uacute: 'ú', iacute: 'í', ccedil: 'ç', ntilde: 'ñ', le: '≤', ge: '≥', rarr: '→', larr: '←', harr: '↔', rArr: '⇒', hArr: '⇔', micro: 'µ', frac12: '½' };
export function entities(s) {
  return String(s == null ? '' : s).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch (_) { return m; } }
    return NAMED[e] != null ? NAMED[e] : m;
  });
}
/* Text säubern: Entitäten, geschützte Leerzeichen, weiche Trennstriche, Mehrfach-Leerzeichen */
export function sauber(s) {
  return entities(s).replace(/[­​-‍⁠﻿]/g, '').replace(/[  -   \t\r\n]+/g, ' ').replace(/ {2,}/g, ' ').trim();
}
const ohneTags = s => String(s || '').replace(/<[^>]*>/g, '');
/* HTML in Textzeilen: Block-Elemente werden Zeilen, Inline-Elemente verschmelzen (wie im Browser) */
const BLOCK = 'p|div|section|article|header|footer|main|nav|aside|h[1-6]|li|ul|ol|dl|dt|dd|tr|table|thead|tbody|tfoot|caption|pre|blockquote|figure|figcaption|form|fieldset|legend|details|summary|hr|body|html';
export function htmlZuText(html) {
  let s = String(html || '');
  if (!/<[a-z!\/]/i.test(s)) return s.split(/\r?\n/).map(l => sauber(l)).filter(Boolean).join('\n');   // schon Text oder Markdown
  s = s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<head\b[\s\S]*?<\/head\s*>/i, ' ');
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(new RegExp(`<\\/?(?:${BLOCK})\\b[^>]*>`, 'gi'), '\n').replace(/<\/?(?:td|th)\b[^>]*>/gi, ' \t ').replace(/<[^>]*>/g, '');
  return s.split('\n').map(l => sauber(l)).filter(Boolean).join('\n');
}
export const titelNorm = s => sauber(s).normalize('NFC').toLowerCase().replace(/[„“”"‚‘’'`´«»]/g, '"').replace(/[‐‑‒–—−]/g, '-').replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ').replace(/[\s.:;,]+$/, '').trim();

const VER = String.raw`\d+(?:\.\d+){1,3}(?:-(?:\d+|draft-?\d*|rc-?\d*|beta-?\d*))?`;
export const AFO = String.raw`(?:(?:[A-Z][A-Za-z0-9]*(?:-[A-Z0-9][A-Za-z0-9]*)*-)?A_\d{3,6}(?:-\d{2})?|AF_\d{4,6}(?:-\d{2})?|ML-\d{3,7}(?:-\d{2})?|IG-[A-Z]{2,6}\d{3,6}[A-Z0-9]{0,4}(?:-\d{2})?)`;
const AFO_GANZ = new RegExp(`^${AFO}$`);
const AFO_ANFANG = new RegExp(`^\\s*(${AFO})(?![A-Za-z0-9_])`);
const AFO_IRGENDWO = new RegExp(`(?<![A-Za-z0-9_-])(${AFO})(?![A-Za-z0-9_])`, 'g');
export const afoBasis = id => String(id).replace(/-\d{2}$/, '');
const endungNr = id => { const m = String(id).match(/-(\d{2})$/); return m ? +m[1] : 0; };
export const afoTyp = id => (/^AF_/.test(id) ? 'Anwendungsfall' : /^ML-/.test(id) ? 'Merkmal' : 'AFO');
const idSauber = s => sauber(s).replace(/[‐-–]/g, '-');

export function datumIso(s) { const m = String(s || '').match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; }
export const datumDe = iso => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso || '');
/* Versionen vergleichen: 1.10.3-0 > 1.10.2-1, 2.0.0 > 2.0.0-draft-1 */
export function versionVergleich(a, b) {
  if (a === b) return 0; if (!a) return -1; if (!b) return 1;
  const teil = v => { const [haupt, ...rest] = String(v).split('-'); return { n: haupt.split('.').map(x => +x || 0), suf: rest.join('-') }; };
  const A = teil(a), B = teil(b);
  for (let i = 0; i < Math.max(A.n.length, B.n.length); i++) { const d = (A.n[i] || 0) - (B.n[i] || 0); if (d) return d > 0 ? 1 : -1; }
  const num = s => (/^\d+$/.test(s) ? +s : null), sa = num(A.suf), sb = num(B.suf);
  if (A.suf === B.suf) return 0;
  if (sa != null && sb != null) return sa > sb ? 1 : -1;
  if (!A.suf) return sb != null ? -1 : 1;    // 2.0.0 vs 2.0.0-1 bzw. 2.0.0-draft-1
  if (!B.suf) return sa != null ? 1 : -1;
  return A.suf > B.suf ? 1 : -1;
}
/* Versionsangabe einer Quelle zerlegen, z. B. "PTV 4.0.0-0, Dokumentenversion 1.0.0, 08.12.2026" */
export function versionsAngabe(v) {
  const roh = String(v || ''), out = { doc: null, typ: null, datum: datumIso(roh) };
  const s = roh.replace(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/g, ' ');
  const re = new RegExp(String.raw`(?:(PTV|ATV|Schnittstellen?(?:version)?|Anwendungs?(?:version)?|Produkttyp(?:version)?|Anbietertyp(?:version)?|Verzeichnis(?:version)?|Dokument(?:en)?(?:version)?|Steckbrief|Version|V)[\s:_-]*)?(${VER})(?![\d.])`, 'gi');
  const f = [...s.matchAll(re)].map(m => ({ l: (m[1] || '').toLowerCase(), v: m[2] }));
  const istTyp = l => /^(ptv|atv|schnittstelle|anwendung|produkttyp|anbietertyp|verzeichnis)/.test(l), istDok = l => /^(dokument|steckbrief)/.test(l);
  for (const x of f) { if (istTyp(x.l) && !out.typ) out.typ = x.v; else if (istDok(x.l) && !out.doc) out.doc = x.v; }
  const rest = f.filter(x => !istTyp(x.l) && !istDok(x.l)).map(x => x.v);
  if (!out.doc && rest.length) out.doc = rest.shift();
  if (!out.typ && rest.length && f.some(x => istDok(x.l))) out.typ = rest.shift();
  return out;
}
/* genutzte Angabe gegen die aktuelle Fassung: aktuell | neuer | unklar */
export function vergleich(genutzt, akt) {
  if (!akt || (!akt.version && !akt.datum)) return 'unklar';
  const g = versionsAngabe(genutzt);
  const gleich = (a, b) => a && b && a === b;
  const neuer = (a, b) => versionVergleich(a, b) > 0;
  if (g.typ && akt.typVersion) {
    if (!gleich(g.typ, akt.typVersion)) return neuer(akt.typVersion, g.typ) ? 'neuer' : 'unklar';
    if (g.doc && akt.version && !gleich(g.doc, akt.version)) return neuer(akt.version, g.doc) ? 'neuer' : 'unklar';
    return 'aktuell';
  }
  if (g.doc && akt.version) {
    if (!gleich(g.doc, akt.version)) return neuer(akt.version, g.doc) ? 'neuer' : 'unklar';
    // Steckbriefe beginnen bei jeder neuen Produkttypversion wieder mit 1.0.0: dann entscheidet das Datum
    if (akt.typVersion && g.datum && akt.datum && g.datum !== akt.datum) return akt.datum > g.datum ? 'neuer' : 'unklar';
    return 'aktuell';
  }
  if (g.datum && akt.datum) return g.datum === akt.datum ? 'aktuell' : akt.datum > g.datum ? 'neuer' : 'unklar';
  return 'unklar';
}

/* ============ 4 Register ============ */
/* Steckbriefe der Produkte auf der Landkarte. Nur Namen, die in den Quellen, den Recherche-Notizen vom 16.12.2026
   oder in den Verzeichnissen auf gemspec.gematik.de (/docs/gemProdT/, /docs/gemAnbT/, /docs/gemSST/, /docs/gemAnw/) stehen. */
const STECKBRIEFE = {
  'gemProdT_Kon_PTV6': ['Konnektor (PTV 6)', 'kon'],
  'gemProdT_Kon_Highspeed': ['Highspeed-Konnektor', 'tig'],
  'gemAnbT_Kon_Highspeed': ['Anbieter Highspeed-Konnektor', 'tig'],
  'gemProdT_TI_Gateway_Zugangsmodul': ['TI-Gateway-Zugangsmodul', 'tig'],
  'gemAnbT_TI_Gateway': ['Anbieter TI-Gateway', 'tig'],
  'gemProdT_Basis-Consumer': ['Basis-Consumer', 'bc'],
  'gemAnbT_Basis-Consumer': ['Anbieter Basis-Consumer', 'bc'],
  'gemProdT_eGK_ObjSys_G2_1': ['eGK, Objektsystem G2.1', 'egk'],
  'gemProdT_HBA_G2_1': ['HBA G2.1', 'hba'],
  'gemProdT_HBA_ObjSys_G2_1': ['HBA, Objektsystem G2.1', 'hba'],
  'gemProdT_SMC-B_G2_1': ['SMC-B G2.1', 'hba'],
  'gemProdT_SMC-B_ObjSys_G2_1': ['SMC-B, Objektsystem G2.1', 'hba'],
  'gemProdT_KT': ['Kartenterminal', 'praxis'],
  'gemSST_PS_ePA': ['Primärsystem: ePA', 'praxis'],
  'gemSST_PS_eRp_verordnend': ['Primärsystem: E-Rezept verordnen', 'praxis'],
  'gemSST_PS_eRp_abgebend': ['Primärsystem: E-Rezept abgeben (Apotheke)', 'apo'],
  'gemSST_PS_ePA_Apotheke': ['Primärsystem: ePA in der Apotheke', 'apo'],
  'gemSST_CS_VSDM_2': ['Primärsystem: VSDM 2 (Clientsystem)', 'praxis'],
  'gemProdT_Aktensystem_ePA': ['ePA-Aktensystem', 'aks'],
  'gemAnbT_Aktensystem_ePA': ['Anbieter ePA-Aktensystem', 'aks'],
  'gemProdT_ePA_FdV': ['ePA-App (FdV)', 'vers'],
  'gemSST_CS_ePA_KTR': ['Clientsystem Krankenkasse: ePA', 'kk'],
  'gemProdT_eRp_FD': ['E-Rezept-Fachdienst', 'erp'],
  'gemAnbT_eRp_FD': ['Anbieter E-Rezept-Fachdienst', 'erp'],
  'gemProdT_eRp_FdV': ['E-Rezept-App (FdV)', 'vers'],
  'gemSST_CS_eRp_KTR': ['Clientsystem Krankenkasse: E-Rezept', 'kk'],
  'gemProdT_IDP-Dienst': ['IDP-Dienst', null],
  'gemAnbT_IDP-Dienst': ['Anbieter IDP-Dienst', null],
  'gemProdT_IDP-Sek': ['Sektoraler IdP', 'idp'],
  'gemAnbT_IDP-Sek_KTR': ['Anbieter sektoraler IdP (Krankenkasse)', 'idp'],
  'gemProdT_IDP_FedMaster': ['Federation Master', 'fed'],
  'gemAnbT_IDP_FedMaster': ['Anbieter Federation Master', 'fed'],
  'gemProdT_VZD': ['Verzeichnisdienst (LDAP)', 'vzd'],
  'gemProdT_VZD_FHIR': ['Verzeichnisdienst: FHIR-Directory', 'vzd'],
  'gemProdT_CM_KOMLE': ['KIM-Clientmodul', 'kim'],
  'gemProdT_FD_KOMLE': ['KIM-Fachdienst', 'kim'],
  'gemAnbT_FD_KOMLE': ['Anbieter KIM-Fachdienst', 'kim'],
  'gemProdT_TI-M_FD_Pro': ['TI-Messenger-Fachdienst Pro', 'tim'],
  'gemProdT_TI-M_Client_Pro': ['TI-Messenger-Client Pro', 'tim'],
  'gemAnbT_TI-M_Pro': ['Anbieter TI-Messenger Pro', 'tim'],
  'gemProdT_TI-M_FD_ePA': ['TI-Messenger-Fachdienst ePA', 'tim'],
  'gemProdT_TI-M_Client_ePA': ['TI-Messenger-Client ePA', 'tim'],
  'gemAnbT_TI-M_ePA': ['Anbieter TI-Messenger ePA', 'tim'],
  'gemVZ_Afo_ZETA_Guard': ['ZETA Guard', 'zeta'],
  'gemProdT_PoPP_Service': ['PoPP-Service', 'popp'],
  'gemAnbT_PoPP_Service': ['Anbieter PoPP-Service', 'popp'],
  'gemProdT_VSDM_2_FD': ['VSDM 2 Fachdienst', 'vsdm'],
  'gemAnbT_VSDM_2_FD': ['Anbieter VSDM 2 Fachdienst', 'vsdm'],
  'gemAnw_DiGA': ['DiGA (Anwendungssteckbrief)', null],
  'gemSST_CS_ePA_DiGA': ['DiGA als ePA-Clientsystem', null]
};
const KATEGORIEN = ['gemProdT', 'gemAnbT', 'gemSST', 'gemAnw', 'gemVZ'].map(t => `${GEMSPEC}/docs/${t}/`);
export const latestUrl = (typ, name) => `${GEMSPEC}/docs/${typ}/${name}/latest/`;
const typVon = name => { const m = String(name).match(/^(gem[A-Z][A-Za-z]*?(?:_ATV)?)_/); return m ? m[1] : null; };

/* gemspec-Adresse auswerten: /docs/<Typ>/<Name>/latest/, /docs/<Typ>/<Name>/<Fassung>/, /downloads/<Typ>/<Name>/<Datei>.pdf */
export function gemspecDok(u) {
  let url; try { url = new URL(u); } catch (_) { return null; }
  if (url.hostname !== 'gemspec.gematik.de') return null;
  const m = url.pathname.match(/^\/(docs|downloads)\/(gem[A-Za-z_]+?)\/(gem[A-Za-z0-9_.-]+?)\/(.*)$/);
  if (!m || !m[3].startsWith(m[2])) {
    if (/^\/(releases|ig)\//.test(url.pathname)) return { weitere: true, art: url.pathname.startsWith('/ig/') ? 'FHIR-Leitfaden' : 'Release' };
    return null;
  }
  const rest = m[4];
  return { typ: m[2], name: m[3], art: /^latest\/?$/.test(rest) ? 'latest' : /\.pdf$/i.test(rest) ? 'pdf' : 'fassung' };
}
const artVon = u => {
  const h = (() => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (_) { return ''; } })();
  if (/gesetze-im-internet\.de$/.test(h)) return 'Gesetz';
  if (/eur-lex\.europa\.eu$/.test(h)) return 'EU-Recht';
  if (/bsi\.bund\.de$/.test(h)) return 'BSI';
  if (/fachportal\.gematik\.de$/.test(h)) return 'Fachportal';
  if (/gematik/.test(h) || /github(usercontent)?\.com$/.test(h) || /gematik\.github\.io$/.test(h)) return 'gematik';
  if (/bundestag\.de$/.test(h)) return 'Bundestag';
  if (/bundesgesundheitsministerium\.de$/.test(h)) return 'BMG';
  return 'Sonstige';
};
/* Register aus den Quellen bauen und mit einem vorhandenen Register zusammenführen */
export function registerBauen(P, alt) {
  alt = alt || {};
  const docs = {}, kand = {};
  for (const [id, s] of Object.entries(P.sources)) {
    const d = gemspecDok(s.u);
    if (!d || d.weitere) continue;
    (kand[d.name] = kand[d.name] || { typ: d.typ, list: [] }).list.push({ id, s, art: d.art, va: versionsAngabe(s.v) });
  }
  const neueste = list => list.slice().sort((a, b) => (b.art === 'latest') - (a.art === 'latest') || String(b.va.datum || '').localeCompare(String(a.va.datum || '')) || versionVergleich(b.va.typ, a.va.typ) || versionVergleich(b.va.doc, a.va.doc))[0];
  // Quelldokumente des AFO-Katalogs ohne eigene Quelle (Adresse nach dem festen Muster von gemspec; Leitfäden gemIG liegen anders)
  const ausKatalog = new Set();
  for (const a of Object.values(P.afos || {})) if (a.doc && !kand[a.doc] && /^gem(Spec|RL|F|ILF|KPT|ProdT|AnbT|SST|Anw|VZ)_/.test(a.doc)) ausKatalog.add(a.doc);
  const namen = new Set([...Object.keys(kand), ...Object.keys(STECKBRIEFE), ...ausKatalog, ...Object.keys(alt.docs || {})]);
  for (const name of [...namen].sort((a, b) => a.localeCompare(b, 'de'))) {
    const typ = (kand[name] && kand[name].typ) || typVon(name) || (alt.docs && alt.docs[name] && alt.docs[name].typ);
    if (!typ) continue;
    const k = kand[name], best = k ? neueste(k.list) : null, vorher = (alt.docs || {})[name] || {}, sb = STECKBRIEFE[name];
    const e = Object.assign({}, vorher, {
      typ,
      url_latest: vorher.url_latest || latestUrl(typ, name),
      version_genutzt: best ? best.s.v : (vorher.version_genutzt || null),
      quellen: k ? k.list.map(x => x.id) : (vorher.quellen || []),
      steckbrief: vorher.steckbrief != null ? vorher.steckbrief : STECKBRIEF_TYPEN.has(typ),
      produkt: vorher.produkt || (sb ? sb[0] : null)
    });
    if (!e.knoten && sb && sb[1]) e.knoten = sb[1];
    if (!e.titel && best) e.titel = best.s.t;
    if (!k && !sb && ausKatalog.has(name) && !e.aus) e.aus = 'AFO-Katalog';
    docs[name] = e;
  }
  // weitere Quellen: je Adresse ein Eintrag (gleiche Adresse unter mehreren IDs wird einmal geprüft)
  const weitere = [], schon = new Set(), urls = new Set();
  for (const w of alt.weitere || []) { if (w && w.id && !schon.has(w.id)) { schon.add(w.id); urls.add(w.url); weitere.push(w); } }
  for (const [id, s] of Object.entries(P.sources)) {
    if (schon.has(id) || !/^https?:\/\//.test(s.u || '') || s.k === 'sekundär') continue;
    const d = gemspecDok(s.u);
    if (d && !d.weitere) continue;                                  // Dokument auf gemspec: steht in docs
    if (/^https:\/\/gemspec\.gematik\.de\/(categories\/.*)?$/.test(s.u)) continue;   // Startseite und Kategorien ändern sich ständig
    if (urls.has(s.u)) continue;
    schon.add(id); urls.add(s.u); weitere.push({ id, url: s.u, art: d ? d.art : artVon(s.u) });
  }
  return { docs, weitere, kategorien: alt.kategorien || KATEGORIEN };
}
function registerSchreiben(datei, reg) {
  const J = v => JSON.stringify(v);
  const L = ['/* Register der verfolgten Dokumente. Erzeugt mit: node tools/quellen-update.mjs --register (führt vorhandene Einträge zusammen).',
    '   docs: je Dokument auf gemspec.gematik.de: typ, url_latest (Seite der aktuellen Fassung), version_genutzt (Version und Stand, die die Lernwelt zitiert),',
    '         quellen (IDs in data/sources*.js), steckbrief (true: AFO-Liste wird gelesen), produkt (Anzeigename), knoten (Baustein der Landkarte).',
    '   weitere: andere Quellen (Gesetze, BSI, Fachportal …), geprüft über ETag, Last-Modified oder einen Hash des Textes. Optional bestaetigt: Datum,',
    '            an dem ein Mensch eine erkannte Änderung geprüft hat. kategorien: Verzeichnisse auf gemspec, in denen nach neuen Steckbriefen gesucht wird.',
    '   Neues Dokument: Quelle anlegen und --register ausführen, oder hier einen Eintrag ergänzen (siehe ANLEITUNG-UPDATES.md). */',
    'TI.register = {', ' "docs": {'];
  const names = Object.keys(reg.docs);
  names.forEach((n, i) => L.push(`  ${J(n)}: ${J(reg.docs[n])}${i < names.length - 1 ? ',' : ''}`));
  L.push(' },', ' "weitere": [');
  reg.weitere.forEach((w, i) => L.push(`  ${J(w)}${i < reg.weitere.length - 1 ? ',' : ''}`));
  L.push(' ],', ` "kategorien": ${J(reg.kategorien)}`, '};', '');
  fs.writeFileSync(datei, L.join('\n'));
}

/* ============ 5 Abrufen ============ */
const schlaf = ms => new Promise(r => setTimeout(r, ms));
const kopfzeilen = h => ({ etag: h.get('etag'), 'last-modified': h.get('last-modified'), 'content-type': h.get('content-type'), 'content-length': h.get('content-length') });
function onlineQuelle(opt) {
  let letzter = 0;
  return {
    offline: false,
    hat: () => true,
    async holen(url, { bedingt } = {}) {
      const warte = letzter + opt.pause - Date.now(); if (warte > 0) await schlaf(warte);
      let fehler = null;
      for (let v = 1; v <= 3; v++) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), opt.timeout);
        try {
          const headers = { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8', 'accept-language': 'de,en;q=0.5' };
          if (bedingt && bedingt.etag) headers['if-none-match'] = bedingt.etag;
          if (bedingt && bedingt.lm) headers['if-modified-since'] = bedingt.lm;
          const res = await fetch(url, { headers, redirect: 'follow', signal: ctl.signal });
          const buf = res.status === 304 ? Buffer.alloc(0) : Buffer.from(await res.arrayBuffer());
          letzter = Date.now();
          if ((res.status >= 500 || res.status === 429) && v < 3) { fehler = new Error(`HTTP ${res.status}`); await schlaf(4000 * v); continue; }
          return { status: res.status, url: res.url || url, headers: kopfzeilen(res.headers), buf };
        } catch (e) {
          letzter = Date.now(); fehler = e.name === 'AbortError' ? new Error(`Zeitüberschreitung nach ${opt.timeout / 1000} s`) : e;
          if (v < 3) await schlaf(3000 * v);
        } finally { clearTimeout(t); }
      }
      throw fehler;
    }
  };
}
/* Testdateien: <Ordner>/<Schlüssel>.html|htm|md|txt|pdf, dazu optional <Schlüssel>.headers.json ({ status, etag, last-modified, content-type }) */
function offlineQuelle(dir) {
  const ENDUNGEN = ['.html', '.htm', '.md', '.txt', '.pdf'];
  const datei = key => { for (const e of ENDUNGEN) { const p = path.join(dir, key + e); if (fs.existsSync(p)) return p; } return null; };
  return {
    offline: true,
    hat: key => !!datei(key),
    async holen(url, { key, bedingt } = {}) {
      const p = datei(key);
      if (!p) throw new Error(`keine Testdatei ${key}.html in ${path.relative(ROOT, dir) || dir}`);
      const hp = p.replace(/\.[^.]+$/, '.headers.json');
      const h = fs.existsSync(hp) ? JSON.parse(fs.readFileSync(hp, 'utf8')) : {};
      const ext = path.extname(p).toLowerCase();
      const headers = { etag: h.etag || null, 'last-modified': h['last-modified'] || null, 'content-type': h['content-type'] || (ext === '.pdf' ? 'application/pdf' : ext === '.md' || ext === '.txt' ? 'text/plain; charset=utf-8' : 'text/html; charset=utf-8') };
      if (bedingt && bedingt.etag && headers.etag === bedingt.etag) return { status: 304, url, headers, buf: Buffer.alloc(0) };
      return { status: h.status || 200, url, headers, buf: fs.readFileSync(p) };
    }
  };
}
/* Zeichensatz aus Kopfzeile oder meta-Angabe, sonst UTF-8 */
export function dekodieren(r) {
  const ct = (r.headers && r.headers['content-type']) || '';
  let cs = (ct.match(/charset=["']?([\w-]+)/i) || [])[1];
  if (!cs) { const kopf = r.buf.subarray(0, 4096).toString('latin1'); cs = (kopf.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1]; }
  try { return new TextDecoder((cs || 'utf-8').toLowerCase()).decode(r.buf); } catch (_) { return new TextDecoder('utf-8').decode(r.buf); }
}
const istPdf = r => /application\/pdf/i.test((r.headers && r.headers['content-type']) || '') || r.buf.subarray(0, 5).toString('latin1') === '%PDF-';

/* ============ 6 Parser ============ */
/* Kopfbereich: "Produkttyp Version 1.10.3-0 … Version 1.0.0 Revision … Stand 27.10.2026 Status freigegeben" (auch ohne Leerzeichen) */
const STATUS_WORTE = 'freigegeben|in Bearbeitung|zur Abstimmung|zur Kommentierung|Entwurf|Draft|veröffentlicht|released|abgekündigt|zurückgezogen|ungültig|ersetzt|archiviert|final';
export function kopfLesen(text) {
  const t = String(text || '').slice(0, 600000);
  const out = { version: null, typVersion: null, datum: null, dokStatus: null, revision: null, quelle: null };
  const doc = new RegExp(String.raw`(?<!(?:typ|Schnittstelle|Schnittstellen|Anwendung|Anwendungs|Verzeichnis|Feature|Release)\s?-?\s?)(?:Dokument(?:en)?version|Version)\s*:?\s*(${VER})(?![\d.])([\s\S]{0,200}?)Stand\s*:?\s*(\d{1,2}\.\d{1,2}\.\d{4})`, 'i').exec(t);
  if (doc) {
    out.version = doc[1]; out.datum = datumIso(doc[3]); out.quelle = 'kopf';
    const rv = doc[2].match(/Revision\s*:?\s*(\d+)/i); if (rv) out.revision = rv[1];
    const st = t.slice(doc.index + doc[0].length, doc.index + doc[0].length + 300).match(new RegExp(String.raw`Status\s*:?\s*(${STATUS_WORTE})`, 'i'));
    if (st) out.dokStatus = st[1];
    const typ = new RegExp(String.raw`(Produkttyp|Anbietertyp|Schnittstellen?|Anwendungs?|Verzeichnis|Feature)\s*-?\s*Version\s*:?\s*(${VER})(?![\d.])`, 'i').exec(t.slice(Math.max(0, doc.index - 3000), doc.index + 400));
    if (typ) out.typVersion = typ[2];
  } else {
    // Rückfall: Historie-Tabelle ("1.0.0 | 27.10.2026 | …"), neueste Zeile
    let best = null;
    for (const m of t.matchAll(new RegExp(String.raw`(?:^|\n)\s*\|?\s*(${VER})\s*\|?\s+(\d{1,2}\.\d{1,2}\.\d{4})`, 'g'))) {
      if (!best || versionVergleich(m[1], best.v) > 0) best = { v: m[1], d: m[2] };
    }
    if (best) { out.version = best.v; out.datum = datumIso(best.d); out.quelle = 'historie'; }
  }
  if (out.datum && !/^(19|20)\d\d-/.test(out.datum)) out.datum = null;
  return out;
}
/* Links auf die Fassungen eines Dokuments: …/<Name>_V1.3.2/, …/<Name>_PTV_1.10.3-0_V1.0.0/, …_Aend/ (Änderungsfassung) */
export function fassungenLesen(html, typ, name, basis) {
  const out = [], seen = new Set();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`/docs/${esc(typ)}/${esc(name)}/([^/?#]+)/?$`);
  for (const m of String(html).matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    let u; try { u = new URL(entities(m[1]), basis || GEMSPEC); } catch (_) { continue; }
    const p = u.pathname.match(re);
    if (!p || p[1] === 'latest' || seen.has(p[1])) continue;
    seen.add(p[1]);
    const seg = p[1], aend = /_Aend$/i.test(seg), kern = seg.replace(/_Aend$/i, '');
    const dv = kern.match(/_V(\d+(?:\.\d+)+)$/), tv = kern.match(/_(?:PTV|ATV|V)_(\d+(?:\.\d+)+(?:-\d+)?)_V\d/);
    out.push({ seg, url: u.origin + u.pathname, aend, version: dv ? dv[1] : null, typVersion: tv ? tv[1] : null });
  }
  return out;
}
export function releaseLesen(html) {
  const m = String(html).match(/href\s*=\s*["'][^"']*\/releases\/([^/"'?#]+)\/?["']/i);
  return m ? entities(m[1]) : null;
}
/* Prüfverfahren aus Überschrift und Tabellenbeschriftung ("Tabelle 3: Festlegungen zur funktionalen Eignung "Produkttest/…"") */
const ALLGEMEIN = /^(Festlegungen\b|Normative Festlegungen|Anforderungshaushalt|Herstellererklärungen$|Anbietererklärungen$|Anhang|Dokumente$|Einführung|Methodik)/i;
export function pruefverfahren(h, cap) {
  const ht = h ? sauber(h.title) : '';
  let ausCap = '';
  if (cap) {
    const q = cap.match(/[„"“”»«]([^„"“”»«]{2,140})[“"”«»]/), e = cap.match(/zur\s+([A-Za-zÄÖÜäöüß, ]+?)\s+Eignung/i);
    if (q) {
      ausCap = sauber(q[1]);
      if (e && /^(Herstellererklärung|Anbietererklärung)$/i.test(ausCap)) ausCap += ' ' + e[1].replace(/en\b/g, 'e') + ' Eignung';
    }
  }
  if (ht && !ALLGEMEIN.test(ht)) return ht;
  return ausCap || ht || 'ohne Angabe';
}
/* Inhalt einer Tabellenzelle: Text, erster Link, title-Attribut */
function zelle(inner) {
  const a = String(inner).match(/<a\b([^>]*)>/i);
  const attr = (s, n) => { const m = s && s.match(new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')); return m ? entities(m[1] != null ? m[1] : m[2]) : null; };
  return { text: sauber(ohneTags(String(inner).replace(/<br\s*\/?>/gi, ' '))), href: a ? attr(a[1], 'href') : null, title: a ? attr(a[1], 'title') : null };
}
/* Fassung der Quelle aus dem Link der AFO-Nummer (…/gemSpec_X/gemSpec_X_V1.13.0/#A_17298): "1.13.0" oder Segmentname */
function fassungAusLink(href, dok) {
  if (!href) return null;
  let u; try { u = new URL(href, GEMSPEC); } catch (_) { return null; }
  const m = u.pathname.match(/\/docs\/[^/]+\/([^/]+)\/([^/]+)\/?$/);
  if (!m || m[2] === 'latest') return null;
  const v = m[2].match(new RegExp(`^${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}_V(\\d+(?:\\.\\d+)+)$`));
  if (v && (!dok || dok === m[1])) return v[1];
  return m[2];
}
/* AFO-Zeilen eines Steckbriefs aus HTML-Tabellen (<tr>/<td>), mit Prüfverfahren aus Überschrift oder Beschriftung */
export function steckbriefLesen(html) {
  html = String(html || '').replace(/<!--[\s\S]*?-->/g, m => ' '.repeat(m.length)).replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, m => ' '.repeat(m.length));
  const marken = [];
  for (const m of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi)) {
    const t = sauber(ohneTags(m[2])), mm = t.match(/^(\d+(?:\.\d+)*)\.?\s+(.+)$/);
    marken.push({ pos: m.index, art: 'h', ebene: +m[1], num: mm ? mm[1] : '', title: mm ? mm[2] : t });
  }
  for (const m of html.matchAll(/Tabelle\s+\d+\s*:/g)) {
    const rest = html.slice(m.index, m.index + 2000);
    const ende = rest.search(/<\/?(?:p|div|caption|figcaption|td|th|tr|table|h[1-6]|li|section|br)\b/i);
    marken.push({ pos: m.index, art: 'cap', text: sauber(ohneTags(rest.slice(0, ende > 0 ? ende : 400))) });
  }
  marken.sort((a, b) => a.pos - b.pos);
  const tabellen = [...html.matchAll(/<table\b/gi)].map(m => m.index), tabEnden = [...html.matchAll(/<\/table\s*>/gi)].map(m => m.index);
  const trs = [...html.matchAll(/<tr\b[^>]*>/gi)].map(m => m.index);
  const spalten = {}, rows = [];
  let mi = 0, h = null, cap = null;
  for (let i = 0; i < trs.length; i++) {
    const start = trs[i];
    while (mi < marken.length && marken[mi].pos < start) { const mk = marken[mi++]; if (mk.art === 'h') { h = mk; cap = null; } else cap = mk.text; }
    const tEnde = tabEnden.find(p => p > start), naechster = trs[i + 1];
    const ende = Math.min(naechster != null ? naechster : Infinity, tEnde != null ? tEnde : Infinity, html.length);
    const seg = html.slice(start, ende);
    const cells = [...seg.matchAll(/<t([dh])\b[^>]*>([\s\S]*?)(?=<t[dh]\b|<\/tr\s*>|$)/gi)].map(c => Object.assign({ th: c[1].toLowerCase() === 'h' }, zelle(c[2])));
    if (!cells.length) continue;
    let tab = -1; for (let k = 0; k < tabellen.length && tabellen[k] < start; k++) tab = k;
    // Kopfzeile: Spalten nach Namen zuordnen
    if (cells.every(c => c.th) || (!AFO_ANFANG.test(idSauber(cells[0].text)) && cells.some(c => /^(id|afo-id|nummer|kennung)$/i.test(c.text)))) {
      const map = {};
      cells.forEach((c, k) => {
        const t = c.text.toLowerCase();
        if (map.id == null && /^(afo-?)?id$|^nummer$|^kennung$|^anforderung$/.test(t)) map.id = k;
        else if (map.titel == null && /bezeichnung|titel/.test(t)) map.titel = k;
        else if (map.dok == null && /quelle|referenz|dokument/.test(t)) map.dok = k;
        else if (map.pv == null && /prüf|nachweis|verfahren/.test(t)) map.pv = k;
      });
      if (map.id != null) spalten[tab] = map;
      continue;
    }
    const sp = spalten[tab] || {};
    const idZelle = cells[sp.id != null ? sp.id : 0]; if (!idZelle) continue;
    const m = idSauber(idZelle.text).match(AFO_ANFANG); if (!m) continue;
    const id = m[1], titelZ = cells[sp.titel != null ? sp.titel : 1], dokZ = cells[sp.dok != null ? sp.dok : 2];
    let titel = titelZ ? titelZ.text : '';
    if (!titel || titel === id) continue;
    const dokText = dokZ ? dokZ.text : '', dokM = dokText.match(/\bgem[A-Z][A-Za-z]*_[A-Za-z0-9_.-]*[A-Za-z0-9]/);
    const dok = dokM ? dokM[0] : dokText;
    const pv = sp.pv != null && cells[sp.pv] && cells[sp.pv].text ? cells[sp.pv].text : pruefverfahren(h, cap);
    rows.push({ id, titel, dok, pv, fassung: fassungAusLink(idZelle.href, dok), kapitel: h ? h.num : '' });
  }
  return rows;
}
/* Rückfall ohne HTML-Tabellen: Markdown-Tabellen ("| [A_1](…) | Titel | gemSpec_X |") oder Textzeilen ("A_1 Titel gemSpec_X") */
export function steckbriefTextLesen(text) {
  const rows = []; let h = null, cap = null;
  const zeileRe = new RegExp(`^(${AFO})\\s+(.+?)\\s+(gem[A-Z][A-Za-z]*_[A-Za-z0-9_.-]*[A-Za-z0-9])\\s*$`);
  const dokRe = /^(gem[A-Z][A-Za-z]*_[A-Za-z0-9_.-]*[A-Za-z0-9])$/;
  const zeilen = String(text || '').replace(/\\([_*\[\]()#|-])/g, '$1').split('\n').map(x => x.trim()).filter(Boolean);
  for (let i = 0; i < zeilen.length; i++) {
    const l = zeilen[i];
    let m;
    if ((m = l.match(/^#{1,6}\s*(\d+(?:\.\d+)*)\.?\s+(.+?)\s*#*$/))) { h = { num: m[1], title: m[2] }; cap = null; continue; }
    if ((m = l.match(/^(?:\*\*|__)?Tabelle\s+\d+\s*:\s*(.+?)(?:\*\*|__)?$/))) { cap = m[1]; continue; }
    if (!l.includes('|') && (m = l.match(/^(\d+\.\d+(?:\.\d+){0,3})\.?\s+([A-ZÄÖÜ][^|]{2,120})$/)) && !AFO_IRGENDWO.test(l)) { AFO_IRGENDWO.lastIndex = 0; h = { num: m[1], title: m[2] }; cap = null; continue; }
    AFO_IRGENDWO.lastIndex = 0;
    if (l.startsWith('|')) {
      const cells = l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(s => s.trim());
      if (cells.length < 2) continue;
      const lm = cells[0].match(/^\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/);
      const idText = idSauber(lm ? lm[1] : cells[0].replace(/[*_`]/g, ''));
      const im = idText.match(AFO_ANFANG); if (!im) continue;
      const titel = sauber(cells[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''));
      const dokM = (cells[2] || '').match(/\bgem[A-Z][A-Za-z]*_[A-Za-z0-9_.-]*[A-Za-z0-9]/);
      if (!titel || titel === im[1]) continue;
      rows.push({ id: im[1], titel, dok: dokM ? dokM[0] : sauber(cells[2] || ''), pv: pruefverfahren(h, cap), fassung: lm ? fassungAusLink(lm[2], dokM ? dokM[0] : null) : null, kapitel: h ? h.num : '' });
    } else if ((m = idSauber(l).match(zeileRe))) {
      rows.push({ id: m[1], titel: sauber(m[2]), dok: m[3], pv: pruefverfahren(h, cap), fassung: null, kapitel: h ? h.num : '' });
    } else if (AFO_GANZ.test(idSauber(l)) && zeilen[i + 2] && dokRe.test(zeilen[i + 2]) && !AFO_ANFANG.test(idSauber(zeilen[i + 1]))) {
      // Zellen als eigene Zeilen: Nummer, Titel, Quelldokument
      rows.push({ id: idSauber(l), titel: sauber(zeilen[i + 1]), dok: zeilen[i + 2], pv: pruefverfahren(h, cap), fassung: null, kapitel: h ? h.num : '' });
      i += 2;
    }
  }
  return rows;
}
/* AFO-Überschriften in Spezifikationen: "A_25400 - ZETA Guard - Umsetzung …" */
export function afoTitelLesen(text) {
  const map = new Map(), vorkommen = new Set();
  const re = new RegExp(`^(${AFO})\\s*[-–]\\s+(.{2,400}?)\\s*(?:\\[<=\\])?$`);
  for (const roh of String(text || '').split('\n')) {
    const l = idSauber(roh);
    const m = l.match(re);
    if (m && !map.has(m[1])) map.set(m[1], m[2]);
    for (const x of l.matchAll(AFO_IRGENDWO)) vorkommen.add(x[1]);
  }
  return { titel: map, vorkommen };
}
/* Verzeichnisseite einer Kategorie: Links /docs/<Typ>/<Name>/ */
export function kategorieLesen(html, typ) {
  const out = new Set();
  for (const m of String(html).matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    let u; try { u = new URL(entities(m[1]), GEMSPEC); } catch (_) { continue; }
    const p = u.pathname.match(new RegExp(`^/docs/${typ}/(${typ}_[A-Za-z0-9_.-]+)/?$`));
    if (p && !/^dummy/i.test(p[1])) out.add(p[1]);
  }
  return [...out];
}

/* ============ 7 Prüfen ============ */
const kurz = e => {
  let t = String((e && e.message) || e);
  const c = e && e.cause;
  if (c && (c.code || c.message) && !t.includes(c.code || c.message)) t += ` (${[c.code, c.message].filter(Boolean).join(': ')})`;
  return t.replace(/\s+/g, ' ').slice(0, 300);
};
const anzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
function rohSpeichern(opt, key, text, voll) {
  if (!opt.roh) return;
  try {
    fs.mkdirSync(path.join(opt.roh, path.dirname(key)), { recursive: true });
    const max = voll || opt.rohAlles ? Infinity : 300000;
    fs.writeFileSync(path.join(opt.roh, key + '.html'), text.length > max ? text.slice(0, max) + `\n<!-- gekürzt: ${text.length} Zeichen, vollständig mit --roh-alles -->\n` : text);
  } catch (_) { /* Speichern ist nur Hilfe */ }
}
async function dokPruefen(name, e, quelle, opt, katalogDocs) {
  const url = e.url_latest || latestUrl(e.typ, name);
  const r = await quelle.holen(url, { key: name });
  if (r.status >= 400) throw new Error(`HTTP ${r.status} für ${url}`);
  if (istPdf(r)) throw new Error('Die Adresse liefert ein PDF; bitte url_latest auf die HTML-Seite …/latest/ setzen');
  const html = dekodieren(r);
  const text = htmlZuText(html);
  const kopf = kopfLesen(text);
  const fassungen = fassungenLesen(html, e.typ, name, r.url || url);
  if (!kopf.version) {   // Rückfall: neueste Fassung aus den Links
    const best = fassungen.filter(f => !f.aend && f.version).sort((a, b) => versionVergleich(b.typVersion, a.typVersion) || versionVergleich(b.version, a.version))[0];
    if (best) Object.assign(kopf, { version: best.version, typVersion: kopf.typVersion || best.typVersion, quelle: 'links' });
  }
  const aend = fassungen.find(f => f.aend && f.version === kopf.version && (!kopf.typVersion || !f.typVersion || f.typVersion === kopf.typVersion));
  const out = { url: r.url || url, http: r.status, bytes: r.buf.length, kopf, release: releaseLesen(html), aend: aend ? aend.url : null, fassungen: fassungen.filter(f => !f.aend).length, afos: null, afoTitel: null, hinweise: [] };
  if (e.steckbrief) {
    let rows = steckbriefLesen(html), art = 'tabelle';
    if (!rows.length) { rows = steckbriefTextLesen(text); art = 'text'; }
    out.afos = rows; out.leseart = art;
    if (!rows.length) out.hinweise.push('Keine AFO-Zeilen gefunden. Seitenaufbau prüfen (rohe Seite im Artefakt).');
  } else if (katalogDocs.has(name)) {
    out.afoTitel = afoTitelLesen(text);
  }
  if (!kopf.version && !kopf.datum) out.hinweise.push('Version und Stand nicht gefunden. Seitenaufbau prüfen (rohe Seite im Artefakt).');
  rohSpeichern(opt, name, html, !!e.steckbrief || !kopf.version || (e.steckbrief && !out.afos.length));
  return out;
}
const hashText = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 20);
function inhaltsHash(r) {
  if (istPdf(r) || !/text|html|xml|json/i.test((r.headers && r.headers['content-type']) || 'text/html')) return hashText(r.buf);
  const html = dekodieren(r), body = (html.match(/<body\b[\s\S]*<\/body>/i) || [html])[0];
  return hashText(htmlZuText(body));
}
async function weiterePruefen(w, quelle, vorher) {
  const r = await quelle.holen(w.url, { key: 'weitere/' + w.id, bedingt: vorher && vorher.hash ? { etag: vorher.etag, lm: vorher.lm } : null });
  if (r.status === 304) return { http: 304, gleich: true, etag: (r.headers && r.headers.etag) || (vorher && vorher.etag) || null, lm: (r.headers && r.headers['last-modified']) || (vorher && vorher.lm) || null };
  if (r.status >= 400) throw new Error(`HTTP ${r.status}`);
  return { http: r.status, hash: inhaltsHash(r), etag: (r.headers && r.headers.etag) || null, lm: (r.headers && r.headers['last-modified']) || null, bytes: r.buf.length, url: r.url };
}

/* ============ 8 Ergebnis zusammensetzen ============ */
const eindeutig = rows => new Set((rows || []).map(r => (Array.isArray(r) ? r[0] : r.id))).size;
/* AFO-Zeile für data/produkte.js: [id, titel, dok, pruefverfahren, fassung?] */
const zeile = r => { const z = [r.id, r.titel, r.dok || '', r.pv || '']; if (r.fassung) z.push(r.fassung); return z; };
export function afoAenderungenBerechnen({ katalog, produkte, specTitel, vorherProdukte, verarbeitet, vorherListe, heute }) {
  const liste = new Map();
  const add = (x) => { const key = `${x.art}|${x.id}|${x.neu || ''}`; const alt = liste.get(key); if (alt) { if (!alt.in.includes(x.quelle)) alt.in.push(x.quelle); } else liste.set(key, { id: x.id, art: x.art, neu: x.neu || null, alt: x.alt || null, richtung: x.richtung || null, in: [x.quelle] }); };
  const basisKatalog = new Map();
  for (const id of Object.keys(katalog)) { const b = afoBasis(id); (basisKatalog.get(b) || basisKatalog.set(b, []).get(b)).push(id); }
  // Endung: nur wenn der Katalog die andere Endung nicht selbst führt und das Quelldokument passt
  const pruefe = (quelle, ids, titelVon, dokVon) => {
    const basen = new Map(); for (const id of ids) { const b = afoBasis(id); (basen.get(b) || basen.set(b, []).get(b)).push(id); }
    for (const id of ids) {
      const k = katalog[id];
      if (k && k.t && titelVon(id) && titelNorm(k.t) !== titelNorm(titelVon(id))) add({ id, art: 'titel', alt: k.t, neu: titelVon(id), quelle });
    }
    for (const [b, kat] of basisKatalog) {
      const hier = basen.get(b); if (!hier) continue;
      for (const kid of kat) {
        if (ids.has(kid)) continue;
        const andere = hier.filter(x => x !== kid && !katalog[x]).sort((x, y) => endungNr(y) - endungNr(x))[0];
        const dok = andere && dokVon ? dokVon(andere) : null;
        const echt = d => !!d && !/^gem(ProdT|AnbT|SST|Anw|VZ)_/.test(d);   // Steckbrief als "Dokument" zählt nicht
        if (andere && (!echt(dok) || !echt(katalog[kid].doc) || dok === katalog[kid].doc)) add({ id: kid, art: 'endung', neu: andere, alt: kid, richtung: endungNr(andere) > endungNr(kid) ? 'neuer' : 'aelter', quelle });
      }
    }
  };
  for (const [name, p] of Object.entries(produkte)) {
    const ids = new Set(p.afos.map(r => r[0])), t = new Map(p.afos.map(r => [r[0], r[1]])), dk = new Map(p.afos.map(r => [r[0], r[2]]));
    pruefe(name, ids, id => t.get(id), id => dk.get(id) || null);
    // entfallen: stand in der letzten vollständigen Liste, fehlt jetzt ganz (auch keine andere Endung)
    const vp = vorherProdukte[name];
    if (verarbeitet.has(name) && vp && vp.vollstaendig && p.vollstaendig) {
      const jetztBasen = new Set([...ids].map(afoBasis));
      for (const r of vp.afos) if (katalog[r[0]] && !ids.has(r[0]) && !jetztBasen.has(afoBasis(r[0]))) add({ id: r[0], art: 'entfallen', alt: r[1], quelle: name });
    }
  }
  for (const [doc, st] of Object.entries(specTitel)) {
    const ids = new Set(st.titel.keys());
    const eigene = Object.keys(katalog).filter(id => katalog[id].doc === doc);
    if (!eigene.length) continue;
    // Abgleich nur mit Spezifikationen, deren AFO-Überschriften erkennbar gelesen wurden
    const gefunden = eigene.filter(id => ids.has(id) || st.vorkommen.has(id)).length;
    if (gefunden / eigene.length < 0.5) continue;
    pruefe(doc, ids, id => { const neu = st.titel.get(id), alt = katalog[id] && katalog[id].t; return alt && neu && neu.length > alt.length * 1.6 + 20 && titelNorm(neu).startsWith(titelNorm(alt)) ? alt : neu; }, () => doc);
    if (gefunden / eigene.length >= 0.8) {
      const basen = new Set([...ids, ...st.vorkommen].map(afoBasis));
      for (const id of eigene) if (!ids.has(id) && !st.vorkommen.has(id) && !basen.has(afoBasis(id))) add({ id, art: 'entfallen', alt: katalog[id].t, quelle: doc });
    }
  }
  // Einträge zu Dokumenten, die in diesem Lauf nicht geprüft wurden, bleiben stehen
  for (const x of vorherListe || []) {
    const qs = (x.in || []).filter(q => !verarbeitet.has(q) && !produkte[q]);
    if (!qs.length) continue;
    if (x.art === 'entfallen' || specTitel[qs[0]] == null) for (const q of qs) add(Object.assign({}, x, { quelle: q }));
  }
  const vorherSeit = new Map((vorherListe || []).map(x => [`${x.art}|${x.id}|${x.neu || ''}`, x.seit]));
  return [...liste.values()].filter(x => katalog[x.id]).map(x => Object.assign(x, { seit: vorherSeit.get(`${x.art}|${x.id}|${x.neu || ''}`) || heute })).sort((a, b) => a.id.localeCompare(b.id, 'de', { numeric: true }) || a.art.localeCompare(b.art));
}
/* Wörter aus der Wortliste von tools/check.mjs in erzeugten Texten ersetzen */
function maskieren(obj, liste, treffer) {
  if (!liste.length) return obj;
  const walk = (v, pfad) => {
    if (typeof v === 'string') { let s = v; for (const re of liste) { re.lastIndex = 0; if (re.test(s)) { re.lastIndex = 0; s = s.replace(re, '…'); treffer.push(pfad); } } return s; }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, pfad + '[' + i + ']'));
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = walk(v[k], pfad + '.' + k); return o; }
    return v;
  };
  return walk(obj, '');
}

/* ============ 9 Ausgabe ============ */
const J = v => JSON.stringify(v);
export function standSchreiben(datei, stand) {
  const L = ['/* Quellenstand der TI-Lernwelt. Automatisch erzeugt von tools/quellen-update.mjs; Anleitung: ANLEITUNG-UPDATES.md.',
    '   geprueft: Datum der letzten Prüfung · docs: je Dokument die aktuelle Fassung auf gemspec (version, typVersion, datum) und der Status gegenüber',
    '   der genutzten Fassung (aktuell, neuer, unklar, offen, fehler) · quellen: Status je Quellen-ID · afoAenderungen: Abweichungen zwischen AFO-Katalog',
    '   und Steckbriefen oder Spezifikationen (titel, endung, entfallen) · weitere: Gesetze, BSI, Fachportal und andere (erfasst, unveraendert, geaendert, fehler). */',
    'TI.stand = {'];
  const obj = (k, o, letzte) => { const keys = Object.keys(o || {}); L.push(` ${J(k)}: {`); keys.forEach((n, i) => L.push(`  ${J(n)}: ${J(o[n])}${i < keys.length - 1 ? ',' : ''}`)); L.push(` }${letzte ? '' : ','}`); };
  for (const k of ['geprueft', 'modus', 'lauf', 'herkunft']) if (stand[k] !== undefined) L.push(` ${J(k)}: ${J(stand[k])},`);
  obj('docs', stand.docs); obj('quellen', stand.quellen);
  L.push(' "afoAenderungen": ['); (stand.afoAenderungen || []).forEach((x, i, a) => L.push(`  ${J(x)}${i < a.length - 1 ? ',' : ''}`)); L.push(' ],');
  obj('weitere', stand.weitere);
  L.push(` "nichtImRegister": ${J(stand.nichtImRegister || [])}`, '};', '');
  fs.writeFileSync(datei, L.join('\n'));
}
export function produkteSchreiben(datei, produkte) {
  const L = ['/* AFO-Listen der Steckbriefe (gemProdT, gemAnbT, gemSST, gemAnw, gemVZ). Automatisch erzeugt von tools/quellen-update.mjs; Anleitung: ANLEITUNG-UPDATES.md.',
    '   Je Steckbrief: produkt, steckbrief, version, typVersion, datum, url, abgerufen, herkunft, vollstaendig (false: nur ein Auszug),',
    '   afos: [[AFO-Nummer, Titel laut Steckbrief, Quelldokument, Prüfverfahren laut Steckbrief, Fassung der Quelle (wenn bekannt)], …]. */',
    'TI.produkteAll({'];
  const names = Object.keys(produkte).sort((a, b) => a.localeCompare(b, 'de'));
  names.forEach((n, i) => {
    const p = Object.assign({}, produkte[n]); const afos = p.afos || []; delete p.afos;
    const kopf = J(p).slice(0, -1);
    L.push(` ${J(n)}: ${kopf}${kopf.length > 1 ? ',' : ''}"afos":[`);
    afos.forEach((r, k) => L.push(`  ${J(r)}${k < afos.length - 1 ? ',' : ''}`));
    L.push(` ]}${i < names.length - 1 ? ',' : ''}`);
  });
  L.push('});', '');
  fs.writeFileSync(datei, L.join('\n'));
}
const md = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const statusText = { aktuell: 'aktuell', neuer: 'neuere Fassung', unklar: 'unklar', offen: 'noch nicht geprüft', fehler: 'Fehler', erfasst: 'erfasst', unveraendert: 'unverändert', geaendert: 'geändert' };
function berichtBauen(x) {
  const { heute, stand, REG, neues, quellenAlt, fehler, hinweise, produkte, dauer, modus, maskiert, nicht } = x;
  const L = [], docs = Object.entries(stand.docs);
  const z = s => docs.filter(([, d]) => d.status === s).length;
  L.push(`# Quellen-Update vom ${datumDe(heute)}`, '');
  L.push(`Modus: ${modus}. Dauer: ${Math.round(dauer)} s. Dokumente im Register: ${docs.length} (aktuell ${z('aktuell')}, neuere Fassung ${z('neuer')}, unklar ${z('unklar')}, Fehler ${z('fehler')}, noch nicht geprüft ${z('offen')}). Weitere Quellen: ${Object.keys(stand.weitere).length}.`, '');
  L.push('## Neu seit der letzten Prüfung', '');
  if (!neues.length) L.push('Nichts Neues.', '');
  else { neues.forEach(n => L.push('- ' + n)); L.push(''); }
  L.push('## Was jetzt zu tun ist', '',
    '1. Neue Fassung lesen (Link „latest“, bei gemspec auch die Änderungsfassung „Aend“).',
    '2. Betroffene Quellen in `data/sources*.js` anpassen (`v` mit Version und Stand, bei PDF-Links auch `u`), danach `node tools/quellen-update.mjs --register`.',
    '3. AFO-Änderungen im Katalog nachziehen (`data/afos.js`, `data/afos-flows.js`): Titel, Endung, Prüfverfahren. Bei geänderter Endung auch Landkarte (`data/ebenen.js`) und Abläufe (`data/flows.js`) anpassen.',
    '4. Erklärungen (`what`) nur nach erneutem Lesen des AFO-Textes übernehmen. Simulationen, Landkarte und Modultexte auf Aussagen prüfen, die sich geändert haben.',
    '5. `node tools/check.mjs` ausführen, dann committen.', '');
  if (stand.afoAenderungen.length) {
    L.push(`## AFO-Abweichungen zum Katalog (${stand.afoAenderungen.length})`, '', '| AFO | Art | Katalog | Steckbrief oder Spezifikation | Wo | seit |', '|---|---|---|---|---|---|');
    for (const a of stand.afoAenderungen) L.push(`| ${md(a.id)} | ${a.art === 'titel' ? 'Titel weicht ab' : a.art === 'endung' ? `Endung (${a.richtung === 'neuer' ? 'neuere Fassung' : 'ältere Fassung'})` : 'entfallen'} | ${md(a.art === 'titel' ? a.alt : a.alt || a.id)} | ${md(a.art === 'entfallen' ? '–' : a.neu)} | ${md(a.in.join(', '))} | ${datumDe(a.seit)} |`);
    L.push('');
  }
  if (quellenAlt.length) {
    L.push('## Quellen, die eine ältere Fassung zitieren', '', '| Quelle | zitiert | aktuell auf gemspec |', '|---|---|---|');
    quellenAlt.forEach(q => L.push(`| ${md(q.id)} | ${md(q.v)}${q.bewusst ? ' (bewusst so zitiert)' : ''} | ${md(q.akt)} |`)); L.push('');
  }
  L.push('## Alle Dokumente', '', '| Dokument | genutzt | aktuell auf gemspec | Status | geprüft |', '|---|---|---|---|---|');
  for (const [n, d] of docs) {
    const akt = [d.typVersion ? `Typ ${d.typVersion}` : '', d.version ? `Version ${d.version}` : '', d.datum ? datumDe(d.datum) : ''].filter(Boolean).join(', ');
    L.push(`| [${md(n)}](${d.url || (REG.docs[n] || {}).url_latest || ''}) | ${md((REG.docs[n] || {}).version_genutzt || '–')} | ${md(akt || '–')}${d.aend ? ` ([Änderungen](${d.aend}))` : ''} | ${statusText[d.status] || d.status}${d.fehler ? ': ' + md(d.fehler) : ''} | ${datumDe(d.geprueft) || '–'} |`);
  }
  L.push('');
  const pr = Object.entries(produkte);
  if (pr.length) {
    L.push('## AFO-Listen der Steckbriefe', '', '| Steckbrief | Produkt | Fassung | AFOs | im Katalog | davon erklärt | Herkunft |', '|---|---|---|---|---|---|---|');
    for (const [n, p] of pr) {
      const ids = [...new Set(p.afos.map(r => r[0]))], kat = ids.filter(id => x.katalog[id]), erk = kat.filter(id => x.katalog[id].what);
      L.push(`| ${md(n)} | ${md(p.produkt)} | ${md([p.typVersion, p.version, datumDe(p.datum)].filter(Boolean).join(', '))} | ${ids.length}${p.vollstaendig ? '' : ' (Auszug)'} | ${kat.length} | ${erk.length} | ${md(p.herkunft)} |`);
    }
    L.push('');
  }
  const ws = Object.entries(stand.weitere);
  if (ws.length) {
    L.push('## Weitere Quellen', '', '| Quelle | Art | Status | seit | geprüft |', '|---|---|---|---|---|');
    for (const [id, w] of ws) L.push(`| [${md(id)}](${w.url}) | ${md(w.art || '')} | ${statusText[w.status] || w.status}${w.fehler ? ': ' + md(w.fehler) : ''} | ${datumDe(w.geaendert || w.seit) || '–'} | ${datumDe(w.geprueft) || '–'} |`);
    L.push('');
  }
  if (fehler.length) { L.push('## Fehler', ''); fehler.forEach(f => L.push(`- ${f}`)); L.push(''); }
  if (hinweise.length) { L.push('## Hinweise zum Parser', ''); hinweise.forEach(f => L.push(`- ${f}`)); L.push(''); }
  if (nicht.length) { L.push('## Steckbriefe auf gemspec, die nicht im Register stehen', '', nicht.map(n => '`' + n + '`').join(', '), '', 'Aufnehmen: Eintrag in `data/register.js` ergänzen (siehe ANLEITUNG-UPDATES.md).', ''); }
  if (maskiert.length) { L.push('## Gekürzte Texte', '', `Wörter aus der Wortliste von tools/check.mjs wurden durch „…“ ersetzt: ${maskiert.slice(0, 20).join(', ')}${maskiert.length > 20 ? ' …' : ''}`, ''); }
  return L.join('\n');
}

/* ============ 10 Ablauf ============ */
export async function lauf(opt) {
  const t0 = Date.now();
  const P = projektLaden();
  const regDatei = path.join(ROOT, 'data/register.js');
  if (opt.register) {
    const reg = registerBauen(P, registerLaden(regDatei) || {});
    if (!opt.trocken) registerSchreiben(regDatei, reg);
    console.log(`Register: ${Object.keys(reg.docs).length} Dokumente (${Object.values(reg.docs).filter(d => d.steckbrief).length} Steckbriefe), ${reg.weitere.length} weitere Quellen${opt.trocken ? ' (nicht geschrieben)' : ' → data/register.js'}`);
    return { code: 0 };
  }
  const REG = registerLaden(regDatei) || registerBauen(P, {});
  // Quellen, die noch nicht im Register stehen, werden mitgeprüft
  const ergaenzt = registerBauen(P, REG);
  const neuImRegister = Object.keys(ergaenzt.docs).filter(n => !REG.docs[n]).concat(ergaenzt.weitere.filter(w => !(REG.weitere || []).some(x => x.id === w.id)).map(w => w.id));
  Object.assign(REG, { docs: ergaenzt.docs, weitere: ergaenzt.weitere, kategorien: REG.kategorien || KATEGORIEN });

  const heute = opt.datum || new Date().toISOString().slice(0, 10);
  const modus = opt.offline ? 'offline' : 'online';
  const ziel = opt.ziel || (opt.offline ? path.join(ROOT, 'tools/out/offline') : path.join(ROOT, 'data'));
  const berichtDatei = opt.bericht || (opt.offline ? path.join(ROOT, 'tools/out/offline/bericht.md') : path.join(ROOT, 'tools/out/bericht.md'));
  const VOR = opt.offline ? vorherLaden(path.join(opt.offline, '_vorher')) : vorherLaden(ziel);
  const vStand = VOR.stand || {}, vDocs = vStand.docs || {}, vWeitere = vStand.weitere || {};
  const quelle = opt.offline ? offlineQuelle(opt.offline) : onlineQuelle(opt);

  // Auswahl
  let docNamen = Object.keys(REG.docs), weitere = opt.weitere ? REG.weitere.slice() : [], kategorien = opt.kategorien ? REG.kategorien.slice() : [];
  if (opt.nur.length) {
    const wanted = new Set();
    for (const n of opt.nur) {
      if (REG.docs[n]) wanted.add(n);
      else { const d = Object.keys(REG.docs).find(k => (REG.docs[k].quellen || []).includes(n)); if (d) wanted.add(d); else if (!REG.weitere.some(w => w.id === n)) throw new Error(`--nur ${n}: weder Dokument noch Quellen-ID im Register`); }
    }
    docNamen = docNamen.filter(n => wanted.has(n));
    weitere = REG.weitere.filter(w => opt.nur.includes(w.id));
    kategorien = [];
  } else if (opt.offline) {
    docNamen = docNamen.filter(n => quelle.hat(n));
    weitere = weitere.filter(w => quelle.hat('weitere/' + w.id));
    kategorien = kategorien.filter(k => quelle.hat('kategorie-' + (k.match(/\/docs\/([^/]+)\//) || [])[1]));
  }
  const katalogDocs = new Set(Object.values(P.afos).map(a => a.doc));

  // Dokumente prüfen
  const erg = {}, fehler = [], hinweise = [];
  for (const n of docNamen) {
    process.stdout.write(`  ${n} … `);
    try { erg[n] = await dokPruefen(n, REG.docs[n], quelle, opt, katalogDocs); const k = erg[n].kopf; console.log(`${k.typVersion ? k.typVersion + ' / ' : ''}${k.version || '?'} ${datumDe(k.datum)}${erg[n].afos ? `, ${erg[n].afos.length} AFO-Zeilen` : ''}`); erg[n].hinweise.forEach(h => hinweise.push(`${n}: ${h}`)); }
    catch (e) { erg[n] = { fehler: kurz(e) }; fehler.push(`${n}: ${kurz(e)}`); console.log('Fehler: ' + kurz(e)); }
  }
  // weitere Quellen
  const wErg = {};
  for (const w of weitere) {
    process.stdout.write(`  ${w.id} … `);
    try { wErg[w.id] = await weiterePruefen(w, quelle, vWeitere[w.id]); console.log(wErg[w.id].http === 304 ? 'unverändert (304)' : 'ok'); }
    catch (e) { wErg[w.id] = { fehler: kurz(e) }; fehler.push(`${w.id}: ${kurz(e)}`); console.log('Fehler: ' + kurz(e)); }
  }
  // Kategorien: Steckbriefe auf gemspec, die nicht im Register stehen
  let nichtImRegister = vStand.nichtImRegister || [];
  if (kategorien.length) {
    const gefunden = new Set();
    let ok = 0;
    for (const k of kategorien) {
      const typ = (k.match(/\/docs\/([^/]+)\//) || [])[1];
      try { const r = await quelle.holen(k, { key: 'kategorie-' + typ }); if (r.status >= 400) throw new Error(`HTTP ${r.status}`); const html = dekodieren(r); kategorieLesen(html, typ).forEach(x => gefunden.add(x)); rohSpeichern(opt, 'kategorie-' + typ, html, true); ok++; }
      catch (e) { fehler.push(`Kategorie ${typ}: ${kurz(e)}`); }
    }
    if (ok) nichtImRegister = [...gefunden].filter(x => !REG.docs[x]).sort();
  }

  // Bewertung: zu viele Fehler im Netz → nichts überschreiben
  const versuche = docNamen.length + weitere.length, fehlgeschlagen = docNamen.filter(n => erg[n].fehler).length + weitere.filter(w => wErg[w.id].fehler).length;
  const zuViele = !opt.offline && versuche >= 6 && fehlgeschlagen / versuche > 0.5;

  // Stand zusammensetzen (nicht geprüfte Dokumente behalten ihren alten Stand)
  const docs = {};
  for (const n of Object.keys(REG.docs)) {
    const e = REG.docs[n], v = vDocs[n], r = erg[n];
    if (!r) { docs[n] = v ? Object.assign({}, v, { genutzt: e.version_genutzt || null }) : { typ: e.typ, url: e.url_latest, status: 'offen', genutzt: e.version_genutzt || null }; if (docs[n].status !== 'offen' && docs[n].version) docs[n].status = e.version_genutzt ? vergleich(e.version_genutzt, docs[n]) : 'unklar'; continue; }
    if (r.fehler) { docs[n] = Object.assign({}, v || { typ: e.typ, url: e.url_latest, status: 'fehler' }, { genutzt: e.version_genutzt || null, fehler: r.fehler, fehlerSeit: (v && v.fehlerSeit) || heute, versuch: heute }); if (!v || !v.version) docs[n].status = 'fehler'; continue; }
    const k = r.kopf, akt = { version: k.version, typVersion: k.typVersion, datum: k.datum };
    const d = { typ: e.typ, url: r.url, version: k.version, typVersion: k.typVersion || null, datum: k.datum, dokStatus: k.dokStatus || null, release: r.release || null, aend: r.aend || null, genutzt: e.version_genutzt || null, status: e.version_genutzt ? vergleich(e.version_genutzt, akt) : (k.version || k.datum ? 'erfasst' : 'unklar'), geprueft: heute, quelle: modus === 'offline' ? 'testdatei' : 'gemspec' };
    const gleich = v && v.version === d.version && v.typVersion === d.typVersion && v.datum === d.datum;
    d.seit = gleich && v.seit ? v.seit : heute;
    if (r.afos) d.afos = eindeutig(r.afos);
    docs[n] = d;
  }
  // Status je Quelle
  const quellen = {}, quellenAlt = [];
  for (const [n, e] of Object.entries(REG.docs)) for (const id of e.quellen || []) {
    const s = P.sources[id], d = docs[n]; if (!s || !d) continue;
    const st = d.version || d.datum ? vergleich(s.v, d) : d.status === 'fehler' ? 'fehler' : 'offen';
    // bewusst ältere Fassung zitiert (zum Beispiel "ältere Fassung", "Vorversion", "teilweise überholt")
    const bewusst = st === 'neuer' && /ältere Fassung|frühere Fassung|Vorversion|überholt|historisch/i.test(`${s.v || ''} ${s.t || ''}`);
    quellen[id] = bewusst ? { doc: n, status: st, bewusst: true } : { doc: n, status: st };
    if (st === 'neuer') quellenAlt.push({ id, v: s.v, akt: [d.typVersion, d.version, datumDe(d.datum)].filter(Boolean).join(', '), bewusst });
  }
  // weitere Quellen
  const weitereStand = {};
  for (const w of REG.weitere) {
    const v = vWeitere[w.id], r = wErg[w.id];
    if (!r) { weitereStand[w.id] = v ? Object.assign({}, v, { url: w.url, art: w.art }) : { url: w.url, art: w.art, status: 'offen' }; continue; }
    if (r.fehler) { weitereStand[w.id] = Object.assign({}, v || { status: 'fehler' }, { url: w.url, art: w.art, fehler: r.fehler, fehlerSeit: (v && v.fehlerSeit) || heute, versuch: heute }); if (!v || !v.hash) weitereStand[w.id].status = 'fehler'; continue; }
    const x = { url: w.url, art: w.art, http: r.http, etag: r.etag || null, lm: r.lm || null, geprueft: heute };
    if (r.gleich) Object.assign(x, { hash: v.hash, status: 'unveraendert', seit: v.seit || heute, geaendert: v.geaendert || null });
    else if (!v || !v.hash) Object.assign(x, { hash: r.hash, status: 'erfasst', seit: heute });
    else if (v.hash === r.hash) Object.assign(x, { hash: r.hash, status: 'unveraendert', seit: v.seit || heute, geaendert: v.geaendert || null });
    else Object.assign(x, { hash: r.hash, status: 'geaendert', seit: heute, geaendert: heute });
    if (w.bestaetigt) x.bestaetigt = w.bestaetigt;
    if (!x.geaendert) delete x.geaendert;
    weitereStand[w.id] = x;
  }
  // AFO-Listen der Steckbriefe
  const produkte = {}, verarbeitet = new Set();
  for (const [n, e] of Object.entries(REG.docs)) {
    if (!e.steckbrief) continue;
    const r = erg[n], vp = VOR.produkte[n];
    if (r && !r.fehler && r.afos && r.afos.length) {
      if (vp && vp.vollstaendig && eindeutig(r.afos) < 0.7 * eindeutig(vp.afos)) { hinweise.push(`${n}: nur ${eindeutig(r.afos)} statt bisher ${eindeutig(vp.afos)} AFOs gelesen, alte Liste bleibt stehen (Parser prüfen).`); produkte[n] = vp; continue; }
      const k = r.kopf;
      produkte[n] = { produkt: e.produkt || n, steckbrief: n, knoten: e.knoten || null, version: k.version || null, typVersion: k.typVersion || null, datum: k.datum || null, url: r.url, abgerufen: heute, herkunft: modus === 'offline' ? 'Testdatei (offline)' : 'automatisch von gemspec.gematik.de', vollstaendig: true, afos: r.afos.map(zeile) };
      verarbeitet.add(n);
    } else if (vp) produkte[n] = vp;
  }
  for (const n of Object.keys(erg)) if (!erg[n].fehler && erg[n].afoTitel) verarbeitet.add(n);
  const specTitel = {}; for (const [n, r] of Object.entries(erg)) if (r && r.afoTitel) specTitel[n] = r.afoTitel;
  const afoAenderungen = afoAenderungenBerechnen({ katalog: P.afos, produkte, specTitel, vorherProdukte: VOR.produkte, verarbeitet, vorherListe: vStand.afoAenderungen || [], heute });

  // Was ist neu seit dem letzten Lauf?
  const neues = [];
  for (const [n, d] of Object.entries(docs)) {
    if (!erg[n] || erg[n].fehler) continue;
    const v = vDocs[n];
    const anders = !v || v.version !== d.version || v.typVersion !== d.typVersion || v.datum !== d.datum;
    if (d.status === 'neuer' && (anders || v.status !== 'neuer')) neues.push(`**${n}**: neuere Fassung ${[d.typVersion, d.version].filter(Boolean).join(' / ')} vom ${datumDe(d.datum)} (genutzt: ${d.genutzt || '–'}). [latest](${d.url})${d.aend ? ` · [Änderungen](${d.aend})` : ''}`);
    else if (v && v.version && anders && d.status !== 'neuer') neues.push(`**${n}**: Fassung geändert auf ${[d.typVersion, d.version].filter(Boolean).join(' / ')} vom ${datumDe(d.datum)} (Status ${statusText[d.status] || d.status}).`);
  }
  for (const a of afoAenderungen) if (a.seit === heute) neues.push(`**${a.id}**: ${a.art === 'titel' ? `Titel weicht ab („${a.neu}“)` : a.art === 'endung' ? `andere Endung ${a.neu} (${a.richtung === 'neuer' ? 'neuere' : 'ältere'} Fassung)` : 'nicht mehr gefunden'} in ${a.in.join(', ')}.`);
  for (const [id, w] of Object.entries(weitereStand)) if (w.status === 'geaendert' && w.geprueft === heute) neues.push(`**${id}**: Inhalt der Seite hat sich geändert. [Seite](${w.url})`);
  for (const [n, d] of Object.entries(docs)) if (d.fehler && d.fehlerSeit === heute) neues.push(`**${n}**: neuer Fehler beim Abruf: ${d.fehler}`);
  for (const [id, w] of Object.entries(weitereStand)) if (w.fehler && w.fehlerSeit === heute) neues.push(`**${id}**: neuer Fehler beim Abruf: ${w.fehler}`);
  const vNicht = new Set(vStand.nichtImRegister || []);
  const nichtNeu = nichtImRegister.filter(x => !vNicht.has(x));
  if (vStand.nichtImRegister && nichtNeu.length) neues.push(`Neue Steckbriefe auf gemspec, nicht im Register: ${nichtNeu.join(', ')}`);
  if (neuImRegister.length) hinweise.push(`Nicht im Register, aber in den Quellen (mitgeprüft, bitte --register ausführen): ${neuImRegister.join(', ')}`);

  const dauer = (Date.now() - t0) / 1000;
  let stand = {
    geprueft: heute, modus,
    lauf: { dokumente: docNamen.length, weitere: weitere.length, fehler: fehlgeschlagen, dauer: Math.round(dauer), nur: opt.nur.length ? opt.nur : undefined },
    herkunft: modus === 'offline' ? 'Testlauf mit Dateien aus ' + path.relative(ROOT, opt.offline) : 'automatische Prüfung (tools/quellen-update.mjs)',
    docs, quellen, afoAenderungen, weitere: weitereStand, nichtImRegister
  };
  if (opt.nur.length && vStand.geprueft) stand.geprueft = vStand.geprueft;   // Einzelprüfung ändert nicht das Datum der Gesamtprüfung
  const maskiert = [], WL = wortliste();
  stand = maskieren(stand, WL, maskiert);
  const produkteM = maskieren(produkte, WL, maskiert);
  for (const [n, p] of Object.entries(produkteM)) produkteM[n] = p;

  const bericht = berichtBauen({ heute, stand, REG, neues, quellenAlt, fehler, hinweise, produkte: produkteM, dauer, modus, maskiert, nicht: nichtImRegister, katalog: P.afos });
  const laufUrl = process.env.GITHUB_RUN_ID && process.env.GITHUB_REPOSITORY ? `${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null;
  const teil = (titel) => { const m = bericht.match(new RegExp(`## ${titel}[^\\n]*\\n[\\s\\S]*?(?=\\n## |$)`)); return m ? m[0].trim() + '\n' : ''; };
  const issue = [`Die automatische Prüfung vom ${datumDe(heute)} hat ${neues.length === 1 ? 'eine Meldung' : neues.length + ' Meldungen'}.\n`,
    teil('Neu seit der letzten Prüfung'), teil('Was jetzt zu tun ist'), teil('AFO-Abweichungen zum Katalog'), teil('Quellen, die eine ältere Fassung zitieren'), teil('Fehler'), teil('Hinweise zum Parser'),
    `Der vollständige Bericht (alle Dokumente und weitere Quellen) liegt im Artefakt des Laufs${laufUrl ? `: ${laufUrl}` : ' (tools/out/bericht.md)'}.`].filter(x => x !== '').join('\n');
  const meldungen = neues.length;
  if (opt.trocken) { console.log('\n' + bericht); return { code: 0, meldungen }; }
  if (zuViele) {
    fs.mkdirSync(path.dirname(berichtDatei), { recursive: true });
    fs.writeFileSync(berichtDatei, `# Quellen-Update abgebrochen\n\n${fehlgeschlagen} von ${versuche} Abrufen sind fehlgeschlagen. Die Daten wurden nicht überschrieben.\n\n${fehler.map(f => '- ' + f).join('\n')}\n`);
    console.error(`Zu viele Fehler (${fehlgeschlagen} von ${versuche}). Nichts geschrieben. Bericht: ${path.relative(ROOT, berichtDatei)}`);
    return { code: 2, meldungen: 0 };
  }
  fs.mkdirSync(ziel, { recursive: true }); fs.mkdirSync(path.dirname(berichtDatei), { recursive: true });
  standSchreiben(path.join(ziel, 'stand.js'), stand);
  produkteSchreiben(path.join(ziel, 'produkte.js'), produkteM);
  fs.writeFileSync(berichtDatei, bericht + '\n');
  const outDir = path.dirname(berichtDatei);
  fs.writeFileSync(path.join(outDir, 'issue.md'), issue.length > 60000 ? issue.slice(0, 60000) + '\n\n… gekürzt. Der vollständige Bericht liegt im Artefakt des Laufs.\n' : issue + '\n');
  fs.writeFileSync(path.join(outDir, 'ergebnis.json'), JSON.stringify({ datum: heute, modus, meldungen, neu: neues, fehler: fehler.length, dokumente: docNamen.length, weitere: weitere.length }, null, 1) + '\n');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `meldungen=${meldungen}\n`);
  console.log(`\nFertig in ${Math.round(dauer)} s: ${anzahl(docNamen.length, 'Dokument', 'Dokumente')}, ${anzahl(weitere.length, 'weitere Quelle', 'weitere Quellen')}, ${fehler.length} Fehler, ${anzahl(meldungen, 'Meldung', 'Meldungen')}.`);
  console.log(`Geschrieben: ${path.relative(ROOT, path.join(ziel, 'stand.js'))}, ${path.relative(ROOT, path.join(ziel, 'produkte.js'))}, ${path.relative(ROOT, berichtDatei)}`);
  return { code: 0, meldungen };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  let opt;
  try { opt = optionen(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(1); }
  if (opt.hilfe) { console.log(HILFE); process.exit(0); }
  lauf(opt).then(r => process.exit(r.code), e => { console.error('Abbruch: ' + (process.env.DEBUG ? (e && e.stack) || e : kurz(e))); process.exit(1); });
}
