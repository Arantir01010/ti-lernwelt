TI.stage({ n: 7, title: 'Praxis', sub: 'Alles zusammen: der Weg einer ePA-App an den Markt, Werkzeuge für Gutachten und das Abschlussquiz.' });

TI.module({
  id: 'kk-epa-app', stage: 7, order: 1, title: 'Wie eine Krankenkasse eine ePA-App an den Markt bringt', minutes: 22, icon: '🚀',
  short: 'Von der gesetzlichen Pflicht über Make-or-Buy, Zulassungen und Gutachten bis zum Store und Betrieb.',
  sim: 'kk-journey',
  html: `
<p class="memo">Eine Krankenkasse beantragt selbst selten eine Produktzulassung. Sie steuert aber ein Netz aus Herstellern, Betreibern, Gutachtern und Prüfstellen, und sie trägt gegenüber ihren Versicherten die Verantwortung.</p>
<p>Diese Seite fasst die Ergebnisse der vorigen Stufen zu einem Ablauf zusammen. Die Reihenfolge ist ein ${U('typisches Vorgehen, kein von der gematik vorgeschriebener Plan', 'Synthese aus den Verfahrensbeschreibungen; Projekte unterscheiden sich')}.</p>
${SIM('kk-journey')}
<h3>Die Phasen im Detail</h3>
<h4>1. Pflichten und Umfang klären</h4>
<ul>
<li>ePA und App anbieten (§§ 341 ff. SGB V), GesundheitsID anbieten (§ 291 SGB V) ${S('sgbv')}.</li>
<li>Funktionsumfang nach aktueller Produkttypversion: z. B. ePA 3.1.3 mit eMP, Push, Volltextsuche, Forschungsdatenfreigabe ${S('rm-q4-26')}.</li>
<li>Zusatzfunktionen der Kasse (Bonusprogramm, Postfach, Rechnungen …)? Sie sind Teil des Produktgutachtens ${S('info-gut-fdv')}.</li>
<li>Integrierte Module: TI-Messenger ePA, E-Rezept? Sie lösen eine Herstellerzulassung bzw. BSI-Bestätigung aus ${S('zul-fdv')}.</li>
</ul>
<h4>2. Make or Buy</h4>
<ul>
<li><b>Aktensystem:</b> praktisch immer bei einem zugelassenen Aktensystem-Anbieter, der für viele Kassen betreibt ${S('pz-aks')}.</li>
<li><b>App:</b> eigener Hersteller oder Dienstleister, oft auf Basis eines zugelassenen ePA-Moduls. Wird ein fremdes Modul eingebunden, muss der Gutachter bestätigen, dass Modul und Modulhersteller die Anforderungen erfüllen und das Modul korrekt integriert ist ${S('info-gut-fdv')}.</li>
<li><b>GesundheitsID:</b> eigener sektoraler IdP oder Dienstleister; braucht eine eigene Produktzulassung ${S('zul-idp')}.</li>
</ul>
<h4>3. Zulassungen und Nachweise</h4>
<div class="tw"><table>
<tr><th>Gegenstand</th><th>Nachweis</th><th>Gültigkeit</th></tr>
<tr><td>ePA-App (FdV)</td><td>Produktzulassung: EvT, Zulassungstests, Produktgutachten oder BSI-Zertifikat, bestätigtes SiGu zum Entwicklungsprozess</td><td>Produktgutachten 3 Jahre, BSI-Zertifikat 5 Jahre ${S('zul-fdv')}</td></tr>
<tr><td>Hersteller (bei TI-M/E-Rezept-Modulen)</td><td>Herstellerzulassung mit Prozessprüfung</td><td>–</td></tr>
<tr><td>Aktensystem</td><td>Produktzulassung, Bestätigung Betreiber, Anbieterzulassung</td><td>SiGu 3 Jahre ${S('zul-aks-betr', 'zul-sigu')}</td></tr>
<tr><td>Sektoraler IdP</td><td>Produktzulassung ${S('zul-idp')}</td><td>je nach Nachweis</td></tr>
<tr><td>TI-M-Fachdienst ePA</td><td>Produktzulassung ${S('zul-timfd')}</td><td>–</td></tr>
</table></div>
<h4>4. Datenschutz und Recht</h4>
<ul>
<li>${U('Datenschutz-Folgenabschätzung, Informationspflichten gegenüber Versicherten, Abstimmung mit der zuständigen Datenschutzaufsicht.', 'Allgemeine DSGVO-Pflichten; konkrete ePA-Informationspflichten im SGB V prüfen')}</li>
<li>Ombudsstelle für Versicherte ohne App einrichten.</li>
<li>Verträge mit Dienstleistern: Auftragsverarbeitung, Mitwirkung an Gutachten und Audits, Meldewege für Sicherheitsvorfälle.</li>
</ul>
<h4>5. Start</h4>
<ul>
<li>Bescheid abwarten, ggf. kontrollierte Inbetriebnahme mit Abschlussbericht ${S('zul-fdv')}.</li>
<li>Store-Veröffentlichung, Kommunikation, Support.</li>
</ul>
<h4>6. Betrieb und Weiterentwicklung</h4>
<ul>
<li>Jedes neue Release der Spezifikation (z. B. ePA 27) bringt eine neue Produkttypversion und eine Folgezulassung.</li>
<li>Impact-Assessment bei Änderungen; wesentliche Änderungen lösen neue Gutachten aus ${S('zul-sigu', 'info-gut-fdv')}.</li>
<li>Gutachten-Kalender: Ablaufdaten von SiGu, Produktgutachten, Zertifikaten.</li>
<li>Schwachstellenmanagement, Penetrationstests, Incident-Prozess.</li>
</ul>
${GUT(`<p>Als Begleiter einer Kasse bist du Übersetzer zwischen Fachbereich, IT, Herstellern und gematik. Drei Dinge entscheiden über den Zeitplan: (1) Die richtige Steckbrief-Version früh fixieren. (2) Abhängigkeiten zwischen Verfahren kennen, z. B. SiGu-Bestätigung vor Betreiber-Bestätigung. (3) Unabhängigkeit wahren: Wer berät, sollte nicht dasselbe begutachten.</p>`, 'Rolle der Begleitung')}
`,
  narration: `Wie bringt eine Krankenkasse eine ePA-App an den Markt? Die kurze Antwort: Sie steuert ein Netz aus Partnern und trägt die Verantwortung.
Am Anfang steht die gesetzliche Pflicht, eine ePA, eine App und eine GesundheitsID anzubieten. Dann klärt die Kasse den Umfang: Welche Funktionen verlangt die aktuelle Produkttypversion, welche Zusatzfunktionen will sie selbst anbieten, und sollen Module wie der TI-Messenger oder das E-Rezept in die App?
Danach Make or Buy. Das Aktensystem kommt praktisch immer von einem zugelassenen Anbieter. Die App baut ein Hersteller, oft mit einem fertigen ePA-Modul. Die GesundheitsID kommt aus einem eigenen oder eingekauften Identity Provider.
Dann laufen die Zulassungen: Die App braucht eine Produktzulassung mit Tests, Produktgutachten oder BSI-Zertifikat und ein bestätigtes Sicherheitsgutachten. Das Aktensystem braucht Produktzulassung, Betreiberbestätigung und Anbieterzulassung. Parallel laufen Datenschutz, Verträge und die Ombudsstelle.
Nach dem Bescheid geht die App in den Store. Und dann beginnt der Betrieb: Mit jedem neuen Release der Spezifikation kommt eine Folgezulassung, Gutachten laufen nach drei Jahren ab, und wesentliche Änderungen brauchen ein neues Gutachten.`,
  quiz: [
    { q: 'Wer beantragt die Produktzulassung der ePA-App?', a: ['Die Krankenkasse', 'Der Hersteller der App', 'Der Aktensystem-Betreiber'], c: 1, e: 'Die Kasse beauftragt und steuert; Antragsteller ist der Hersteller.' },
    { q: 'Was löst die Integration des TI-Messengers in die ePA-App zusätzlich aus?', a: ['Nichts', 'Eine Herstellerzulassung mit Prozessprüfung', 'Eine neue eGK'], c: 1, e: 'Laut gemZul_Prod_ePA_FdV.' },
    { q: 'Sind Zusatzfunktionen der Kasse Teil des Produktgutachtens?', a: ['Ja', 'Nein, nie', 'Nur bei Bonusprogrammen'], c: 0, e: 'Der Gutachter bewertet die gesamte App, mit Sonderregeln für Zusatzfunktionen.' }
  ],
  sources: ['sgbv', 'zul-fdv', 'zul-aks-betr', 'zul-idp', 'zul-timfd', 'zul-sigu', 'info-gut-fdv', 'pz-aks', 'rm-q4-26']
});

TI.module({
  id: 'werkzeugkasten', stage: 7, order: 2, title: 'Werkzeugkasten für Gutachten', minutes: 15, icon: '🧰',
  short: 'Prüfmatrix, Dokumentenliste, Interviewfragen, typische Feststellungen, Zeitplan.',
  html: `
<p class="memo">Hier liegen Vorlagen, die sich in TI-Gutachten bewährt haben. ${U('Sie sind Arbeitshilfen und keine Vorgaben der gematik.', 'Eigene Zusammenstellung')}</p>
<h3>Prüfmatrix (Spalten)</h3>
<div class="tw"><table>
<tr><th>Spalte</th><th>Inhalt</th></tr>
<tr><td>AFO-ID und Version</td><td>z. B. A_17397-01, aus dem Steckbrief der beantragten Version</td></tr>
<tr><td>Quelldokument</td><td>gemSpec, Kapitel</td></tr>
<tr><td>Kurztext der Anforderung</td><td>wörtlich oder sinngemäß, mit Schlüsselwort (MUSS, SOLL …)</td></tr>
<tr><td>Prüfmethode</td><td>Dokumentenprüfung, Interview, Inaugenscheinnahme, Stichprobe, technischer Test</td></tr>
<tr><td>Nachweis</td><td>Dokument, Version, Kapitel bzw. Beweisstück</td></tr>
<tr><td>Bewertung</td><td>erfüllt, teilweise erfüllt, nicht erfüllt, nicht anwendbar (mit Begründung)</td></tr>
<tr><td>Feststellung und Maßnahme</td><td>Abweichung, Frist, Nachprüfung</td></tr>
</table></div>
<button class="btn small ghost" data-dl="matrix">Prüfmatrix als CSV-Vorlage herunterladen</button>
<h3>Dokumentenliste (Auszug)</h3>
<ul>
<li>Sicherheitskonzept, Netzplan, Datenflussdiagramme, Systemgrenzen</li>
<li>Rollen- und Berechtigungskonzept, Vier-Augen-Regeln, Schlüsselmanagement, HSM-Betrieb</li>
<li>Entwicklungsprozess (SDL), Code-Review, Abhängigkeitsmanagement, Build- und Signaturprozess</li>
<li>Patch- und Schwachstellenmanagement, Penetrationstestberichte</li>
<li>Protokollierung und Monitoring, Incident-Management, Meldewege an die gematik</li>
<li>Betriebshandbuch, Notfallkonzept, Backup- und Wiederherstellungstests</li>
<li>Dienstleisterverträge mit Sicherheitsanforderungen, Nachweise der Dienstleister</li>
</ul>
<h3>Interviewfragen (Beispiele)</h3>
<ul>
<li>„Zeigen Sie mir, wie ein Schlüssel im HSM erzeugt wird und wer dabei anwesend ist.“</li>
<li>„Wie erfahren Sie von einer neuen Schwachstelle in einer verwendeten Bibliothek, und was passiert dann?“</li>
<li>„Wie wird eine neue Version der App freigegeben? Wer darf signieren?“</li>
<li>„Woran erkennen Sie, dass ein Administrator Daten abgezogen hat?“</li>
</ul>
<h3>Typische Feststellungen</h3>
<ul>
<li>Konzept beschreibt Soll-Zustand, Betrieb weicht ab (z. B. Firewall-Regeln).</li>
<li>Dokumente ohne Version oder Freigabe.</li>
<li>Dienstleister nicht vertraglich zur Mitwirkung verpflichtet.</li>
<li>Protokolle vorhanden, aber nicht ausgewertet.</li>
<li>Steckbrief-Version im Gutachten passt nicht zum Antrag.</li>
</ul>
<h3>Zeitplan (Richtwerte)</h3>
<p>${U('Je nach Umfang einige Wochen bis mehrere Monate vom Auftrag bis zur Einreichung; dazu kommt die Bewertung durch die gematik.', 'Angabe eines Prüfdienstleisters')} ${S('tuev-gut')}</p>
`,
  narration: `Im Werkzeugkasten findest du Vorlagen für die Praxis.
Das wichtigste Werkzeug ist die Prüfmatrix. Für jede Anforderung aus dem Steckbrief steht dort die Nummer mit Version, das Quelldokument, die Prüfmethode, der konkrete Nachweis, die Bewertung und gegebenenfalls die Feststellung mit Maßnahme.
Dazu kommen eine Dokumentenliste vom Sicherheitskonzept bis zum Notfallhandbuch, Beispielfragen für Interviews und eine Liste typischer Feststellungen. Ein Klassiker: Das Konzept beschreibt den Soll-Zustand, aber der Betrieb sieht anders aus.
Plane für ein Gutachten je nach Umfang einige Wochen bis mehrere Monate ein, plus die Bewertungszeit bei der gematik.`,
  quiz: [
    { q: 'Welche Bewertung braucht immer eine Begründung?', a: ['erfüllt', 'nicht anwendbar', 'beide nicht'], c: 1, e: 'Auch „erfüllt“ braucht einen Nachweis, „nicht anwendbar“ immer eine Begründung.' }
  ],
  sources: ['tuev-gut', 'zul-sigu']
});

TI.module({
  id: 'abschluss', stage: 7, order: 3, title: 'Abschlussquiz', minutes: 15, icon: '🏁', finalQuiz: true,
  short: '15 zufällige Fragen aus allen Stufen.',
  html: `<p class="memo">Fünfzehn zufällige Fragen aus allen Modulen. Ab 80 Prozent gilt die Lernwelt als abgeschlossen. Du kannst das Quiz beliebig oft wiederholen.</p>`,
  narration: `Zum Abschluss kommen fünfzehn zufällige Fragen aus allen Stufen. Ab achtzig Prozent hast du die Lernwelt bestanden. Viel Erfolg.`,
  quiz: [], sources: []
});
