/* 3D-Landkarte der TI (three.js r128, lokal unter js/vendor/, wird erst beim ersten Einbetten geladen).
   TI3D.mount(element, {scenario, nodes, full}) · TI3D.svg2d({nodes}) liefert eine statische 2D-Skizze.
   Inhalte: N (Bausteine), EDGES (Verbindungen), SCEN (Abläufe). Zonenfarben bewusst gedämpft. */
window.TI3D = (function () {
  // Zonen: x-Mitte, Breite, Farbe (gedämpft), Name
  const ZONES = [
    { x: -12, w: 5, c: 0x5b8bd0, n: 'Versicherte' },
    { x: -6.5, w: 5, c: 0x4f9f78, n: 'Leistungserbringer' },
    { x: -0.5, w: 5, c: 0xc99a46, n: 'TI-Zugang' },
    { x: 4.5, w: 4.6, c: 0x6d8ea3, n: 'Zentrale Plattform' },
    { x: 12.5, w: 5, c: 0xbf7468, n: 'Fachdienste' }
  ];
  // id: [x, z, Titel, Untertitel, Zone, Form, Modul, Beschreibung]
  const N = {
    vers: [-12, 3, 'Versicherten-App', 'ePA-App, E-Rezept-App', 0, 'phone', 'epa', 'Die ePA-App stellt die Krankenkasse bereit. Sie meldet die Versicherten über die GesundheitsID beim IdP der Kasse an, dort zum Beispiel mit eGK und PIN oder dem Online-Ausweis. Die E-Rezept-App meldet sich am IDP-Dienst mit eGK und PIN oder mit der GesundheitsID an.'],
    egk: [-12, -2.5, 'eGK', 'Gesundheitskarte', 0, 'card', 'karten', 'Die eGK weist die Versicherung nach. Steckt sie in der Praxis, entsteht beim Online-Abgleich der Stammdaten eine Prüfziffer oder über den PoPP-Dienst ein PoPP-Token. Beides belegt den Behandlungskontext.'],
    apo: [-6.5, 5, 'Apotheke', 'AVS', 1, 'house', 'erezept', 'Apothekenverwaltungssystem: ruft E-Rezepte ab, gibt ab und erhält eine signierte Quittung.'],
    praxis: [-6.5, 0.5, 'Praxis', 'Primärsystem (PVS)', 1, 'house', 'ueberblick', 'Praxisverwaltungssystem mit Kartenterminal. Liest und schreibt ePA-Dokumente, erstellt E-Rezepte, versendet KIM-Nachrichten.'],
    hba: [-6.5, -4, 'HBA / SMC-B', 'Ausweise', 1, 'card', 'karten', 'Heilberufsausweis (Person, QES) und Institutionskarte SMC-B.'],
    kon: [-0.5, 2, 'Konnektor', 'VPN, Karten, Fachmodule', 2, 'box', 'zugang', 'Bindet die Praxis per VPN an die TI an, spricht die Karten an und enthält die Fachmodule VSDM, AMTS und NFDM.'],
    tig: [-0.5, -2, 'TI-Gateway', 'Highspeed-Konnektor im RZ', 2, 'rack', 'zugang', 'TI-Zugang über Highspeed-Konnektor und Zugangsmodul im Rechenzentrum eines Anbieters.'],
    bc: [-0.5, -6.5, 'Basis-Consumer', 'KIM und Basisdienste', 2, 'rack', 'zugang', 'Zugang im Rechenzentrum für Organisationen wie Krankenkassen: KIM-Clientmodul und Basisdienste (Signatur, Verschlüsselung, Zertifikatsprüfung) mit Schlüsseln im HSM. Fachmodule gibt es nicht. Für E-Rezepte zu DiGA erreicht die Kasse darüber auch den E-Rezept-Fachdienst.'],
    popp: [4.5, 5, 'PoPP-Dienst', 'Nachweis Patientenkontakt', 3, 'core', 'popp', 'Stellt ein signiertes Token über den Kontakt zwischen versicherter Person und Einrichtung aus. Erreichbar über einen eigenen ZETA-Guard.'],
    vzd: [4.5, 1.5, 'Verzeichnisdienst', 'VZD', 3, 'core', 'kim', 'Telefonbuch der TI: Einträge von Einrichtungen und Personen mit Zertifikaten und KIM-Adressen. Für den TI-Messenger gibt es das FHIR-Directory mit Messenger-Adressen und der Föderationsliste.'],
    fed: [4.5, -2, 'Federation Master', 'Vertrauensanker', 3, 'core', 'gesundheitsid', 'Vertrauensanker der Identitätsföderation: bestätigt, welche Identity Provider und Fachdienste dazugehören.'],
    idp: [4.5, -5.5, 'Sektoraler IdP', 'GesundheitsID der Kasse', 3, 'core', 'gesundheitsid', 'Identity Provider für die GesundheitsID, betrieben von oder für die Krankenkasse.'],
    zeta: [8.8, 0, 'ZETA-Guard', 'Zielbild: vor jedem TI-2.0-Dienst', 4, 'gate', 'zerotrust', 'Prüft jede Anfrage: ein gültiges Access Token, per DPoP an einen Schlüssel des Clients gebunden, und wo verlangt ein PoPP-Token. Nutzer, Gerät und Richtlinie prüft der Guard, bevor er das Token ausstellt. Jeder TI-2.0-Dienst hat einen eigenen Guard, vorgeschrieben schon für VSDM 2.0 und den PoPP-Dienst.'],
    aks: [12.5, 5.5, 'ePA-Aktensystem', 'mit VAU', 4, 'server', 'epa', 'Speichert ePA-Daten verschlüsselt und verarbeitet sie in einer vertrauenswürdigen Ausführungsumgebung. Heute noch ohne ZETA erreichbar.'],
    erp: [12.5, 2.5, 'E-Rezept-Fachdienst', 'mit VAU', 4, 'server', 'erezept', 'Zentraler Dienst für E-Rezepte.'],
    kim: [12.5, -0.5, 'KIM-Fachdienst', 'sichere E-Mail', 4, 'server', 'kim', 'Transportiert Ende-zu-Ende-verschlüsselte Nachrichten, etwa die eAU an die Krankenkasse.'],
    tim: [12.5, -3.5, 'TI-Messenger', 'Matrix', 4, 'server', 'timessenger', 'Föderierter Messenger für Einrichtungen und Versicherte. Für Versicherte stellt ihn die Krankenkasse bereit.'],
    vsdm: [12.5, -6.5, 'VSDM 2.0', 'Fachdienst der Kasse', 4, 'server', 'vsdm2', 'Fachdienst der Krankenkasse oder ihres Dienstleisters für den Online-Abruf der Versichertenstammdaten über ZETA.'],
    kk: [4.5, -9.5, 'Krankenkasse', 'Kostenträger', 3, 'house', 'kk-epa-app', 'Bietet ePA, App, TI-Messenger und GesundheitsID an, betreibt ihren VSDM-2-Fachdienst selbst oder über einen Dienstleister und empfängt KIM-Nachrichten.']
  };
  const EDGES = [['vers', 'idp'], ['vers', 'aks'], ['vers', 'zeta'], ['egk', 'praxis'], ['egk', 'apo'], ['praxis', 'kon'], ['apo', 'kon'], ['hba', 'praxis'], ['praxis', 'tig'], ['kon', 'erp'], ['kon', 'kim'], ['kon', 'vzd'], ['kon', 'aks'], ['tig', 'kim'], ['bc', 'kim'], ['bc', 'kk'], ['praxis', 'zeta'], ['zeta', 'popp'], ['zeta', 'aks'], ['zeta', 'erp'], ['zeta', 'vsdm'], ['fed', 'idp'], ['fed', 'aks'], ['aks', 'idp'], ['kk', 'idp'], ['kk', 'vsdm'], ['erp', 'aks']];
  const SCEN = {
    erp: { n: 'E-Rezept', steps: [
      ['praxis', 'hba', 'Die Ärztin erstellt die Verordnung und signiert sie qualifiziert mit ihrem HBA.'],
      ['praxis', 'kon', 'Das Primärsystem nutzt den Konnektor für die Signatur und die TI-Verbindung.'],
      ['kon', 'erp', 'Das E-Rezept wird in den E-Rezept-Fachdienst eingestellt.'],
      ['erp', 'vers', 'Die Versicherte sieht das Rezept in der E-Rezept-App. Wer keine App nutzt, bekommt in der Praxis einen Ausdruck mit dem Token.'],
      ['egk', 'apo', 'In der Apotheke wird die eGK eingelesen oder der Token gescannt.'],
      ['apo', 'kon', 'Die Apotheke greift über ihren TI-Zugang zu …'],
      ['kon', 'erp', '… ruft das Rezept ab, gibt ab und erhält eine signierte Quittung.'],
      ['erp', 'aks', 'Die Daten fließen in die Medikationsliste der ePA, sofern die versicherte Person nicht widersprochen hat.']] },
    epa: { n: 'ePA-Zugriff in der Praxis', steps: [
      ['egk', 'praxis', 'Die eGK wird in der Praxis eingelesen.'],
      ['praxis', 'popp', 'Für den Nachweis des Behandlungskontexts nutzt das Primärsystem die Prüfziffer aus dem VSDM-Abgleich oder ein PoPP-Token, das es beim PoPP-Dienst holt. Das Aktensystem nimmt beides an.'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt ein signiertes Token aus.'],
      ['praxis', 'kon', 'Die Praxis nutzt ihren TI-Zugang, meist den Konnektor.'],
      ['kon', 'aks', 'Das Primärsystem legt den Nachweis dem Aktensystem vor. Vor dem Aktensystem steht heute noch kein ZETA-Guard.'],
      ['aks', 'praxis', 'Das Aktensystem prüft den Nachweis in der VAU und legt eine befristete Befugnis an, für Praxen standardmäßig 90 Tage. Danach kann das Primärsystem Dokumente abrufen und einstellen.']] },
    kim: { n: 'KIM an die Kasse', steps: [
      ['kon', 'vzd', 'Das KIM-Clientmodul der Praxis sucht mit der KIM-Adresse der Kasse deren Verschlüsselungszertifikat im Verzeichnisdienst.'],
      ['praxis', 'kon', 'Die Nachricht, etwa eine eAU, wird mit der SMC-B signiert und für die Kasse verschlüsselt (S/MIME).'],
      ['kon', 'kim', 'Das Clientmodul übergibt die Nachricht per SMTP an den KIM-Fachdienst.'],
      ['kim', 'bc', 'Die Kasse holt die Nachricht per POP3 über ihren Basis-Consumer ab.'],
      ['bc', 'kk', 'Das KIM-Clientmodul im Basis-Consumer entschlüsselt die Nachricht mit dem Schlüssel der Kasse und prüft die Signatur. Danach geht sie an das System der Kasse.']] },
    login: { n: 'App-Login mit GesundheitsID', steps: [
      ['vers', 'aks', 'Die ePA-App möchte auf die Akte zugreifen. Der Autorisierungsdienst des Aktensystems startet die Anmeldung.'],
      ['fed', 'aks', 'Über den Federation Master weiß das Aktensystem, dass der IdP der Kasse zur Föderation gehört.'],
      ['aks', 'idp', 'Das Aktensystem schickt per mTLS eine Pushed Authorization Request (PAR) an den IdP der Kasse.'],
      ['vers', 'idp', 'Die Versicherte meldet sich im Authenticator-Modul ihres IdP an, etwa mit eGK und PIN, mit der Online-Ausweisfunktion oder mit einem zuvor gebundenen Gerät.'],
      ['idp', 'vers', 'Der IdP gibt einen Autorisierungscode zurück. Die App reicht nur diesen Code weiter.'],
      ['vers', 'aks', 'Die App übergibt den Code an das Aktensystem.'],
      ['aks', 'idp', 'Das Aktensystem löst den Code per mTLS beim IdP ein und erhält ein nur für sich verschlüsseltes ID-Token. Ist das Gerät registriert, beginnt die Sitzung in der VAU und die Akte öffnet sich.']] },
    vsdm: { n: 'VSDM 2.0', steps: [
      ['egk', 'praxis', 'Die eGK wird eingelesen.'],
      ['praxis', 'popp', 'Über ZETA holt das Primärsystem beim PoPP-Dienst ein Token. Die Karte authentisiert sich ohne PIN.'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt das signierte Token aus.'],
      ['praxis', 'zeta', 'Abruf der Stammdaten über den ZETA-Guard des VSDM-2-Fachdienstes, mit Token.'],
      ['zeta', 'vsdm', 'Der Guard prüft Access Token, DPoP-Nachweis und das PoPP-Token aus dem laufenden Quartal. Erst dann leitet er die Anfrage an den Fachdienst der Kasse oder ihres Dienstleisters weiter, der die Daten über die Versichertennummer im Token findet.'],
      ['vsdm', 'praxis', 'Der Fachdienst schickt die Stammdaten, wenn sie sich seit dem letzten Abruf geändert haben, und immer eine Prüfziffer für die Abrechnung. Die Karte wird nicht mehr beschrieben.']] },
    zeta: { n: 'Zero Trust', steps: [
      ['praxis', 'zeta', 'Der ZETA-Client registriert sich beim Guard des Dienstes, mit einem Schlüssel in geschützter Hardware und einer Attestierung, etwa per TPM.'],
      ['zeta', 'vsdm', 'Jede Anfrage wird einzeln geprüft: Access Token, DPoP-Nachweis und, wo verlangt, das PoPP-Token. Die Richtlinie wertet die Policy Engine aus, bevor ein Token ausgestellt wird. Vorgeschrieben ist der Guard schon vor VSDM 2.0 …'],
      ['zeta', 'popp', '… und vor dem PoPP-Dienst.'],
      ['zeta', 'aks', 'Zielbild der TI 2.0: Später sollen auch weitere Dienste wie ePA und E-Rezept hinter einem eigenen Guard stehen.']] }
  };

  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mod = k => (window.TI && TI.byId && TI.byId[N[k][6]]) ? TI.byId[N[k][6]] : null;
  function dark() { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function hasGL() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }

  /* three.js bei Bedarf nachladen (funktioniert auch per file://) */
  let threeP = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threeP) return threeP;
    threeP = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.async = true;
      s.onload = () => (window.THREE ? res(window.THREE) : rej(new Error('three.js fehlt')));
      s.onerror = () => { threeP = null; rej(new Error('three.js konnte nicht geladen werden')); };
      document.head.appendChild(s);
    });
    return threeP;
  }

  /* Statische 2D-Skizze (Startseite, Rückfall ohne WebGL).
     o.nodes: hervorgehobene Bausteine · o.static: ohne Links · o.drill: Bausteine als Knöpfe für die Innenansicht */
  function svg2d(o) {
    o = o || {}; const focus = new Set(o.nodes || []);
    const W = 1000, H = 560, X = x => (x + 15) / 30 * W, Y = z => 96 + (z + 9.5) / 15 * (H - 160);
    const zx = X(N.zeta[0]);
    const P = k => (k === 'zeta' ? null : [X(N[k][0]), Y(N[k][1])]);
    let s = `<svg class="m2" viewBox="0 0 ${W} ${H}" role="${o.drill ? 'group' : 'img'}" aria-label="Skizze der Telematikinfrastruktur mit fünf Zonen: ${ZONES.map(z => z.n).join(', ')}">`;
    ZONES.forEach(z => { s += `<rect class="m2-zone" x="${X(z.x - z.w / 2).toFixed(1)}" y="16" width="${(z.w / 30 * W).toFixed(1)}" height="${H - 28}" rx="16" fill="${hex(z.c)}" fill-opacity=".16"/><text class="m2-zl" x="${X(z.x).toFixed(1)}" y="46" text-anchor="middle">${esc(z.n)}</text>`; });
    const gate = `<line class="m2-gate" x1="${zx}" y1="66" x2="${zx}" y2="${H - 22}"/><text class="m2-gl" x="${zx}" y="${H - 6}" text-anchor="middle">ZETA-Guard</text>`;
    s += o.drill && (!focus.size || focus.has('zeta')) ? `<g class="m2-k m2-zk" data-k="zeta" tabindex="0" role="button" aria-label="ZETA-Guard: Innenansicht öffnen"><title>ZETA-Guard: ${esc(N.zeta[7])}</title><rect class="m2-hit" x="${zx - 14}" y="60" width="28" height="${H - 60}"/>${gate}</g>` : gate;
    EDGES.forEach(([a, b]) => {
      if (focus.size && !(focus.has(a) && focus.has(b))) return;
      let p = P(a), q = P(b); if (!p && !q) return;
      if (!p) p = [zx, q[1]]; if (!q) q = [zx, p[1]];
      s += `<line class="m2-e" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`;
    });
    Object.keys(N).forEach(k => {
      if (k === 'zeta') return;
      const n = N[k], [cx, cy] = P(k), m = mod(k);
      const w = Math.max(112, Math.min(168, 28 + Math.max(n[2].length * 7.1, n[3].length * 5.6))), h = 44, x = cx - w / 2, y = cy - h / 2;
      const dim = focus.size && !focus.has(k);
      const inner = `<title>${esc(n[2])}: ${esc(n[7])}</title><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="11"/><rect class="m2-a" x="${(x + 8).toFixed(1)}" y="${(y + 10).toFixed(1)}" width="3" height="${h - 20}" rx="1.5" fill="${hex(ZONES[n[4]].c)}"/><text x="${(x + 18).toFixed(1)}" y="${(y + 19).toFixed(1)}">${esc(n[2])}</text><text class="m2-s" x="${(x + 18).toFixed(1)}" y="${(y + 33).toFixed(1)}">${esc(n[3])}</text>`;
      if (o.drill && !dim) { s += `<g class="m2-n m2-k" data-k="${k}" tabindex="0" role="button" aria-label="${esc(n[2])}: Innenansicht öffnen">${inner}</g>`; return; }
      const body = `<g class="m2-n"${dim ? ' opacity=".35"' : ''}>${inner}</g>`;
      s += m && !o.static && !o.drill ? `<a href="#m/${m.id}" aria-label="${esc(n[2])}, zum Modul ${esc(m.title)}">${body}</a>` : body;
    });
    return s + '</svg>';
  }

  /* Karte in ein Element einbetten.
     opt: { scenario, nodes, full, path, onNav } · Rückgabe: { go(pfad), destroy() }
     Mit js/ebenen.js: Klick wählt einen Baustein, Doppelklick öffnet die Innenansicht (Pfad 'baustein/teil/AFO'). */
  let MID = 0;
  function mount(host, opt) {
    opt = opt || {};
    const full = !!opt.full, mid = 'm3d' + (++MID);
    const focus = new Set(opt.nodes || []);
    const vis = k => !focus.size || focus.has(k);
    const scenKeys = opt.scenario ? [opt.scenario].filter(k => SCEN[k]) : Object.keys(SCEN);
    const ic = n => (window.ICON ? ICON(n) : '');
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    host.innerHTML = `
      <div class="stagewrap${full ? ' full' : ' mini3d'}">
        <div class="eb-bar"></div>
        <div class="st-body"><div class="st-3d">
          <canvas aria-label="3D-Landkarte der Telematikinfrastruktur. Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen. Die Bausteine sind über ihre Beschriftungen auch per Tabulator erreichbar."></canvas>
          <div class="labels"></div>
          <div class="loading">3D-Ansicht wird geladen …</div>
          <div class="caption" hidden><b class="ct"></b><div class="cx"></div>
            <div class="ctl"><button class="btn small ghost cprev" type="button">${ic('chevron-left')} Zurück</button><button class="btn small cnext" type="button">Weiter ${ic('chevron')}</button><button class="btn small ghost cplay" type="button">Automatisch</button><small class="cstep"></small></div></div>
          <span class="sr" id="${mid}-h">Leertaste zeigt Details, Eingabetaste öffnet die Innenansicht.</span>
        </div></div>
      </div>
      <div class="scen" role="group" aria-label="Abläufe">${scenKeys.map(k => `<button type="button" data-k="${k}" aria-pressed="false">${ic('play')} ${SCEN[k].n}</button>`).join('')}<button type="button" data-k="" aria-pressed="false">Alles zeigen</button></div>
      <div class="legend">${ZONES.map(z => `<span class="lg-z"><i style="background:${hex(z.c)}"></i>${z.n}</span>`).join('')}<span class="lg-tip">${fine ? 'Klick wählt einen Baustein, Doppelklick öffnet seine Innenansicht bis zu den AFOs.' : 'Tippen wählt einen Baustein, „Innenansicht öffnen“ zeigt seine Teile und AFOs.'}</span></div>
      ${full ? `<nav class="ez" aria-label="Alle Bausteine nach Zonen"><p class="ez-t"><b>Alle Bausteine</b> Ein Tipp öffnet die Innenansicht.</p>${ZONES.map((z, zi) => { const ks = Object.keys(N).filter(k => N[k][4] === zi && vis(k)); return ks.length ? `<div class="ez-z"><span class="ez-h"><i style="background:${hex(z.c)}"></i>${esc(z.n)}</span><div class="ez-c">${ks.map(k => `<button type="button" data-k="${k}">${esc(N[k][2])}</button>`).join('')}</div></div>` : ''; }).join('')}</nav>` : ''}
      <div class="nodeinfo"></div>`;
    const wrap = host.querySelector('.stagewrap'), body = wrap.querySelector('.st-body'), st3 = wrap.querySelector('.st-3d'), info = host.querySelector('.nodeinfo');
    let alive = true, inst = null;
    const gl = hasGL();
    // Ebenen-Ansicht (js/ebenen.js) einhängen; ohne sie bleibt die einfache Detailanzeige unter der Karte
    const ctl = window.EBENEN && EBENEN.attach ? EBENEN.attach({ host, wrap, body, st3, bar: wrap.querySelector('.eb-bar'), opt, full, gl, scenKeys }) : null;
    const showInfo = k => {
      const n = N[k]; if (!n) return; const m = mod(k);
      info.innerHTML = `<div class="panel"><h3>${esc(n[2])}</h3><p class="src">${esc(n[3])} · Zone: ${esc(ZONES[n[4]].n)}</p><p>${esc(n[7])}</p>${m ? `<a class="btn small sec" href="#m/${m.id}">Zum Modul „${esc(m.title)}“ ${ic('chevron')}</a>` : ''}</div>`;
      if (inst) inst.hl(k);
    };
    const pick = (k, ev) => (ctl ? ctl.pick(k, ev) : k && showInfo(k));
    const open = (k, ev) => (ctl ? ctl.open(k, ev) : showInfo(k));
    host.querySelectorAll('.ez button').forEach(b => (b.onclick = () => open(b.dataset.k)));

    function fallback(reason) {
      wrap.classList.add('nogl-on');
      st3.innerHTML = `<div class="nogl"><p><b>3D-Ansicht nicht verfügbar</b> (${esc(reason)}). Stattdessen zeigt die Skizze die Bausteine${ctl ? '. Ein Klick auf einen Baustein öffnet seine Innenansicht' : ''}. Die Abläufe erscheinen als Liste.</p>${svg2d({ nodes: [...focus], drill: !!ctl })}</div>`;
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => {
        host.querySelectorAll('.scen button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        const s = SCEN[b.dataset.k]; if (!s) { info.innerHTML = ''; return; }
        info.innerHTML = `<div class="panel"><h3>${esc(s.n)}</h3><ol class="steps">${s.steps.map(st => `<li><b>${esc(N[st[0]][2])} → ${esc(N[st[1]][2])}:</b> ${esc(st[2])}</li>`).join('')}</ol></div>`;
      });
      if (!ctl) return;
      const g = k => st3.querySelector(`.m2-k[data-k="${k}"]`);
      st3.querySelectorAll('.m2-k').forEach(el => {
        el.addEventListener('click', () => ctl.open(el.dataset.k));
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ctl.open(el.dataset.k, { kbd: true }); } });
      });
      ctl.set3D({
        flow: true,
        select: k => st3.querySelectorAll('.m2-k').forEach(el => el.classList.toggle('sel', el.dataset.k === k)),
        label: g,
        screen: k => { const el = g(k); if (!el) return null; const r = el.getBoundingClientRect(), b = st3.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; },
        scen: k => { const b = host.querySelector(`.scen button[data-k="${k}"]`); if (b) b.click(); }
      });
    }
    const handle = { go(p) { if (ctl) ctl.go(p); }, destroy() { alive = false; if (ctl) ctl.destroy(); if (inst) inst.destroy(); } };
    if (!gl) { fallback('WebGL fehlt in diesem Browser'); return handle; }
    loadThree().then(() => { if (alive) { try { inst = init(); } catch (e) { console.error(e); fallback('Fehler beim Aufbau der Szene'); } } })
      .catch(() => { if (alive) fallback('three.js konnte nicht geladen werden'); });

    function init() {
      const cv = st3.querySelector('canvas'), lab = st3.querySelector('.labels'), cap = st3.querySelector('.caption');
      const ld = st3.querySelector('.loading'); if (ld) ld.remove();
      const D = dark();
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(40, 1, .1, 200);
      const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
      ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      scene.add(new THREE.HemisphereLight(0xffffff, D ? 0x1c1c1e : 0xd8d8de, D ? .8 : 1.05));
      const dl = new THREE.DirectionalLight(0xffffff, D ? .55 : .5); dl.position.set(-8, 18, 12); scene.add(dl);
      const labels = [], picks = [];
      ZONES.forEach(z => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, 21), new THREE.MeshBasicMaterial({ color: z.c, transparent: true, opacity: D ? .2 : .13, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(z.x, .01, -1.5); scene.add(m);
        const d = document.createElement('div'); d.className = 'zl'; d.textContent = z.n; lab.appendChild(d);
        labels.push({ d, v: new THREE.Vector3(z.x, 0, 9.3), zone: true });
      });
      const bodyC = D ? 0x3a3a3c : 0xffffff, dark2 = D ? 0x5a5a5e : 0x5a5a5e;
      const edgeLine = new THREE.LineBasicMaterial({ color: D ? 0x7c7c80 : 0xb0b0b8, transparent: true, opacity: .9 });
      const mat = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05 }, extra || {}));
      const isFocus = k => !focus.size || focus.has(k);
      let gateMat = null;
      Object.entries(N).forEach(([k, n]) => {
        const col = ZONES[n[4]].c, grp = new THREE.Group(); let m;
        switch (n[5]) {
          case 'phone': m = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.3, .12), mat(dark2)); m.position.y = .9; m.rotation.x = -.25; grp.add(m);
            { const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.15), new THREE.MeshBasicMaterial({ color: col })); scr.position.set(0, .9, .07); scr.rotation.x = -.25; grp.add(scr); } break;
          case 'card': m = new THREE.Mesh(new THREE.BoxGeometry(1.2, .05, .76), mat(col)); m.position.y = .45; m.rotation.z = .15; grp.add(m);
            { const chip = new THREE.Mesh(new THREE.BoxGeometry(.22, .06, .18), mat(0xc2a456)); chip.position.set(-.3, .48, 0); grp.add(chip); } break;
          case 'house': m = new THREE.Mesh(new THREE.BoxGeometry(1.3, .9, 1.1), mat(bodyC)); m.position.y = .45; grp.add(m);
            { const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, .6, 4), mat(col)); roof.position.y = 1.2; roof.rotation.y = Math.PI / 4; grp.add(roof); } break;
          case 'box': m = new THREE.Mesh(new THREE.BoxGeometry(1.4, .45, .9), mat(bodyC)); m.position.y = .25; grp.add(m);
            { const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, .08, .92), mat(col)); top.position.y = .5; grp.add(top); } break;
          case 'rack': m = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.5, .8), mat(dark2)); m.position.y = .75; grp.add(m);
            for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.82, .06, .82), new THREE.MeshBasicMaterial({ color: col })); st.position.y = .3 + i * .32; grp.add(st); } break;
          case 'core': m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .5, 40), mat(bodyC)); m.position.y = .25; grp.add(m);
            { const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .08, 40), mat(col)); cap2.position.y = .52; grp.add(cap2); } break;
          case 'gate': gateMat = new THREE.MeshStandardMaterial({ color: D ? 0x0a84ff : 0x0071e3, transparent: true, opacity: D ? .18 : .1, roughness: .3, depthWrite: false });
            m = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.2, 18), gateMat); m.position.set(0, 1.1, -1.5); grp.add(m); break;
          default: m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1), mat(bodyC)); m.position.y = .55; grp.add(m);
            for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.42, .05, 1.02), new THREE.MeshBasicMaterial({ color: col })); st.position.y = .3 + i * .3; grp.add(st); }
        }
        if (n[5] !== 'gate') grp.children.slice().forEach(o => { // feine Kanten wie bei einem Architekturmodell
          if (!o.isMesh || o.geometry.type === 'PlaneGeometry') return;
          const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), edgeLine); e.position.copy(o.position); e.rotation.copy(o.rotation); grp.add(e);
        });
        grp.position.set(n[0], 0, n[5] === 'gate' ? 0 : n[1]);
        if (!isFocus(k)) grp.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .2; } });
        else grp.traverse(o => { if (o.isMesh) { o.userData.k = k; picks.push(o); } }); // Körper für Klick und Doppelklick
        scene.add(grp);
        const d = document.createElement('div'); d.className = 'nl' + (isFocus(k) ? '' : ' dim'); d.innerHTML = `${esc(n[2])}<small>${esc(n[3])}</small>`; d.dataset.k = k;
        if (isFocus(k)) { d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${n[2]}, ${n[3]}`); d.setAttribute('aria-describedby', mid + '-h'); }
        lab.appendChild(d);
        labels.push({ k, d, v: new THREE.Vector3(n[0], n[5] === 'gate' ? 2.7 : n[5] === 'rack' || n[5] === 'house' ? 1.9 : 1.4, n[5] === 'gate' ? 8.6 : n[1]) });
      });
      const P = k => { const n = N[k]; return new THREE.Vector3(n[0], .12, k === 'zeta' ? 0 : n[1]); };
      const edgeMat = new THREE.LineBasicMaterial({ color: D ? 0x5a5a5e : 0xc7c7cc, transparent: true, opacity: .85 });
      EDGES.forEach(([a, b]) => { if (focus.size && !(focus.has(a) && focus.has(b))) return; scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), edgeMat)); });

      // Markierung der Auswahl (kräftig) und unter dem Mauszeiger (zart): Ring am Boden, beim ZETA-Guard die Wand
      const accent = D ? 0x0a84ff : 0x0071e3, ringGeo = new THREE.RingGeometry(1.02, 1.2, 56);
      const mkRing = op => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = .03; m.visible = false; scene.add(m); return m; };
      const selRing = mkRing(.95), hovRing = mkRing(.4);
      const ringAt = (m, k) => { m.visible = !!k && k !== 'zeta'; if (m.visible) m.position.set(N[k][0], .03, N[k][1]); };
      let selK = null, hovK = null;
      const gateHL = () => { if (gateMat) gateMat.opacity = (D ? .18 : .1) * (selK === 'zeta' ? 2.6 : hovK === 'zeta' ? 1.8 : 1); };

      // Kamera und Steuerung
      let th = -.3, ph = .8, rad = full ? 30 : 35; const tgt = new THREE.Vector3(.5, 0, 1.5);
      if (focus.size) { // Ausschnitt: Kamera auf die beteiligten Bausteine richten
        const ks = [...focus].filter(k => N[k]); if (ks.length) {
          const xs = ks.map(k => N[k][0]), zs = ks.map(k => (k === 'zeta' ? 0 : N[k][1]));
          tgt.set((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2 + 1.5);
          rad = Math.min(35, Math.max(20, (Math.max(...xs) - Math.min(...xs)) * 1.15 + 10));
        }
      }
      const narrow = wrap.clientWidth < 600;
      if (narrow) { th = 0; ph = .42; wrap.classList.add('narrow'); } // Handy: frontal und fast von oben, damit sich wenig überdeckt
      let fit = 1; // schmale Bildschirme: Kamera weiter weg, damit die Breite passt
      const home = { th, ph, rad, tgt: tgt.clone() };
      let saved = null, camA = null;
      const place = () => { const r = rad * fit; cam.position.set(tgt.x + r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph), tgt.z + r * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); };
      const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      // Kamerafahrt; ms = 0 setzt sofort
      function camTo(to, ms) {
        if (camA) { const d = camA.done; camA = null; d(); }
        return new Promise(res => {
          if (!ms || reduce) { th = to.th; ph = to.ph; rad = to.rad; tgt.copy(to.tgt); res(); kick(); return; }
          camA = { t0: performance.now(), ms, from: { th, ph, rad, tgt: tgt.clone() }, to, done: res };
          kick();
        });
      }
      const nodeView = k => ({ th, ph: Math.min(ph, .74), rad: Math.min(rad, 13), tgt: new THREE.Vector3(N[k][0], 0, k === 'zeta' ? 0 : N[k][1]) });

      // Zeiger: Ziehen dreht, zwei Finger zoomen, unter 6 px Bewegung zählt als Klick
      const ptr = new Map(); let pinch = 0, gest = null, lastTap = null, hoverAt = null, over = false;
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
      const v2 = new THREE.Vector3();
      function pickAt(cx, cy, tol) {
        const r = cv.getBoundingClientRect(); if (!r.width) return null;
        ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, cam);
        const hits = ray.intersectObjects(picks, false);
        if (hits.length) {
          const solid = hits.find(h => h.object.userData.k !== 'zeta'); // ZETA-Guard ist eine durchsichtige Wand: Körper dahinter haben Vorrang
          return (solid || hits[0]).object.userData.k;
        }
        if (!tol) return null;
        let best = null, bd = tol; // Finger: nächster Baustein im Umkreis
        Object.keys(N).forEach(k => {
          if (k === 'zeta' || !isFocus(k)) return;
          v2.set(N[k][0], .5, N[k][1]).project(cam);
          const d = Math.hypot(r.left + (v2.x + 1) / 2 * r.width - cx, r.top + (1 - v2.y) / 2 * r.height - cy);
          if (d < bd) { bd = d; best = k; }
        });
        return best;
      }
      function setHover(k) {
        if (k === hovK) return; hovK = k;
        cv.style.cursor = k ? 'pointer' : '';
        labels.forEach(l => l.k && l.d.classList.toggle('hov', l.k === k));
        ringAt(hovRing, k && k !== selK ? k : null); gateHL();
      }
      function tap(e) {
        const k = pickAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 30), now = performance.now();
        const dbl = !!k && !!lastTap && lastTap.k === k && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24;
        lastTap = dbl ? null : { k, t: now, x: e.clientX, y: e.clientY };
        const r = st3.getBoundingClientRect();
        if (dbl) open(k); else pick(k, { x: e.clientX - r.left, y: e.clientY - r.top });
      }
      cv.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (ptr.size === 1) gest = { x: e.clientX, y: e.clientY, moved: 0, multi: false }; else if (gest) gest.multi = true;
      });
      cv.addEventListener('pointermove', e => {
        if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse') hoverAt = [e.clientX, e.clientY]; return; }
        const [px, py] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (gest && ptr.size === 1) { gest.moved = Math.max(gest.moved, Math.hypot(e.clientX - gest.x, e.clientY - gest.y)); if (gest.moved < 6) return; }
        if (camA) return;
        if (ptr.size === 1) { th -= (e.clientX - px) * .006; ph = Math.min(1.35, Math.max(.25, ph - (e.clientY - py) * .005)); }
        else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) rad = Math.min(50, Math.max(12, rad * pinch / dd)); pinch = dd; }
      });
      const up = e => {
        if (!ptr.has(e.pointerId)) return;
        ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0;
        if (e.type === 'pointerup' && gest && !gest.multi && gest.moved < 6 && !ptr.size) tap(e);
        if (!ptr.size) gest = null;
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('pointerleave', () => { hoverAt = null; if (!ptr.size) setHover(null); });
      st3.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; });
      st3.addEventListener('pointerleave', () => { over = false; });
      cv.addEventListener('wheel', e => { e.preventDefault(); if (!camA) rad = Math.min(50, Math.max(12, rad * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });
      // Beschriftungen: Klick wählt, Doppelklick öffnet; Leertaste wählt, Eingabetaste öffnet
      lab.addEventListener('click', e => { const d = e.target.closest('.nl'); if (!d || !d.dataset.k || d.classList.contains('dim')) return; const r = st3.getBoundingClientRect(); pick(d.dataset.k, { x: e.clientX - r.left, y: e.clientY - r.top }); });
      lab.addEventListener('dblclick', e => { const d = e.target.closest('.nl'); if (!d || !d.dataset.k || d.classList.contains('dim')) return; e.preventDefault(); open(d.dataset.k); });
      lab.addEventListener('keydown', e => {
        const d = e.target.closest('.nl'); if (!d || !d.dataset.k) return;
        if (e.key === 'Enter') { e.preventDefault(); open(d.dataset.k, { kbd: true }); }
        else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); pick(d.dataset.k, { kbd: true }); }
      });

      // Abläufe mit Datenpaketen
      let auto = false, stepI = 0, cur = null, packets = [], autoT = 0;
      const pc = D ? 0x0a84ff : 0x0071e3;
      const pkMat = new THREE.MeshStandardMaterial({ color: pc, emissive: pc, emissiveIntensity: .7, roughness: .3 });
      const pkGeo = new THREE.SphereGeometry(.26, 20, 14);
      const hl = (...ks) => labels.forEach(l => l.d.classList.toggle('hl', ks.includes(l.k)));
      function fire(a, b) { const m = new THREE.Mesh(pkGeo, pkMat); scene.add(m); packets.push({ m, a: P(a), b: P(b), t: 0 }); hl(a, b); }
      const playBtn = cap.querySelector('.cplay');
      function showStep() {
        const s = SCEN[cur], st = s.steps[stepI];
        cap.hidden = false; cap.querySelector('.ct').textContent = `${s.n} · ${N[st[0]][2]} → ${N[st[1]][2]}`;
        cap.querySelector('.cx').textContent = st[2]; cap.querySelector('.cstep').textContent = `Schritt ${stepI + 1} von ${s.steps.length}`;
        fire(st[0], st[1]);
      }
      function startScen(k) {
        host.querySelectorAll('.scen button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k && k ? 'true' : 'false'));
        if (!k || !SCEN[k]) { cur = null; cap.hidden = true; hl(); auto = false; return; }
        if (ctl) ctl.pick(null); // Auswahlkarte schließen, damit die Erklärung zum Ablauf frei bleibt
        cur = k; stepI = 0; auto = true; autoT = 0; playBtn.textContent = 'Pause'; showStep(); kick();
      }
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => startScen(b.dataset.k));
      const manual = () => { auto = false; playBtn.textContent = 'Automatisch'; };
      cap.querySelector('.cnext').onclick = () => { if (!cur) return; manual(); stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); };
      cap.querySelector('.cprev').onclick = () => { if (!cur) return; manual(); stepI = (stepI - 1 + SCEN[cur].steps.length) % SCEN[cur].steps.length; showStep(); };
      playBtn.onclick = () => { auto = !auto; playBtn.textContent = auto ? 'Pause' : 'Automatisch'; autoT = 0; };

      const v = new THREE.Vector3();
      let paused = false, needSize = false, looping = false, running = true, visible = true, last = performance.now();
      function size() {
        if (paused) { needSize = true; return; }
        const w = st3.clientWidth, h = st3.clientHeight; if (!w || !h) return;
        ren.setSize(w, h, false); cam.aspect = w / h; fit = Math.min(2.8, Math.max(1, 1.6 / cam.aspect));
        if (narrow) cam.setViewOffset(w, h, 0, Math.round(h * .12), w, h); // Handy: Szene nach oben, unten bleibt Platz für die Auswahlkarte
        cam.updateProjectionMatrix();
      }
      const ro = new ResizeObserver(size); ro.observe(st3); size();
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(wrap);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function kick() { if (running && !paused && !looping) { looping = true; last = performance.now(); requestAnimationFrame(loop); } }
      function loop(now) {
        if (!running || paused) { looping = false; return; } // Innenansicht offen: Rendering pausiert
        requestAnimationFrame(loop);
        if (!visible) { last = now; return; }
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!ptr.size && !cur && !reduce && !camA && !selK && !over && !narrow) th += dt * .03; // langsame Drehung, solange niemand zeigt oder wählt
        if (camA) {
          const t = Math.min(1, (now - camA.t0) / camA.ms), e = ease(t), a = camA.from, b = camA.to;
          th = a.th + (b.th - a.th) * e; ph = a.ph + (b.ph - a.ph) * e; rad = a.rad + (b.rad - a.rad) * e; tgt.lerpVectors(a.tgt, b.tgt, e);
          if (t >= 1) { const d = camA.done; camA = null; d(); }
        }
        place();
        packets = packets.filter(p => {
          p.t += dt / (reduce ? .3 : 1.3); const t = Math.min(1, p.t);
          p.m.position.lerpVectors(p.a, p.b, t); p.m.position.y = .4 + Math.sin(t * Math.PI) * 2;
          if (t >= 1) { scene.remove(p.m); return false; } return true;
        });
        if (cur && auto) { autoT += dt; if (autoT > 3.4) { autoT = 0; stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); } }
        ren.render(scene, cam);
        if (hoverAt && !ptr.size && !camA) { const [x, y] = hoverAt; hoverAt = null; setHover(pickAt(x, y)); }
        const w = st3.clientWidth, h = st3.clientHeight;
        labels.forEach(l => {
          v.copy(l.v).project(cam); l.hide = v.z > 1; l.z = v.z; l.x = (v.x + 1) / 2 * w; l.y = (1 - v.y) / 2 * h;
          l.d.style.display = l.hide ? 'none' : '';
          if (!l.zone && !l.hide) { if (!l.w) { l.w = l.d.offsetWidth; l.h = l.d.offsetHeight; } l.x = Math.min(w - l.w / 2 - 4, Math.max(l.w / 2 + 4, l.x)); } // nicht über den Rand
          l.d.style.left = l.x + 'px'; l.d.style.top = l.y + 'px';
        });
        if (narrow) declutter();
      }
      // Schmal: Beschriftungen, die eine wichtigere überdecken würden, ausblenden (Auswahl, Fokus und Ablauf zuerst, dann die vorderen)
      const rank = l => (l.d === document.activeElement ? 5 : l.k === selK ? 4 : l.k === hovK ? 3 : l.d.classList.contains('hl') ? 2 : 0);
      function declutter() {
        const box = [];
        labels.filter(l => l.k && !l.hide && isFocus(l.k)).sort((a, b) => rank(b) - rank(a) || a.z - b.z).forEach(l => {
          const r = [l.x - l.w / 2, l.y - l.h, l.x + l.w / 2, l.y];
          const hit = box.some(q => r[0] < q[2] - 3 && r[2] > q[0] + 3 && r[1] < q[3] - 2 && r[3] > q[1] + 2);
          l.d.classList.toggle('cl', hit);
          if (!hit) box.push(r);
        });
      }
      // Schnittstelle für die Ebenen-Ansicht
      const api = {
        select(k) { selK = k || null; labels.forEach(l => l.k && l.d.classList.toggle('sel', l.k === selK)); ringAt(selRing, selK); if (hovK === selK) ringAt(hovRing, null); gateHL(); },
        fly(k, ms) { if (!saved) saved = { th, ph, rad, tgt: tgt.clone() }; return camTo(nodeView(k), ms); },
        snap(k) { camTo(nodeView(k), 0); },
        home(ms) { const to = saved || home; saved = null; return camTo({ th: to.th, ph: to.ph, rad: to.rad, tgt: to.tgt.clone() }, ms); },
        screen(k) { place(); cam.updateMatrixWorld(); v.set(N[k][0], .6, k === 'zeta' ? 0 : N[k][1]).project(cam); return { x: (v.x + 1) / 2 * st3.clientWidth, y: (1 - v.y) / 2 * st3.clientHeight }; },
        label: k => { const l = labels.find(x => x.k === k); return l ? l.d : null; },
        pause() { paused = true; },
        resume() { if (!paused) return; paused = false; if (needSize) { needSize = false; size(); } kick(); },
        scen: k => startScen(k)
      };
      if (ctl) ctl.set3D(api);
      kick();
      return {
        hl: k => hl(k),
        destroy() {
          running = false; ro.disconnect(); io.disconnect();
          scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => mm.dispose()); });
          pkGeo.dispose(); pkMat.dispose(); ren.dispose();
        }
      };
    }
    return handle;
  }
  return { mount, svg2d, N, SCEN, ZONES, EDGES };
})();
