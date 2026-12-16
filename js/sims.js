/* Simulationen. Neue Simulation: TI.sim('id', host => { ... }) und im Modul ${SIM('id')} einsetzen. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Reihenfolge-Spiel */
  function sequence(host, title, intro, steps) {
    let next = 0, err = 0, order;
    function render() {
      order = shuffle(steps.map((s, i) => i));
      next = 0; err = 0;
      host.innerHTML = `<div class="sim"><h3>${esc(title)}</h3><p>${intro}</p>
        <p class="current" aria-live="polite">Welcher Schritt kommt als Nächstes?</p>
        <ol class="seq"></ol><div class="pool"></div>
        <div class="actions"><button class="btn small ghost rs">Neu mischen</button><button class="btn small ghost sol">Lösung zeigen</button></div></div>`;
      const pool = host.querySelector('.pool'), seq = host.querySelector('.seq'), cur = host.querySelector('.current');
      order.forEach(i => {
        const b = document.createElement('button'); b.textContent = steps[i][0];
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
      host.innerHTML = `<div class="sim"><h3>${esc(title)}</h3><p>${intro}</p><div class="current" aria-live="polite"></div>
        <div class="pool bk">${buckets.map((b, j) => `<button data-j="${j}">${esc(b)}</button>`).join('')}</div>
        <p class="qe fb" aria-live="polite"></p>
        <div class="sortgame">${buckets.map(b => `<div class="bucket"><h4>${esc(b)}</h4></div>`).join('')}</div>
        <div class="actions"><button class="btn small ghost rs">Neu starten</button></div></div>`;
      const cur = host.querySelector('.current'), fb = host.querySelector('.fb'), bks = host.querySelectorAll('.bucket');
      const show = () => { cur.textContent = i < q.length ? `${i + 1}/${q.length}: ${q[i][0]}` : `Fertig: ${ok} von ${q.length} richtig.`; };
      host.querySelectorAll('.bk button').forEach(b => b.onclick = () => {
        if (i >= q.length) return; const it = q[i], j = +b.dataset.j, right = j === it[1];
        if (right) ok++;
        const d = document.createElement('div'); d.className = right ? 'ok' : 'bad'; d.textContent = it[0]; bks[it[1]].appendChild(d);
        fb.innerHTML = (right ? '✓ ' : `✗ Richtig wäre „${esc(buckets[it[1]])}“. `) + (it[2] || '');
        i++; show();
      });
      host.querySelector('.rs').onclick = render; show();
    }
    render();
  }

  TI.sim('afo-sort', h => sorter(h, 'Welches Dokument suche ich?', 'Ordne jede Frage dem Dokumenttyp zu, in dem du die Antwort findest.',
    ['Konzept (gemKPT)', 'Spezifikation (gemSpec)', 'Steckbrief (gemProdT/gemAnbT)', 'Verfahrensbeschreibung (gemZul)'], [
    ['Welche AFOs muss der Betreiber per Sicherheitsgutachten nachweisen?', 2, 'Der Steckbrief nennt Prüfverfahren je AFO.'],
    ['Wie läuft der Antrag für die Bestätigung eines Sicherheitsgutachtens ab?', 3, 'gemZul_Best_SiGu.'],
    ['Warum wurde PoPP eingeführt und wie ist die Grundidee?', 0, 'gemKPT_PoPP erklärt die Konzeption.'],
    ['Welche Schnittstellen muss der sektorale IdP genau bereitstellen?', 1, 'gemSpec_IDP_Sek.'],
    ['Wie lange ist ein Produktgutachten für die ePA-App gültig?', 3, 'gemZul_Prod_ePA_FdV: drei Jahre.'],
    ['Welche Produkttypversion gilt aktuell für den Basis-Consumer?', 2, 'Steckbriefe sind an PTV/ATV gebunden.'],
    ['Welche Netzwerkanforderungen gelten technisch für den Basis-Consumer?', 1, 'gemSpec_Basis_Consumer bzw. gemSpec_Net.'],
    ['Welche Verfahrensarten der Zulassung gibt es insgesamt?', 0, 'gemKPT_Zul, das Zulassungskonzept.']]));

  TI.sim('nachweis-sort', h => sorter(h, 'Welcher Nachweis passt?', 'Ordne jeden Prüfgegenstand der passenden Nachweisart zu.',
    ['Sicherheitsgutachten', 'Produktgutachten / BSI-Zertifikat', 'Testlabor der gematik', 'Prozessprüfung Betrieb (gematik)'], [
    ['Die App speichert Tokens nur im sicheren Schlüsselspeicher des Geräts.', 1, 'Eigenschaft des Produkts.'],
    ['Der Hersteller hat einen sicheren Entwicklungsprozess mit Code-Reviews.', 0, 'Herstellungsprozess.'],
    ['Die App setzt alle Anwendungsfälle der Spezifikation interoperabel um.', 2, 'EvT und Zulassungstests.'],
    ['Der Betreiber hat ein Betriebshandbuch und gelebte Betriebsprozesse.', 3, 'Abteilung Operations prüft die betriebliche Eignung.'],
    ['Schlüssel im HSM werden nur im Vier-Augen-Prinzip erzeugt.', 0, 'Betriebsprozess mit Sicherheitsbezug.'],
    ['Die App verwendet ausschließlich zugelassene Krypto-Verfahren.', 1, 'Produkteigenschaft.'],
    ['Schwachstellen in Bibliotheken werden binnen festgelegter Fristen behoben.', 0, 'Prozess des Herstellers.'],
    ['Die Protokollierung der App enthält keine Gesundheitsdaten.', 1, 'Produkteigenschaft.']]));

  TI.sim('zul-flow', h => sequence(h, 'Zulassung einer ePA-App in die richtige Reihenfolge bringen', 'Klicke die Schritte in der Reihenfolge, in der sie im Verfahren passieren.', [
    ['Antrag im Fachportal', 'Der Hersteller beantragt die Produktzulassung (und ggf. Herstellerzulassung in einem Antrag).', 'Am Anfang steht immer der Antrag.'],
    ['Verfahrensschlüssel erhalten', 'Die Zulassungsstelle bestätigt den Eingang und vergibt den VFS.', 'Der VFS kommt direkt nach dem Antrag.'],
    ['Vollständigkeitsprüfung', 'Die Zulassungsstelle prüft Antrag und Nachweise.'],
    ['Eigenverantwortliche Tests (EvT)', 'Der Hersteller testet bis 100 % Abdeckung und signiert den Testbericht.'],
    ['Zulassungstests im Testlabor', 'Funktion und Interoperabilität werden durch das Testlabor geprüft.', 'Das Testlabor prüft nach den EvT.'],
    ['Sicherheitsnachweise bewerten', 'Produktgutachten oder BSI-Zertifikat sowie bestätigtes Sicherheitsgutachten.'],
    ['Bescheid', 'Zulassung als Verwaltungsakt, ggf. mit Nebenbestimmungen.'],
    ['Kontrollierte Inbetriebnahme', 'Bei Nebenbestimmungen: Umsetzungsbeschreibung und Abschlussbericht.', 'Die KIB folgt dem Bescheid.']]));

  TI.sim('popp-flow', h => sequence(h, 'PoPP-Ablauf nachbauen', 'In welcher Reihenfolge entsteht und wirkt ein PoPP-Token?', [
    ['eGK einlesen', 'Die Versicherte ist vor Ort, die Karte wird gelesen (Terminal oder NFC).'],
    ['Einrichtung authentisiert sich', 'Mit SMC-B oder SM-B gegenüber dem PoPP-Dienst.'],
    ['Versicherte authentisiert sich', 'Über die eGK (bzw. künftig GesundheitsID).'],
    ['Token wird ausgestellt', 'Erst nach beidseitiger Authentisierung, signiert und an die Einrichtung gebunden.', 'Das Token kommt erst, wenn beide Seiten authentisiert sind.'],
    ['Anfrage über ZETA', 'Das Primärsystem schickt die Anfrage mit Token über den ZETA-Client.'],
    ['Fachdienst prüft und antwortet', 'ZETA-Guard und Fachdienst prüfen Token und Richtlinie, dann gibt es Zugriff.']]));

  TI.sim('kk-journey', h => sequence(h, 'Der Weg der ePA-App: Bring die Phasen in Reihenfolge', 'Ein typischer Projektverlauf aus Sicht der Krankenkasse.', [
    ['Pflichten und Umfang klären', 'Gesetzliche Pflichten, Produkttypversion, Zusatzfunktionen, integrierte Module (TI-M, E-Rezept).'],
    ['Make or Buy entscheiden', 'Aktensystem-Anbieter, App-Hersteller, ePA-Modul, IdP-Dienstleister auswählen.'],
    ['Verträge und Datenschutz', 'Auftragsverarbeitung, Mitwirkungspflichten bei Gutachten, DSFA, Ombudsstelle.'],
    ['Steckbrief-Version fixieren und Gap-Analyse', 'Prüfmatrix für alle AFOs; Lücken schließen, bevor Gutachter starten.', 'Erst wenn Partner und Verträge stehen, lohnt die detaillierte Gap-Analyse.'],
    ['Anträge stellen, VFS erhalten', 'Hersteller (Produkt-/Herstellerzulassung), Betreiber (Bestätigung, Anbieterzulassung).'],
    ['Tests, Gutachten, BSI-Prüfung', 'EvT, Testlabor, Produktgutachten oder BSI-Zertifikat, Sicherheitsgutachten.'],
    ['Bescheid und ggf. KIB', 'Zulassung erteilt; bei Nebenbestimmungen kontrollierte Inbetriebnahme.'],
    ['Store-Release und Start', 'Veröffentlichung, Kommunikation an Versicherte, Support.'],
    ['Betrieb und Folgezulassungen', 'Neue Releases (z. B. ePA 27), Impact-Assessments, Gutachten-Kalender, Schwachstellenmanagement.']]));

  /* Zertifikatskette */
  TI.sim('cert-chain', host => {
    const cases = [
      { n: 'SMC-B einer Praxis', sig: true, tsl: true, time: true, ocsp: true },
      { n: 'Zertifikat eines Konnektors von 2020', sig: true, tsl: true, time: false, ocsp: true },
      { n: 'Zertifikat einer unbekannten CA', sig: true, tsl: false, time: true, ocsp: null },
      { n: 'HBA nach Verlustmeldung', sig: true, tsl: true, time: true, ocsp: false },
      { n: 'Manipuliertes Zertifikat', sig: false, tsl: true, time: true, ocsp: null }
    ];
    let i = 0, score = 0;
    const checks = [['sig', 'Signatur der ausstellenden CA gültig?'], ['tsl', 'Ausstellende CA in der TSL?'], ['time', 'Im Gültigkeitszeitraum?'], ['ocsp', 'OCSP: nicht gesperrt?']];
    function render() {
      const c = cases[i];
      host.innerHTML = `<div class="sim"><h3>Zertifikat prüfen: vertrauen oder nicht?</h3><p>Fall ${i + 1} von ${cases.length}: <b>${c.n}</b>. Entscheide, bevor du die Prüfschritte aufdeckst.</p>
        <div class="actions"><button class="btn small yes">Vertrauen</button><button class="btn small ghost no">Nicht vertrauen</button></div><div class="res"></div></div>`;
      const decide = trust => {
        const valid = c.sig && c.tsl && c.time && c.ocsp; const right = trust === !!valid; if (right) score++;
        let stop = false;
        host.querySelector('.res').innerHTML = `<ol class="seq">${checks.map(([k, t]) => {
          if (stop) return `<li><b>${t}</b><small>nicht mehr nötig</small></li>`;
          const ok = c[k]; if (!ok) stop = true;
          return `<li class="${ok ? 'ok' : 'bad'}"><b>${t}</b><small>${ok ? 'ja' : 'nein: Prüfung bricht ab'}</small></li>`;
        }).join('')}</ol><p class="qscore">${right ? '✓ Richtig entschieden.' : '✗ Falsch entschieden.'} ${valid ? 'Das Zertifikat ist vertrauenswürdig.' : 'Dem Zertifikat darf nicht vertraut werden.'}</p>
        ${i < cases.length - 1 ? '<button class="btn small nx">Nächster Fall</button>' : `<p>Ergebnis: ${score} von ${cases.length}.</p><button class="btn small ghost again">Nochmal</button>`}`;
        host.querySelectorAll('.yes,.no').forEach(b => b.disabled = true);
        const nx = host.querySelector('.nx'); if (nx) nx.onclick = () => { i++; render(); };
        const ag = host.querySelector('.again'); if (ag) ag.onclick = () => { i = 0; score = 0; render(); };
      };
      host.querySelector('.yes').onclick = () => decide(true); host.querySelector('.no').onclick = () => decide(false);
    }
    render();
  });

  /* Roadmap */
  TI.sim('roadmap', host => {
    const R = TI.roadmap, A = R.areas; let f = '';
    function render() {
      host.innerHTML = `<div class="rm-filter" role="group" aria-label="Bereich filtern"><button data-a="" aria-pressed="${!f}">Alle</button>${Object.entries(A).map(([k, a]) => `<button data-a="${k}" aria-pressed="${f === k}"><span style="color:${a.c}">●</span> ${a.n}</button>`).join('')}</div>
      <div class="rm">${R.meta.halves.map(hv => `<div class="rm-col"><h3>${hv}</h3>${R.items.filter(it => it.h === hv && (!f || it.area === f)).map(it => `
        <div class="rm-item" style="--c:${A[it.area].c}" tabindex="0" role="button" aria-expanded="false"><b>${esc(it.n)}</b><span>${esc(it.d)}</span><em>${esc(it.phase)}</em>
        <span class="more">${TI.byId[it.mod] ? `<a href="#m/${it.mod}">→ Modul „${esc(TI.byId[it.mod].title)}“</a>` : ''}</span></div>`).join('') || '<p class="src">Keine Einträge.</p>'}</div>`).join('')}</div>
      <h3>Weitere Vorhaben ohne Halbjahresangabe</h3><div class="tw"><table><tr><th>Vorhaben</th><th>Phase (Q4 2026)</th></tr>${R.later.map(l => `<tr><td>${esc(l[0])}</td><td>${esc(l[1])}</td></tr>`).join('')}</table></div>
      <p class="src">Quelle: gematik OneRoadmap Q4 2026, Stand ${R.meta.stand}. <a href="${TI.sources[R.meta.src].u}" target="_blank" rel="noopener">Zur Roadmap im Fachportal</a></p>`;
      host.querySelectorAll('.rm-filter button').forEach(b => b.onclick = () => { f = b.dataset.a; render(); });
      host.querySelectorAll('.rm-item').forEach(el => { const t = () => { el.classList.toggle('open'); el.setAttribute('aria-expanded', el.classList.contains('open')); }; el.onclick = e => { if (e.target.tagName !== 'A') t(); }; el.onkeydown = e => { if (e.key === 'Enter') t(); }; });
    }
    render();
  });
})();
