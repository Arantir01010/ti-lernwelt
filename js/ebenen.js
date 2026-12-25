/* Ebenen-Ansicht der Landkarte (Drill-down): Landkarte → Baustein → Teil → AFO.
   EBENEN.attach(cfg)                      hängt die Ebenen an eine Bühne aus js/ti3d.js (Pfadleiste, Auswahl, Innenansicht).
                                           Ebene 1 zeigt zuerst die Komponenten-Simulation (js/innen3d.js), daneben oder darunter den Überblick.
   EBENEN.afoCard(id, ctx?)                HTML einer AFO-Karte (auch für den Ablauf-Simulator)
   EBENEN.afoPage(main, arg, { enhance })  AFO-Verzeichnis (#afo) und Einzelseite (#afo:<ID>)
   Daten nur lesend: TI.ebenen, TI.afos, TI.sources, TI.flows, TI3D.N, TI3D.SCEN. */
window.EBENEN = (function () {
  'use strict';

  /* ---------- Helfer ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => (window.ICON ? ICON(n, c) : '');
  const mq = q => !!(window.matchMedia && matchMedia(q).matches);
  const reduced = () => mq('(prefers-reduced-motion: reduce)');
  const finePtr = () => mq('(hover: hover) and (pointer: fine)');
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const natural = (a, b) => a.localeCompare(b, 'de', { numeric: true, sensitivity: 'base' });
  const href = path => '#karte' + (path ? ':' + path : '');
  const pathOf = (k, p, a) => [k, p, a].filter(Boolean).join('/');
  const modKey = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0;
  // kurze Animation über die Web Animations API (bei reduzierter Bewegung keine)
  const anim = (el, frames, ms, easing) => (el && el.animate && ms && !reduced() ? el.animate(frames, { duration: ms, easing: easing || 'cubic-bezier(.2,.7,.2,1)' }) : null);

  /* ---------- Daten ---------- */
  const N = k => (window.TI3D && TI3D.N[k]) || null;
  const E = k => (k && TI.ebenen[k]) || null;
  const partOf = (e, id) => (e && id && e.parts.find(p => p.id === id)) || null;
  const extOf = (e, id) => e.ext.find(x => x.id === id) || null;
  const afosOf = p => p.groups.flatMap(g => g.a);
  const afoTotal = e => e.parts.reduce((s, p) => s + afosOf(p).length, 0);
  const modOf = k => { const n = N(k); return n && TI.byId[n[6]] ? TI.byId[n[6]] : null; };
  const zoneOf = k => { const n = N(k); return n ? TI3D.ZONES[n[4]] : null; };
  const zoneCss = z => '#' + z.c.toString(16).padStart(6, '0');

  // Verbindungen eines Bausteins als ungerichtete Kanten [a, b] (Teile oder 'ext:<id>')
  function edgesOf(e) {
    const seen = new Set(), out = [];
    e.parts.forEach(p => p.links.forEach(l => {
      const ok = l.startsWith('ext:') ? !!extOf(e, l.slice(4)) : !!partOf(e, l);
      if (!ok || l === p.id) return;
      const key = [p.id, l].sort().join('|');
      if (!seen.has(key)) { seen.add(key); out.push([p.id, l]); }
    }));
    return out;
  }
  const linkedTo = (edges, id) => new Set(edges.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a)));

  /* Fundorte: eine Quelle für Verzeichnis, Einzelseite und „Kommt auch vor in“ (einmal berechnet)
     map[AFO]  = [{ k, p, g }]                      Teil p im Baustein k, Gruppe g
     flow[AFO] = [{ f, x, n, s, fn, txt }]          Ablauf f, Fehlerfall x ('' im normalen Ablauf), Schritt n wie in der Adresse,
                                                    Schritt s, Name des Fehlerfalls fn, txt: nur im Text des Schritts erwähnt */
  const AFO_RE = /\b(?:AF|A)_\d{5}(?:-\d{2})?\b|\bML-\d{6}\b/g;
  let IDX = null;
  function index() {
    if (IDX) return IDX;
    const map = {}, flow = {};
    Object.keys(TI.ebenen).forEach(k => TI.ebenen[k].parts.forEach(p => p.groups.forEach(g => g.a.forEach(a => (map[a] = map[a] || []).push({ k, p: p.id, g: g.g })))));
    const add = (a, o) => {
      const l = (flow[a] = flow[a] || []), same = l.find(y => y.f === o.f && y.x === o.x && y.n === o.n);
      if (!same) l.push(o); else if (!o.txt) same.txt = false;
    };
    const scan = (s, o, extra) => {
      (s.afo || []).forEach(a => add(a, Object.assign({ s }, o)));
      const txt = [s.m, s.d, s.gut, ...(Array.isArray(s.app) ? s.app : []), extra].filter(Boolean).join(' ');
      (txt.match(AFO_RE) || []).forEach(a => { if (TI.afos[a] && !(s.afo || []).includes(a)) add(a, Object.assign({ s, txt: true }, o)); });
    };
    Object.values(TI.flows || {}).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach(f => {
      (f.steps || []).forEach((s, i) => scan(s, { f: f.id, x: '', n: i + 1 }));
      (f.faults || []).forEach(x => (x.steps || []).forEach((s, j) => scan(s, { f: f.id, x: x.id, n: (x.at || 0) + j + 1, fn: x.n || x.id }, j ? '' : x.d)));
    });
    return (IDX = { map, flow });
  }
  const flowHref = o => '#simulator:' + o.f + (o.x ? '/' + o.x : '') + '/' + o.n;
  const plain = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const clip = (t, n) => (t.length > n ? t.slice(0, n - 2).replace(/[\s,;:]+\S*$/, '') + ' …' : t);
  // Fundort im Ablauf-Simulator zum Anzeigen: Ablauf, Fehlerfall und Schritt
  function flowPlace(o) {
    const fl = TI.flows[o.f]; if (!fl) return null;
    return { title: fl.title || o.f, where: (o.x ? `Fehlerfall „${o.fn}“, ` : '') + 'Schritt ' + o.n, text: clip(plain(o.s.m || o.s.d), 90), txt: !!o.txt, fault: !!o.x };
  }

  // Abläufe mit einem Baustein: animierte Abläufe der Karte und Ablauf-Simulator
  const scensOf = k => Object.keys(TI3D.SCEN).filter(s => TI3D.SCEN[s].steps.some(st => st[0] === k || st[1] === k));
  function flowsOf(k) {
    const e = E(k), own = new Set(e ? e.parts.flatMap(afosOf) : []);
    return Object.values(TI.flows || {}).filter(f => {
      if (Array.isArray(f.nodes)) return f.nodes.includes(k);       // Abläufe nennen ihre Bausteine selbst
      return f.node === k || (f.steps || []).some(s => (s.afo || []).some(a => own.has(a)));
    }).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  // Quellenverweise fertig gerendert (gleiches Format wie enhance() in app.js, mit data-s)
  let SRC = null;
  const srcNo = id => (SRC || (SRC = Object.keys(TI.sources))).indexOf(id) + 1;
  const cite = ids => (ids || []).filter(id => TI.sources[id]).map(id => `<cite class="s" data-s="${esc(id)}"><a href="#quellen:${esc(id)}" data-src="${esc(id)}" aria-label="Quelle ${srcNo(id)}: ${esc(TI.sources[id].t)}">[${srcNo(id)}]</a></cite>`).join('');

  // Prüfverfahren laut Steckbrief in Kategorien zerlegen (Dokumentnamen in Klammern entfallen)
  function checkCats(s) {
    if (!s) return [];
    return [...new Set(String(s).split(';').flatMap(x => x.split(/\s+und\s+/)).map(x => x.replace(/\s*\(gem[^)]*\)/g, '').trim()).filter(Boolean))];
  }
  const TYPE = { AFO: 'Anforderung', Anwendungsfall: 'Anwendungsfall', Merkmal: 'Merkmal' };
  // AFO-Nummern in Fließtext verlinken
  const linkAfos = txt => esc(txt).replace(/\b((?:[A-Z][A-Za-z0-9]*-)?A[F]?_\d{3,6}(?:-\d{2})?|ML-\d{4,7})\b/g, m => (TI.afos[m] ? `<a href="#afo:${m}" class="mono">${m}</a>` : m));

  /* ---------- Lesehilfe: Kürzel in AFO-Titeln ----------
     Nur Auflösungen, die so im Glossar oder in den Texten der Lernwelt stehen oder in der TI eindeutig sind.
     Mehrdeutige Kürzel wie AK, ASL, OSIG oder MRPIN fehlen bewusst. Keine Kommas in den Auflösungen (Trenner der Zeile). */
  const ABK = {
    LEI: 'Leistungserbringerinstitution (etwa Praxis oder Apotheke)', PS: 'Primärsystem', CS: 'Clientsystem', AVS: 'Apothekenverwaltungssystem', KTR: 'Kostenträger',
    LE: 'Leistungserbringer', FdV: 'Frontend des Versicherten (die App)', VAU: 'vertrauenswürdige Ausführungsumgebung', eGK: 'elektronische Gesundheitskarte',
    HBA: 'elektronischer Heilberufsausweis', 'SMC-B': 'Institutionskarte (Security Module Card Typ B)', 'SM-B': 'Identität einer Institution (auf SMC-B oder HSM-B)',
    'HSM-B': 'Institutionsidentität in einem Hardware-Sicherheitsmodul', HSM: 'Hardware-Sicherheitsmodul', 'gSMC-K': 'Gerätekarte des Konnektors',
    'gSMC-KT': 'Gerätekarte des Kartenterminals', KT: 'Kartenterminal', 'eH-KT': 'eHealth-Kartenterminal', VZD: 'Verzeichnisdienst der TI',
    PEP: 'Policy Enforcement Point (setzt Entscheidungen durch)', PDP: 'Policy Decision Point (trifft Entscheidungen)', IDP: 'Identity Provider (Anmeldedienst)',
    IdP: 'Identity Provider (Anmeldedienst)', QES: 'qualifizierte elektronische Signatur', VSDM: 'Versichertenstammdatenmanagement', VSD: 'Versichertenstammdaten',
    VSDD: 'Stammdatendienst der Krankenkasse', PNW: 'Prüfungsnachweis', KVNR: 'Krankenversichertennummer', 'KOM-LE': 'frühere Bezeichnung von KIM',
    KIM: 'Kommunikation im Medizinwesen', KAS: 'KOM-LE Attachment Service (Ablage für große Anhänge)', 'TI-M': 'TI-Messenger', FD: 'Fachdienst', HSK: 'Highspeed-Konnektor',
    'TI-GW': 'TI-Gateway', PoPP: 'Proof of Patient Presence (Nachweis des Versichertenkontakts)', ZETA: 'Zero Trust Access (Zugangsschicht der TI 2.0)',
    DPoP: 'Demonstrating Proof of Possession (bindet ein Token an einen Schlüssel)', JWT: 'JSON Web Token', JWS: 'JSON Web Signature', JWKS: 'JSON Web Key Set (Liste öffentlicher Schlüssel)',
    FHIR: 'Datenstandard für Gesundheitsdaten', DiGA: 'digitale Gesundheitsanwendung', OCSP: 'Online-Abfrage zum Sperrstatus eines Zertifikats', TSL: 'Vertrauensliste der TI',
    SICCT: 'Protokoll für Kartenterminals', PUK: 'Entsperrnummer für die PIN', CAN: 'Zugangsnummer für das kontaktlose Lesen der Karte', NFC: 'kontaktlose Funkverbindung',
    SIS: 'Sicherer Internet Service', MF: 'oberster Ordner der Chipkarte', DF: 'Ordner auf der Chipkarte', EF: 'Datei auf der Chipkarte', PrK: 'privater Schlüssel',
    CH: 'Karteninhaber', HP: 'Heilberufler (Health Professional)', HPC: 'Heilberufsausweis (Health Professional Card)', HCI: 'Institution (Health Care Institution)',
    AUT: 'Authentisierung', ENC: 'Verschlüsselung', PD: 'persönliche Versichertendaten', VD: 'allgemeine Versicherungsdaten', GVD: 'geschützte Versichertendaten',
    NFD: 'Notfalldaten', DPE: 'persönliche Erklärungen', AMTS: 'Arzneimitteltherapiesicherheit', PZN: 'Pharmazentralnummer', IK: 'Institutionskennzeichen',
    FDZ: 'Forschungsdatenzentrum', OIDC: 'OpenID Connect', PAR: 'Pushed Authorization Request', mTLS: 'TLS mit gegenseitiger Authentisierung', UC: 'Anwendungsfall (Use Case)',
    CV: 'Card Verifiable (von Chipkarten prüfbar)'
  };
  let ABK_RE = null;
  function abkOf(t) {
    // Grenzen ohne Lookbehind (ältere Safari-Versionen); längere Kürzel zuerst, damit KOM-LE nicht als LE zählt
    if (!ABK_RE) ABK_RE = new RegExp('(^|[^A-Za-z0-9_äöüÄÖÜß])(' + Object.keys(ABK).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9_äöüÄÖÜß])', 'g');
    const s = String(t || ''), out = [];
    let m; ABK_RE.lastIndex = 0;
    while ((m = ABK_RE.exec(s))) if (!out.includes(m[2]) && !s.includes('(' + m[2] + ')')) out.push(m[2]);   // „(LE)“: der Titel erklärt das Kürzel schon
    return out;
  }
  const abkLine = t => { const ks = abkOf(t); return ks.length ? `<p class="afo-abk"><b>Lesehilfe:</b> ${ks.map(k => `<span>${esc(k)} = ${esc(ABK[k])}</span>`).join(', ')}</p>` : ''; };

  /* ---------- Zusammenhang, wenn eine eigene Erklärung fehlt ---------- */
  const NOT_END = /(?:^|\s)(?:z|B|d|h|u|a|o|s|bzw|ca|Nr|Abs|Art|vgl|ggf|inkl|evtl|etc|usw|Kap|S)\.$/;
  function sentences(t, n, max) {
    const s = plain(t), out = []; let from = 0;
    for (let i = 0; i < s.length && out.length < n; i++) {
      if ('.!?'.includes(s[i]) && (i === s.length - 1 || (s[i + 1] === ' ' && /[A-ZÄÖÜ„"(0-9]/.test(s[i + 2] || ''))) && !NOT_END.test(s.slice(Math.max(0, i - 6), i + 1))) { out.push(s.slice(from, i + 1).trim()); from = i + 1; }
    }
    return clip(out.length ? out.join(' ') : s, max || 260);
  }
  const noRefs = t => plain(t).replace(/\s*\((?:[^()]*?\b(?:AF|A)_\d{5}|[^()]*?\bML-\d{6})[^()]*\)/g, '').trim();
  function contextOf(id, ctx) {
    const I = index(), out = [];
    const locs = I.map[id] || [], l = locs.find(x => x.k === ctx.k && x.p === ctx.p) || locs[0];
    if (l) {
      const e = E(l.k), p = partOf(e, l.p);
      if (e && p) {
        const here = l.k === ctx.k && l.p === ctx.p, name = `${esc(e.title)} › ${esc(p.n)}`;
        out.push(`<li><span class="afo-cx-k">Landkarte</span><p>Gehört zum Teil ${here ? `<b>${name}</b>` : `<a href="${href(pathOf(l.k, l.p, id))}">${name}</a>`}, Gruppe „${esc(l.g)}“. ${esc(sentences(p.d, 2))}${cite(p.src)}</p></li>`);
      }
    }
    const fl = I.flow[id] || [], o = fl.find(x => !x.txt && !x.x) || fl.find(x => !x.txt) || fl[0];
    if (o) {
      const st = flowPlace(o), item = (Array.isArray(o.s.app) ? o.s.app : []).find(t => t.includes(id));
      const txt = item ? noRefs(item) : sentences(o.s.d, 2);
      if (st && txt) out.push(`<li><span class="afo-cx-k">Ablauf-Simulator</span><p><a href="${flowHref(o)}">${esc(st.title)}, ${esc(st.where)}</a>${st.text ? ` „${esc(st.text)}“` : ''}: ${esc(/[.!?…]$/.test(txt) ? txt : txt + '.')}${cite(o.s.src)}</p></li>`);
    }
    return out;
  }

  // Prüfstände zu einer AFO (js/afosim.js, TI.afosimFor in js/core.js), nur wenn es beides gibt
  function simsFor(id) {
    if (typeof TI.afosimFor !== 'function' || !window.AFOSIM) return [];
    try { return (TI.afosimFor(id) || []).map(x => (typeof x === 'string' ? x : x && x.id)).filter(Boolean); } catch (e) { console.error(e); return []; }
  }
  const simName = sid => { const d = TI.afosims && TI.afosims[sid]; return (d && (d.title || d.t || d.name)) || ''; };

  /* ---------- AFO-Karte (Ebene 3, Verzeichnis, Ablauf-Simulator) ----------
     ctx: { k, p } aktueller Fundort (wird bei „Kommt auch vor in“ ausgelassen), h: Überschriftenebene, also: false ohne Fundorte, sim: false ohne Knopf zum Prüfstand.
     Gibt es einen Datensatz im AFO-Labor, füllt AFOLAB.fuelle die Erklärung nach, sobald sie geladen ist. */
  function afoCard(id, ctx) {
    ctx = ctx || {};
    const a = TI.afos[id], h = Math.min(6, Math.max(1, ctx.h || 3)), h2 = Math.min(6, h + 1);
    if (!a) return `<article class="afo-card afo-miss"><p>Die Anforderung <span class="mono">${esc(id)}</span> steht nicht im Verzeichnis.</p><p><a href="#afo">Zum AFO-Verzeichnis</a></p></article>`;
    const s = TI.sources[a.src], same = s && s.t.split(' – ')[0].trim() === a.doc;
    const cats = checkCats(a.check);
    const ver = () => `<span class="afo-v">${s.v ? esc(s.v) : 'Quelle'}${cite([a.src])}</span>`;
    const doc = same
      ? `<div><dt>Dokument</dt><dd><b>${esc(s.t)}</b>${ver()}</dd></div>`
      : `<div><dt>Dokument</dt><dd><b>${esc(a.doc)}</b></dd></div>${s ? `<div><dt>Nummer und Titel belegt in</dt><dd>${esc(s.t)}${ver()}</dd></div>` : ''}`;
    // Erklärung in eigenen Worten, sonst ein ehrlicher Hinweis und der Zusammenhang aus Landkarte und Simulator
    let what;
    const lab = window.AFOLAB && TI.wissenHat(id);
    if (lab) { what = `<div class="afo-sec" data-wissen="${esc(id)}" data-h="${h2}"><p class="al-load">Erklärung wird geladen.</p></div><p class="afo-simb"><a class="btn small" href="#afo:${esc(id)}">${ic('play')}<span>Mit Simulation ansehen</span></a></p>`; setTimeout(() => AFOLAB.fuelle(), 0); }
    else if (a.what) what = `<section class="afo-sec afo-what"><h${h2}>Kurz erklärt</h${h2}><p class="afo-own">Eigene Worte, nicht der Originaltext.</p><p>${esc(a.what)}</p></section>`;
    else {
      const cx = contextOf(id, ctx);
      what = `<section class="afo-sec afo-what afo-nowhat"><h${h2}>Kurz erklärt</h${h2}><p class="afo-miss-w">${ic('info')}<span>Zu dieser Anforderung gibt es noch keine Erklärung in eigenen Worten. Lies sie bitte im Original nach.</span></p></section>`
        + (cx.length ? `<section class="afo-sec afo-ctx"><h${h2}>Worum es geht (aus dem Zusammenhang)</h${h2}><p class="afo-own">Abgeleitet aus Landkarte und Ablauf-Simulator, nicht aus dem Text der Anforderung.</p><ul class="afo-cx">${cx.join('')}</ul></section>` : '');
    }
    const proof = lab ? [] : (Array.isArray(a.proof) ? a.proof : a.proof ? [a.proof] : []).filter(Boolean);
    const sims = ctx.sim === false ? [] : simsFor(id);
    let also = '';
    if (ctx.also !== false) {
      const I = index();
      const locs = (I.map[id] || []).filter(l => !(l.k === ctx.k && l.p === ctx.p));
      const steps = I.flow[id] || [];
      const li = [
        ...locs.map(l => { const e = E(l.k), p = partOf(e, l.p); return e ? `<li><a href="${href(pathOf(l.k, l.p, id))}">${esc(e.title)} › ${esc(p ? p.n : l.p)}</a><small>Landkarte · Gruppe „${esc(l.g)}“</small></li>` : ''; }),
        ...steps.map(x => { const st = flowPlace(x); return st ? `<li><a href="${flowHref(x)}">${esc(st.title)}, ${esc(st.where)}</a><small>Ablauf-Simulator${st.txt ? ', im Text erwähnt' : ''}${st.text ? ' · ' + esc(st.text) : ''}</small></li>` : ''; })
      ].filter(Boolean);
      if (li.length) also = `<section class="afo-sec"><h${h2}>Kommt auch vor in</h${h2}><ul class="afo-also">${li.join('')}</ul></section>`;
    }
    return `<article class="afo-card" data-afo="${esc(id)}">
      <p class="afo-top"><span class="afo-id">${esc(id)}</span><span class="afo-type${a.type && a.type !== 'AFO' ? ' x' : ''}">${esc(TYPE[a.type] || a.type || 'Anforderung')}</span></p>
      <h${h} class="afo-t" tabindex="-1">${esc(a.t)}</h${h}>
      ${abkLine(a.t)}
      <dl class="afo-meta">${doc}</dl>
      ${s && s.u ? `<p class="afo-orig"><a href="${esc(s.u)}" target="_blank" rel="noopener">Im Original nachlesen ${ic('external')}</a></p>` : ''}
      ${what}
      ${sims.length ? `<p class="afo-simb">${sims.map(sid => `<a class="btn small sec" href="#pruefstand:${esc(sid)}/${esc(id)}">${ic('wrench')}<span>Im Prüfstand ausprobieren${sims.length > 1 && simName(sid) ? ': ' + esc(simName(sid)) : ''}</span></a>`).join('')}</p>` : ''}
      ${proof.length ? `<section class="afo-sec afo-proof"><h${h2}>Woran man es in der Prüfung erkennt</h${h2}><p class="afo-own">Fachliche Einschätzung, keine gematik-Vorgabe.</p><ul>${proof.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
      ${cats.length ? `<section class="afo-sec"><h${h2}>Prüfverfahren laut Steckbrief</h${h2}><p class="afo-chk">${esc(a.check)}</p></section>` : ''}
      ${also}
    </article>`;
  }

  /* Hauptdokumente eines Bausteins: die Dokumente mit den meisten AFOs im Baustein (bei Gleichstand alle) und die Dokumente,
     aus denen mindestens 30 % eines Steckbriefs stammen, der in data/produkte.js zu diesem Baustein gehört (knoten).
     So zählen etwa bei der Versicherten-App ePA-FdV, E-Rezept-FdV und IDP-Frontend alle als eigene Dokumente.
     In den AFO-Listen der Landkarte bekommen AFOs aus anderen Dokumenten ein graues Dokument-Etikett, die Fußzeile des Teils erklärt es. */
  const MAIN = {};
  function mainDocs(k) {
    if (MAIN[k]) return MAIN[k];
    const n = new Map(), own = new Set();
    (E(k) ? E(k).parts : []).forEach(p => afosOf(p).forEach(a => { const d = (TI.afos[a] || {}).doc; if (d) n.set(d, (n.get(d) || 0) + 1); }));
    const max = Math.max(0, ...n.values());
    n.forEach((v, d) => { if (max && v === max) own.add(d); });
    Object.values(TI.produkte || {}).forEach(sb => {
      if (!sb || sb.knoten !== k || !Array.isArray(sb.afos) || !sb.afos.length) return;
      const c = new Map(); sb.afos.forEach(r => { if (Array.isArray(r) && r[2]) c.set(r[2], (c.get(r[2]) || 0) + 1); });
      c.forEach((v, d) => { if (v >= 0.3 * sb.afos.length) own.add(d); });
    });
    return (MAIN[k] = [...own]);
  }
  const foreignDoc = (k, id) => { const d = (TI.afos[id] || {}).doc, m = mainDocs(k); return d && m.length && !m.includes(d) ? d : ''; };
  const docNote = (e, p) => {
    if (!afosOf(p).some(a => foreignDoc(e.node, a))) return '';
    const m = mainDocs(e.node);
    return ` Ein grauer Dokumentname heißt: Die Anforderung steht ${m.length > 1 ? 'in keinem der Hauptdokumente' : 'nicht im Hauptdokument'} dieses Bausteins (${m.map(esc).join(', ')}). Meist richtet sie sich an ein anderes Produkt, das hier mitwirkt, oder sie stammt aus einer übergreifenden Spezifikation.`;
  };

  /* ---------- Anordnung der Innenansicht ----------
     Teile auf 1 oder 2 Spalten verteilen, so dass Linien kurz bleiben und wenig kreuzen (alle Varianten durchprobieren, höchstens 720).
     want = 1: eine Spalte, wenn für zwei Spalten der Platz fehlt (Wörter in den Kacheln sollen nicht zerbrechen). */
  function arrange(e, stack, want) {
    const P = e.parts, n = P.length, edges = edgesOf(e);
    const L = e.ext.filter(x => x.side === 'left'), R = e.ext.filter(x => x.side !== 'left');
    const sideOf = id => (L.some(x => 'ext:' + x.id === id) ? 'l' : R.some(x => 'ext:' + x.id === id) ? 'r' : '');
    const orderExt = (list, pos) => list.map((x, i) => {
      const rows = edges.filter(([a, b]) => a === 'ext:' + x.id || b === 'ext:' + x.id).map(([a, b]) => pos[a.startsWith('ext:') ? b : a].row);
      return { x, i, y: rows.length ? rows.reduce((s, r) => s + r, 0) / rows.length : 99 };
    }).sort((a, b) => a.y - b.y || a.i - b.i).map(o => o.x);
    if (stack) {
      const pos = {}; P.forEach((p, i) => (pos[p.id] = { col: 1, row: i + 1 }));
      return { cols: 1, cells: P.map(p => ({ p, ...pos[p.id] })), left: L, right: R, edges };
    }
    const cols = n <= 3 || want === 1 ? 1 : 2, r1 = Math.ceil(n / cols);
    const slots = []; for (let c = 1; c <= cols; c++) for (let r = 1; r <= (c === 1 ? r1 : n - r1); r++) slots.push({ col: c, row: r });
    const extY = (list, x) => (list.length <= 1 ? (r1 + 1) / 2 : 1 + (r1 - 1) * list.indexOf(x) / (list.length - 1));
    function cost(pos) {
      let c = 0;
      const lo = orderExt(L, pos), ro = orderExt(R, pos);
      edges.forEach(([a, b]) => {
        const ea = a.startsWith('ext:'), eb = b.startsWith('ext:');
        if (ea || eb) {
          const pid = ea ? b : a, xid = ea ? a : b, side = sideOf(xid), q = pos[pid];
          const list = side === 'l' ? lo : ro, x = list.find(o => 'ext:' + o.id === xid);
          if (cols === 2 && ((side === 'l' && q.col === 2) || (side === 'r' && q.col === 1))) c += 3;
          c += Math.abs(q.row - extY(list, x)) * 0.6;
        } else {
          const A = pos[a], B = pos[b], d = Math.abs(A.row - B.row);
          c += A.col === B.col ? (d <= 1 ? 0.2 : 0.5 + 1.5 * (d - 1)) : 0.3 + 0.7 * d;
        }
      });
      P.forEach((p, i) => { const q = pos[p.id]; c += Math.abs((q.row - 1) * cols + (q.col - 1) - i) * 0.08; });
      return c;
    }
    let best = null, bestC = Infinity;
    const idx = P.map((_, i) => i), used = new Array(n).fill(false), cur = [];
    (function perm() {
      if (cur.length === n) { const pos = {}; cur.forEach((pi, s) => (pos[P[pi].id] = slots[s])); const c = cost(pos); if (c < bestC - 1e-9) { bestC = c; best = pos; } return; }
      for (const i of idx) if (!used[i]) { used[i] = true; cur.push(i); perm(); cur.pop(); used[i] = false; }
    })();
    // Reihenfolge im DOM wie gelesen (Zeile für Zeile), damit die Tabulator-Reihenfolge zum Bild passt
    return { cols, cells: P.map(p => ({ p, ...best[p.id] })).sort((a, b) => a.row - b.row || a.col - b.col), left: orderExt(L, best), right: orderExt(R, best), edges };
  }

  /* ---------- Steuerung einer Bühne ---------- */
  let LAST = null, UID = 0, NAVT = 0, RESTORED = -1;
  // Zeitpunkt der letzten Bewegung im Browser-Verlauf: Eingebettete Karten stellen danach die Scrollposition des Moduls wieder her
  window.addEventListener('popstate', () => (NAVT = Date.now()));
  // Erstbesuch: Der Hinweis in der Pfadleiste bleibt, bis zum ersten Mal eine Innenansicht offen war
  const SEEN = 'tiw-eb-seen';
  const seen = () => { try { return localStorage.getItem(SEEN) === '1'; } catch (e) { return false; } };
  const markSeen = () => { try { localStorage.setItem(SEEN, '1'); } catch (e) { /* ohne Speicher bleibt der Hinweis */ } };
  const cssq = s => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'));
  // Kurzname für Pfadleiste, Blätterer und Seitentitel: „Highspeed-Konnektor (HSK)“ → „HSK“, „Praxis (Primärsystem)“ → „Praxis“
  function shortOf(n) {
    const s = String(n || '').trim(), m = /^(.+?)\s*\(([^()]+)\)$/.exec(s);
    if (!m) return s;
    return m[1].length > 16 && /^[\wÄÖÜäöüß-]{2,8}$/.test(m[2]) && /[A-ZÄÖÜ]{2}/.test(m[2]) ? m[2] : m[1];
  }
  // Nachbar mit Ziel: Steht der Name des Ziels nicht schon im Namen des Nachbarn, wird er zur ersten Zeile, die Rolle zur zweiten
  const wordsOf = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
  function extName(x) {
    const e = x && x.node ? E(x.node) : null;
    if (!e) return { n: x ? x.n : '', r: '' };
    const have = wordsOf(x.n), base = wordsOf(e.title.replace(/\s*\([^)]*\)\s*$/, ''));
    const ok = base.length && base.every(w => have.some(h => h.startsWith(w) || (w.length > 3 && h.length > 3 && w.startsWith(h))));
    return ok ? { n: x.n, r: '' } : { n: shortOf(e.title), r: x.n };
  }

  function attach(cfg) {
    const { wrap, body, st3, bar, opt } = cfg;
    const uid = 'eb' + (++UID);
    const emb = typeof opt.onNav !== 'function';        // eingebettet (Modul): Die Innenansicht öffnet sich in der Landkarte
    const S = { k: null, p: null, a: null, sel0: null, from: null, last: null, hot: null, layout: '', api: null, tok: 0, tid: 0, edges: [], cols: 1, note: '', navT: 0, innen: null, auto: false, intro: false };
    const view = document.createElement('div'); view.className = 'eb-view'; view.hidden = true; body.appendChild(view);
    const sel = document.createElement('section'); sel.className = 'eb-sel'; sel.hidden = true; st3.appendChild(sel);
    const live = document.createElement('div'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); wrap.appendChild(live);
    const level = () => (S.a ? 3 : S.p ? 2 : S.k ? 1 : 0);
    const cur = () => pathOf(S.k, S.p, S.a);
    const say = t => { live.textContent = ''; if (t) setTimeout(() => (live.textContent = t), 30); };
    const canOpen = k => !!(E(k) && N(k));
    // Verbindungen eines Bausteins als aufklappbare Liste (auf der Karte ist nicht für jede Erklärung Platz)
    const linksHtml = k => {
      const l = (TI3D.EDGES || []).filter(([a, b]) => a === k || b === k);
      return l.length ? `<details class="eb-links"><summary>${plural(l.length, 'Verbindung', 'Verbindungen')}</summary><ul>${l.map(([a, b, t, s]) => `<li><b>${s === 'dot' || s === 'org' ? 'mit' : a === k ? 'zu' : 'von'} ${esc(N(a === k ? b : a)[2])}</b>${t ? ': ' + esc(t) : ''}</li>`).join('')}</ul></details>` : '';
    };
    const simN = k => (window.INNEN3D && INNEN3D.has(k) && TI.innenSim[k] ? TI.innenSim[k].szenen.length : 0);
    const isAnc = (a, b) => a !== b && (a === '' || b.startsWith(a + '/'));    // Pfad a liegt über Pfad b
    const ctl = {};

    // Pfad prüfen. Was es nicht gibt, fällt auf die nächsthöhere Ebene zurück, mit einem Hinweis in der Pfadleiste
    function parse(path) {
      const [k, p, a] = String(path || '').split('/'), t = { k: null, p: null, a: null, note: '', sel: null };
      if (!k) return t;
      const n = N(k), e = E(k);
      if (!n) { t.note = e ? `${esc(e.title)} ist auf der 3D-Karte noch nicht eingezeichnet. Hier ist die Übersicht.` : `Den Baustein „${esc(k)}“ gibt es auf der Landkarte nicht. Hier ist die Übersicht.`; return t; }
      if (!e) { t.note = `${esc(n[2])} hat noch keine Innenansicht. Hier ist der Baustein auf der Übersicht.`; t.sel = k; return t; }
      t.k = k;
      if (!p) return t;
      const pt = partOf(e, p);
      if (!pt) { t.note = `${esc(e.title)} hat keinen Teil „${esc(p)}“. Hier ist die Innenansicht des Bausteins.`; return t; }
      t.p = p;
      if (!a) return t;
      if (afosOf(pt).includes(a)) t.a = a;
      else t.note = `Die Anforderung „${esc(a)}“ gehört nicht zum Teil ${esc(pt.n)}. Hier sind die AFOs des Teils.${TI.afos[a] ? ` <a href="#afo:${esc(a)}">${esc(a)} im AFO-Verzeichnis</a>` : ''}`;
      return t;
    }
    function layoutNow() { const w = wrap.clientWidth || 1000; return w >= 1100 ? 'wide' : w >= 620 ? 'medium' : 'narrow'; }
    // Teile in zwei Spalten nur, wenn jede Kachel breit genug für ihre längsten Wörter ist
    function colsFor(e, L) {
      if (!e || L === 'narrow' || e.parts.length <= 3) return 1;
      const W = wrap.clientWidth || 1000, frame = W - (L === 'wide' ? 330 : 44) - 2 * 152 - 2 * 26;
      return frame >= 490 ? 2 : 1;
    }

    /* Navigation. nav() kommt vom Nutzer und meldet den Weg an app.js (opt.onNav(pfad, wie)):
       'push' beim Hineingehen und Seitwärts, 'replace' beim Blättern zwischen AFOs, 'up' beim Hochgehen.
       go() kommt vom Router (Zurück- und Vor-Taste des Browsers) und zeigt nur an. */
    function nav(path, how) {
      how = how || {};
      LAST = ctl;
      const t = parse(path), np = pathOf(t.k, t.p, t.a), cp = cur();
      if (emb) { if (t.k) leave(np); return; }
      if (np === cp && !t.note) return;
      const wie = isAnc(np, cp) ? 'up' : t.a && S.a && t.k === S.k && t.p === S.p ? 'replace' : 'push';
      S.navT = Date.now();
      if (np !== cp) opt.onNav(np, wie);
      show(t, Object.assign({ back: wie === 'up' }, how));
    }
    // Eingebettet: Innenansicht in der Landkarte öffnen und die Scrollposition des Moduls im Verlauf merken
    function leave(path) {
      try { const s = history.state && typeof history.state === 'object' ? history.state : {}; history.replaceState(Object.assign({}, s, { ebY: Math.round(window.scrollY), ebH: location.hash }), ''); } catch (e) { /* ohne Verlauf */ }
      location.hash = href(path);
    }
    // Zurück im Modul: an die Stelle, von der aus die Landkarte geöffnet wurde (einmal je Bewegung im Verlauf)
    function restoreY() {
      const s = history.state;
      if (!s || s.ebH !== location.hash || typeof s.ebY !== 'number' || RESTORED === NAVT || Date.now() - NAVT > 1500) return;
      RESTORED = NAVT;
      setTimeout(() => window.scrollTo(0, s.ebY), 0);
    }
    function show(t, how) {
      how = how || {};
      const from = level(), prevK = S.k, prevP = S.p, prevA = S.a;
      const to = t.a ? 3 : t.p ? 2 : t.k ? 1 : 0;
      opt.path = pathOf(t.k, t.p, t.a);
      S.note = t.note || '';
      // Rückweg sichtbar machen: auf Ebene 1 der Teil, aus dem man kommt, auf Ebene 2 die zuletzt geöffnete AFO
      S.from = to === 1 && prevK === t.k ? prevP || S.from : null;
      S.last = to === 2 && prevK === t.k && prevP === t.p ? prevA || S.last : null;
      if (to === 0) {
        S.k = S.p = S.a = null;
        renderBar(); report();
        if (from > 0) closeView(prevK, how);
        else if (t.sel) setSel0(t.sel, {});
        return;
      }
      // Simulation: frisch geöffnet (von der Karte, ein Nachbar, Direktlink) spielt die erste Szene einmal; zurück aus Ebene 2,
      // aus dem Browser-Verlauf oder beim neuen Aufbau bleibt der zuletzt gezeigte Schritt
      S.auto = to === 1 && !how.back && !how.again && how.y0 == null && (from === 0 || t.k !== prevK);
      S.intro = to === 1 && from === 0 && !how.instant;
      S.k = t.k; S.p = t.p; S.a = t.a; S.hot = null;
      markSeen();
      renderBar(); report();
      if (from === 0) openView(how);
      else if (t.k !== prevK) { renderView(); enter(how.dir === 'left' ? 'left' : how.dir === 'right' ? 'right' : 'fade'); after(how, from, prevK, prevP, prevA); }
      else { updateView(from, to > from ? 'in' : to < from ? 'out' : how.dir === 'prev' ? 'out' : 'in'); after(how, from, prevK, prevP, prevA); }
    }
    function up() {
      const lv = level();
      if (lv === 3) nav(pathOf(S.k, S.p));
      else if (lv === 2) nav(S.k);
      else if (lv === 1) nav('');
    }
    // Ebene an app.js melden: Seitentitel und eingeklappter Seitenkopf
    function report() {
      if (typeof opt.onView !== 'function') return;
      const e = E(S.k), p = partOf(e, S.p);
      opt.onView({ path: cur(), level: level(), names: [S.a, p && shortOf(p.n), e && shortOf(e.title)].filter(Boolean) });
    }

    /* ---------- Pfadleiste: „Zurück“ nennt sein Ziel, der Pfad zeigt die Ebenen, dazu Hinweise ---------- */
    function renderBar() {
      const e = E(S.k), p = partOf(e, S.p);
      const items = [['Landkarte', '', 'TI-Landkarte']];          // [kurzer Name, Pfad, voller Name, AFO-Nummer]
      if (e) items.push([shortOf(e.title), S.k, e.title]);
      if (p) items.push([shortOf(p.n), pathOf(S.k, S.p), p.n]);
      if (S.a) items.push([S.a, cur(), S.a, 1]);
      const upTo = items.length > 1 ? items[items.length - 2] : null, last = items.length - 1;
      const label = (it, i) => (i === 0 ? `${ic('cube', 'eb-c0i')}<span class="eb-c0 l">TI-Landkarte</span><span class="eb-c0 s">Karte</span>` : `<span class="eb-cl">${esc(it[0])}</span>`);
      const tt = it => (it[2] !== it[0] && it[1] ? ` title="${esc(it[2])}"` : '');
      const crumb = (it, i) => (emb && i === 0 ? `<li><a class="eb-out" href="#karte">${label(it, i)}</a></li>`
        : i === last ? `<li><span aria-current="page"${it[3] ? ' class="mono"' : ''}${tt(it)}>${label(it, i)}</span></li>`
        : `<li><a href="${href(it[1])}" data-path="${esc(it[1])}"${tt(it)}>${label(it, i)}</a></li>`);
      const tip = upTo ? null : emb ? ['Wähle einen Baustein. Seine Innenansicht öffnet sich in der Landkarte.', 'Baustein wählen', '']
        : !seen() ? ['Wähle einen Baustein und öffne seine Innenansicht bis zu den AFOs.', 'Baustein wählen und öffnen', ' first'] : null;
      bar.innerHTML = `${upTo ? `<button class="eb-back" type="button" aria-label="Zurück zu ${esc(upTo[2])}">${ic('chevron-left')}<span>${esc(upTo[0])}</span></button>` : ''}
        <nav class="eb-crumbs" aria-label="Ebenen der Landkarte"><ol>${items.map(crumb).join('')}</ol></nav>
        ${tip ? `<span class="eb-tip${tip[2]}"><span class="l">${esc(tip[0])}</span><span class="s">${esc(tip[1])}</span></span>` : ''}
        ${S.note ? `<p class="eb-note" role="status">${ic('info')}<span>${S.note}</span></p>` : ''}`;
      fitCrumbs();
      wrap.style.setProperty('--eb-bh', bar.offsetHeight + 'px');                     // Höhe der klebenden Leiste für die Teile-Leiste darunter
    }
    // Passt der Pfad nicht in die Leiste, weichen die mittleren Ebenen einem „…“ (der Zurück-Knopf nennt die nächsthöhere);
    // reicht das nicht, kürzt sich der letzte Eintrag mit Auslassungspunkten
    function fitCrumbs() {
      const ol = bar.querySelector('.eb-crumbs ol'); if (!ol) return;
      const old = ol.querySelector('.eb-gap'); if (old) old.remove();
      const lis = [...ol.children]; lis.forEach(li => (li.hidden = false));
      ol.classList.add('m');                                    // messen ohne Kürzen
      if (lis.length > 2 && ol.scrollWidth > ol.clientWidth + 1) {
        const g = document.createElement('li'); g.className = 'eb-gap'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<span>…</span>';
        ol.insertBefore(g, lis[1]);
        for (let i = 1; i < lis.length - 1 && ol.scrollWidth > ol.clientWidth + 1; i++) lis[i].hidden = true;
      }
      ol.classList.remove('m');
    }
    bar.addEventListener('click', e => {
      if (e.target.closest('.eb-back')) { up(); return; }
      const a = e.target.closest('a[data-path]');
      if (a && !modKey(e)) { e.preventDefault(); nav(a.dataset.path); }
    });

    /* ---------- Ebene 0: Auswahl auf der 3D-Karte ---------- */
    function setSel0(k, ev) {
      ev = ev || {};
      S.sel0 = k || null;
      if (S.api && S.api.select) S.api.select(S.sel0);
      st3.classList.toggle('eb-has-sel', !!k && !ev.quiet);
      if (!k || ev.quiet || !N(k)) { sel.hidden = true; return; }
      const n = N(k), e = canOpen(k) ? E(k) : null, z = zoneOf(k), m = modOf(k), w = st3.clientWidth || 1;
      const here = m && decodeURIComponent(location.hash) === '#m/' + m.id;      // Modul, in dem die Karte steht: kein Link auf sich selbst
      sel.classList.toggle('left', ev.x != null && ev.x > w * 0.56);
      sel.setAttribute('aria-label', `Ausgewählt: ${n[2]}`);
      sel.innerHTML = `<button class="ibtn eb-x" type="button" aria-label="Auswahl schließen">${ic('x')}</button>
        <p class="eb-k">${z ? `<i style="background:${zoneCss(z)}"></i>${esc(z.n)}` : ''}</p>
        <h3 class="eb-h">${esc(n[2])}</h3><p class="eb-sub">${esc(n[3])}</p>
        <p class="eb-d">${esc(n[7])}</p>
        ${e ? `<p class="eb-count">Innen: ${plural(e.parts.length, 'Teil', 'Teile')} mit ${plural(afoTotal(e), 'Anforderung', 'Anforderungen')} (AFOs)${simN(k) ? `, ${plural(simN(k), 'Szene', 'Szenen')} zum Abspielen` : ''}</p>
        <div class="eb-acts">${emb ? `<a class="btn eb-open" href="${href(k)}">In der Landkarte öffnen ${ic('chevron')}</a>` : `<button class="btn eb-open" type="button">${simN(k) ? 'Simulation öffnen' : 'Innenansicht öffnen'} ${ic('chevron')}</button>`}${finePtr() ? '<span class="eb-or">oder doppelklicken</span>' : ''}</div>` : ''}
        ${m && !here ? `<a class="eb-mod" href="#m/${esc(m.id)}">${ic('book')}<span>Modul: ${esc(m.title)}</span>${ic('chevron')}</a>` : ''}
        ${linksHtml(k)}`;
      sel.hidden = false;
      anim(sel, [{ opacity: 0, transform: 'translateY(6px) scale(.98)' }, { opacity: 1, transform: 'none' }], 160);
      say(`${n[2]} ausgewählt.${e ? (emb ? ' Der Knopf öffnet die Innenansicht in der Landkarte.' : ` ${simN(k) ? 'Simulation' : 'Innenansicht'} öffnen mit dem Knopf oder der Eingabetaste.`) : ''}`);
      if (ev.kbd) { const b = sel.querySelector('.eb-open') || sel.querySelector('.eb-x'); if (b) b.focus({ preventScroll: true }); }
    }
    sel.addEventListener('click', e => {
      if (e.target.closest('.eb-x')) { const k = S.sel0; setSel0(null); focusLabel(k); return; }
      const o = e.target.closest('.eb-open');
      if (o && S.sel0) { if (o.tagName === 'A' && modKey(e)) return; e.preventDefault(); nav(S.sel0); }
    });
    function focusLabel(k) { const el = k && S.api && S.api.label ? S.api.label(k) : null; if (el && el.focus) el.focus({ preventScroll: true }); }

    /* ---------- Übergang Karte ↔ Innenansicht ---------- */
    // Offene Innenansicht: Die Bühne wächst mit dem Inhalt und die Seite scrollt, ohne eigenen Scrollbereich
    function setFlow(on) {
      if (on && !wrap.classList.contains('eb-flow')) wrap.style.setProperty('--st3-h', (st3.offsetHeight || 340) + 'px');
      wrap.classList.toggle('eb-flow', !!on);
    }
    function openView(how) {
      const tok = ++S.tok, k = S.k, api = S.api;
      setSel0(k, { quiet: true });
      renderView();
      // Bühne nicht im Blick: sofort zeigen und hinscrollen (beim ersten Aufbau ohne Messung, damit nichts springt)
      const quick = how.instant || reduced() || !api || !api.fly || (() => { const r = wrap.getBoundingClientRect(); return r.bottom < 90 || r.top > innerHeight - 90; })();
      const reveal = () => {
        if (tok !== S.tok) return;
        const o = api && api.screen ? api.screen(k) : null;
        setFlow(true);
        wrap.classList.add('eb-in');
        view.hidden = false;
        drawLines();
        if (o && !quick) {
          view.style.transformOrigin = `${Math.round(o.x)}px ${Math.round(o.y)}px`;
          const a = anim(view, [{ opacity: 0, transform: 'scale(.12)' }, { opacity: 1, transform: 'scale(1)' }], 300, 'cubic-bezier(.2,.75,.25,1)');
          if (a) a.onfinish = () => { if (tok === S.tok) { cover(); drawLines(); } }; else cover();
        } else cover();
        after(how, 0);
      };
      const cover = () => { wrap.classList.add('eb-cover'); if (api && api.pause) api.pause(); startInner(); };
      if (quick) { if (api && api.snap) api.snap(k); reveal(); return; }
      fit();
      api.fly(k, 460);
      setTimeout(reveal, 270);
    }
    function closeView(prevK, how) {
      const tok = ++S.tok, api = S.api, quick = how.instant || reduced() || !api;
      if (S.innen) S.innen.freeze();                // Simulation hält ihr Bild fest und gibt den WebGL-Kontext ab, dann übernimmt die Karte
      if (api && api.resume) api.resume();
      if (api && api.snap && prevK) api.snap(prevK);
      wrap.classList.remove('eb-cover');
      setSel0(prevK, { quiet: true });
      const o = api && api.screen && prevK ? api.screen(prevK) : null;
      const done = () => {
        if (tok !== S.tok) return;
        dropInner();
        view.hidden = true; view.innerHTML = ''; view.style.transformOrigin = '';
        wrap.classList.remove('eb-in');
      };
      setFlow(false);
      if (api && api.home) api.home(quick ? 0 : 480);
      if (!quick && o) {
        view.style.transformOrigin = `${Math.round(o.x)}px ${Math.round(o.y)}px`;
        const a = anim(view, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.12)' }], 220, 'cubic-bezier(.4,0,.7,.2)');
        if (a) a.onfinish = done; else done();
      } else done();
      say('Übersicht der TI-Landkarte.' + (prevK ? ` ${N(prevK)[2]} ist markiert.` : ''));
      if (how.back || how.kbd) focusLabel(prevK);
      fit();
    }

    /* ---------- Innenansicht: Aufbau je Ebene ----------
       Ebene 1: Diagramm (Teile, Nachbarn, Linien) und Infofeld. Ebene 2: Teile als schmale Leiste, daneben der Teil mit seinen AFOs.
       Ebene 3: Blätterer, AFO-Karte und die übrigen AFOs des Teils. Auf allen Ebenen gilt eine Regel: Wählen öffnet. */
    function renderView() {
      const e = E(S.k); if (!e) return;
      const lv = level(), p = partOf(e, S.p);
      dropInner();
      S.layout = layoutNow(); S.edges = edgesOf(e);
      view.dataset.layout = S.layout; view.dataset.level = lv;
      if (lv === 1 && window.INNEN3D && INNEN3D.can(S.k)) {
        view.innerHTML = level1(e);
        mountInner(e);
      } else if (lv === 1) {
        const L = S.layout, lay = arrange(e, L === 'narrow', colsFor(e, L));
        S.cols = lay.cols;
        const dia = diagram(e, lay, L === 'narrow' ? 'stack' : 'side');
        view.innerHTML = L === 'wide'
          ? `<div class="eb-l1 eb-grid"><div class="eb-dwrap">${dia}</div><aside class="eb-panel" aria-label="Über ${esc(e.title)}">${overviewHead(e)}<p class="eb-how">${ic('info')}<span>${howTxt(e)}</span></p>${overviewMore(e)}</aside></div>`
          : `<div class="eb-l1 eb-flowv"><div class="eb-ptop">${overviewHead(e)}</div><p class="eb-dcap">${howTxt(e)}</p>${dia}<div class="eb-pbot">${overviewMore(e)}</div></div>`;
      } else if (lv === 2) {
        view.innerHTML = `<div class="eb-l2">${rail(e)}<div class="eb-main">${panePart(e, p)}</div></div>`;
      } else {
        view.innerHTML = `<div class="eb-l3">${pbar(e, p)}<div class="eb-l3b"><div class="eb-main">${paneAfo(e, p, S.a)}</div>${sibs(e, p)}</div></div>`;
      }
      applyState(); tidy();
      if (lv === 1) requestAnimationFrame(drawLines);
    }
    const howTxt = e => `${plural(e.parts.length, 'Teil', 'Teile')} mit ihren wichtigsten Anforderungen der gematik (AFOs). Öffne einen Teil, um seine AFOs zu sehen.`;

    /* ---------- Ebene 1: Komponenten-Simulation (js/innen3d.js) zuerst und groß, der Überblick daneben (breit) oder darunter ----------
       Umschalter „Simulation | Diagramm“: das bisherige 2D-Diagramm, ohne WebGL immer. Auf der Seite läuft nur ein WebGL-Kontext:
       Die Simulation startet erst, wenn die Karte ihren abgegeben hat (startInner), und gibt ihren vor der Rückkehr zur Karte ab. */
    function level1(e) {
      const k = e.node, n = N(k), z = zoneOf(k), sim = TI.innenSim && TI.innenSim[k], wide = S.layout === 'wide';
      const sub = sim && sim.kurz ? sim.kurz : n[3];
      const head = `<div class="eb-shead"><div class="eb-ph"><p class="eb-k">${z ? `<i style="background:${zoneCss(z)}"></i>${esc(z.n)}` : 'Baustein'}</p><h3 class="eb-h eb-ft" tabindex="-1">${esc(e.title)}</h3><p class="eb-sub">${esc(sub)}</p></div>
        <div class="eb-mode" role="group" aria-label="Darstellung"><button type="button" data-act="mode" data-m="3d" aria-pressed="true">${ic('cube')}<span>Simulation</span></button><button type="button" data-act="mode" data-m="2d" aria-pressed="false">${ic('grid')}<span>Diagramm</span></button></div></div>`;
      const aside = `<aside class="eb-panel eb-over" aria-label="Überblick: ${esc(e.title)}">${overviewSum(e)}${partList(e)}${extList(e)}${overviewMore(e)}</aside>`;
      return `<div class="eb-l1 eb-sim${wide ? ' eb-simw' : ''}"><div class="eb-smain">${head}<div class="eb-shost"></div></div>${aside}</div>`;
    }
    // Überblick: Zusammenfassung (schmal gekürzt), Teile mit ihrer Zahl an AFOs, Nachbarn mit Ziel
    function overviewSum(e) {
      const reihe = window.HOER ? HOER.link(e.node) : '';
      const audio = window.TIW_AUDIO && TIW_AUDIO.files && TIW_AUDIO.files['komp-' + e.node];
      return `<section class="eb-sec eb-s0"><h4>Überblick</h4>${S.layout === 'wide' ? `<div class="eb-sum"><p>${esc(e.summary)}${cite(e.src)}</p></div>` : more(esc(e.summary) + cite(e.src), e.summary.length, 4)}
        ${audio ? `<p class="eb-say"><button class="btn small sec" type="button" data-act="say">${ic('play')} Anhören</button>${reihe}</p>` : ''}</section>`;
    }
    function partList(e) {
      return `<section class="eb-sec"><h4>Teile <span class="eb-n">${e.parts.length}</span></h4><p class="eb-sl">Öffnen zeigt die Anforderungen (AFOs)</p><ul class="eb-links eb-pl">${e.parts.map(p => { const path = pathOf(e.node, p.id);
        return `<li><a class="eb-go eb-pli" href="${href(path)}" data-path="${esc(path)}" data-p="${esc(p.id)}"><span><b>${esc(p.n)}</b><small>${esc(p.sub)}</small></span><span class="eb-n" title="${plural(afosOf(p).length, 'AFO', 'AFOs')}">${afosOf(p).length}<span class="sr"> AFOs</span></span>${ic('chevron')}</a></li>`; }).join('')}</ul></section>`;
    }
    function extList(e) {
      if (!e.ext.length) return '';
      return `<section class="eb-sec"><h4>Nachbarn <span class="eb-n">${e.ext.length}</span></h4><ul class="eb-links eb-pl">${e.ext.map(x => {
        const tgt = x.node && x.node !== e.node && canOpen(x.node) ? x.node : null, nm = extName(x), txt = `<span><b>${esc(nm.n)}</b>${nm.r ? `<small>${esc(nm.r)}</small>` : ''}</span>`;
        return `<li>${tgt ? `<a class="eb-go eb-pli" href="${href(tgt)}" data-path="${esc(tgt)}" data-dir="${x.side === 'left' ? 'left' : 'right'}">${txt}${ic('chevron')}</a>` : `<span class="eb-go eb-pli off">${txt}</span>`}</li>`; }).join('')}</ul></section>`;
    }
    function mountInner(e) {
      const host = view.querySelector('.eb-shost'); if (!host) return;
      const auto = S.auto, from = S.from; S.auto = false;
      S.innen = INNEN3D.mount(host, e.node, {
        wait: true, autoplay: auto, intro: S.intro, from,
        diagram: () => { const L = S.layout, lay = arrange(e, L === 'narrow', colsFor(e, L)); S.cols = lay.cols; return diagram(e, lay, L === 'narrow' ? 'stack' : 'side'); },
        onDiagram: () => requestAnimationFrame(drawLines),
        onOpen: (id, how) => nav(pathOf(e.node, id), how || {}),
        onNode: (k, how) => nav(k, how || {}),
        canNode: k => canOpen(k) && k !== e.node,
        onMode: (m, gl) => {
          view.querySelectorAll('.eb-mode [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'));
          const g = view.querySelector('.eb-mode'); if (g) g.hidden = !gl;
          view.classList.toggle('eb-m2', m === '2d');
        }
      });
      S.intro = false;
      if (wrap.classList.contains('eb-cover')) startInner();   // Karte ruht schon (Ebene 2 zurück, Nachbar, neuer Aufbau)
    }
    function startInner() { if (!S.innen) return; if (S.api && S.api.release) S.api.release(); S.innen.start(); }
    function dropInner() { if (S.innen) { S.innen.destroy(); S.innen = null; } }

    function diagram(e, lay, mode) {
      const n = N(e.node);
      const ext = x => {
        const tgt = x.node && x.node !== e.node && canOpen(x.node) ? x.node : null, nm = extName(x);
        const txt = `<span class="eb-et"><span class="eb-en">${esc(nm.n)}</span>${nm.r ? `<span class="eb-er">${esc(nm.r)}</span>` : ''}</span>`;
        return tgt ? `<a class="eb-ext go" data-n="ext:${esc(x.id)}" href="${href(tgt)}" data-path="${esc(tgt)}" data-dir="${x.side === 'left' ? 'left' : 'right'}" aria-label="${esc(nm.r ? `${nm.n}, ${nm.r}` : nm.n)}: Innenansicht öffnen">${txt}${ic('chevron')}</a>`
          : `<span class="eb-ext" data-n="ext:${esc(x.id)}">${txt}</span>`;
      };
      const card = c => { const p = c.p, path = pathOf(e.node, p.id);
        return `<li class="eb-pi" style="grid-column:${c.col};grid-row:${c.row}"><a class="eb-part" href="${href(path)}" data-path="${esc(path)}" data-n="${esc(p.id)}" data-p="${esc(p.id)}">
          <span class="eb-pn">${esc(p.n)}</span><span class="eb-ps">${esc(p.sub)}</span><span class="eb-pc">${plural(afosOf(p).length, 'AFO', 'AFOs')}</span></a></li>`; };
      // Breit trägt der Rahmen die Überschrift der Ebene, sonst steht sie im Infofeld darüber
      const head = S.layout === 'wide' ? `<div class="eb-fh"><h3 class="eb-ft" tabindex="-1">${esc(e.title)}</h3><span>${esc(n[3])}</span></div>` : '';
      const frame = `<section class="eb-frame">${head}<ul class="eb-parts" style="--cols:${lay.cols}" aria-label="Teile von ${esc(e.title)}">${lay.cells.map(card).join('')}</ul></section>`;
      const nb = lay.left.concat(lay.right);
      // Reihenfolge im DOM: Überschrift, Teile, dann Nachbarn (Tabulator wie gelesen); das Raster stellt die Nachbarn links und rechts
      if (mode === 'stack') return `<div class="eb-dia stack">${frame}${nb.length ? `<div class="eb-row" role="group" aria-label="Nachbarn"><span class="eb-xl">Nachbarn</span>${nb.map(ext).join('')}</div>` : ''}</div>`;
      return `<div class="eb-dia side" data-cols="${lay.cols}"><svg class="eb-lines" aria-hidden="true" focusable="false"></svg>
        ${frame}
        <div class="eb-col l" role="group" aria-label="Nachbarn links">${lay.left.length ? `<span class="eb-xl">Nachbarn</span>${lay.left.map(ext).join('')}` : ''}</div>
        <div class="eb-col r" role="group" aria-label="Nachbarn rechts">${lay.right.length ? `<span class="eb-xl">Nachbarn</span>${lay.right.map(ext).join('')}` : ''}</div>
        <p class="eb-legend"><span><i class="li"></i>Teile arbeiten direkt zusammen</span><span><i class="lx"></i>Verbindung zu einem Nachbarn</span><span class="eb-lt">Ein hervorgehobener Teil zeigt alle seine Linien. Sie sagen, wer mit wem zusammenarbeitet, nicht in welche Richtung.</span></p></div>`;
    }
    // Ebene 2: alle Teile des Bausteins als schmale Leiste (breit als Spalte links, schmal als Reihe über dem Teil)
    function rail(e) {
      return `<nav class="eb-rail" aria-label="Teile von ${esc(e.title)}"><p class="eb-rh">Teile von ${esc(shortOf(e.title))}</p><ul>${e.parts.map(p => { const path = pathOf(e.node, p.id);
        return `<li><a class="eb-ri" href="${href(path)}" data-path="${esc(path)}" data-p="${esc(p.id)}"><span class="eb-rn">${esc(p.n)}</span><span class="eb-rc">${afosOf(p).length}<span class="sr"> AFOs</span></span></a></li>`; }).join('')}</ul></nav>`;
    }

    /* Infofeld auf Ebene 1. Breit steht die Überschrift im Rahmen des Diagramms, sonst hier */
    function overviewHead(e) {
      const reihe = window.HOER ? HOER.link(e.node) : '';
      const k = e.node, n = N(k), z = zoneOf(k), wide = S.layout === 'wide';
      const audio = window.TIW_AUDIO && TIW_AUDIO.files && TIW_AUDIO.files['komp-' + k];
      const kick = `<p class="eb-k">${z ? `<i style="background:${zoneCss(z)}"></i>${esc(z.n)}` : 'Baustein'}</p>`;
      return `${wide ? kick : `<div class="eb-ph">${kick}<h3 class="eb-h" tabindex="-1">${esc(e.title)}</h3><p class="eb-sub">${esc(n[3])}</p></div>`}
        ${audio ? `<p class="eb-say"><button class="btn small sec" type="button" data-act="say">${ic('play')} Anhören</button>${reihe}</p>` : ''}
        ${wide ? `<div class="eb-sum"><p>${esc(e.summary)}${cite(e.src)}</p></div>` : more(esc(e.summary) + cite(e.src), e.summary.length, S.layout === 'narrow' ? 3 : 4)}`;
    }
    // „Kartenszenen“ sind die animierten Wege der 3D-Karte, „Abläufe“ die Schritte im Ablauf-Simulator
    function overviewMore(e) {
      const k = e.node, m = modOf(k);
      const sc = scensOf(k).filter(s => (cfg.scenKeys || []).includes(s)), fl = flowsOf(k);
      return `${m ? `<section class="eb-sec"><h4>Im Lernpfad</h4><a class="eb-go" href="#m/${esc(m.id)}">${ic('book')}<span>${esc(m.title)}</span>${ic('chevron')}</a></section>` : ''}
        ${sc.length ? `<section class="eb-sec"><h4>Kartenszenen mit diesem Baustein</h4><p class="eb-sl">Auf der Übersichtskarte abspielen</p><div class="eb-chips">${sc.map(s => `<button type="button" class="eb-chip" data-act="scen" data-scen="${esc(s)}">${ic('play')}${esc(TI3D.SCEN[s].n)}</button>`).join('')}</div></section>` : ''}
        ${fl.length ? `<section class="eb-sec"><h4>Im Ablauf-Simulator</h4><ul class="eb-links">${fl.map(f => `<li><a class="eb-go" href="#simulator:${esc(f.id)}">${ic('play')}<span>${esc(f.title)}</span>${ic('chevron')}</a></li>`).join('')}</ul></section>` : ''}
        ${e.open && e.open.length ? `<details class="eb-unk"><summary><span>Was wir nicht prüfen konnten</span><span class="eb-n">${e.open.length}</span>${ic('chevron-down', 'eb-oi')}</summary><ul>${e.open.map(o => `<li>${linkAfos(o)}</li>`).join('')}</ul></details>` : ''}`;
    }
    // Ebene 2: womit der Teil direkt zusammenarbeitet; zuerst Teile desselben Bausteins, dann Nachbarn mit dem Namen ihres Ziels
    function conn(e, p) {
      const ids = [...linkedTo(S.edges, p.id)].sort((a, b) => a.startsWith('ext:') - b.startsWith('ext:'));
      if (!ids.length) return '';
      const chip = id => {
        if (id.startsWith('ext:')) {
          const x = extOf(e, id.slice(4)); if (!x) return '';
          const tgt = x.node && x.node !== e.node && canOpen(x.node) ? x.node : null, nm = extName(x);
          const txt = `<span>${esc(nm.n)}</span>${nm.r ? `<small>${esc(nm.r)}</small>` : ''}`;
          return tgt ? `<a class="eb-chip x" href="${href(tgt)}" data-path="${esc(tgt)}" data-dir="${x.side === 'left' ? 'left' : 'right'}">${txt}${ic('chevron')}</a>` : `<span class="eb-chip off">${txt}</span>`;
        }
        const q = partOf(e, id), path = pathOf(e.node, id);
        return q ? `<a class="eb-chip" href="${href(path)}" data-path="${esc(path)}">${esc(q.n)}</a>` : '';
      };
      return `<div class="eb-conn"><span class="eb-sl">Arbeitet direkt zusammen mit</span><div class="eb-chips">${ids.map(chip).join('')}</div></div>`;
    }
    function afoRow(e, p, id) {
      const a = TI.afos[id] || { t: 'Titel fehlt im Verzeichnis' }, path = pathOf(e.node, p.id, id), fd = foreignDoc(e.node, id);
      const tags = [a.type && a.type !== 'AFO' ? `<span class="eb-tag t">${esc(a.type)}</span>` : '', fd ? `<span class="eb-tag doc" title="Dokument: ${esc(fd)}">${esc(fd)}</span>` : '', ...checkCats(a.check).map(c => `<span class="eb-tag">${esc(c)}</span>`)].join('');
      return `<li><a class="eb-ar" href="${href(path)}" data-path="${esc(path)}" data-afo="${esc(id)}"><span class="eb-ai">${esc(id)}</span><span class="eb-at">${esc(a.t)}</span>${tags ? `<span class="eb-tags">${tags}</span>` : ''}${ic('chevron', 'eb-ac')}</a></li>`;
    }
    // Langer Text: auf wenige Zeilen gekürzt, „Weiterlesen“ klappt ihn auf
    function more(html, len, lines) {
      const id = `${uid}-t${++S.tid}`, long = len > (lines > 3 ? 320 : 190);
      return `<div class="eb-sum${long ? ' clamp' : ''}" id="${id}" style="--lines:${lines}"><p>${html}</p></div>${long ? `<button class="eb-more" type="button" data-act="more" aria-expanded="false" aria-controls="${id}">Weiterlesen</button>` : ''}`;
    }
    // Ebene 2: der geöffnete Teil, sein Weg in den Lernpfad (Feld mod) und seine AFOs nach Gruppen
    function panePart(e, p) {
      const m = p.mod && TI.byId[p.mod];
      return `<div class="eb-ph"><p class="eb-k">Teil von ${esc(e.title)}</p><h3 class="eb-h" tabindex="-1">${esc(p.n)}</h3><p class="eb-sub">${esc(p.sub)}</p></div>
        <div class="eb-sum"><p>${esc(p.d)}${cite(p.src)}</p></div>
        ${window.HOER ? HOER.teilKnopf(e.node, p.id) : ''}
        ${m ? `<p class="eb-lp"><a class="eb-go" href="#m/${esc(m.id)}">${ic('book')}<span>Im Lernpfad: ${esc(m.title)}</span>${ic('chevron')}</a></p>` : ''}
        ${conn(e, p)}
        <h4 class="eb-gh">Wichtige Anforderungen (AFOs)<span class="eb-n">${afosOf(p).length}</span></h4>
        ${afosOf(p).length ? `${p.groups.map(g => `<section class="eb-grp"><h5>${esc(g.g)}<span class="eb-n">${g.a.length}</span></h5><ul class="eb-afos">${g.a.map(a => afoRow(e, p, a)).join('')}</ul></section>`).join('')}
        <p class="eb-foot">${ic('info')}<span>Nummer und Titel stehen so in den Originaldokumenten der gematik. Jede AFO lässt sich öffnen: mit Dokument und, wo vorhanden, Erklärung und Prüfverfahren.${docNote(e, p)}</span></p>`
        : `<p class="eb-foot">${ic('info')}<span>Für diesen Teil zeigt die Landkarte keine AFOs. Die Beschreibung oben nennt die Quellen.</span></p>`}`;
    }
    // Ebene 3: kompakte Leiste über der AFO-Karte zum Blättern innerhalb des Teils
    function pbar(e, p) {
      const list = afosOf(p), i = list.indexOf(S.a), g = p.groups.find(x => x.a.includes(S.a));
      const pg = (x, dir, label) => { const icon = ic(dir === 'prev' ? 'chevron-left' : 'chevron'), path = x ? pathOf(e.node, p.id, x) : '';
        return x ? `<a class="eb-pg" href="${href(path)}" data-path="${esc(path)}" data-dir="${dir}" aria-label="${label}: ${esc(x)}">${icon}</a>` : `<span class="eb-pg off" aria-hidden="true">${icon}</span>`; };
      return `<nav class="eb-pbar" aria-label="Blättern in den AFOs von ${esc(p.n)}">${pg(list[i - 1], 'prev', 'Vorherige AFO')}
        <p class="eb-pgt"><b>AFO ${i + 1} von ${list.length}</b> <span>im Teil ${esc(shortOf(p.n))}</span>${g ? `<span class="eb-gc">Gruppe: ${esc(g.g)}</span>` : ''}</p>${pg(list[i + 1], 'next', 'Nächste AFO')}</nav>`;
    }
    function paneAfo(e, p, id) {
      return `${afoCard(id, { k: e.node, p: p.id, h: 3 })}
        <p class="eb-dir"><a class="eb-go" href="#afo:${esc(id)}">${ic('list')}<span>Im AFO-Verzeichnis öffnen</span>${ic('chevron')}</a></p>`;
    }
    // Ebene 3: alle AFOs des Teils, um direkt zu einer anderen zu wechseln
    function sibs(e, p) {
      return `<aside class="eb-sib" aria-label="Alle AFOs im Teil ${esc(p.n)}"><h4 class="eb-sh">Alle AFOs im Teil ${esc(shortOf(p.n))}</h4>${p.groups.map(g => `<p class="eb-sg">${esc(g.g)}</p><ul>${g.a.map(a => { const path = pathOf(e.node, p.id, a), t = TI.afos[a];
        return `<li><a class="eb-si" href="${href(path)}" data-path="${esc(path)}" data-afo="${esc(a)}"><span class="eb-ai">${esc(a)}</span><span class="eb-st">${esc(t ? t.t : '')}</span></a></li>`; }).join('')}</ul>`).join('')}</aside>`;
    }

    /* ---------- Innenansicht: Zustand, Hervorhebung, Linien ---------- */
    function applyState() {
      const lv = level();
      const mark = (q, key, val) => view.querySelectorAll(q).forEach(a => { const on = !!val && a.dataset[key] === val; a.classList.toggle('is-cur', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      view.querySelectorAll('.eb-part').forEach(b => b.classList.toggle('is-from', lv === 1 && b.dataset.p === S.from));
      mark('.eb-ri', 'p', S.p);
      mark('.eb-si', 'afo', S.a);
      view.querySelectorAll('.eb-ar').forEach(a => a.classList.toggle('is-last', lv === 2 && a.dataset.afo === S.last));
      // schmal rollt die Teile-Leiste seitlich: den geöffneten Teil in die Mitte holen
      const ri = view.querySelector('.eb-ri.is-cur'), ul = ri && ri.closest('ul');
      if (ul && ul.scrollWidth > ul.clientWidth + 2) ul.scrollLeft = Math.max(0, ri.offsetLeft - (ul.clientWidth - ri.offsetWidth) / 2);
      hl();
    }
    // Hervorhebung auf Ebene 1: der Teil unter Zeiger oder Fokus, seine Partner und Linien; Linien zu Nachbarn nur dann
    function hl() {
      const id = level() === 1 ? S.hot : null, lk = id ? linkedTo(S.edges, id) : null;
      view.querySelectorAll('.eb-dia [data-n]').forEach(el => {
        const n = el.dataset.n;
        el.classList.toggle('is-hot', !!id && n === id);
        el.classList.toggle('is-link', !!id && lk.has(n));
        el.classList.toggle('is-far', !!id && n !== id && !lk.has(n));
      });
      view.querySelectorAll('.eb-lines g').forEach(g => { const on = !!id && (g.dataset.a === id || g.dataset.b === id); g.classList.toggle('on', on); g.classList.toggle('off', !!id && !on); });
    }
    function setHot(id) { if (S.hot === id) return; S.hot = id; hl(); }

    // Verbindungslinien als SVG; Koordinaten aus dem Layout (Skalierung während der Zoom-Animation herausgerechnet)
    function drawLines() {
      const dia = view.querySelector('.eb-dia.side'); if (!dia || view.hidden) return;
      const svg = dia.querySelector('.eb-lines'), R = dia.getBoundingClientRect();
      if (!R.width || !dia.offsetWidth) return;
      const f = dia.offsetWidth / R.width, W = dia.offsetWidth, H = dia.offsetHeight;
      const box = id => { const el = dia.querySelector(`[data-n="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect();
        const b = { l: (r.left - R.left) * f, t: (r.top - R.top) * f, w: r.width * f, h: r.height * f }; b.r = b.l + b.w; b.b = b.t + b.h; b.cx = b.l + b.w / 2; b.cy = b.t + b.h / 2; return b; };
      const spread = (A, B) => Math.max(-A.h * 0.3, Math.min(A.h * 0.3, (B.cy - A.cy) * 0.18));
      const curve = (x1, y1, x2, y2) => { const dx = (x2 - x1) * 0.5; return `M${x1.toFixed(1)},${y1.toFixed(1)} C${(x1 + dx).toFixed(1)},${y1.toFixed(1)} ${(x2 - dx).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`; };
      const out = S.edges.map(([a, b]) => {
        let A = box(a), B = box(b), ia = a, ib = b;
        if (!A || !B) return '';
        if (ia.startsWith('ext:')) { [A, B] = [B, A]; [ia, ib] = [ib, ia]; }
        let d, x1, y1, x2, y2;
        if (ib.startsWith('ext:')) {
          const left = B.cx < A.cx;
          x1 = left ? A.l : A.r; y1 = A.cy + spread(A, B); x2 = left ? B.r : B.l; y2 = B.cy + spread(B, A) * 0.5;
          d = curve(x1, y1, x2, y2);
        } else if (Math.abs(A.cx - B.cx) > Math.min(A.w, B.w) / 2) {
          const [P, Q] = A.cx < B.cx ? [A, B] : [B, A];
          x1 = P.r; y1 = P.cy + spread(P, Q); x2 = Q.l; y2 = Q.cy + spread(Q, P);
          d = curve(x1, y1, x2, y2);
        } else {
          const [T, U] = A.cy < B.cy ? [A, B] : [B, A];
          if (U.t - T.b < 40) { x1 = x2 = T.cx; y1 = T.b; y2 = U.t; d = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`; }
          else { // Bogen außen am Rahmen vorbei, damit er keine Karte kreuzt
            const outer = S.cols === 2 && T.cx < W / 2 ? -1 : 1, x = outer < 0 ? T.l : T.r, bulge = 16 + (U.cy - T.cy) * 0.06;
            x1 = x2 = x; y1 = T.cy; y2 = U.cy;
            d = `M${x.toFixed(1)},${y1.toFixed(1)} C${(x + outer * bulge).toFixed(1)},${y1.toFixed(1)} ${(x + outer * bulge).toFixed(1)},${y2.toFixed(1)} ${x.toFixed(1)},${y2.toFixed(1)}`;
          }
        }
        return `<g data-a="${esc(a)}" data-b="${esc(b)}" class="${a.startsWith('ext:') || b.startsWith('ext:') ? 'x' : 'i'}"><path d="${d}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.6"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.6"/></g>`;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = out;
      hl();
    }

    /* ---------- Innenansicht: Wechsel ---------- */
    function updateView(from, dir) {
      const lv = level(), e = E(S.k), p = partOf(e, S.p);
      if (lv !== from || lv === 1 || layoutNow() !== S.layout) { renderView(); enter(dir); return; }
      if (lv === 2) swap(view.querySelector('.eb-main'), panePart(e, p), dir);             // anderer Teil: die Leiste bleibt stehen
      else {                                                                              // Blättern: Leiste und Karte wechseln
        const b = view.querySelector('.eb-pbar'); if (b) b.outerHTML = pbar(e, p);
        swap(view.querySelector('.eb-l3b>.eb-main'), paneAfo(e, p, S.a), dir);
      }
      applyState(); tidy();
    }
    function swap(el, html, dir) {
      if (!el) return;
      el.innerHTML = html;
      const dx = dir === 'in' ? 18 : dir === 'out' ? -18 : 0;
      anim(el, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], dir === 'fade' ? 140 : 190);
    }
    // tiefer: von rechts herein, höher: von links; seitwärts aus der Richtung des Nachbarn
    function enter(dir) {
      view.hidden = false;
      const g = view.firstElementChild, dx = dir === 'left' || dir === 'out' ? -24 : dir === 'right' || dir === 'in' ? 24 : 0;
      anim(g, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], 220);
    }
    // Nach jedem Wechsel: Ansage, Fokus, Bühne einpassen
    function after(how, from, prevK, prevP, prevA) {
      const lv = level(), e = E(S.k), p = partOf(e, S.p);
      say(lv === 1 ? `Innenansicht ${e.title}: ${plural(e.parts.length, 'Teil', 'Teile')}.` : lv === 2 ? `Teil ${p.n} von ${e.title}: ${plural(afosOf(p).length, 'Anforderung', 'Anforderungen')}.` : `Anforderung ${S.a}: ${(TI.afos[S.a] || {}).t || ''}`);
      let f = null, row = null;
      if (how.back && lv === 1 && prevP && S.k === prevK) f = view.querySelector(`.eb-part[data-p="${cssq(prevP)}"]`) || [...view.querySelectorAll(`.in-lab[data-p="${cssq(prevP)}"], .eb-pli[data-p="${cssq(prevP)}"]`)].find(x => x.getClientRects().length);
      else if (how.back && lv === 2 && prevA) f = row = view.querySelector(`.eb-ar[data-afo="${cssq(prevA)}"]`);       // Rückkehr aus einer AFO: ihre Zeile
      else if (lv === 3 && (how.dir === 'prev' || how.dir === 'next')) f = view.querySelector(`a.eb-pg[data-dir="${how.dir}"]`) || view.querySelector('a.eb-pg');   // Blättern: Fokus bleibt auf dem Pfeil
      if (!f) f = lv === 1 ? view.querySelector('.eb-ft, .eb-ph .eb-h') : lv === 2 ? view.querySelector('.eb-main .eb-h') : view.querySelector('.afo-t');
      const place = () => { if (row) showRow(row); else if (how.y0 != null) window.scrollTo(0, how.y0); else if (!how.again) fit(how.init); };
      if (!how.init) { if (f && f.focus) f.focus({ preventScroll: true }); place(); return; }
      // Erster Aufbau (Direktlink, Rückkehr, neuer Aufbau beim Farbwechsel): Der Router setzt danach Scrollposition und Fokus, darum einen Takt später
      requestAnimationFrame(() => {
        place();
        const ae = document.activeElement;
        if (!how.again && f && f.focus && (!ae || ae === document.body || ae.id === 'main')) f.focus({ preventScroll: true });
      });
    }
    // Bühne einpassen: Pfadleiste oben unter der Kopfleiste, wenn sie aus dem Blick ist oder tief unten steht
    const stickTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topH')) || 52;
    function fit(instant) {
      requestAnimationFrame(() => {
        const r = wrap.getBoundingClientRect(), top = stickTop();
        if (r.top < top - 4 || r.top > (S.innen ? top + 24 : innerHeight * 0.42)) window.scrollBy({ top: r.top - top, behavior: instant || reduced() ? 'auto' : 'smooth' });
      });
    }
    // Zeile in den Blick holen, mittig, wenn Kopfleiste oder Pfadleiste sie verdecken
    function showRow(el) {
      requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), top = stickTop() + bar.offsetHeight;
        if (r.top < top + 8 || r.bottom > innerHeight - 8) el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
      });
    }
    // Links im gekürzten Text sind erst nach „Weiterlesen“ mit dem Tabulator erreichbar
    function tidy() {
      view.querySelectorAll('.eb-sum').forEach(s => s.querySelectorAll('a').forEach(a => { if (s.classList.contains('clamp')) a.setAttribute('tabindex', '-1'); else a.removeAttribute('tabindex'); }));
    }

    /* ---------- Bedienung in der Innenansicht: Auf jeder Ebene öffnet ein Klick, Tippen oder die Eingabetaste ---------- */
    view.addEventListener('click', ev => {
      const t = ev.target;
      // Doppelklick aus Gewohnheit (wie auf der 3D-Karte): Der zweite Klick träfe schon die nächste Ebene
      if (ev.detail > 1 && Date.now() - S.navT < 700) { if (t.closest('a')) ev.preventDefault(); return; }
      const a = t.closest('a[data-path]');
      if (a) { if (modKey(ev)) return; ev.preventDefault(); nav(a.dataset.path, { dir: a.dataset.dir }); return; }
      const kl = t.closest('a[href^="#karte:"]');          // Links in der AFO-Karte („Kommt auch vor in“)
      if (kl) { if (modKey(ev)) return; ev.preventDefault(); let p = kl.getAttribute('href').slice(7); try { p = decodeURIComponent(p); } catch (e) { /* roh */ } nav(p); return; }
      const b = t.closest('button[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'more') {
        const s = document.getElementById(b.getAttribute('aria-controls')); if (!s) return;
        const open = s.classList.toggle('clamp') === false;
        b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'Weniger anzeigen' : 'Weiterlesen';
        tidy();
      } else if (act === 'say') { const e = E(S.k); if (window.TTS) TTS.open('komp-' + S.k, e.title, TI.sprech[S.k] || e.summary); }
      else if (act === 'scen') { const s = b.dataset.scen; nav(''); setTimeout(() => { if (S.api && S.api.scen) S.api.scen(s); }, reduced() ? 0 : 300); }
      else if (act === 'mode' && S.innen) S.innen.mode(b.dataset.m);
    });
    // Zweiter Klick eines Doppelklicks: kein Fokuswechsel und keine Wortauswahl in der eben geöffneten Ebene
    view.addEventListener('mousedown', ev => { if (ev.detail > 1 && Date.now() - S.navT < 700) ev.preventDefault(); });
    // Hervorhebung nur im Diagramm der Ebene 1
    const hotOf = el => { const d = el && el.closest ? el.closest('.eb-dia [data-n]') : null; return d ? d.dataset.n : null; };
    view.addEventListener('pointerover', ev => { if (level() === 1) setHot(hotOf(ev.target)); });
    view.addEventListener('pointerleave', () => setHot(null));
    view.addEventListener('focusin', ev => { if (level() === 1) setHot(hotOf(ev.target)); });
    view.addEventListener('focusout', ev => { if (!view.contains(ev.relatedTarget)) setHot(null); });

    // Escape: auf der Karte die Auswahl aufheben, in der Innenansicht eine Ebene hoch
    function onKey(ev) {
      if (ev.key !== 'Escape' || ev.defaultPrevented || document.querySelector('dialog[open]')) return;
      const ae = document.activeElement, inside = wrap.contains(ae);
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      if (!inside) {
        if (LAST !== ctl || (ae && ae !== document.body && ae.id !== 'main')) return;
        const r = wrap.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      }
      const lv = level();
      if (lv === 0) { if (!S.sel0 || sel.hidden) return; const k = S.sel0; setSel0(null); focusLabel(k); ev.preventDefault(); return; }
      ev.preventDefault();
      up();
    }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('pointerdown', () => (LAST = ctl));
    wrap.addEventListener('focusin', () => (LAST = ctl));

    // Größe: Auf Ebene 1 hängen Aufbau und Spalten von der Breite ab, sonst nur die Linien; Ebene 2 und 3 ordnet das CSS
    let rz = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => {
        if (level() === 0 || view.hidden) return;
        fitCrumbs();
        wrap.style.setProperty('--eb-bh', bar.offsetHeight + 'px');
        const L = layoutNow();
        if (level() !== 1) { S.layout = L; view.dataset.layout = L; return; }
        if (S.innen && L === S.layout) { if (S.innen.mode() === '2d' && colsFor(E(S.k), L) !== S.cols) S.innen.redraw2d(); else drawLines(); return; }
        if (L === S.layout && colsFor(E(S.k), L) === S.cols) { drawLines(); return; }
        const f = document.activeElement, fp = f && view.contains(f) && f.closest('[data-p]') ? f.closest('[data-p]').dataset.p : null;
        renderView();
        if (f && view.contains(f) === false && (f === document.body || !document.contains(f))) {
          const g = (fp && view.querySelector(`.eb-part[data-p="${cssq(fp)}"]`)) || view.querySelector('.eb-ft, .eb-ph .eb-h');
          if (g) g.focus({ preventScroll: true });
        }
      });
    });
    ro.observe(wrap);

    /* ---------- Schnittstelle für js/ti3d.js und app.js ---------- */
    Object.assign(ctl, {
      level,
      // 3D-Karte (oder 2D-Skizze) ist bereit
      set3D(api) {
        S.api = api;
        if (level() > 0) { if (api.snap) api.snap(S.k); if (api.select) api.select(S.k); if (api.pause) api.pause(); if (api.release) api.release(); setFlow(true); wrap.classList.add('eb-cover'); }
        else if (S.sel0 && api.select) api.select(S.sel0);
      },
      // Klick oder Tippen auf einen Baustein der Karte (k = null: ins Leere)
      pick(k, ev) {
        LAST = ctl;
        if (level() > 0) return;
        if (!k) { if (S.sel0) setSel0(null); return; }
        setSel0(k, ev || {});
      },
      // Doppelklick, Eingabetaste oder Liste: Innenansicht öffnen
      open(k, ev) { LAST = ctl; if (!canOpen(k)) { setSel0(k, ev || {}); return; } nav(k, ev || {}); },
      // Vom Router (Zurück- und Vor-Taste, Link auf #karte:…): nur anzeigen; derselbe Pfad ändert nichts
      go(path) {
        if (emb) return;
        const t = parse(path), np = pathOf(t.k, t.p, t.a), cp = cur();
        if (t.note && np !== String(path || '')) opt.onNav(np, 'replace');          // ungültiger Pfad: Adresse berichtigen, ohne neuen Eintrag
        if (np === cp) {
          if (S.note !== (t.note || '')) { S.note = t.note || ''; renderBar(); }
          if (t.sel && level() === 0) setSel0(t.sel, {});
          return;
        }
        S.navT = Date.now();
        show(t, { back: isAnc(np, cp) });
      },
      destroy() {
        opt._y = window.scrollY;                    // für den neuen Aufbau beim Farbwechsel
        S.tok++; ro.disconnect(); document.removeEventListener('keydown', onKey); dropInner();
        if (LAST === ctl) LAST = null;
      }
    });
    renderBar();
    if (emb) { restoreY(); return ctl; }
    LAST = ctl;
    // y: Rückkehr von einer anderen Seite (aus dem Verlauf), _y und _eb: neuer Aufbau derselben Karte (Farbwechsel)
    const y0 = opt.y != null ? opt.y : opt._y != null ? opt._y : null, again = !!opt._eb;
    opt._eb = true; delete opt.y; delete opt._y;
    const start = parse(opt.path || '');
    if (start.note) opt.onNav(pathOf(start.k, start.p, start.a), 'replace');
    if (start.k || start.note) show(start, { instant: true, init: true, again, y0 });
    else if (y0 != null) requestAnimationFrame(() => window.scrollTo(0, y0));
    return ctl;
  }

  /* ---------- AFO-Verzeichnis (#afo) und Einzelseite (#afo:<ID>) ----------
     Die Liste steht vollständig in der Adresse. Alle Teile sind wahlweise, q steht immer zuletzt, Werte mit encodeURIComponent:
       #afo:p=<Steckbrief>&k=<Baustein, - nur im Simulator, 0 nicht in der Landkarte>&d=<Dokument>&c=<Prüfverfahren, - ohne Angabe>
           &h=<Thema>&m=<Art der Simulation, - ohne>&s=<v verstanden|u offen|e erklärt|o eingeordnet|n nur im Steckbrief>&g=<k Baustein, beim Produkt Prüfverfahren|t Thema|d Abschnitt|n Nummer>&q=<Suchbegriff>
     Suche aus dem Kopf der Seite: #afo:q=DPoP. Eine AFO-Nummer allein öffnet die Einzelseite: #afo:A_28963. */
  const ST = { q: '', k: '', d: '', c: '', h: '', m: '', g: 'k', p: '', ps: '', y: 0, yh: '', last: '' };   // p, ps: Produkt und Stand (js/quellen.js); y, yh: Scrollstand und Adresse der Liste beim Öffnen einer AFO; last: zuletzt gezeigte Liste
  const LIM = 50;                                    // so viele Zeilen zeigt die Liste zuerst, „Weitere anzeigen“ holt mehr
  // Gliederung ohne Angabe: beim Produkt nach Prüfverfahren, beim Baustein nach Baustein (beides k), sonst nach Thema
  const defG = o => (o.p || o.k ? 'k' : 't');
  const KEYS = { p: 'p', k: 'k', d: 'd', c: 'c', h: 'h', m: 'm', s: 'ps', g: 'g', q: 'q' };
  const isList = arg => /^[pkdchmsgq]=/.test(arg || '');
  function readList(arg) {
    // die Adresse selbst lesen: app.js dekodiert sie als Ganzes, ein „&“ im Suchbegriff ginge sonst verloren
    const raw = /^#afo:/.test(location.hash) ? location.hash.slice(5) : String(arg || '');
    const o = { q: '', k: '', d: '', c: '', h: '', m: '', g: '', p: '', ps: '' };
    raw.split('&').forEach(pair => {
      const i = pair.indexOf('='), key = i > 0 ? KEYS[pair.slice(0, i)] : '';
      if (!key) return;
      let v = pair.slice(i + 1); try { v = decodeURIComponent(v); } catch (_) { /* Wert bleibt, wie er ist */ }
      o[key] = v;
    });
    if (!/^[ktdn]$/.test(o.g)) o.g = defG(o);
    if (!/^[eonuv]$/.test(o.ps)) o.ps = '';
    if (o.h && !TI.THEMEN[o.h]) o.h = '';
    if (o.m && o.m !== '-' && !TI.SIMTYPEN[o.m]) o.m = '';
    if (o.k && o.k !== '-' && o.k !== '0' && !TI.ebenen[o.k]) o.k = '';
    return o;
  }
  function listHash() {
    const e = encodeURIComponent, out = [];
    if (ST.p) out.push('p=' + e(ST.p));
    if (ST.k) out.push('k=' + e(ST.k));
    if (ST.d) out.push('d=' + e(ST.d));
    if (ST.c) out.push('c=' + e(ST.c));
    if (ST.h) out.push('h=' + e(ST.h));
    if (ST.m) out.push('m=' + e(ST.m));
    if (ST.p && ST.ps) out.push('s=' + ST.ps);
    if (ST.g !== defG(ST)) out.push('g=' + ST.g);
    if (ST.q.trim()) out.push('q=' + e(ST.q.trim()));
    return '#afo' + (out.length ? ':' + out.join('&') : '');
  }
  // Seitentitel; app.js setzt nach dem Aufbau der Ansicht noch den allgemeinen Titel, deshalb zusätzlich im nächsten Mikrotask
  function setTitle(t) {
    const f = () => { if (typeof window.TIW_TITLE === 'function') TIW_TITLE(t); else document.title = (t ? t + ' – ' : '') + 'TI-Lernwelt'; };
    f(); Promise.resolve().then(f);
  }
  const topH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topH')) || 52;
  // Bausteine in der Reihenfolge der Landkarte, danach die übrigen aus TI.ebenen
  const nodesAll = () => { const n3 = window.TI3D && TI3D.N ? Object.keys(TI3D.N).filter(k => TI.ebenen[k]) : []; return n3.concat(Object.keys(TI.ebenen).filter(k => !n3.includes(k))); };

  /* Fortschritt „verstanden“ je AFO (localStorage tiw-afo-ok), auch für js/quellen.js und js/app.js */
  const LERN = (() => {
    const KEY = 'tiw-afo-ok'; let S = null;
    const get = () => { if (S) return S; let l = []; try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { /* ohne Speicher */ } return (S = new Set(Array.isArray(l) ? l : [])); };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...S])); } catch (_) { /* ohne Speicher gilt es bis zum Neuladen */ } };
    return {
      has: id => get().has(id), n: () => get().size, count: ids => { const s = get(); return s.size ? ids.reduce((n, id) => n + (s.has(id) ? 1 : 0), 0) : 0; },
      toggle(id) { const s = get(), on = !s.has(id); if (on) s.add(id); else s.delete(id); save(); return on; },
      reset() { S = new Set(); try { localStorage.removeItem(KEY); } catch (_) { /* egal */ } }
    };
  })();
  // Stand einer AFO: e erklärt (Datensatz im AFO-Labor oder kurze Erklärung im Verzeichnis), o eingeordnet, n nur im Steckbrief
  const statusOf = id => (TI.wissenHat(id) || (TI.afos[id] && TI.afos[id].what) ? 'e' : TI.afos[id] ? 'o' : 'n');

  /* Alle AFOs: Verzeichnis (data/afos*.js) und Steckbriefe (data/produkte.js), dazu Thema, Abschnitt und Simulation aus data/wissen-index.js */
  let ROWS = null, ROWBY = null;
  function rows() {
    if (ROWS) return ROWS;
    const I = index(), V = window.QUELLEN && QUELLEN.vorkommen ? QUELLEN.vorkommen() : {}, coll = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
    const ids = [...new Set(Object.keys(TI.afos).concat(Object.keys(V), TI.wissenAlle()))].sort(coll.compare);
    ROWBY = new Map();
    ROWS = ids.map(id => {
      const a = TI.afos[id] || null, occ = V[id] || [], w = TI.wissenInfo(id), locs = a ? (I.map[id] || []).filter(l => E(l.k)) : [], fl = a ? I.flow[id] || [] : [];
      const flows = [...new Set(fl.map(x => (TI.flows[x.f] || {}).title).filter(Boolean))];
      const t = (a && a.t) || (occ.find(o => o.titel) || {}).titel || 'Titel siehe Original', doc = (w && w.doc) || (a && a.doc) || (occ.find(o => o.dok) || {}).dok || '';
      const cats = [...new Set((a ? checkCats(a.check) : []).concat(...occ.map(o => o.pv)))];
      const r = { id, a, t, doc, abs: w ? w.abs : '', di: w ? w.di : 9999, ai: w ? w.ai : 0, oi: w ? w.oi : 0, thema: w ? w.thema : '', typ: w ? w.typ : '', st: statusOf(id), locs, fl, flows, fault: fl.length > 0 && fl.every(x => x.x), cats, _x: '' };
      ROWBY.set(id, r); return r;
    });
    return ROWS;
  }
  // Suchtext einer Zeile, erst bei der ersten Suche berechnet
  function xOf(r) {
    if (r._x) return r._x;
    r.head = fold([r.id, r.id.replace(/[-_]/g, ''), r.t].join(' '));
    const places = r.locs.map(l => { const p = partOf(E(l.k), l.p); return E(l.k).title + ' ' + (p ? p.n : ''); });
    return (r._x = r.head + ' ' + fold([r.doc, r.abs, r.a ? r.a.doc : '', r.a && r.a.what ? r.a.what : '', (TI.THEMEN || {})[r.thema] || '', ...places, ...r.flows].join(' ')));
  }
  // Suchtext: wie norm(), dazu ae, oe, ue wie ä, ö, ü („Pruefung“ findet „Prüfung“); beide Seiten gleich behandelt
  const fold = s => norm(s).replace(/([aou])e/g, '$1');
  // Text wie fold() vereinfachen und jede Stelle auf den Originaltext zurückführen (für Markierung und Ausschnitt)
  function normMap(s) {
    const map = []; let n = '', ate = false;
    for (let i = 0; i < s.length; i++) {
      const c = norm(s[i]);
      for (let j = 0; j < c.length; j++) {
        const p = n[n.length - 1];
        if (c[j] === 'e' && !ate && (p === 'a' || p === 'o' || p === 'u')) { ate = true; continue; }   // e nach a, o, u fällt weg wie in fold()
        ate = false; map.push(i); n += c[j];
      }
    }
    map.push(s.length);
    return { n, map };
  }
  // Suchwörter markieren, auch wenn sie ohne Umlaute oder mit ss statt ß eingegeben wurden
  function markN(text, nw) {
    const s = String(text == null ? '' : text);
    nw = (nw || []).map(fold).filter(Boolean);   // auch Wörter aus js/quellen.js
    if (!nw.length) return esc(s);
    const { n, map } = normMap(s), hits = [];
    nw.forEach(w => { for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + w.length)) hits.push([map[i], map[i + w.length - 1] + 1]); });
    if (!hits.length) return esc(s);
    hits.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0, cur = null;
    const put = () => { if (cur) { out += esc(s.slice(pos, cur[0])) + '<mark>' + esc(s.slice(cur[0], cur[1])) + '</mark>'; pos = cur[1]; } };
    hits.forEach(h => { if (cur && h[0] <= cur[1]) cur[1] = Math.max(cur[1], h[1]); else { put(); cur = h.slice(); } });
    put();
    return out + esc(s.slice(pos));
  }
  // Ausschnitt aus der Erklärung, wenn ein Suchwort nicht in Nummer oder Titel steht, aber dort
  function snippet(r, nw) {
    const s = r.a && r.a.what;
    if (!s || !nw.length) return '';
    xOf(r);
    const miss = nw.filter(w => !r.head.includes(w));
    if (!miss.length) return '';
    const { n, map } = normMap(s);
    let at = -1; miss.forEach(w => { const i = n.indexOf(w); if (i >= 0 && (at < 0 || i < at)) at = i; });
    if (at < 0) return '';
    const o = map[at];
    let a = Math.max(0, o - 70), b = Math.min(s.length, a + 180);
    if (b === s.length) a = Math.max(0, b - 180);
    if (a > 0) { const sp = s.indexOf(' ', a); if (sp > 0 && sp < o) a = sp + 1; }
    if (b < s.length) { const sp = s.lastIndexOf(' ', b); if (sp > o) b = sp; }
    return (a > 0 ? '… ' : '') + markN(s.slice(a, b), nw) + (b < s.length ? ' …' : '');
  }
  function rowHTML(r, g, nw) {
    const inK = g.k && g.k !== '-' && g.k !== '0'; let where = '';
    if (inK) where = [...new Set(r.locs.filter(l => l.k === g.k).map(l => (partOf(E(l.k), l.p) || {}).n).filter(Boolean))].join(', ');
    else if (!ST.p && r.locs.length) where = [...new Set(r.locs.map(l => E(l.k).title))].join(', ');
    else if (!ST.p && r.flows.length) where = (r.fault ? 'Fehlerfall im Ablauf: ' : 'Ablauf: ') + r.flows.join(', ');
    const type = r.a && r.a.type && r.a.type !== 'AFO' ? TYPE[r.a.type] || r.a.type : '';
    const meta = [where, ST.g === 'd' ? '' : r.doc, ST.p ? (ST.g === 'k' ? '' : r.cats.join(', ')) : '', ST.g === 't' ? '' : (TI.THEMEN || {})[r.thema], type].filter(Boolean).map(esc).join(' · ');
    const has = TI.wissenHat(r.id), sn = nw.length && r.a ? snippet(r, nw) : '';
    const tag = LERN.has(r.id) ? `<span class="afo-rs is-ok">${ic('tick')}verstanden</span>` : has ? `<span class="afo-rs">${ic('play')}${esc((TI.SIMTYPEN || {})[r.typ] || 'Simulation')}</span>` : r.st === 'e' ? '' : `<span class="q-st q-${r.st}">noch nicht erklärt</span>`;
    return `<li><a class="afo-row" href="#afo:${esc(r.id)}"><span class="afo-id">${markN(r.id, nw)}</span><span class="afo-tt">${markN(r.t, nw)}</span>${has ? `<span class="al-ks" data-ks="${esc(r.id)}"></span>` : ''}<span class="afo-rm">${tag}${meta ? `<span>${meta}</span>` : ''}</span>${sn ? `<span class="afo-sn">${sn}</span>` : ''}${ic('chevron', 'afo-rc')}</a></li>`;
  }
  /* Eine Gruppe der Liste: zugeklappt nur der Kopf, die Zeilen entstehen beim Öffnen (SHOW[key] = Zahl der Zeilen, 0 zu).
     Gruppen mit sub (Dokument → Abschnitte) zeigen offen ihre Untergruppen. */
  const secTitle = k => k || 'Ohne Abschnitt';
  function groupHTML(g, nw, lv) {
    const n = Math.min(g.list.length, SHOW[g.key] || 0), open = n > 0, rest = g.list.length - n, step = Math.min(rest, LIM), H = lv || 2, ok = LERN.count(g.list.map(r => r.id));
    const body = !open ? '' : g.sub ? `<div class="ag-sub">${g.sub.map(x => groupHTML(x, nw, H + 1)).join('')}</div>`
      : `<ul class="afo-list">${g.list.slice(0, n).map(r => rowHTML(r, g, nw)).join('')}</ul>${rest > 0 ? `<p class="afo-gm"><button class="btn small sec" type="button" data-more="${esc(g.key)}">${rest > step ? `Weitere ${step} von ${rest} anzeigen` : `Weitere ${rest} anzeigen`}</button></p>` : ''}`;
    const id = 'g-' + g.key.replace(/[^A-Za-z0-9]+/g, '-');
    return `<section class="afo-grp${g.t ? ' is-acc' : ''}${open ? ' is-open' : ''}" data-key="${esc(g.key)}" data-t="${esc(g.t)}" data-n="${g.list.length}">
      ${g.t ? `<h${H} class="ag-w"><button type="button" class="ag-h" data-grp="${esc(g.key)}" aria-expanded="${open}" aria-controls="${esc(id)}">${ic('chevron')}<span class="ag-t">${esc(g.t)}</span><span class="ag-s">${ok ? `${ok} von ${g.list.length} verstanden` : plural(g.list.length, 'AFO', 'AFOs')}</span></button></h${H}>` : ''}
      <div id="${esc(id)}"${open || !g.t ? '' : ' hidden'}>${open && g.link ? `<p class="afo-gnote"><a class="afo-gl" href="${g.link}">${g.lt} ${ic('chevron')}</a></p>` : ''}${open && g.note ? `<p class="afo-gnote">${esc(g.note)}</p>` : ''}${body}</div>
    </section>`;
  }

  let TQ = 0, SHOW = {}, SHOWH = '', SPY = () => {};   // Entprellen der Suche; aufgeklappte Gruppen und die Liste, zu der sie gehören; Scroll-Beobachter der Sprungleiste
  function afoPage(main, arg, o) {
    const enhance = (o && o.enhance) || (() => {});
    const fromDetail = !!main.querySelector('.afo-detail');
    clearTimeout(TQ);
    if (arg && !isList(arg)) { afoDetail(main, arg, enhance); return; }
    Object.assign(ST, readList(arg));
    if (window.QUELLEN && ST.p) QUELLEN.produktArg('p=' + ST.p, ST); else ST.p = '';   // nur Steckbriefe aus data/produkte.js
    if (!ST.p) ST.ps = '';
    if (listHash() !== SHOWH) SHOW = {};
    const ALLE = rows(), nE = ALLE.filter(r => r.st === 'e').length, nodes = nodesAll(), nf = n => n.toLocaleString('de-DE');
    const PK = window.QUELLEN && QUELLEN.produktFilter ? QUELLEN.produktFilter(ST.p) : '';
    const sel = (id, l) => `<label class="afo-f"><span>${l}</span><select id="${id}"></select></label>`;
    main.innerHTML = `<div class="wrap page afo-page">
      <header class="page-h afo-h"><p class="eyebrow">AFO-Verzeichnis</p><h1>Anforderungen der gematik</h1>
        <p class="lead">Eine AFO ist eine einzelne, nummerierte Anforderung in einem Dokument der gematik, etwa einer Spezifikation. Hier stehen ${nf(ALLE.length)} AFOs. ${nE === ALLE.length ? 'Jede ist erklärt und lässt sich in einer Simulation ausprobieren.' : `${nf(nE)} davon sind erklärt, die meisten mit einer Simulation zum Ausprobieren.`}</p></header>
      <div class="afo-tools" id="afoTools">
        <div class="afo-r1">
          <div class="fld afo-q">${ic('search')}<label class="sr" for="afoQ">Suchen nach Nummer, Titel, Dokument, Abschnitt oder Thema</label><input id="afoQ" type="search" placeholder="Nummer oder Stichwort" autocomplete="off" spellcheck="false" enterkeyhint="search" value="${esc(ST.q)}"><button class="afo-qx" type="button" id="afoQx" aria-label="Suche leeren"${ST.q ? '' : ' hidden'}>${ic('x')}</button></div>
          <button class="afo-fb" type="button" id="afoFb" aria-expanded="false" aria-controls="afoFp">${ic('list')}<span>Filter</span><span class="afo-fn" id="afoFn"></span></button>
        </div>
        <div class="afo-fp" id="afoFp">
          <div class="afo-fs">${PK}${sel('afoK', 'Baustein')}${sel('afoD', 'Dokument')}${sel('afoC', 'Prüfverfahren')}${sel('afoT', 'Thema')}${sel('afoM', 'Simulation')}</div>
          <div class="afo-ord"><span class="afo-ol" id="afoOl">Ordnen nach</span><div class="seg" role="group" aria-labelledby="afoOl">${[['k', 'Baustein'], ['t', 'Thema'], ['d', 'Abschnitt'], ['n', 'Nummer']].map(([v, t]) => `<button type="button" data-g="${v}" aria-pressed="${ST.g === v}">${t}</button>`).join('')}</div></div>
          <p class="afo-fdone"><button class="btn small" type="button" id="afoDone">Fertig</button></p>
        </div>
        <div class="afo-r2"><p class="afo-count" id="afoN" aria-live="polite"></p><button class="btn small ghost afo-reset" type="button" id="afoReset" hidden>${ic('reset')}<span>Zurücksetzen</span></button></div>
        <nav class="afo-jump" id="afoJ" aria-label="Zu einer Gruppe springen" hidden></nav>
      </div>
      <p class="afo-intro">${ic('info')}<span>Nummer, Titel, Dokument, Abschnitt und Prüfverfahren sind aus den Originalen übernommen. Prüfverfahren stehen in den Steckbriefen der gematik, die für jeden Produkttyp auflisten, welche AFOs gelten und wie sie nachgewiesen werden. Die Erklärungen sind eigene Worte, die Simulationen sind Lernmodelle.</span></p>
      ${window.QUELLEN && QUELLEN.produktUebersicht ? QUELLEN.produktUebersicht() : ''}
      <div class="afo-res" id="afoRes"></div>
    </div>`;
    const $ = s => main.querySelector(s), page = $('.afo-page'), res = $('#afoRes'), tools = $('#afoTools'), jump = $('#afoJ'), q = $('#afoQ'), fb = $('#afoFb');
    let CUR = { groups: [], by: {}, nw: [] };

    /* Gliederung. Reihenfolge in Thema und Abschnitt wie im Dokument, sonst nach Nummer */
    const docOrd = (a, b) => a.di - b.di || a.ai - b.ai || a.oi - b.oi;
    const bucket = (list, f) => { const m = new Map(); list.forEach(r => [].concat(f(r)).forEach(k => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); })); return m; };
    function groupsOf(hit) {
      if (ST.g === 'n') return [{ key: 'n', t: '', list: hit }];
      if (ST.g === 't') { const m = bucket(hit, r => r.thema || '-'); return Object.keys(TI.THEMEN || {}).concat('-').filter(k => m.has(k)).map(k => ({ key: 't:' + k, t: k === '-' ? 'Noch ohne Thema' : TI.THEMEN[k], list: m.get(k).sort(docOrd) })); }
      if (ST.g === 'd') {
        const m = bucket(hit, r => r.doc || 'Ohne Angabe');
        return [...m.keys()].sort((a, b) => (ST.p ? m.get(b).length - m.get(a).length : 0) || natural(a, b)).map(d => {
          const list = m.get(d).sort(docOrd), s = bucket(list, r => r.ai + '\u0001' + r.abs);
          return { key: 'd:' + d, t: d, list, sub: s.size > 1 ? [...s].map(([k, l]) => ({ key: 'a:' + d + ':' + k.split('\u0001')[0], t: secTitle(l[0].abs), doc: d, list: l })) : null, only: s.size === 1 ? list[0].abs : '' };
        });
      }
      if (ST.p) { const m = bucket(hit, r => (r.cats.length ? r.cats : ['Ohne Angabe'])); return [...m.keys()].sort((a, b) => QUELLEN.rang(a) - QUELLEN.rang(b) || natural(a, b)).map(pv => ({ key: 'q:' + pv, t: pv, list: m.get(pv) })); }
      const gs = nodes.filter(k => !ST.k || ST.k === k).map(k => ({ key: k, t: E(k).title, list: hit.filter(r => r.locs.some(l => l.k === k)), k, link: window.TI3D && TI3D.N && TI3D.N[k] ? '#karte:' + k : '', lt: 'In der Landkarte zeigen' }));
      if (!ST.k || ST.k === '-') gs.push({ key: '-', t: 'Nur im Ablauf-Simulator', list: hit.filter(r => !r.locs.length && r.fl.length), k: '-', link: '#simulator', lt: 'Zum Simulator' });
      if (!ST.k || ST.k === '0') gs.push({ key: '0', t: 'Nicht in der Landkarte', list: hit.filter(r => !r.locs.length && !r.fl.length), k: '0', note: 'Diese AFOs stehen in den Steckbriefen, die Landkarte zeigt sie nicht einzeln. Nach Thema oder Abschnitt geordnet findest du dich hier leichter zurecht.' });
      return gs.filter(g => g.list.length);
    }
    const oben = () => [...res.querySelectorAll('.afo-grp[data-key]')].filter(s => !s.parentNode.closest('.afo-grp'));
    function list(nw) {
      const R = ST.p ? QUELLEN.produktZeilen(ST.p, ROWBY) : ALLE, total = R.length;
      const F = {
        k: r => !ST.k || (ST.k === '-' ? !r.locs.length && r.fl.length > 0 : ST.k === '0' ? !r.locs.length && !r.fl.length : r.locs.some(l => l.k === ST.k)),
        d: r => !ST.d || r.doc === ST.d || (r.a && r.a.doc === ST.d),
        c: r => !ST.c || (ST.c === '-' ? !r.cats.length : r.cats.includes(ST.c)),
        h: r => !ST.h || r.thema === ST.h, m: r => !ST.m || (ST.m === '-' ? !r.typ : r.typ === ST.m)
      }, FK = Object.keys(F);
      const base = nw.length ? R.filter(r => { const x = xOf(r); return nw.every(w => x.includes(w)); }) : R;
      // Zahlen in den Auswahllisten: Treffer mit der Suche und den jeweils anderen Filtern
      const N = { k: new Map(), d: new Map(), c: new Map(), h: new Map(), m: new Map() }, inc = (m, v) => m.set(v, (m.get(v) || 0) + 1), vor = [];
      base.forEach(r => {
        const no = FK.filter(k => !F[k](r)); if (!no.length) vor.push(r); if (no.length > 1) return;
        const z = k => !no.length || no[0] === k;
        if (z('k')) { if (r.locs.length) new Set(r.locs.map(l => l.k)).forEach(v => inc(N.k, v)); else inc(N.k, r.fl.length ? '-' : '0'); }
        if (z('d')) inc(N.d, r.doc);
        if (z('c')) { r.cats.forEach(v => inc(N.c, v)); if (!r.cats.length) inc(N.c, '-'); }
        if (z('h') && r.thema) inc(N.h, r.thema);
        if (z('m')) inc(N.m, r.typ || '-');
      });
      const names = {
        k: ['Alle Bausteine', nodes.map(k => [k, E(k).title]).concat([['-', 'Nur im Ablauf-Simulator'], ['0', 'Nicht in der Landkarte']])],
        d: ['Alle Dokumente', [...N.d.keys()].sort(natural).map(d => [d, d])],
        c: ['Alle Prüfverfahren', [...N.c.keys()].filter(c => c !== '-').sort((a, b) => QUELLEN.rang(a) - QUELLEN.rang(b) || natural(a, b)).map(c => [c, c]).concat([['-', 'Ohne Angabe']])],
        h: ['Alle Themen', Object.entries(TI.THEMEN || {})], m: ['Alle Simulationen', Object.entries(TI.SIMTYPEN || {}).concat([['-', 'Ohne Simulation']])]
      };
      [['#afoK', 'k'], ['#afoD', 'd'], ['#afoC', 'c'], ['#afoT', 'h'], ['#afoM', 'm']].forEach(([s, key]) => {
        const cur = ST[key], l = names[key][1].filter(([v]) => N[key].get(v) || v === cur); if (cur && !l.some(x => x[0] === cur)) l.push([cur, cur]);
        $(s).innerHTML = `<option value="">${names[key][0]}</option>` + l.map(([v, t]) => `<option value="${esc(v)}">${esc(t)} (${N[key].get(v) || 0})</option>`).join('');
        $(s).value = cur;
      });
      const hit = ST.ps ? vor.filter(r => (ST.ps === 'v' ? LERN.has(r.id) : ST.ps === 'u' ? !LERN.has(r.id) : r.st === ST.ps)) : vor;
      const active = !!(nw.length || ST.k || ST.d || ST.c || ST.h || ST.m || ST.ps), was = 'AFOs';
      $('#afoN').textContent = active ? `${nf(hit.length)} von ${nf(total)} ${was}` : `${nf(total)} ${was}`;
      $('#afoReset').hidden = !active && !ST.p;
      const nF = ['p', 'k', 'd', 'c', 'h', 'm'].filter(k => ST[k]).length; $('#afoFn').innerHTML = nF ? `${nF}<span class="sr"> aktiv</span>` : '';
      $('.afo-ord [data-g="k"]').textContent = ST.p ? 'Prüfverfahren' : 'Baustein';
      page.classList.toggle('q-pmode', !!ST.p);
      const groups = groupsOf(hit), by = {}; groups.forEach(g => { by[g.key] = g; (g.sub || []).forEach(x => (by[x.key] = x)); });
      CUR = { groups, by, nw };
      // Beim ersten Aufbau: eine Suche zeigt die ersten Treffer sofort, kurze Listen und einzelne Gruppen sind offen, der Rest bleibt zu
      if (!Object.keys(SHOW).length) {
        let left = nw.length || hit.length <= LIM || groups.length === 1 ? LIM : 0;
        const fill = g => { if (left <= 0) return; if (g.sub) { SHOW[g.key] = 1; g.sub.forEach(fill); return; } SHOW[g.key] = Math.min(g.list.length, Math.max(10, left)); left -= SHOW[g.key]; };
        if (groups.length === 1 && groups[0].sub && !nw.length && hit.length > LIM) SHOW[groups[0].key] = 1; else groups.forEach(fill);
      }
      const head = ST.p ? QUELLEN.produktKopf(ST, R, vor) : '';
      res.innerHTML = head + (hit.length ? groups.map(g => groupHTML(g, nw)).join('') : `<div class="afo-empty"><p><b>Keine Anforderung gefunden.</b> Prüfe die Schreibweise oder setze die Filter zurück.</p><button class="btn small sec" type="button" data-reset="1">${ic('reset')} Filter zurücksetzen</button></div>`);
      if (window.AFOLAB) AFOLAB.fuelle(res);
    }
    // Sprungleiste aus den Gruppen der obersten Ebene
    function jumpFill() {
      const secs = oben().filter(s => s.dataset.t);
      jump.hidden = secs.length < 2;
      jump.innerHTML = secs.length < 2 ? '' : secs.map(s => `<button type="button" data-jump="${esc(s.dataset.key)}"><span>${esc(s.dataset.t)}</span><span class="afo-jn">${esc(s.dataset.n || '')}</span></button>`).join('');
      jump.scrollLeft = 0; edge(); onScroll();
    }
    // Sprungleiste: Rand blendet aus, wo es weitergeht; die Gruppe oben im Bild ist hervorgehoben und bleibt in der Leiste sichtbar
    function edge() { const max = jump.scrollWidth - jump.clientWidth; jump.classList.toggle('fade-l', jump.scrollLeft > 2); jump.classList.toggle('fade-r', jump.scrollLeft < max - 2); }
    let spyF = 0;
    function spy() {
      spyF = 0;
      if (!jump.isConnected) { window.removeEventListener('scroll', onScroll); return; }
      if (jump.hidden) return;
      const lim = tools.getBoundingClientRect().bottom + 12;
      let cur = null;
      oben().forEach(s => { if (s.getBoundingClientRect().top <= lim) cur = s.dataset.key; });
      jump.querySelectorAll('[data-jump]').forEach(b => {
        const on = b.dataset.jump === cur;
        if (on === (b.getAttribute('aria-current') === 'true')) return;
        if (!on) { b.removeAttribute('aria-current'); return; }
        b.setAttribute('aria-current', 'true');
        const l = b.offsetLeft - 24, r = b.offsetLeft + b.offsetWidth + 24 - jump.clientWidth;
        if (jump.scrollLeft > l) jump.scrollLeft = Math.max(0, l); else if (jump.scrollLeft < r) jump.scrollLeft = r;
      });
    }
    function onScroll() { if (!spyF) spyF = requestAnimationFrame(spy); }
    window.removeEventListener('scroll', SPY); SPY = onScroll; window.addEventListener('scroll', onScroll, { passive: true });
    jump.addEventListener('scroll', edge, { passive: true });
    // Mausrad über der Leiste blättert waagerecht, bis sie am Ende ist; danach scrollt wieder die Seite
    jump.addEventListener('wheel', e => {
      const max = jump.scrollWidth - jump.clientWidth, d = e.deltaY;
      if (max <= 0 || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(d)) return;
      if ((d < 0 && jump.scrollLeft <= 0) || (d > 0 && jump.scrollLeft >= max - 1)) return;
      e.preventDefault(); jump.scrollLeft += d;
    }, { passive: false });
    function render() {
      clearTimeout(TQ);
      const nw = fold(ST.q.trim()).split(/\s+/).filter(Boolean);
      page.classList.toggle('is-q', nw.length > 0);
      list(nw);
      jumpFill();
      const h = listHash();
      if (location.hash !== h) { try { history.replaceState(history.state, '', h); } catch (_) { /* ohne History bleibt die Adresse */ } }
      ST.last = SHOWH = h;
      const P = ST.p && TI.produkte ? TI.produkte[ST.p] : null;
      setTitle((P ? (P.produkt || ST.p) + ' · ' : '') + (nw.length ? `Suche „${ST.q.trim()}“ · ` : '') + 'AFO-Verzeichnis');
    }
    const findSec = key => [...res.querySelectorAll('.afo-grp[data-key]')].find(s => s.dataset.key === key) || null;
    // eine Gruppe neu zeichnen, nachdem SHOW sich geändert hat
    function redraw(key) {
      const g = CUR.by[key], sec = findSec(key); if (!g || !sec) return null;
      sec.outerHTML = groupHTML(g, CUR.nw, key.startsWith('a:') ? 3 : 2);
      const ns = findSec(key); if (window.AFOLAB && ns) AFOLAB.fuelle(ns);
      return ns;
    }
    function toggle(key, on) {
      const g = CUR.by[key]; if (!g) return null;
      const open = SHOW[key] > 0; if (on == null) on = !open;
      SHOW[key] = on ? Math.min(g.list.length, LIM) : 0;
      // kurze Dokumente zeigen gleich alle Abschnitte offen
      if (on && g.sub && g.list.length <= 30) g.sub.forEach(x => (SHOW[x.key] = x.list.length));
      return redraw(key);
    }
    function more(key) {
      const g = CUR.by[key]; if (!g) return;
      const shown = SHOW[key] || 0; SHOW[key] = Math.min(g.list.length, shown + LIM);
      const ns = redraw(key), a = ns && ns.querySelectorAll('.afo-list > li > a')[shown];
      if (a) a.focus({ preventScroll: true });
    }
    const qx = $('#afoQx');
    const syncUi = () => {
      q.value = ST.q; qx.hidden = !ST.q;
      const el = $('#afoP'); if (el) el.value = ST.p;
      main.querySelectorAll('.afo-ord .seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === ST.g ? 'true' : 'false'));
    };
    const fresh = () => { SHOW = {}; render(); };
    const reset = () => { ST.q = ST.k = ST.d = ST.c = ST.h = ST.m = ST.p = ST.ps = ''; ST.g = defG(ST); syncUi(); fresh(); q.focus({ preventScroll: true }); };
    const setPanel = on => { tools.classList.toggle('is-open', on); fb.setAttribute('aria-expanded', on ? 'true' : 'false'); };

    // Suche: 150 ms entprellt, Enter und der Löschen-Knopf sofort
    q.addEventListener('input', () => { ST.q = q.value; qx.hidden = !q.value; clearTimeout(TQ); TQ = setTimeout(fresh, 150); });
    q.addEventListener('search', () => { ST.q = q.value; qx.hidden = !q.value; fresh(); });
    qx.addEventListener('click', () => { ST.q = q.value = ''; qx.hidden = true; fresh(); q.focus(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ST.q = q.value; fresh(); if (mq('(pointer: coarse)')) q.blur(); } });
    q.addEventListener('focus', () => {
      tools.classList.add('is-typing');
      // kleine Bildschirme: Suchleiste nach oben holen, damit über der Bildschirmtastatur Platz für Treffer bleibt
      if (!mq('(max-width: 999px)')) return;
      const y = tools.getBoundingClientRect().top - topH();
      if (y > 2) window.scrollTo(0, window.scrollY + y);
    });
    q.addEventListener('blur', () => tools.classList.remove('is-typing'));
    [['#afoK', 'k'], ['#afoD', 'd'], ['#afoC', 'c'], ['#afoT', 'h'], ['#afoM', 'm']].forEach(([s, key]) => { const el = $(s); el.addEventListener('change', () => { ST[key] = el.value; fresh(); }); });
    const pSel = $('#afoP'); if (pSel) pSel.addEventListener('change', () => { ST.p = pSel.value; ST.ps = ST.k = ST.d = ST.c = ''; ST.g = defG(ST); syncUi(); fresh(); });
    main.querySelectorAll('.afo-ord .seg button').forEach(b => b.addEventListener('click', () => { ST.g = b.dataset.g; syncUi(); fresh(); }));
    $('#afoReset').addEventListener('click', reset);
    // Filter aufklappen: die Leiste rückt nach oben, damit das Klappfeld ganz zu sehen ist
    const lift = () => { const y = tools.getBoundingClientRect().top - topH(); if (y > 2) window.scrollTo(0, window.scrollY + y); };
    fb.addEventListener('click', () => { const on = !tools.classList.contains('is-open'); setPanel(on); if (on) { lift(); const f = $('#afoFp select'); if (f) f.focus({ preventScroll: true }); } });
    $('#afoDone').addEventListener('click', () => { setPanel(false); fb.focus(); });
    tools.addEventListener('keydown', e => { if (e.key === 'Escape' && tools.classList.contains('is-open')) { setPanel(false); fb.focus(); } });
    jump.addEventListener('click', e => {
      const b = e.target.closest('[data-jump]'); if (!b) return;
      const sec = SHOW[b.dataset.jump] > 0 ? findSec(b.dataset.jump) : toggle(b.dataset.jump, true); if (!sec) return;
      const off = topH() + (getComputedStyle(tools).position === 'sticky' ? tools.offsetHeight : 0) + 8;
      window.scrollTo({ top: Math.max(0, sec.getBoundingClientRect().top + window.scrollY - off), behavior: reduced() ? 'auto' : 'smooth' });
      const h = sec.querySelector('.ag-h'); if (h) h.focus({ preventScroll: true });
    });
    res.addEventListener('click', e => {
      if (e.target.closest('[data-reset]')) { reset(); return; }
      const gb = e.target.closest('[data-grp]');
      if (gb) { const ns = toggle(gb.dataset.grp); const nb = ns && ns.querySelector('.ag-h'); if (nb) nb.focus({ preventScroll: true }); return; }
      const ps = e.target.closest('[data-ps]');   // Stand in der Produktansicht (js/quellen.js)
      if (ps) { ST.ps = ps.dataset.ps; fresh(); const nb = res.querySelector(`[data-ps="${ST.ps}"]`); if (nb) nb.focus({ preventScroll: true }); return; }
      const mb = e.target.closest('[data-more]');
      if (mb) { more(mb.dataset.more); return; }
      const row = e.target.closest('a.afo-row');
      if (row) { ST.y = window.scrollY; ST.yh = listHash(); remember(CUR, row.closest('.afo-grp').dataset.key); }
    });
    render();
    enhance(main);
    // Zurück aus einer Einzelseite: Liste an derselben Stelle zeigen (app.js scrollt erst nach oben)
    if (fromDetail && ST.y && ST.yh === listHash()) { const y = ST.y; requestAnimationFrame(() => window.scrollTo(0, y)); }
  }

  /* ---------- Blättern auf der Einzelseite ----------
     Merkt sich die Liste, aus der man kommt: { h Adresse, p Steckbrief, g [[Titel, [Nummern]], …], i Gruppe }.
     Ohne passende Liste blättert man durch den Abschnitt des Dokuments. */
  let NAV = null;
  function remember(cur, key) {
    const flat = cur.groups.flatMap(g => (g.sub ? g.sub.map(x => ({ key: x.key, t: `${x.doc}, ${x.t}`, list: x.list })) : [{ key: g.key, t: g.only != null && g.only !== '' ? `${g.t}, ${g.only}` : g.t, list: g.list }]));
    NAV = { h: listHash(), p: ST.p, g: flat.map(g => [g.t, g.list.map(r => r.id)]), i: Math.max(0, flat.findIndex(g => g.key === key)) };
    try { sessionStorage.setItem('tiw-afo-nav', JSON.stringify(NAV)); } catch (_) { /* gilt dann bis zum Neuladen */ }
  }
  function navFor(id) {
    if (!NAV) { try { NAV = JSON.parse(sessionStorage.getItem('tiw-afo-nav')); } catch (_) { /* ohne Speicher */ } }
    let N = NAV && Array.isArray(NAV.g) ? NAV : null, gi = -1;
    if (N) gi = N.g[N.i] && N.g[N.i][1].includes(id) ? N.i : N.g.findIndex(g => g[1].includes(id));
    if (gi < 0) {
      const w = TI.wissenInfo(id); if (!w) return null;
      const D = TI.wissenDocs()[w.di]; N = { h: '', p: '', g: D[2].map(a => [`${D[0]}, ${secTitle(a[0])}`, a[1].split(' ').map(x => x.slice(0, x.lastIndexOf(':')))]) }; gi = w.ai;
    } else if (N === NAV) NAV.i = gi;
    const l = N.g[gi][1], k = l.indexOf(id), pg = N.g[gi - 1], ng = N.g[gi + 1];
    return { h: N.h, p: N.p, t: N.g[gi][0], ids: l, k, n: l.length, prev: k > 0 ? [l[k - 1]] : pg ? [pg[1][pg[1].length - 1], pg[0]] : null, next: k < l.length - 1 ? [l[k + 1]] : ng ? [ng[1][0], ng[0]] : null };
  }

  function afoDetail(main, id, enhance) {
    const R = rows(), r = ROWBY.get(id), back = ST.last || '#afo';
    if (!r) {
      const base = id.replace(/-\d{2}$/, ''), digits = (id.match(/\d{3,}/) || [''])[0];
      const near = R.filter(x => x.id.replace(/-\d{2}$/, '') === base || (digits && x.id.includes(digits))).slice(0, 8);
      main.innerHTML = `<div class="wrap page afo-detail afo-404">
        <nav class="afo-crumb" aria-label="Pfad"><a href="${esc(back)}">AFO-Verzeichnis</a><span aria-hidden="true">›</span><span aria-current="page" class="mono">${esc(id)}</span></nav>
        <h1>Diese Anforderung kennen wir nicht</h1>
        <p class="lead">„${esc(id)}“ steht nicht im AFO-Verzeichnis dieser Lernwelt. Vielleicht ist die Nummer anders geschrieben, oder sie hat eine andere Endung wie -01.</p>
        ${near.length ? `<h2 class="afo-h2">Ähnliche Nummern</h2><ul class="afo-list">${near.map(x => `<li><a class="afo-row" href="#afo:${esc(x.id)}"><span class="afo-id">${esc(x.id)}</span><span class="afo-tt">${esc(x.t)}</span><span class="afo-rm">${esc(x.doc)}</span>${ic('chevron', 'afo-rc')}</a></li>`).join('')}</ul>` : ''}
        <form class="afo-find" role="search"><label class="fld">${ic('search')}<span class="sr">Im Verzeichnis suchen</span><input type="search" name="q" value="${esc(id)}" autocomplete="off" spellcheck="false" enterkeyhint="search"></label><button class="btn" type="submit">Im Verzeichnis suchen</button></form>
      </div>`;
      main.querySelector('.afo-find').addEventListener('submit', e => { e.preventDefault(); const v = e.target.q.value.trim(); ST.y = 0; location.hash = v ? '#afo:q=' + encodeURIComponent(v) : '#afo'; });
      enhance(main);
      setTitle(`${id} nicht gefunden · AFO`);
      return;
    }
    const a = r.a, w = TI.wissenInfo(id), has = TI.wissenHat(id), Q = window.QUELLEN;
    const I = index(), locs = I.map[id] || [], steps = I.flow[id] || [], sims = simsFor(id), nav = navFor(id), P = nav && nav.p && TI.produkte[nav.p] ? TI.produkte[nav.p] : null;
    const place = (link, icon, title, small) => `<li><a href="${link}">${ic(icon)}<span><b>${title}</b>${small ? `<small>${small}</small>` : ''}</span>${ic('chevron')}</a></li>`;
    const tOf = x => (ROWBY.get(x) || { t: '' }).t;
    const step = (x, dir) => (x ? `<a class="ad-ib" href="#afo:${esc(x[0])}" aria-label="${dir === 'prev' ? 'Vorherige' : 'Nächste'} AFO: ${esc(x[0])}">${ic(dir === 'prev' ? 'chevron-left' : 'chevron')}</a>` : `<span class="ad-ib is-off" aria-hidden="true">${ic(dir === 'prev' ? 'chevron-left' : 'chevron')}</span>`);
    const pg = (x, dir) => (x ? `<a class="is-${dir}" href="#afo:${esc(x[0])}"><small>${dir === 'prev' ? ic('arrow-left') : ''}${x[1] ? esc((dir === 'prev' ? 'Davor: ' : 'Weiter mit: ') + clip(x[1], 60)) : dir === 'prev' ? 'Vorherige AFO' : 'Nächste AFO'}${dir === 'next' ? ic('arrow-right') : ''}</small><b>${esc(x[0])} ${esc(tOf(x[0]))}</b></a>` : '');
    const src = a && TI.sources[a.src], link = (Q && Q.originalLink && Q.originalLink(id, r.doc, w)) || (src && src.u) || '';
    const type = a && a.type ? TYPE[a.type] || a.type : /^AF_/.test(id) ? 'Anwendungsfall' : /^ML-/.test(id) ? 'Merkmal' : 'Anforderung';
    // Ohne Datensatz: die ältere Kurzerklärung oder ein ehrlicher Hinweis mit dem Zusammenhang
    let alt = '';
    if (!has) {
      const cx = a && !a.what ? contextOf(id, {}) : [], proof = a ? (Array.isArray(a.proof) ? a.proof : a.proof ? [a.proof] : []).filter(Boolean) : [];
      alt = (a && a.what ? `<section class="afo-sec afo-what"><h2>Kurz erklärt</h2><p class="afo-own">Eigene Worte, nicht der Originaltext.</p><p>${esc(a.what)}</p></section>`
        : `<section class="afo-sec afo-what afo-nowhat"><h2>Noch nicht erklärt</h2><p class="afo-miss-w">${ic('info')}<span>Zu dieser Anforderung gibt es noch keine Erklärung in eigenen Worten. Lies sie bitte im Original nach.</span></p></section>`)
        + (cx.length ? `<section class="afo-sec afo-ctx"><h2>Worum es geht (aus dem Zusammenhang)</h2><p class="afo-own">Abgeleitet aus Landkarte und Ablauf-Simulator, nicht aus dem Text der Anforderung.</p><ul class="afo-cx">${cx.join('')}</ul></section>` : '')
        + (proof.length ? `<section class="afo-sec afo-proof"><h2>Woran man es in der Prüfung erkennt</h2><p class="afo-own">Fachliche Einschätzung, keine gematik-Vorgabe.</p><ul>${proof.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '');
    }
    const lab = teil => (has ? `<div class="afolabhost" data-afo="${esc(id)}" data-teil="${teil}"></div>` : '');
    const pv = Q && Q.pruefListe ? Q.pruefListe(id) : '';
    main.innerHTML = `<div class="wrap page afo-detail is-lab">
      <div class="ad-top"><nav class="afo-crumb" aria-label="Pfad"><a href="${esc(P ? '#afo' : back)}">AFO-Verzeichnis</a><span aria-hidden="true">›</span>${P ? `<a href="${esc(nav.h)}">${esc(P.produkt || nav.p)}</a><span aria-hidden="true">›</span>` : ''}<span aria-current="page" class="mono">${esc(id)}</span></nav>
        ${nav ? `<nav class="ad-nav" aria-label="Blättern in: ${esc(nav.t || 'Liste')}">${step(nav.prev, 'prev')}<span class="ad-pos">${nav.k + 1} von ${nav.n}</span>${step(nav.next, 'next')}</nav>` : ''}</div>
      ${Q ? Q.afoHinweis(id) : ''}
      <header>
        <p class="afo-top"><span class="afo-id">${esc(id)}</span>${w && w.verb ? `<span class="ad-verb">${esc(w.verb)}</span>` : ''}<span class="afo-type${type !== 'Anforderung' ? ' x' : ''}">${esc(type)}</span><span class="ad-ok"${LERN.has(id) ? '' : ' hidden'}>${ic('tick')}verstanden</span></p>
        <h1 class="afo-t" tabindex="-1">${esc(r.t)}</h1>
        ${abkLine(r.t)}
        <div class="ad-meta"><span><b>${esc(r.doc)}</b>${w && w.ver ? `, Version ${esc(w.ver)}` : ''}</span>${w && w.abs ? `<span>Abschnitt ${esc(w.abs)}</span>` : ''}${w && w.thema ? `<span>Thema: ${esc(TI.THEMEN[w.thema] || w.thema)}</span>` : ''}${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Im Original nachlesen ${ic('external')}</a>` : ''}</div>
      </header>
      ${lab('text')}${alt}
      ${sims.length ? `<section class="afo-simsec" aria-labelledby="afoSimH"><h2 class="afo-h2" id="afoSimH">Im Prüfstand ausprobieren</h2>
        <p class="afo-simi">Am Prüfstand stellst du selbst Bedingungen ein und siehst, wie ein Produkt nach dieser Anforderung reagiert.</p>
        ${sims.map(sid => `<div class="afosimhost" data-sim="${esc(sid)}" data-afo="${esc(id)}"></div><p class="afo-simf"><a href="#pruefstand:${esc(sid)}/${esc(id)}">${simName(sid) ? `Prüfstand „${esc(simName(sid))}“` : 'Prüfstand'} als eigene Seite öffnen ${ic('chevron')}</a></p>`).join('')}
      </section>` : ''}
      ${lab('sim')}${lab('beleg')}
      <section class="ad-done" aria-label="Fortschritt"><button type="button" class="btn" id="adOk"></button><p id="adOkT" role="status"></p></section>
      ${nav && (nav.prev || nav.next) ? `<nav class="ad-pg" aria-label="Vorherige und nächste AFO">${pg(nav.prev, 'prev')}${pg(nav.next, 'next')}</nav>` : ''}
      ${pv || (a && a.check) ? `<section class="afo-where"><h2 class="afo-h2">Prüfverfahren je Produkt</h2>${pv || `<p class="afo-chk">${esc(a.check)}</p>`}</section>` : ''}
      <section class="afo-where"><h2 class="afo-h2">Fundorte in der Lernwelt</h2>
        ${locs.length ? `<h3>In der Landkarte</h3><ul class="afo-places">${locs.map(l => { const e = E(l.k), p = partOf(e, l.p); return e ? place(href(pathOf(l.k, l.p, id)), 'cube', `${esc(e.title)} › ${esc(p ? p.n : l.p)}`, `Gruppe „${esc(l.g)}“`) : ''; }).join('')}</ul>` : ''}
        ${steps.length ? `<h3>Im Ablauf-Simulator</h3><ul class="afo-places">${steps.map(x => { const st = flowPlace(x); return st ? place(flowHref(x), 'play', `${esc(st.title)}, ${esc(st.where)}`, esc(st.text) + (st.txt ? ' · im Text des Schritts erwähnt' : '')) : ''; }).join('')}</ul>` : ''}
        ${!locs.length && !steps.length ? '<p class="afo-none">Diese AFO kommt weder in der Landkarte noch im Ablauf-Simulator einzeln vor.</p>' : ''}
      </section>
      <p class="afo-backl"><a class="btn small ghost" href="${esc(back)}">${ic('chevron-left')} ${P ? 'Zur Liste' : 'Zum AFO-Verzeichnis'}</a></p>
    </div>`;
    const ob = main.querySelector('#adOk'), ot = main.querySelector('#adOkT');
    const pids = P ? [...new Set(P.afos.map(x => x[0]))] : null;
    const okPaint = () => {
      const on = LERN.has(id);
      ob.className = 'btn' + (on ? ' done' : ''); ob.setAttribute('aria-pressed', String(on)); ob.innerHTML = on ? `${ic('tick')}<span>Verstanden</span>` : '<span>Als verstanden markieren</span>';
      main.querySelector('.ad-ok').hidden = !on;
      ot.textContent = (nav ? `${LERN.count(nav.ids)} von ${nav.n} hier verstanden${nav.t ? ` (${clip(nav.t, 70)})` : ''}` : '') + (pids ? `, ${LERN.count(pids)} von ${pids.length} im Produkt ${P.produkt || nav.p}` : '') + '.';
    };
    ob.addEventListener('click', () => { LERN.toggle(id); okPaint(); });
    okPaint();
    enhance(main);   // bindet Prüfstände und AFO-Labor ein (js/app.js)
    setTitle(`${id} ${r.t} · AFO`);
  }

  return { attach, afoCard, afoPage, checkCats, index, mark: markN, fold, lern: LERN, statusOf, rows };
})();
