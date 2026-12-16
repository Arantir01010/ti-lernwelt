/* Simulationen. Neue Simulation: TI.sim('id', host => { ... }) und im Modul ${SIM('id')} einsetzen. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const label = t => `<div class="sim-l">${window.ICON ? ICON('play') : ''}<span>${t}</span></div>`;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Reihenfolge-Spiel */
  function sequence(host, title, intro, steps) {
    let next = 0, err = 0, order;
    function render() {
      order = shuffle(steps.map((s, i) => i));
      next = 0; err = 0;
      host.innerHTML = `<div class="sim">${label('Übung · Reihenfolge')}<h3>${esc(title)}</h3><p>${intro}</p>
        <p class="current" aria-live="polite">Welcher Schritt kommt als Nächstes?</p>
        <ol class="seq"></ol><div class="pool"></div>
        <div class="actions"><button type="button" class="btn small ghost rs">Neu mischen</button><button type="button" class="btn small ghost sol">Lösung zeigen</button></div></div>`;
      const pool = host.querySelector('.pool'), seq = host.querySelector('.seq'), cur = host.querySelector('.current');
      order.forEach(i => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = steps[i][0];
        b.onclick = () => {
          if (i === next) {
            b.remove(); const li = document.createElement('li'); li.className = 'ok'; li.innerHTML = `<b>${esc(steps[i][0])}</b><small>${steps[i][1]}</small>`; seq.appendChild(li); next++;
            cur.textContent = next === steps.length ? `Geschafft! ${err === 0 ? 'Ohne Fehler.' : err + ' Fehlversuch' + (err > 1 ? 'e' : '') + '.'}` : 'Richtig. Und dann?';
          } else { err++; b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], 250); cur.textContent = 'Noch nicht. ' + (steps[next][2] || 'Überlege, was vorher passieren muss.'); }
        };
        pool.appendChild(b);
      });
      host.querySelector('.rs').onclick = render;
      host.querySelector('.sol').onclick = () => { seq.innerHTML = steps.map(s => `<li class="ok"><b>${esc(s[0])}</b><small>${s[1]}</small></li>`).join(''); pool.innerHTML = ''; cur.textContent = 'Lösung'; };
    }
    render();
  }

  /* Zuordnungs-Spiel */
  function sorter(host, title, intro, buckets, items) {
    let q, i, ok;
    function render() {
      q = shuffle(items); i = 0; ok = 0;
      host.innerHTML = `<div class="sim">${label('Übung · Zuordnen')}<h3>${esc(title)}</h3><p>${intro}</p><div class="current" aria-live="polite"></div>
        <div class="pool bk">${buckets.map((b, j) => `<button type="button" data-j="${j}">${esc(b)}</button>`).join('')}</div>
        <p class="qe fb" aria-live="polite"></p>
        <div class="sortgame">${buckets.map(b => `<div class="bucket"><h4>${esc(b)}</h4></div>`).join('')}</div>
        <div class="actions"><button type="button" class="btn small ghost rs">Neu starten</button></div></div>`;
      const cur = host.querySelector('.current'), fb = host.querySelector('.fb'), bks = host.querySelectorAll('.bucket');
      const show = () => { cur.textContent = i < q.length ? `${i + 1}/${q.length}: ${q[i][0]}` : `Fertig: ${ok} von ${q.length} richtig.`; };
      host.querySelectorAll('.bk button').forEach(b => b.onclick = () => {
        if (i >= q.length) return; const it = q[i], j = +b.dataset.j, right = j === it[1];
        if (right) ok++;
        const d = document.createElement('div'); d.className = right ? 'ok' : 'bad'; d.textContent = it[0]; bks[it[1]].appendChild(d);
        fb.innerHTML = (right ? '<b class="ok">Richtig.</b> ' : `<b class="bad">Nicht ganz.</b> Richtig wäre „${esc(buckets[it[1]])}“. `) + (it[2] || '');
        i++; show();
      });
      host.querySelector('.rs').onclick = render; show();
    }
    render();
  }

  TI.sim('afo-sort', h => sorter(h, 'Welches Dokument suche ich?', 'Ordne jede Frage dem Dokumenttyp zu, in dem du die Antwort findest.',
    ['Konzept (gemKPT)', 'Spezifikation (gemSpec)', 'Steckbrief (gemProdT/gemAnbT)', 'Verfahrensbeschreibung (gemZul)', 'Festlegungen (gemPTV_ATV)'], [
    ['Welche AFOs muss der Betreiber per Sicherheitsgutachten nachweisen?', 2, 'Der Steckbrief listet die AFOs nach Kapiteln, und das Kapitel bestimmt die Nachweisart.'],
    ['Wie läuft der Antrag für die Bestätigung eines Sicherheitsgutachtens ab?', 3, 'gemZul_Best_SiGu.'],
    ['Warum wurde PoPP eingeführt und wie ist die Grundidee?', 0, 'gemKPT_PoPP erklärt die Konzeption.'],
    ['Welche Schnittstellen muss der sektorale IdP genau bereitstellen?', 1, 'gemSpec_IDP_Sek.'],
    ['Wie lange ist ein Produktgutachten für die ePA-App gültig?', 3, 'gemZul_Prod_ePA_FdV: drei Jahre.'],
    ['Welche Version des Basis-Consumer-Steckbriefs ist gerade zulassungsfähig?', 4, 'Zulassungsfähig ist nur eine Version, die das Dokument gemPTV_ATV_Festlegungen nennt. Die neueste Version auf gemspec kann noch nicht freigegeben sein.'],
    ['Wie muss der Basis-Consumer technisch an das Netz angebunden sein?', 1, 'Das steht in der Spezifikation, etwa gemSpec_Basis_Consumer. Der Steckbrief sagt nur, welche dieser Anforderungen wie nachzuweisen sind.'],
    ['Welche Verfahrensarten der Zulassung gibt es insgesamt?', 0, 'gemKPT_Zul, das Zulassungskonzept.']]));

  TI.sim('nachweis-sort', h => sorter(h, 'Welcher Nachweis passt?', 'Ordne jede Aussage der Nachweisart zu, mit der sie im Verfahren belegt wird.',
    ['Tests (EvT und Testlabor)', 'Erklärung', 'Sicherheitsgutachten', 'Produktgutachten oder Zertifikat', 'Prozessprüfung der gematik'], [
    ['Die App setzt alle Anwendungsfälle der Spezifikation interoperabel um.', 0, 'Eigenverantwortliche Tests des Herstellers und der Zulassungstest im Testlabor der gematik.'],
    ['Der Anbieter sichert in einer Selbstauskunft zu, dass er eine betriebliche Anforderung umsetzt.', 1, 'Erklärungen sind Selbstauskünfte von Hersteller oder Anbieter.'],
    ['Der Hersteller entwickelt sicher, mit Code-Reviews und festen Fristen für Schwachstellen in Bibliotheken.', 2, 'Ein Prozess des Herstellers. Den prüft ein Sicherheitsgutachter.'],
    ['Im Rechenzentrum des Anbieters werden Schlüssel im HSM nur im Vier-Augen-Prinzip erzeugt.', 2, 'Betriebsumgebung und Betriebsprozess mit Sicherheitsbezug.'],
    ['Die App speichert Tokens nur im sicheren Schlüsselspeicher des Geräts.', 3, 'Eine Eigenschaft des Produkts selbst.'],
    ['Die Protokolle der App enthalten keine Gesundheitsdaten.', 3, 'Produkteigenschaft, prüfbar etwa per Quellcode-Analyse.'],
    ['Die gematik prüft beim Betreiber eines Aktensystems, ob die Abläufe aus dem Betriebshandbuch gelebt werden.', 4, 'Teil der Bestätigung des Betreibers.'],
    ['Ein App-Hersteller bindet das Messenger-Modul ein. Die gematik prüft dafür seine Prozesse.', 4, 'Herstellerzulassung mit Prozessprüfung.']]));

  TI.sim('zul-flow', h => sequence(h, 'Zulassung einer ePA-App in die richtige Reihenfolge bringen', 'Klicke die Schritte in der Reihenfolge, in der sie im Verfahren passieren. Das Sicherheitsgutachten des Herstellers ist vorab bestätigt. Produktgutachten und Unterlagen laufen nebenher und stehen in den Erläuterungen.', [
    ['Antrag im Fachportal', 'Der Antragsteller beantragt die Produktzulassung, bei Messenger- oder E-Rezept-Modul auch die Herstellerzulassung.', 'Am Anfang steht immer der Antrag.'],
    ['Eingangsbestätigung mit VFS', 'Die Zulassungsstelle bestätigt den Eingang und teilt den Verfahrensschlüssel mit. Danach prüft sie die Unterlagen auf Vollständigkeit.', 'Der VFS kommt direkt nach dem Antrag.'],
    ['EvT-Bericht einreichen', 'Der Hersteller testet eigenverantwortlich und reicht den unterschriebenen Testbericht ein.', 'Erst die eigenen Tests des Herstellers, dann das Testlabor.'],
    ['Zulassungstest im Testlabor', 'Das Testlabor bewertet den EvT-Bericht und testet selbst. Daneben liegen die Sicherheitsnachweise vor: das vorab bestätigte Sicherheitsgutachten des Herstellers und ein Produktgutachten oder BSI-Zertifikat.', 'Das Testlabor prüft nach den EvT.'],
    ['Bescheid', 'Zulassung als Verwaltungsakt, gegebenenfalls mit Nebenbestimmungen. Die Umsetzungsbeschreibung für die KIB muss vorher eingereicht sein.', 'Der Bescheid kommt erst, wenn Tests und Nachweise abgeschlossen sind.'],
    ['Kontrollierte Inbetriebnahme', 'Begleiteter Start nach der vorher eingereichten Umsetzungsbeschreibung.', 'Die KIB folgt dem Bescheid.'],
    ['Abschlussbericht und Abschlussgespräch', 'Zum Ende der KIB.', 'Der Abschluss kommt ganz am Ende.']]));

  TI.sim('popp-flow', h => sequence(h, 'PoPP-Ablauf nachbauen', 'In welcher Reihenfolge entsteht und wirkt ein PoPP-Token?', [
    ['Verbindung über ZETA', 'Das Primärsystem meldet sich mit der Institutionsidentität der Einrichtung über den ZETA-Guard beim PoPP-Dienst an.', 'Erst braucht das Praxissystem eine Verbindung zum PoPP-Dienst.'],
    ['Card-to-Card mit der eGK', 'Die eGK wird am Terminal oder per NFC gelesen und authentisiert sich direkt gegenüber dem PoPP-Dienst. Eine PIN wird nicht abgefragt.', 'Die Karte spricht mit dem Dienst, sobald die Verbindung steht.'],
    ['Token wird ausgestellt', 'Der PoPP-Dienst signiert ein Token mit KVNR, IK der Kasse, Telematik-ID, Zeitpunkt und Nachweismethode.', 'Das Token gibt es erst nach der Kartenprüfung.'],
    ['Token beim Fachdienst vorlegen', 'Bei VSDM 2.0 über ZETA, bei ePA und E-Rezept derzeit noch ohne ZETA.', 'Erst muss das Token existieren.'],
    ['Fachdienst prüft und gibt Zugriff', 'Der Fachdienst prüft Signatur und Zeitpunkt des Tokens. Bei der ePA entsteht eine befristete Befugnis.', 'Die Prüfung beim Fachdienst steht am Ende.']]));

  TI.sim('kk-journey', h => sequence(h, 'Der Weg der ePA-App: Bring die Phasen in Reihenfolge', 'Ein typischer Projektverlauf aus Sicht der Krankenkasse. Er ist aus den Verfahrensbeschreibungen zusammengesetzt, kein vorgeschriebener Plan. In echten Projekten überlappen sich Schritte.', [
    ['Pflichten klären', 'ePA für alle, die nicht widersprechen, App mit TI-Messenger, Ombudsstelle, GesundheitsID auf Verlangen.'],
    ['Partner und Verträge', 'App-Hersteller, Aktensystem und Betreiber, Messenger-Fachdienst, Identity Provider. Release, Steckbrief-Version und Module festlegen, Mitwirkung an Gutachten vertraglich regeln.', 'Ohne Partner und Umfang lässt sich nichts beantragen.'],
    ['Sicherheitsgutachten des Herstellers bestätigen lassen', 'Ein vorgelagertes Verfahren mit eigener Gültigkeit. In der Produktzulassung wird das bestätigte Gutachten als Kopie oder über seine Nummer nachgewiesen.', 'Die Bestätigung des Sicherheitsgutachtens ist vorgelagert.'],
    ['Antrag auf Produktzulassung', 'Antrag im Fachportal, Eingangsbestätigung mit Verfahrensschlüssel. Bei Messenger- oder E-Rezept-Modul kommt die Herstellerzulassung dazu.', 'Der Antrag eröffnet das Verfahren.'],
    ['Nachweise im Verfahren', 'Eigenverantwortliche Tests, Zulassungstest im Testlabor, Produktgutachten oder BSI-Zertifikat und die Umsetzungsbeschreibung für die kontrollierte Inbetriebnahme.', 'Die Nachweise folgen dem Antrag und kommen vor dem Bescheid.'],
    ['Bescheid', 'Die Zulassung ist ein Verwaltungsakt, gegebenenfalls mit Nebenbestimmungen.', 'Der Bescheid kommt, wenn alle Nachweise vorliegen.'],
    ['Kontrollierte Inbetriebnahme', 'Begleiteter Start nach der Umsetzungsbeschreibung, danach Abschlussbericht und Abschlussgespräch.', 'Die kontrollierte Inbetriebnahme folgt dem Bescheid.'],
    ['Regelbetrieb und Änderungen', 'Neue Releases wie ePA 27 bringen Folgezulassungen. Wesentliche Änderungen meldet der Hersteller, und die App wird erneut begutachtet. Gültigkeiten im Blick behalten.', 'Der Regelbetrieb kommt nach dem Start.']]));

  /* Feststellungen bewerten */
  TI.sim('befund-bewerten', h => sorter(h, 'Welche Sicherheitsbewertung passt?', 'Ordne jede Feststellung einer Sicherheitsbewertung zu. Die Fälle sind ausgedacht. Im echten Gutachten zählt die Begründung im Einzelfall.',
    ['OK', 'PI', 'NC-B', 'NC-A'], [
    ['Die Schlüsselerzeugung im HSM läuft wie dokumentiert im Vier-Augen-Prinzip. Die Protokolle liegen lückenlos vor.', 0, 'Vollständig, angemessen und wirksam umgesetzt.'],
    ['Die Protokolle werden täglich und wirksam ausgewertet. Eine automatische Alarmierung würde die Reaktion beschleunigen.', 1, 'Umgesetzt, aber mit Verbesserungspotenzial: eine Empfehlung.'],
    ['Die Passwortrichtlinie wird eingehalten. Ein Passwortmanager für Administratoren wäre noch sicherer.', 1, 'Kein Mangel, sondern eine Empfehlung.'],
    ['Zwei von 25 kritischen Patches kamen deutlich zu spät. Die Ursache ist behoben, die Wirksamkeit aber noch nicht belegt.', 2, 'Die Schutzziele sind beeinträchtigt, aber nicht stark gefährdet. Mittelfristig schließen und nachprüfen.'],
    ['Das Notfallhandbuch nennt einen ausgeschiedenen Ansprechpartner und wurde seit zwei Jahren nicht getestet.', 2, 'Die Verfügbarkeit ist im Ernstfall beeinträchtigt. Ein Mangel, der mittelfristig zu schließen ist.'],
    ['Der Administrationszugang zum Fachdienst ist aus dem Internet ohne zweiten Faktor erreichbar, mit Standardpasswort.', 3, 'Die Schutzziele sind stark gefährdet, ein erheblicher Schaden ist zu erwarten. Sofort schließen.'],
    ['Eine Datenbank mit Gesundheitsdaten ist unverschlüsselt aus dem Büronetz für alle Beschäftigten lesbar.', 3, 'Vertraulichkeit stark gefährdet: ein schwerwiegender Mangel.']]));

  /* Kryptografie zuordnen */
  TI.sim('krypto-sort', h => sorter(h, 'Welcher Baustein steckt dahinter?', 'Ordne jede Situation dem kryptografischen Baustein zu, der sie löst.',
    ['Hash', 'MAC', 'Symmetrische Verschlüsselung', 'Signatur', 'Hybride Verschlüsselung'], [
    ['Ein Prüfwert zeigt, ob eine Datei verändert wurde. Einen Schlüssel braucht man dafür nicht.', 0, 'Ein Hash ist ein Fingerabdruck ohne Schlüssel.'],
    ['Passwörter werden nicht im Klartext gespeichert, sondern als gesalzener Fingerabdruck.', 0, 'Dafür nutzt man spezielle, absichtlich langsame Hashverfahren.'],
    ['Kasse und prüfender Dienst teilen einen geheimen Schlüssel. Damit lässt sich prüfen, dass ein Wert wirklich von der Kasse stammt.', 1, 'So funktioniert die Prüfziffer im VSDM: Die Kasse berechnet sie als MAC.'],
    ['Ein großes Dokument soll schnell verschlüsselt werden. Beide Seiten kennen denselben Schlüssel.', 2, 'Etwa mit AES-256-GCM.'],
    ['Eine Ärztin unterschreibt ein E-Rezept so, dass jeder die Herkunft prüfen kann.', 3, 'Privater Schlüssel zum Signieren, öffentlicher zum Prüfen. Mit dem HBA als QES.'],
    ['Die Apotheke prüft eine Quittung mit dem öffentlichen Schlüssel des Fachdienstes.', 3, 'Auch Dienste signieren, etwa Quittungen im E-Rezept.'],
    ['Eine KIM-Nachricht wird mit einem Zufallsschlüssel verschlüsselt, dieser für jeden Empfänger mit dessen öffentlichem Schlüssel.', 4, 'Hybrid: schnell symmetrisch für die Daten, asymmetrisch für den Schlüssel.']]));

  /* Zertifikatskette */
  TI.sim('cert-chain', host => {
    const cases = [
      { n: 'SMC-B einer Praxis', time: true, tsl: true, sig: true, ocsp: true },
      { n: 'Abgelaufenes Gerätezertifikat', time: false, tsl: null, sig: null, ocsp: null },
      { n: 'Zertifikat einer unbekannten CA', time: true, tsl: false, sig: null, ocsp: null },
      { n: 'HBA nach Verlustmeldung', time: true, tsl: true, sig: true, ocsp: false },
      { n: 'Manipuliertes Zertifikat', time: true, tsl: true, sig: false, ocsp: null }
    ];
    let i = 0, score = 0;
    const checks = [['time', 'Im Gültigkeitszeitraum?'], ['tsl', 'Ausstellende CA in der TSL?'], ['sig', 'Signatur der ausstellenden CA gültig?'], ['ocsp', 'Sperrstatus per OCSP: nicht gesperrt?']];
    function render() {
      const c = cases[i];
      host.innerHTML = `<div class="sim">${label('Übung · Entscheiden')}<h3>Zertifikat prüfen: vertrauen oder nicht?</h3><p>Fall ${i + 1} von ${cases.length}: <b>${c.n}</b>. Entscheide, bevor du die Prüfschritte aufdeckst. Sie folgen der Reihenfolge der Zertifikatsprüfung in der TI.</p>
        <div class="actions"><button type="button" class="btn small yes">Vertrauen</button><button type="button" class="btn small ghost no">Nicht vertrauen</button></div><div class="res"></div></div>`;
      const decide = trust => {
        const valid = c.sig && c.tsl && c.time && c.ocsp; const right = trust === !!valid; if (right) score++;
        let stop = false;
        host.querySelector('.res').innerHTML = `<ol class="seq">${checks.map(([k, t]) => {
          if (stop) return `<li><b>${t}</b><small>nicht mehr nötig</small></li>`;
          const ok = c[k]; if (!ok) stop = true;
          return `<li class="${ok ? 'ok' : 'bad'}"><b>${t}</b><small>${ok ? 'ja' : 'nein: Prüfung bricht ab'}</small></li>`;
        }).join('')}</ol><p class="qscore ${right ? 'ok' : 'bad'}">${right ? 'Richtig entschieden.' : 'Falsch entschieden.'} ${valid ? 'Das Zertifikat ist vertrauenswürdig.' : 'Dem Zertifikat darf nicht vertraut werden.'}</p>
        ${i < cases.length - 1 ? '<button type="button" class="btn small nx">Nächster Fall</button>' : `<p>Ergebnis: ${score} von ${cases.length}.</p><button type="button" class="btn small ghost again">Nochmal</button>`}`;
        host.querySelectorAll('.yes,.no').forEach(b => b.disabled = true);
        const nx = host.querySelector('.nx'); if (nx) nx.onclick = () => { i++; render(); };
        const ag = host.querySelector('.again'); if (ag) ag.onclick = () => { i = 0; score = 0; render(); };
      };
      host.querySelector('.yes').onclick = () => decide(true); host.querySelector('.no').onclick = () => decide(false);
    }
    render();
  });

  /* Roadmap (Farben gedämpft, Daten aus data/roadmap.js) */
  const RMC = { epa: '#3a7bd5', erp: '#3f9a63', kom: '#3d9aa6', id: '#c48a3a', zugang: '#c2655a', vsdm: '#8a7a62', eu: '#8e8e93' };
  TI.sim('roadmap', host => {
    const R = TI.roadmap, A = R.areas, M = R.meta; let f = '';
    const col = k => RMC[k] || (A[k] && A[k].c) || '#8e8e93';
    const ORDER = ['Rollout', 'Hypercare', 'Inbetriebnahme', 'Zulassung', 'Entwicklung', 'Spezifikation', 'Konzeption', 'Discovery', 'Open', 'In Progress', 'Backlog'];
    const rank = p => { const i = ORDER.findIndex(o => p.startsWith(o)); return i < 0 ? 99 : i; };
    const modLink = id => TI.byId[id] ? `<a href="#m/${id}">${esc(TI.byId[id].title)}</a>` : '';
    function render() {
      const src = TI.sources[M.src], srcP = TI.sources[M.srcPhase], srcD = TI.sources[M.srcDetail];
      const later = R.later.slice().sort((a, b) => rank(a.phase) - rank(b.phase));
      host.innerHTML = `<ol class="rm-phases" aria-label="Phasen eines Vorhabens">${(M.phases || []).map((p, i) => `<li><span>${i + 1}</span>${esc(p)}</li>`).join('')}</ol>
      <p class="src rm-note">Jede Phase endet mit einem Meilenstein. Nicht jedes Vorhaben durchläuft jede Phase. Manche Vorhaben haben statt einer Phase einen Status wie Open oder In Progress. „Backlog“ markiert Einträge aus der Backlog-Zeile des Detail-PDFs.</p>
      <div class="rm-filter" role="group" aria-label="Bereich filtern"><button type="button" data-a="" aria-pressed="${!f}">Alle</button>${Object.entries(A).map(([k, a]) => `<button type="button" data-a="${k}" aria-pressed="${f === k}"><i class="rm-dot" style="--c:${col(k)}"></i>${esc(a.n)}</button>`).join('')}</div>
      <div class="rm">${M.halves.map(hv => `<div class="rm-col"><h3>${esc(hv)}</h3>${R.items.filter(it => it.h === hv && (!f || it.area === f)).map(it => `
        <div class="rm-item" tabindex="0" role="button" aria-expanded="false"><b><i class="rm-dot" style="--c:${col(it.area)}"></i>${esc(it.n)}</b><span>${esc(it.d)}</span><em>${esc(it.phase)}</em>
        <span class="more">${TI.byId[it.mod] ? `<a href="#m/${it.mod}">Zum Modul „${esc(TI.byId[it.mod].title)}“</a>` : ''}</span></div>`).join('') || '<p class="src">Keine Einträge.</p>'}</div>`).join('')}</div>
      <div class="rm-later"><h3>Weitere Vorhaben ohne Halbjahresspalte</h3><p class="src">Sortiert nach Fortschritt: zuerst, was schon ausgerollt wird, zuletzt Offenes und Backlog.</p><div class="tw"><table><thead><tr><th>Vorhaben</th><th>Phase, Status oder Backlog</th><th>Modul</th></tr></thead><tbody>${later.map(l => `<tr><td>${esc(l.n)}</td><td><span class="rm-pill">${esc(l.phase)}</span></td><td>${modLink(l.mod)}</td></tr>`).join('')}</tbody></table></div>
      <p class="src">Quelle: gematik OneRoadmap Q4 2026, Datenstand ${esc(M.stand)}.${src ? ` <a href="${src.u}" target="_blank" rel="noopener">Roadmap im Fachportal</a>` : ''}${srcP ? ` · <a href="${srcP.u}" target="_blank" rel="noopener">Übersichts-PDF mit Phasen</a>` : ''}${srcD ? ` · <a href="${srcD.u}" target="_blank" rel="noopener">Detail-PDF mit Backlog</a>` : ''}. Die Roadmap ist eine Planung, keine Frist.</p></div>`;
      host.querySelectorAll('.rm-filter button').forEach(b => b.onclick = () => { f = b.dataset.a; render(); });
      host.querySelectorAll('.rm-item').forEach(el => { const t = () => { el.classList.toggle('open'); el.setAttribute('aria-expanded', el.classList.contains('open')); }; el.onclick = e => { if (e.target.tagName !== 'A') t(); }; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } }; });
    }
    render();
  });
})();
