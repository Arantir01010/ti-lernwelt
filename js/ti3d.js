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
    vers: [-12, 3, 'Versicherten-App', 'ePA-App, E-Rezept-App', 0, 'phone', 'epa', 'Die ePA-App (Frontend des Versicherten) bietet die Krankenkasse an. Anmeldung mit der GesundheitsID oder mit eGK und PIN.'],
    egk: [-12, -2.5, 'eGK', 'Gesundheitskarte', 0, 'card', 'karten', 'Die eGK weist die Versicherung nach. Beim Einlesen entsteht der Nachweis des Behandlungskontexts: Prüfziffer oder PoPP-Token.'],
    apo: [-6.5, 5, 'Apotheke', 'AVS', 1, 'house', 'erezept', 'Apothekenverwaltungssystem: ruft E-Rezepte ab, gibt ab und erhält eine signierte Quittung.'],
    praxis: [-6.5, 0.5, 'Praxis', 'Primärsystem (PVS)', 1, 'house', 'ueberblick', 'Praxisverwaltungssystem mit Kartenterminal. Liest und schreibt ePA-Dokumente, erstellt E-Rezepte, versendet KIM-Nachrichten.'],
    hba: [-6.5, -4, 'HBA / SMC-B', 'Ausweise', 1, 'card', 'karten', 'Heilberufsausweis (Person, QES) und Institutionskarte SMC-B.'],
    kon: [-0.5, 2, 'Konnektor', 'VPN, Karten, Fachmodule', 2, 'box', 'zugang', 'Bindet die Praxis per VPN an die TI an, spricht die Karten an und enthält die Fachmodule VSDM, AMTS und NFDM.'],
    tig: [-0.5, -2, 'TI-Gateway', 'Highspeed-Konnektor im RZ', 2, 'rack', 'zugang', 'TI-Zugang über Highspeed-Konnektor und Zugangsmodul im Rechenzentrum eines Anbieters.'],
    bc: [-0.5, -6.5, 'Basis-Consumer', 'ohne Fachanwendungen', 2, 'rack', 'zugang', 'Anbindung für Organisationen ohne Zugriff auf Fachanwendungen, etwa Krankenkassen, zum Beispiel für KIM.'],
    popp: [4.5, 5, 'PoPP-Dienst', 'Nachweis Patientenkontakt', 3, 'core', 'popp', 'Stellt ein signiertes Token über den Kontakt zwischen versicherter Person und Einrichtung aus. Erreichbar über einen eigenen ZETA-Guard.'],
    vzd: [4.5, 1.5, 'Verzeichnisdienst', 'VZD', 3, 'core', 'kim', 'Telefonbuch der TI: Adressen und Zertifikate für KIM und TI-Messenger.'],
    fed: [4.5, -2, 'Federation Master', 'Vertrauensanker', 3, 'core', 'gesundheitsid', 'Vertrauensanker der Identitätsföderation: bestätigt, welche Identity Provider und Fachdienste dazugehören.'],
    idp: [4.5, -5.5, 'Sektoraler IdP', 'GesundheitsID der Kasse', 3, 'core', 'gesundheitsid', 'Identity Provider für die GesundheitsID, betrieben von oder für die Krankenkasse.'],
    zeta: [8.8, 0, 'ZETA-Guard', 'Zielbild: vor jedem TI-2.0-Dienst', 4, 'gate', 'zerotrust', 'Prüft jede Anfrage: Identität, Gerät, Token und Richtlinie. Jeder Dienst bekommt einen eigenen Guard. Zuerst vor VSDM 2.0 und dem PoPP-Dienst.'],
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
      ['erp', 'vers', 'Die Versicherte sieht das Rezept in der App oder erhält einen Ausdruck mit Token.'],
      ['egk', 'apo', 'In der Apotheke wird die eGK eingelesen oder der Token gescannt.'],
      ['apo', 'kon', 'Die Apotheke greift über ihren TI-Zugang zu …'],
      ['kon', 'erp', '… ruft das Rezept ab, gibt ab und erhält eine signierte Quittung.'],
      ['erp', 'aks', 'Die Daten fließen in die Medikationsliste der ePA, sofern die versicherte Person nicht widersprochen hat.']] },
    epa: { n: 'ePA-Zugriff in der Praxis', steps: [
      ['egk', 'praxis', 'Die eGK wird in der Praxis eingelesen.'],
      ['praxis', 'popp', 'Für den Nachweis des Behandlungskontexts holt das Primärsystem ein PoPP-Token. Laut PoPP-Konzept sollen ePA und E-Rezept daneben weiter die Prüfziffer aus dem VSDM-Abgleich annehmen.'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt ein signiertes Token aus.'],
      ['praxis', 'kon', 'Die Praxis nutzt ihren TI-Zugang, meist den Konnektor.'],
      ['kon', 'aks', 'Das Primärsystem legt den Nachweis dem Aktensystem vor. Vor dem Aktensystem steht heute noch kein ZETA-Guard.'],
      ['aks', 'praxis', 'Das Aktensystem prüft in der VAU, erteilt eine befristete Befugnis und liefert die Dokumente.']] },
    kim: { n: 'KIM an die Kasse', steps: [
      ['kon', 'vzd', 'Das KIM-Clientmodul der Praxis holt Adresse und Verschlüsselungszertifikat der Kasse aus dem Verzeichnisdienst.'],
      ['praxis', 'kon', 'Die Nachricht, etwa eine eAU, wird mit der SMC-B signiert und für die Kasse verschlüsselt (S/MIME).'],
      ['kon', 'kim', 'Das Clientmodul übergibt die Nachricht per SMTP an den KIM-Fachdienst.'],
      ['kim', 'bc', 'Die Kasse holt die Nachricht per POP3 über ihren Basis-Consumer ab.'],
      ['bc', 'kk', 'Entschlüsselung mit dem Schlüssel der Kasse und Weiterverarbeitung.']] },
    login: { n: 'App-Login mit GesundheitsID', steps: [
      ['vers', 'aks', 'Die ePA-App möchte auf die Akte zugreifen. Der Autorisierungsdienst des Aktensystems startet die Anmeldung.'],
      ['fed', 'aks', 'Über den Federation Master weiß das Aktensystem, dass der IdP der Kasse zur Föderation gehört.'],
      ['aks', 'idp', 'Das Aktensystem schickt per mTLS eine Pushed Authorization Request (PAR) an den IdP der Kasse.'],
      ['vers', 'idp', 'Die Versicherte meldet sich beim IdP an, etwa mit gebundenem Gerät und Biometrie.'],
      ['idp', 'vers', 'Der IdP gibt einen Autorisierungscode zurück. Die App reicht nur diesen Code weiter.'],
      ['vers', 'aks', 'Die App übergibt den Code an das Aktensystem.'],
      ['aks', 'idp', 'Das Aktensystem löst den Code beim IdP ein und erhält das ID-Token. Die Akte öffnet sich.']] },
    vsdm: { n: 'VSDM 2.0', steps: [
      ['egk', 'praxis', 'Die eGK wird eingelesen.'],
      ['praxis', 'popp', 'Über ZETA holt das Primärsystem beim PoPP-Dienst ein Token. Die Karte authentisiert sich ohne PIN.'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt das signierte Token aus.'],
      ['praxis', 'zeta', 'Abruf der Stammdaten über den ZETA-Guard des VSDM-2-Fachdienstes, mit Token.'],
      ['zeta', 'vsdm', 'Der Guard prüft Client und Richtlinie und leitet die Anfrage samt PoPP-Token an den Fachdienst der Kasse oder ihres Dienstleisters weiter. Dort wird das Token geprüft.'],
      ['vsdm', 'praxis', 'Die aktuellen Stammdaten kommen zurück. Die Karte wird nicht mehr beschrieben.']] },
    zeta: { n: 'Zero Trust', steps: [
      ['praxis', 'zeta', 'Der ZETA-Client registriert das Gerät und belegt seinen Zustand, etwa per TPM-Attestierung.'],
      ['zeta', 'vsdm', 'Jede Anfrage wird einzeln gegen die Richtlinie geprüft. Zuerst stehen Guards vor VSDM 2.0 …'],
      ['zeta', 'popp', '… und vor dem PoPP-Dienst.'],
      ['zeta', 'aks', 'Zielbild: Weitere Dienste wie ePA und E-Rezept folgen. Kein pauschales Vertrauen ins Netz.']] }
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

  /* Statische 2D-Skizze (Startseite, Rückfall ohne WebGL) */
  function svg2d(o) {
    o = o || {}; const focus = new Set(o.nodes || []);
    const W = 1000, H = 560, X = x => (x + 15) / 30 * W, Y = z => 96 + (z + 9.5) / 15 * (H - 160);
    const zx = X(N.zeta[0]);
    const P = k => (k === 'zeta' ? null : [X(N[k][0]), Y(N[k][1])]);
    let s = `<svg class="m2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Skizze der Telematikinfrastruktur mit fünf Zonen: ${ZONES.map(z => z.n).join(', ')}">`;
    ZONES.forEach(z => { s += `<rect class="m2-zone" x="${X(z.x - z.w / 2).toFixed(1)}" y="16" width="${(z.w / 30 * W).toFixed(1)}" height="${H - 28}" rx="16" fill="${hex(z.c)}" fill-opacity=".16"/><text class="m2-zl" x="${X(z.x).toFixed(1)}" y="46" text-anchor="middle">${esc(z.n)}</text>`; });
    s += `<line class="m2-gate" x1="${zx}" y1="66" x2="${zx}" y2="${H - 22}"/><text class="m2-gl" x="${zx}" y="${H - 6}" text-anchor="middle">ZETA-Guard</text>`;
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
      const body = `<g class="m2-n"${dim ? ' opacity=".35"' : ''}><title>${esc(n[2])}: ${esc(n[7])}</title><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="11"/><rect class="m2-a" x="${(x + 8).toFixed(1)}" y="${(y + 10).toFixed(1)}" width="3" height="${h - 20}" rx="1.5" fill="${hex(ZONES[n[4]].c)}"/><text x="${(x + 18).toFixed(1)}" y="${(y + 19).toFixed(1)}">${esc(n[2])}</text><text class="m2-s" x="${(x + 18).toFixed(1)}" y="${(y + 33).toFixed(1)}">${esc(n[3])}</text></g>`;
      s += m && !o.static ? `<a href="#m/${m.id}" aria-label="${esc(n[2])}, zum Modul ${esc(m.title)}">${body}</a>` : body;
    });
    return s + '</svg>';
  }

  function mount(host, opt) {
    opt = opt || {};
    const full = !!opt.full;
    const focus = new Set(opt.nodes || []);
    const scenKeys = opt.scenario ? [opt.scenario].filter(k => SCEN[k]) : Object.keys(SCEN);
    const ic = n => (window.ICON ? ICON(n) : '');
    host.innerHTML = `
      <div class="stagewrap${full ? '' : ' mini3d'}" style="height:${full ? 'clamp(340px,min(76vh,100vw),700px)' : 'clamp(280px,58vw,440px)'}">
        <canvas aria-label="3D-Landkarte der Telematikinfrastruktur. Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen."></canvas>
        <div class="labels"></div>
        <div class="loading">3D-Ansicht wird geladen …</div>
        <div class="caption" hidden><b class="ct"></b><div class="cx"></div>
          <div class="ctl"><button class="btn small ghost cprev" type="button">${ic('chevron-left')} Zurück</button><button class="btn small cnext" type="button">Weiter ${ic('chevron')}</button><button class="btn small ghost cplay" type="button">Automatisch</button><small class="cstep"></small></div></div>
      </div>
      <div class="scen" role="group" aria-label="Abläufe">${scenKeys.map(k => `<button type="button" data-k="${k}" aria-pressed="false">${ic('play')} ${SCEN[k].n}</button>`).join('')}<button type="button" data-k="" aria-pressed="false">Alles zeigen</button></div>
      <div class="legend">${ZONES.map(z => `<span><i style="background:${hex(z.c)}"></i>${z.n}</span>`).join('')}<span>Klick auf einen Baustein zeigt Details</span></div>
      <div class="nodeinfo"></div>`;
    const wrap = host.querySelector('.stagewrap'), info = host.querySelector('.nodeinfo');
    let alive = true, inst = null;
    const showInfo = k => {
      const n = N[k]; if (!n) return; const m = mod(k);
      info.innerHTML = `<div class="panel"><h3>${esc(n[2])}</h3><p class="src">${esc(n[3])} · Zone: ${esc(ZONES[n[4]].n)}</p><p>${esc(n[7])}</p>${m ? `<a class="btn small sec" href="#m/${m.id}">Zum Modul „${esc(m.title)}“ ${ic('chevron')}</a>` : ''}</div>`;
      if (inst) inst.hl(k);
    };
    function fallback(reason) {
      wrap.style.height = 'auto';
      wrap.innerHTML = `<div class="nogl"><p><b>3D-Ansicht nicht verfügbar</b> (${esc(reason)}). Stattdessen zeigt die Skizze die Bausteine, die Abläufe erscheinen als Liste.</p>${svg2d({ nodes: [...focus] })}</div>`;
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => {
        host.querySelectorAll('.scen button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        const s = SCEN[b.dataset.k]; if (!s) { info.innerHTML = ''; return; }
        info.innerHTML = `<div class="panel"><h3>${esc(s.n)}</h3><ol class="steps">${s.steps.map(st => `<li><b>${esc(N[st[0]][2])} → ${esc(N[st[1]][2])}:</b> ${esc(st[2])}</li>`).join('')}</ol></div>`;
      });
    }
    if (!hasGL()) { fallback('WebGL fehlt in diesem Browser'); return { destroy() { alive = false; } }; }
    loadThree().then(() => { if (alive) { try { inst = init(); } catch (e) { console.error(e); fallback('Fehler beim Aufbau der Szene'); } } })
      .catch(() => { if (alive) fallback('three.js konnte nicht geladen werden'); });

    function init() {
      const cv = wrap.querySelector('canvas'), lab = wrap.querySelector('.labels'), cap = wrap.querySelector('.caption');
      const ld = wrap.querySelector('.loading'); if (ld) ld.remove();
      const D = dark();
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(40, 1, .1, 200);
      const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
      ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      scene.add(new THREE.HemisphereLight(0xffffff, D ? 0x1c1c1e : 0xd8d8de, D ? .8 : 1.05));
      const dl = new THREE.DirectionalLight(0xffffff, D ? .55 : .5); dl.position.set(-8, 18, 12); scene.add(dl);
      const labels = [];
      ZONES.forEach(z => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, 21), new THREE.MeshBasicMaterial({ color: z.c, transparent: true, opacity: D ? .2 : .13, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(z.x, .01, -1.5); scene.add(m);
        const d = document.createElement('div'); d.className = 'zl'; d.textContent = z.n; lab.appendChild(d);
        labels.push({ d, v: new THREE.Vector3(z.x, 0, 9.3), zone: true });
      });
      const body = D ? 0x3a3a3c : 0xffffff, dark2 = D ? 0x5a5a5e : 0x5a5a5e;
      const edgeLine = new THREE.LineBasicMaterial({ color: D ? 0x7c7c80 : 0xb0b0b8, transparent: true, opacity: .9 });
      const mat = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05 }, extra || {}));
      const isFocus = k => !focus.size || focus.has(k);
      Object.entries(N).forEach(([k, n]) => {
        const col = ZONES[n[4]].c, grp = new THREE.Group(); let m;
        switch (n[5]) {
          case 'phone': m = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.3, .12), mat(dark2)); m.position.y = .9; m.rotation.x = -.25; grp.add(m);
            { const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.15), new THREE.MeshBasicMaterial({ color: col })); scr.position.set(0, .9, .07); scr.rotation.x = -.25; grp.add(scr); } break;
          case 'card': m = new THREE.Mesh(new THREE.BoxGeometry(1.2, .05, .76), mat(col)); m.position.y = .45; m.rotation.z = .15; grp.add(m);
            { const chip = new THREE.Mesh(new THREE.BoxGeometry(.22, .06, .18), mat(0xc2a456)); chip.position.set(-.3, .48, 0); grp.add(chip); } break;
          case 'house': m = new THREE.Mesh(new THREE.BoxGeometry(1.3, .9, 1.1), mat(body)); m.position.y = .45; grp.add(m);
            { const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, .6, 4), mat(col)); roof.position.y = 1.2; roof.rotation.y = Math.PI / 4; grp.add(roof); } break;
          case 'box': m = new THREE.Mesh(new THREE.BoxGeometry(1.4, .45, .9), mat(body)); m.position.y = .25; grp.add(m);
            { const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, .08, .92), mat(col)); top.position.y = .5; grp.add(top); } break;
          case 'rack': m = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.5, .8), mat(dark2)); m.position.y = .75; grp.add(m);
            for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.82, .06, .82), new THREE.MeshBasicMaterial({ color: col })); st.position.y = .3 + i * .32; grp.add(st); } break;
          case 'core': m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .5, 40), mat(body)); m.position.y = .25; grp.add(m);
            { const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .08, 40), mat(col)); cap2.position.y = .52; grp.add(cap2); } break;
          case 'gate': m = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.2, 18), new THREE.MeshStandardMaterial({ color: D ? 0x0a84ff : 0x0071e3, transparent: true, opacity: D ? .18 : .1, roughness: .3, depthWrite: false })); m.position.set(0, 1.1, -1.5); grp.add(m); break;
          default: m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1), mat(body)); m.position.y = .55; grp.add(m);
            for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.42, .05, 1.02), new THREE.MeshBasicMaterial({ color: col })); st.position.y = .3 + i * .3; grp.add(st); }
        }
        if (n[5] !== 'gate') grp.children.slice().forEach(o => { // feine Kanten wie bei einem Architekturmodell
          if (!o.isMesh || o.geometry.type === 'PlaneGeometry') return;
          const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), edgeLine); e.position.copy(o.position); e.rotation.copy(o.rotation); grp.add(e);
        });
        grp.position.set(n[0], 0, n[5] === 'gate' ? 0 : n[1]);
        if (!isFocus(k)) grp.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .2; } });
        scene.add(grp);
        const d = document.createElement('div'); d.className = 'nl' + (isFocus(k) ? '' : ' dim'); d.innerHTML = `${esc(n[2])}<small>${esc(n[3])}</small>`;
        d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${n[2]}: Details anzeigen`);
        d.onclick = () => showInfo(k); d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showInfo(k); } };
        lab.appendChild(d);
        labels.push({ k, d, v: new THREE.Vector3(n[0], n[5] === 'gate' ? 2.7 : n[5] === 'rack' || n[5] === 'house' ? 1.9 : 1.4, n[5] === 'gate' ? 8.6 : n[1]) });
      });
      const P = k => { const n = N[k]; return new THREE.Vector3(n[0], .12, k === 'zeta' ? 0 : n[1]); };
      const edgeMat = new THREE.LineBasicMaterial({ color: D ? 0x5a5a5e : 0xc7c7cc, transparent: true, opacity: .85 });
      EDGES.forEach(([a, b]) => { if (focus.size && !(focus.has(a) && focus.has(b))) return; scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), edgeMat)); });

      // Kamera und Steuerung
      let th = -.3, ph = .8, rad = full ? 30 : 35; const tgt = new THREE.Vector3(.5, 0, 1.5);
      if (focus.size) { // Ausschnitt: Kamera auf die beteiligten Bausteine richten
        const ks = [...focus].filter(k => N[k]); if (ks.length) {
          const xs = ks.map(k => N[k][0]), zs = ks.map(k => (k === 'zeta' ? 0 : N[k][1]));
          tgt.set((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2 + 1.5);
          rad = Math.min(35, Math.max(20, (Math.max(...xs) - Math.min(...xs)) * 1.15 + 10));
        }
      }
      if (wrap.clientWidth < 600) { th = 0; ph = .62; wrap.classList.add('narrow'); } // Handy: frontal und steiler
      let fit = 1; // schmale Bildschirme: Kamera weiter weg, damit die Breite passt
      const place = () => { const r = rad * fit; cam.position.set(tgt.x + r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph), tgt.z + r * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); };
      const ptr = new Map(); let pinch = 0;
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); });
      cv.addEventListener('pointermove', e => {
        if (!ptr.has(e.pointerId)) return; const [px, py] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (ptr.size === 1) { th -= (e.clientX - px) * .006; ph = Math.min(1.35, Math.max(.25, ph - (e.clientY - py) * .005)); }
        else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) rad = Math.min(50, Math.max(12, rad * pinch / dd)); pinch = dd; }
      });
      const up = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', e => { e.preventDefault(); rad = Math.min(50, Math.max(12, rad * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });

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
        cur = k; stepI = 0; auto = true; autoT = 0; playBtn.textContent = 'Pause'; showStep();
      }
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => startScen(b.dataset.k));
      const manual = () => { auto = false; playBtn.textContent = 'Automatisch'; };
      cap.querySelector('.cnext').onclick = () => { if (!cur) return; manual(); stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); };
      cap.querySelector('.cprev').onclick = () => { if (!cur) return; manual(); stepI = (stepI - 1 + SCEN[cur].steps.length) % SCEN[cur].steps.length; showStep(); };
      playBtn.onclick = () => { auto = !auto; playBtn.textContent = auto ? 'Pause' : 'Automatisch'; autoT = 0; };

      const v = new THREE.Vector3();
      function size() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; fit = Math.min(2.8, Math.max(1, 1.6 / cam.aspect)); cam.updateProjectionMatrix(); }
      const ro = new ResizeObserver(size); ro.observe(wrap); size();
      let last = performance.now(), running = true, visible = true;
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(wrap);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function loop(now) {
        if (!running) return; requestAnimationFrame(loop);
        if (!visible) { last = now; return; }
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!ptr.size && !cur && !reduce) th += dt * .03;
        place();
        packets = packets.filter(p => {
          p.t += dt / (reduce ? .3 : 1.3); const t = Math.min(1, p.t);
          p.m.position.lerpVectors(p.a, p.b, t); p.m.position.y = .4 + Math.sin(t * Math.PI) * 2;
          if (t >= 1) { scene.remove(p.m); return false; } return true;
        });
        if (cur && auto) { autoT += dt; if (autoT > 3.4) { autoT = 0; stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); } }
        ren.render(scene, cam);
        const w = wrap.clientWidth, h = wrap.clientHeight;
        labels.forEach(l => { v.copy(l.v).project(cam); const hide = v.z > 1; l.d.style.display = hide ? 'none' : ''; l.d.style.left = ((v.x + 1) / 2 * w) + 'px'; l.d.style.top = ((1 - v.y) / 2 * h) + 'px'; });
      }
      requestAnimationFrame(loop);
      return {
        hl: k => hl(k),
        destroy() {
          running = false; ro.disconnect(); io.disconnect();
          scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => mm.dispose()); });
          pkGeo.dispose(); pkMat.dispose(); ren.dispose();
        }
      };
    }
    return { destroy() { alive = false; if (inst) inst.destroy(); } };
  }
  return { mount, svg2d, N, SCEN, ZONES, EDGES };
})();
