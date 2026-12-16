/* 3D-Landkarte der TI (three.js r128). TI3D.mount(element, {scenario, nodes, full}) */
window.TI3D = (function () {
  // Zonen: x-Mitte, Breite, Farbe, Name
  const ZONES = [
    { x: -12, w: 5, c: 0x0a84ff, n: 'Versicherte' },
    { x: -6.5, w: 5, c: 0x30d158, n: 'Leistungserbringer' },
    { x: -0.5, w: 5, c: 0xff9f0a, n: 'TI-Zugang' },
    { x: 4.5, w: 4.6, c: 0xbf5af2, n: 'Zentrale Plattform' },
    { x: 12.5, w: 5, c: 0xff453a, n: 'Fachdienste' }
  ];
  // id: [x, z, Titel, Untertitel, Zone, Form, Modul, Beschreibung]
  const N = {
    vers: [-12, 3, 'Versicherten-App', 'ePA-App, E-Rezept-App', 0, 'phone', 'epa', 'Die ePA-App (Frontend des Versicherten) bietet die Krankenkasse an. Anmeldung mit der GesundheitsID.'],
    egk: [-12, -2.5, 'eGK', 'Gesundheitskarte', 0, 'card', 'karten', 'Die elektronische Gesundheitskarte belegt Versicherung und Behandlungskontext.'],
    apo: [-6.5, 5, 'Apotheke', 'AVS', 1, 'house', 'erezept', 'Apothekenverwaltungssystem: ruft E-Rezepte ab, gibt ab, quittiert.'],
    praxis: [-6.5, 0.5, 'Praxis', 'Primärsystem (PVS)', 1, 'house', 'ueberblick', 'Praxisverwaltungssystem mit Kartenterminal. Schreibt und liest ePA-Dokumente, erstellt E-Rezepte.'],
    hba: [-6.5, -4, 'HBA / SMC-B', 'Ausweise', 1, 'card', 'karten', 'Heilberufsausweis (Person, QES) und Institutionskarte SMC-B.'],
    kon: [-0.5, 2, 'Konnektor', 'VPN, Karten, Fachmodule', 2, 'box', 'zugang', 'Bindet die Praxis per VPN an die TI an und spricht die Karten an.'],
    tig: [-0.5, -2, 'TI-Gateway', 'Highspeed-Konnektor im RZ', 2, 'rack', 'zugang', 'TI-Zugang über das Rechenzentrum eines Anbieters.'],
    bc: [-0.5, -6.5, 'Basis-Consumer', 'KIM für Kostenträger', 2, 'rack', 'zugang', 'Produkttyp für Rechenzentren: KIM-Teilnahme ohne Konnektor vor Ort, kein Zugriff auf Fachanwendungen.'],
    popp: [4.5, 5, 'PoPP-Dienst', 'Nachweis Patientenkontakt', 3, 'core', 'popp', 'Stellt ein signiertes Token über den Kontakt zwischen Versicherten und Einrichtung aus.'],
    vzd: [4.5, 1.5, 'Verzeichnisdienst', 'VZD', 3, 'core', 'kim', 'Telefonbuch der TI: Adressen und Zertifikate für KIM und TI-Messenger.'],
    fed: [4.5, -2, 'Federation Master', 'Vertrauen für IdPs', 3, 'core', 'gesundheitsid', 'Liste der vertrauenswürdigen Identity Provider und Fachdienste.'],
    idp: [4.5, -5.5, 'Sektoraler IdP', 'GesundheitsID der Kasse', 3, 'core', 'gesundheitsid', 'Identity Provider der Krankenkasse für die GesundheitsID.'],
    zeta: [8.8, 0, 'ZETA-Guard', 'Zero Trust vor jedem Dienst', 4, 'gate', 'zerotrust', 'Prüft jede Anfrage: Identität, Gerät, Token und Richtlinie.'],
    aks: [12.5, 5.5, 'ePA-Aktensystem', 'mit VAU', 4, 'server', 'epa', 'Speichert ePA-Daten verschlüsselt und verarbeitet sie in einer vertrauenswürdigen Ausführungsumgebung.'],
    erp: [12.5, 2.5, 'E-Rezept-Fachdienst', 'mit VAU', 4, 'server', 'erezept', 'Zentraler Dienst für E-Rezepte.'],
    kim: [12.5, -0.5, 'KIM-Fachdienst', 'sichere E-Mail', 4, 'server', 'kim', 'Transportiert Ende-zu-Ende-verschlüsselte Nachrichten.'],
    tim: [12.5, -3.5, 'TI-Messenger', 'Matrix', 4, 'server', 'timessenger', 'Föderierter Messenger für Einrichtungen und Versicherte.'],
    vsdm: [12.5, -6.5, 'VSDM 2.0', 'Stammdaten-Fachdienst', 4, 'server', 'vsdm', 'Online-Abruf der Versichertenstammdaten.'],
    kk: [4.5, -9.5, 'Krankenkasse', 'Kostenträger', 3, 'house', 'kk-epa-app', 'Bietet ePA, App und GesundheitsID an, betreibt VSDM, empfängt KIM-Nachrichten.']
  };
  const EDGES = [['vers', 'idp'], ['vers', 'zeta'], ['egk', 'praxis'], ['egk', 'apo'], ['praxis', 'kon'], ['apo', 'kon'], ['hba', 'praxis'], ['praxis', 'tig'], ['kon', 'erp'], ['kon', 'kim'], ['kon', 'vzd'], ['tig', 'kim'], ['bc', 'kim'], ['bc', 'kk'], ['praxis', 'popp'], ['praxis', 'zeta'], ['zeta', 'aks'], ['zeta', 'erp'], ['zeta', 'vsdm'], ['fed', 'idp'], ['fed', 'aks'], ['kk', 'idp'], ['kk', 'vsdm'], ['erp', 'aks']];
  const SCEN = {
    erp: { n: 'E-Rezept', steps: [
      ['praxis', 'hba', 'Die Ärztin erstellt die Verordnung und signiert sie qualifiziert mit ihrem HBA.'],
      ['praxis', 'kon', 'Das Primärsystem nutzt den Konnektor für die Signatur und die TI-Verbindung.'],
      ['kon', 'erp', 'Das E-Rezept wird in den E-Rezept-Fachdienst eingestellt.'],
      ['erp', 'vers', 'Die Versicherte sieht das Rezept in der App (oder erhält einen Ausdruck mit Token).'],
      ['egk', 'apo', 'In der Apotheke wird die eGK eingelesen oder der Token gescannt.'],
      ['apo', 'kon', 'Die Apotheke greift über ihren TI-Zugang zu …'],
      ['kon', 'erp', '… ruft das Rezept ab, gibt ab und quittiert.'],
      ['erp', 'aks', 'Die Abgabedaten fließen in die Medikationsliste der ePA.']] },
    epa: { n: 'ePA-Zugriff mit PoPP', steps: [
      ['egk', 'praxis', 'Die eGK wird in der Praxis eingelesen (künftig auch per NFC).'],
      ['praxis', 'popp', 'Das Primärsystem fordert beim PoPP-Dienst ein Token an (SMC-B + eGK).'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt ein signiertes Token aus, gebunden an diese Praxis.'],
      ['praxis', 'zeta', 'Die Anfrage geht mit Token über den ZETA-Client an den Guard.'],
      ['zeta', 'aks', 'Der ZETA-Guard prüft Identität, Gerät, Richtlinie und Token und leitet weiter.'],
      ['aks', 'praxis', 'Das Aktensystem prüft die Berechtigung in der VAU und liefert das Dokument.']] },
    kim: { n: 'KIM an die Kasse', steps: [
      ['kon', 'vzd', 'Das Clientmodul holt Adresse und Zertifikat der Kasse aus dem Verzeichnisdienst.'],
      ['praxis', 'kon', 'Die Nachricht (z. B. eAU) wird mit der SMC-B signiert und für die Kasse verschlüsselt.'],
      ['kon', 'kim', 'Versand an den KIM-Fachdienst.'],
      ['kim', 'bc', 'Die Kasse holt die Nachricht über ihren Basis-Consumer im Rechenzentrum ab.'],
      ['bc', 'kk', 'Entschlüsselung mit dem Schlüssel der Kasse (SM-B im HSM) und Weiterverarbeitung.']] },
    login: { n: 'App-Login mit GesundheitsID', steps: [
      ['vers', 'zeta', 'Die ePA-App möchte auf die Akte zugreifen.'],
      ['zeta', 'vers', 'Weiterleitung zur Anmeldung beim IdP der eigenen Krankenkasse.'],
      ['vers', 'idp', 'Anmeldung mit gebundenem Gerät und z. B. Biometrie (OpenID Connect).'],
      ['fed', 'aks', 'Über den Federation Master weiß das Aktensystem, dass der IdP vertrauenswürdig ist.'],
      ['idp', 'vers', 'Der IdP stellt ein signiertes Token aus.'],
      ['vers', 'zeta', 'Die App fragt mit Token erneut an.'],
      ['zeta', 'aks', 'Zugriff erlaubt: Die Akte öffnet sich.']] },
    vsdm: { n: 'VSDM 2.0', steps: [
      ['egk', 'praxis', 'Die eGK wird eingelesen.'],
      ['praxis', 'popp', 'PoPP-Token anfordern.'],
      ['popp', 'praxis', 'Token zurück.'],
      ['praxis', 'zeta', 'Abruf der Stammdaten über ZETA mit Token.'],
      ['zeta', 'vsdm', 'Der Guard prüft und leitet an den VSDM-Fachdienst weiter.'],
      ['vsdm', 'praxis', 'Die aktuellen Versichertenstammdaten kommen zurück. Die Karte wird nicht beschrieben.']] },
    zeta: { n: 'Zero Trust', steps: [
      ['praxis', 'zeta', 'Der ZETA-Client registriert das Gerät und belegt seinen Zustand (Attestierung).'],
      ['zeta', 'aks', 'Jede Anfrage wird einzeln gegen die Richtlinie geprüft, hier für die ePA …'],
      ['zeta', 'erp', '… hier für das E-Rezept …'],
      ['zeta', 'vsdm', '… und hier für VSDM 2.0. Kein pauschales Vertrauen ins Netz.']] }
  };

  function dark() { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }

  function mount(host, opt) {
    opt = opt || {};
    const full = !!opt.full;
    const focus = new Set(opt.nodes || []);
    const scenKeys = opt.scenario ? [opt.scenario] : Object.keys(SCEN);
    host.innerHTML = `
      <div class="stagewrap ${full ? '' : 'mini3d'}" style="height:${full ? 'min(78vh,720px)' : '460px'}">
        <canvas aria-label="3D-Landkarte der Telematikinfrastruktur. Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen."></canvas>
        <div class="labels"></div>
        <div class="caption" hidden><b class="ct"></b><div class="cx"></div>
          <div class="ctl"><button class="btn small ghost cprev">Zurück</button><button class="btn small cnext">Weiter</button><button class="btn small ghost cplay">Automatisch</button><small class="cstep"></small></div></div>
      </div>
      <div class="scen" role="group" aria-label="Abläufe">${scenKeys.map(k => `<button data-k="${k}" aria-pressed="false">▶ ${SCEN[k].n}</button>`).join('')}<button data-k="" aria-pressed="false">Alles zeigen</button></div>
      <div class="legend">${ZONES.map(z => `<span><i style="background:#${z.c.toString(16).padStart(6, '0')}"></i>${z.n}</span>`).join('')}<span>Klick auf ein Element zeigt Details</span></div>
      <div class="nodeinfo"></div>`;
    const wrap = host.querySelector('.stagewrap'), cv = host.querySelector('canvas'), lab = host.querySelector('.labels');
    const cap = host.querySelector('.caption'), info = host.querySelector('.nodeinfo');
    const showInfo = k => {
      const n = N[k]; if (!n) return;
      info.innerHTML = `<div class="panel" style="margin-top:12px"><h3>${n[2]}</h3><p class="src">${n[3]} · Zone: ${ZONES[n[4]].n}</p><p>${n[7]}</p>${TI.byId[n[6]] ? `<a class="btn small" href="#m/${n[6]}">Zum Modul „${TI.byId[n[6]].title}“</a>` : ''}</div>`;
      labels.forEach(l => l.d.classList.toggle('hl', l.k === k));
    };
    let labels = [];
    if (typeof THREE === 'undefined') {
      wrap.innerHTML = `<div class="nogl"><p><b>3D-Ansicht nicht verfügbar</b> (three.js konnte nicht geladen werden oder WebGL fehlt).</p><p>Die Abläufe werden stattdessen als Liste gezeigt.</p></div>`;
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => {
        const s = SCEN[b.dataset.k]; if (!s) return;
        info.innerHTML = `<ol class="steps">${s.steps.map(st => `<li><b>${N[st[0]][2]} → ${N[st[1]][2]}:</b> ${st[2]}</li>`).join('')}</ol>`;
      });
      return { destroy() {} };
    }
    const D = dark();
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(42, 1, .1, 200);
    let ren;
    try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
    catch (e) { wrap.innerHTML = '<div class="nogl">WebGL ist in diesem Browser nicht verfügbar.</div>'; return { destroy() {} }; }
    ren.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene.add(new THREE.HemisphereLight(0xffffff, D ? 0x222224 : 0xbbbbc4, D ? .75 : 1));
    const dl = new THREE.DirectionalLight(0xffffff, D ? .7 : .55); dl.position.set(-8, 16, 10); scene.add(dl);
    const floorC = D ? 0x1c1c1e : 0xf2f2f5;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshStandardMaterial({ color: floorC, roughness: 1 }));
    g.rotation.x = -Math.PI / 2; g.position.set(0.5, 0, -1.5); scene.add(g);
    ZONES.forEach((z, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, 21), new THREE.MeshBasicMaterial({ color: z.c, transparent: true, opacity: D ? .13 : .09 }));
      m.rotation.x = -Math.PI / 2; m.position.set(z.x, .01, -1.5); scene.add(m);
      const d = document.createElement('div'); d.className = 'zl'; d.textContent = z.n; lab.appendChild(d);
      labels.push({ d, v: new THREE.Vector3(z.x, 0, 9.3), zone: true });
    });
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .45, metalness: .1 });
    const meshes = {};
    const isFocus = k => !focus.size || focus.has(k);
    Object.entries(N).forEach(([k, n]) => {
      const col = ZONES[n[4]].c; let m;
      const grp = new THREE.Group();
      switch (n[5]) {
        case 'phone': m = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.3, .12), mat(0x3a3a3c)); m.position.y = .9; m.rotation.x = -.25; grp.add(m);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.15), new THREE.MeshBasicMaterial({ color: col })); scr.position.set(0, .9, .07); scr.rotation.x = -.25; grp.add(scr); break;
        case 'card': m = new THREE.Mesh(new THREE.BoxGeometry(1.2, .05, .76), mat(col)); m.position.y = .45; m.rotation.z = .15; grp.add(m);
          const chip = new THREE.Mesh(new THREE.BoxGeometry(.22, .06, .18), mat(0xd4af37)); chip.position.set(-.3, .48, 0); grp.add(chip); break;
        case 'house': m = new THREE.Mesh(new THREE.BoxGeometry(1.3, .9, 1.1), mat(D ? 0xe5e5ea : 0xffffff)); m.position.y = .45; grp.add(m);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, .6, 4), mat(col)); roof.position.y = 1.2; roof.rotation.y = Math.PI / 4; grp.add(roof); break;
        case 'box': m = new THREE.Mesh(new THREE.BoxGeometry(1.4, .45, .9), mat(col)); m.position.y = .25; grp.add(m); break;
        case 'rack': m = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.5, .8), mat(0x48484a)); m.position.y = .75; grp.add(m);
          for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.82, .06, .82), new THREE.MeshBasicMaterial({ color: col })); s.position.y = .3 + i * .32; grp.add(s); } break;
        case 'core': m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .5, 32), mat(col)); m.position.y = .25; grp.add(m); break;
        case 'gate': m = new THREE.Mesh(new THREE.BoxGeometry(.2, 2.4, 18), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .25, emissive: col, emissiveIntensity: .15 })); m.position.set(0, 1.2, -1.5); grp.add(m); break;
        default: m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1), mat(col)); m.position.y = .55; grp.add(m);
          for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.42, .04, 1.02), new THREE.MeshBasicMaterial({ color: D ? 0x000000 : 0xffffff, transparent: true, opacity: .5 })); s.position.y = .3 + i * .3; grp.add(s); }
      }
      grp.position.set(n[0], 0, n[5] === 'gate' ? 0 : n[1]);
      if (!isFocus(k)) grp.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .22; } });
      scene.add(grp); meshes[k] = grp;
      const d = document.createElement('div'); d.className = 'nl' + (isFocus(k) ? '' : ' dim'); d.innerHTML = `${n[2]}<small>${n[3]}</small>`;
      d.tabIndex = 0; d.setAttribute('role', 'button');
      d.onclick = () => showInfo(k); d.onkeydown = e => { if (e.key === 'Enter') showInfo(k); };
      lab.appendChild(d);
      labels.push({ k, d, v: new THREE.Vector3(n[0], n[5] === 'gate' ? 2.7 : n[5] === 'rack' || n[5] === 'house' ? 1.9 : 1.4, n[5] === 'gate' ? 8.6 : n[1]) });
    });
    const P = k => { const n = N[k]; return new THREE.Vector3(n[0], .12, k === 'zeta' ? 0 : n[1]); };
    const edgeMat = new THREE.LineBasicMaterial({ color: D ? 0x636366 : 0xaeaeb2, transparent: true, opacity: .7 });
    EDGES.forEach(([a, b]) => { if (focus.size && !(focus.has(a) && focus.has(b))) return; scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), edgeMat)); });

    // Kamera
    let th = -.3, ph = .78, rad = full ? 33 : 35, tgt = new THREE.Vector3(.5, 0, 1.5);
    const place = () => { cam.position.set(tgt.x + rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph), tgt.z + rad * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); };
    const ptr = new Map(); let pinch = 0;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); });
    cv.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId)) return; const [px, py] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptr.size === 1) { th -= (e.clientX - px) * .006; ph = Math.min(1.35, Math.max(.25, ph - (e.clientY - py) * .005)); }
      else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) rad = Math.min(50, Math.max(12, rad * pinch / d)); pinch = d; }
    });
    const up = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); rad = Math.min(50, Math.max(12, rad * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });

    // Pakete
    let run = null, auto = false, stepI = 0, cur = null, packets = [];
    const pkMat = new THREE.MeshStandardMaterial({ color: 0x0a84ff, emissive: 0x0a84ff, emissiveIntensity: .8 });
    function fire(a, b) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 14), pkMat); scene.add(m);
      packets.push({ m, a: P(a), b: P(b), t: 0 });
      labels.forEach(l => l.d.classList.toggle('hl', l.k === a || l.k === b));
    }
    function showStep() {
      const s = SCEN[cur]; const st = s.steps[stepI];
      cap.hidden = false; cap.querySelector('.ct').textContent = `${s.n} · ${N[st[0]][2]} → ${N[st[1]][2]}`;
      cap.querySelector('.cx').textContent = st[2]; cap.querySelector('.cstep').textContent = `Schritt ${stepI + 1} von ${s.steps.length}`;
      fire(st[0], st[1]);
    }
    function startScen(k) {
      host.querySelectorAll('.scen button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
      if (!k) { cur = null; cap.hidden = true; labels.forEach(l => l.d.classList.remove('hl')); auto = false; return; }
      cur = k; stepI = 0; auto = true; cap.querySelector('.cplay').textContent = 'Pause'; showStep();
    }
    let autoT = 0;
    host.querySelectorAll('.scen button').forEach(b => b.onclick = () => startScen(b.dataset.k));
    cap.querySelector('.cnext').onclick = () => { if (!cur) return; auto = false; cap.querySelector('.cplay').textContent = 'Automatisch'; stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); };
    cap.querySelector('.cprev').onclick = () => { if (!cur) return; auto = false; cap.querySelector('.cplay').textContent = 'Automatisch'; stepI = (stepI - 1 + SCEN[cur].steps.length) % SCEN[cur].steps.length; showStep(); };
    cap.querySelector('.cplay').onclick = e => { auto = !auto; e.target.textContent = auto ? 'Pause' : 'Automatisch'; autoT = 0; };

    const v = new THREE.Vector3();
    function size() { const w = wrap.clientWidth, h = wrap.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const ro = new ResizeObserver(size); ro.observe(wrap); size();
    let last = performance.now(), alive = true, visible = true;
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(wrap);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function loop(now) {
      if (!alive) return; requestAnimationFrame(loop);
      if (!visible) { last = now; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!ptr.size && !cur && !reduce) th += dt * .03;
      place();
      packets = packets.filter(p => {
        p.t += dt / (reduce ? .3 : 1.3); const t = Math.min(1, p.t);
        p.m.position.lerpVectors(p.a, p.b, t); p.m.position.y = .4 + Math.sin(t * Math.PI) * 2;
        if (t >= 1) { scene.remove(p.m); p.m.geometry.dispose(); return false; } return true;
      });
      if (cur && auto) { autoT += dt; if (autoT > 3.4) { autoT = 0; stepI++; if (stepI >= SCEN[cur].steps.length) { stepI = 0; } showStep(); } }
      ren.render(scene, cam);
      const w = wrap.clientWidth, h = wrap.clientHeight;
      labels.forEach(l => { v.copy(l.v).project(cam); const hide = v.z > 1; l.d.style.display = hide ? 'none' : ''; l.d.style.left = ((v.x + 1) / 2 * w) + 'px'; l.d.style.top = ((1 - v.y) / 2 * h) + 'px'; });
    }
    requestAnimationFrame(loop);
    if (opt.scenario && !full) { /* Einbettung startet nicht automatisch, Nutzer klickt */ }
    return { destroy() { alive = false; ro.disconnect(); io.disconnect(); ren.dispose(); scene.traverse(o => { o.geometry && o.geometry.dispose(); }); } };
  }
  return { mount, N, SCEN, ZONES };
})();
