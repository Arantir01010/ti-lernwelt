TI.stage({ n: 6, title: 'Zulassung und Gutachten', sub: 'Wie ein Zulassungsverfahren abläuft, wie man ein Gutachten bewertet, wie es zur Bestätigung kommt und welche Rolle BSI TR-03161 und C5 spielen.' });

TI.module({
  id: 'zulassung', stage: 6, order: 1, title: 'Zulassungsverfahren der gematik', minutes: 18, icon: 'check',
  short: 'Produktzulassung, Anbieterzulassung, Bestätigungen: Verfahrensgruppen, Nachweise, Verfahrensschlüssel, Bescheid und kontrollierte Inbetriebnahme.',
  sim: 'zul-flow',
  goals: [
    'Du unterscheidest Produktzulassung, Anbieterzulassung und Bestätigung und kennst ihre Rechtsgrundlagen.',
    'Du findest im Zulassungskonzept die Verfahrensgruppen, die eine Krankenkasse betreffen.',
    'Du beschreibst den Ablauf einer Zulassung am Beispiel der ePA-App, einschließlich kontrollierter Inbetriebnahme.',
    'Du kennst die Fristen, die es gibt, und weißt, wo es keine gibt.'
  ],
  pre: ['grundbegriffe', 'epa'],
  key: [
    'Jede Zulassung und jede Bestätigung ist ein Verwaltungsakt. Für die Anbieterzulassung verlangt das Konzept ein transparentes und diskriminierungsfreies Verfahren.',
    'Produkte weisen funktionale Eignung, Interoperabilität und sicherheitstechnische Eignung nach, Anbieter betriebliche und sicherheitstechnische Eignung.',
    'Der Verfahrensschlüssel (VFS) verbindet Antrag, Gutachten und Bescheid.',
    'Die Umsetzungsbeschreibung für die kontrollierte Inbetriebnahme kommt vor dem Bescheid, Abschlussbericht und Abschlussgespräch danach.'
  ],
  html: `
<p class="memo">Die gematik prüft in drei Verfahrensarten: Produktzulassung, Anbieterzulassung und Bestätigung. Jede Zulassung und jede Bestätigung ist ein Verwaltungsakt. Für die Anbieterzulassung verlangt das Zulassungskonzept ein transparentes und diskriminierungsfreies Verfahren ${S('kpt-zul')}. Dieses Modul zeigt, wie ein Verfahren abläuft.</p>
<h2>Verfahrensarten zur Wiederholung</h2>
<p>Die Begriffe kennst du aus dem Modul ${ML('grundbegriffe', 'Grundbegriffe der Zulassung')}. Hier stehen sie mit ihren Rechtsgrundlagen.</p>
<div class="tw"><table>
<tr><th>Verfahren</th><th>Wofür</th><th>Rechtsgrundlage</th></tr>
<tr><td><b>Produktzulassung</b></td><td>Komponenten und Dienste der TI, zentral und dezentral</td><td>§ 325 SGB V ${S('sgbv-325')}</td></tr>
<tr><td><b>Anbieterzulassung</b></td><td>Anbieter von Betriebsleistungen, etwa Betreiber zentraler Dienste</td><td>§ 324 SGB V ${S('sgbv-324')}</td></tr>
<tr><td><b>Bestätigung</b></td><td>Weitere Gegenstände, zum Beispiel Sicherheitsgutachten oder der Betreiber eines Aktensystems</td><td>Je nach Gegenstand ${S('kpt-zul')}</td></tr>
</table></div>
<p>Für Krankenkassen sind neben Produkt- und Anbieterzulassung vor allem die Verfahrensgruppen 7 bis 11 des Zulassungskonzepts wichtig: Kartenpersonalisierung, VSDM-Schnittstellen, eGK-Prozesse, Sicherheitsgutachten und der Betreiber eines Aktensystems ${S('kpt-zul')}.</p>
${DEEP('Alle elf Verfahrensgruppen des Zulassungskonzepts', `<p>Das Zulassungskonzept gemKPT_Zul ordnet alle Verfahren in elf Gruppen ${S('kpt-zul')}:</p>
<div class="tw"><table>
<tr><th>Gruppe</th><th>Gegenstand</th></tr>
<tr><td>1</td><td>Produkte (Produktzulassung)</td></tr>
<tr><td>2</td><td>Anbieter von Betriebsleistungen (Anbieterzulassung nach § 324 SGB V)</td></tr>
<tr><td>3</td><td>Bestätigung weiterer Anwendungen (§ 327 Abs. 3 SGB V)</td></tr>
<tr><td>4</td><td>Bestätigung ISiK und ISiP</td></tr>
<tr><td>5</td><td>Bestätigung der Konformität von Primärsystemen zur Konnektorschnittstelle (KOPs)</td></tr>
<tr><td>6</td><td>Bestätigung Primärsystem TI</td></tr>
<tr><td>7</td><td>Personalisierungsdaten von Karten</td></tr>
<tr><td>8</td><td>VSDM-Schnittstellen der Krankenkassen</td></tr>
<tr><td>9</td><td>Herausgabe- und Nutzungsprozesse der eGK</td></tr>
<tr><td>10</td><td>Sicherheitsgutachten</td></tr>
<tr><td>11</td><td>Betreiber eines ePA-Aktensystems</td></tr>
</table></div>
<p>Für Krankenkassen sind neben Produkt- und Anbieterzulassung vor allem die Gruppen 7 bis 11 interessant, weil sie Prozesse betreffen, für die eine Kasse selbst oder ihre Dienstleister verantwortlich sind.</p>`)}
<h2>Was nachgewiesen wird</h2>
<div class="cards">
<div class="card"><h4>Produkte</h4><p>Funktionale Eignung, Interoperabilität und sicherheitstechnische Eignung. Bei dezentralen Produkten wie Karten oder Konnektoren zusätzlich elektrische, mechanische und physikalische Eigenschaften ${S('kpt-zul')}.</p></div>
<div class="card"><h4>Anbieter</h4><p>Betriebliche Eignung, etwa Verfügbarkeit, und sicherheitstechnische Eignung, in der Regel über ein bestätigtes Sicherheitsgutachten ${S('kpt-zul', 'zul-anb', 'zul-sigu')}.</p></div>
<div class="card"><h4>Qualifizierte Vertrauensdienste</h4><p>Wo eIDAS gilt, etwa bei Zertifikaten für die qualifizierte elektronische Signatur, prüft eine Konformitätsbewertungsstelle. Über den Qualifikationsstatus entscheidet die Bundesnetzagentur ${S('kpt-zul')}.</p></div>
</div>
<h2>Ablauf am Beispiel der ePA-App</h2>
<ol class="steps">
<li><b>Antrag</b> über das Fachportal. Die Zulassungsstelle bestätigt den Eingang und teilt den <b>Verfahrensschlüssel (VFS)</b> mit. Er dient der weiteren Kommunikation im Verfahren ${S('zul-fdv')}.</li>
<li><b>Prüfung auf Vollständigkeit</b> und Korrektheit der Unterlagen.</li>
<li><b>Eigenverantwortliche Tests (EvT):</b> Der Hersteller testet selbst und reicht einen unterschriebenen EvT-Bericht ein.</li>
<li><b>Zulassungstest</b> durch das Testlabor der gematik.</li>
<li><b>Sicherheitsnachweise:</b> ein bestätigtes Sicherheitsgutachten des Herstellers aus einem vorgelagerten Verfahren, nachgewiesen als Kopie oder über seine Nummer, und für das Produkt entweder ein Produktgutachten oder eine IT-Sicherheitsprüfung mit Zertifikat des BSI ${S('zul-fdv')}.</li>
<li><b>Herstellerzulassung</b> mit Prozessprüfung, wenn Module auf Basis des TI-Messenger-ePA-Clients oder des E-Rezept-FdV eingebunden sind.</li>
<li><b>Umsetzungsbeschreibung</b> für die kontrollierte Inbetriebnahme (KIB) einreichen, noch vor der Zulassung.</li>
<li><b>Bescheid</b>, gegebenenfalls mit Nebenbestimmungen.</li>
<li><b>KIB</b>, danach <b>Abschlussbericht</b> und <b>Abschlussgespräch</b> ${S('zul-fdv')}.</li>
</ol>
<p>Eine starre Reihenfolge für Tests und Produktgutachten legt die Verfahrensbeschreibung nicht fest. Vorgelagert ist die Bestätigung des Sicherheitsgutachtens, denn sie läuft in einem eigenen Verfahren ${S('zul-fdv')}.</p>
<h3>Übung: Ablauf ordnen</h3>
${SIM('zul-flow')}
<h2>Fristen</h2>
<ul>
<li><b>Anbieterzulassung:</b> Entscheidung innerhalb von vier Wochen nach vollständigen Nachweisen, einmal um vier Wochen verlängerbar ${S('zul-anb')}.</li>
<li><b>Bestätigung eines Sicherheitsgutachtens:</b> keine festen Fristen. Wirkt der Antragsteller nicht mit, wird die Bestätigung abgelehnt ${S('zul-sigu')}.</li>
</ul>
${ZUL([
  ['Produkt (z. B. ePA-App, Aktensystem, Konnektor)', 'Produktzulassung (Gruppe 1)', 'Hersteller', 'Funktion, Interoperabilität, Sicherheit laut Produkttypsteckbrief'],
  ['Betrieb eines zentralen Dienstes', 'Anbieterzulassung (Gruppe 2)', 'Anbieter', 'Betriebliche und sicherheitstechnische Eignung laut Anbietertypsteckbrief'],
  ['Sicherheitsgutachten', 'Bestätigung (Gruppe 10) ' + S('zul-sigu'), 'Hersteller oder Anbieter, dessen Prozesse begutachtet wurden', 'Gutachten eines anerkannten Sicherheitsgutachters mit VFS'],
  ['Betreiber eines Aktensystems', 'Bestätigung (Gruppe 11) ' + S('zul-aks-betr'), 'Betreiber', 'Zugelassenes Aktensystem, bestätigtes Sicherheitsgutachten, Prozessprüfung, Betriebshandbuch']
], 'Die Verfahren auf einen Blick')}
${GUT(`<p>Der VFS ist der rote Faden: Er gehört ins Sicherheitsgutachten, und das Gutachten wird mit diesem Bezug bei der Zulassungsstelle eingereicht ${S('zul-sigu')}. Kläre vor Beginn mit dem Auftraggeber, ob der Antrag gestellt ist und welche Steckbrief-Version beantragt wurde. Ohne VFS lässt sich das Gutachten keinem Verfahren zuordnen.</p>`)}
`,
  narration: `Die gematik kennt drei Verfahrensarten. Die Produktzulassung gilt Produkten, zum Beispiel einer ePA-App oder einem Konnektor. Die Anbieterzulassung brauchen Anbieter, die einen Dienst betreiben. Und mit Bestätigungen prüft die gematik weitere Dinge, etwa ein Sicherheitsgutachten, den Betreiber eines Aktensystems oder die Kartenprozesse einer Krankenkasse. Jede Zulassung und jede Bestätigung ist ein Verwaltungsakt.
Produkte weisen nach, dass sie funktionieren, mit anderen zusammenarbeiten und sicher sind. Anbieter weisen nach, dass sie zuverlässig und sicher betreiben.
Am Beispiel der ePA-App: Der Antrag läuft über das Fachportal, und der Antragsteller bekommt einen Verfahrensschlüssel. Der Hersteller testet selbst und reicht einen Testbericht ein, danach testet das Testlabor der gematik. Für die Sicherheit braucht es ein bestätigtes Sicherheitsgutachten des Herstellers, das in einem eigenen, vorgelagerten Verfahren bestätigt wurde, und für die App selbst ein Produktgutachten oder ein Zertifikat des BSI. Sind Messenger oder E-Rezept eingebaut, kommt eine Herstellerzulassung mit Prozessprüfung dazu. Noch vor der Zulassung wird beschrieben, wie die kontrollierte Inbetriebnahme abläuft. Dann kommt der Bescheid, danach die kontrollierte Inbetriebnahme mit Abschlussbericht und Abschlussgespräch.
Eine feste Frist gibt es für die Anbieterzulassung: vier Wochen nach vollständigen Unterlagen, einmal verlängerbar.`,
  quiz: [
    { q: 'Was erhält der Antragsteller nach Antragseingang?', a: ['Einen Verfahrensschlüssel (VFS)', 'Ein Zertifikat', 'Einen Heilberufsausweis'], c: 0, e: 'Der VFS dient der Kommunikation im Verfahren und gehört unter anderem ins Sicherheitsgutachten.' },
    { q: 'Wann wird die Umsetzungsbeschreibung für die kontrollierte Inbetriebnahme eingereicht?', a: ['Nach dem Abschlussgespräch', 'Vor der Zulassung', 'Gar nicht'], c: 1, e: 'Danach folgen Bescheid, KIB, Abschlussbericht und Abschlussgespräch.' },
    { q: 'Für welches Verfahren gibt es eine feste Entscheidungsfrist?', a: ['Bestätigung eines Sicherheitsgutachtens', 'Anbieterzulassung', 'Keines'], c: 1, e: 'Vier Wochen nach vollständigen Nachweisen, einmal um vier Wochen verlängerbar.' },
    { q: 'Ein Dienstleister betreibt das Aktensystem für eine Kasse. Welches Verfahren durchläuft er?', a: ['Eine Produktzulassung', 'Eine Bestätigung als Betreiber eines Aktensystems', 'Keines, das erledigt die Kasse'], c: 1, e: 'Die gematik prüft dabei unter anderem ein bestätigtes Sicherheitsgutachten, eine Prozessprüfung und das Betriebshandbuch.' },
    { q: 'Wann braucht der Hersteller einer ePA-App zusätzlich eine Herstellerzulassung?', a: ['Immer', 'Wenn er TI-Messenger- oder E-Rezept-Module einbindet', 'Nur bei iOS-Apps'], c: 1, e: 'Dann kommt eine Prozessprüfung hinzu.' }
  ],
  sources: ['kpt-zul', 'sgbv-324', 'sgbv-325', 'zul-fdv', 'zul-anb', 'zul-sigu', 'zul-aks-betr']
});

TI.module({
  id: 'gutachten', stage: 6, order: 2, title: 'Gutachten bewerten', minutes: 18, icon: 'magnifier',
  short: 'Sicherheitsgutachten und Produktgutachten, Umsetzungsstatus und Sicherheitsbewertung, die zehn Prüfmethoden und wie man eine Feststellung einordnet.',
  sim: 'befund-bewerten',
  goals: [
    'Du grenzt Sicherheitsgutachten und Produktgutachten voneinander ab.',
    'Du bewertest eine Anforderung mit Umsetzungsstatus und Sicherheitsbewertung nach der gematik-Richtlinie.',
    'Du wählst passende Prüfmethoden und kennst ihre Kürzel.',
    'Du schreibst eine Zeile der Prüfmatrix so, dass ein Dritter das Ergebnis nachvollziehen kann.'
  ],
  pre: ['zulassung', 'isms'],
  key: [
    'Das Sicherheitsgutachten prüft vor allem Betriebsumgebung und Prozesse, das Produktgutachten eine konkrete IT-Lösung in der Tiefe, bis zu Quellcode und Penetrationstest.',
    'Umsetzungsstatus: umgesetzt, teilweise umgesetzt, nicht umgesetzt, nicht anwendbar. Sicherheitsbewertung: OK, NC-A, NC-B, PI.',
    'NC-A: Schutzziele stark gefährdet, erheblicher Schaden zu erwarten. NC-B: Schutzziele beeinträchtigt, mittelfristig zu schließen.',
    'Was im Konzept steht, wird im Betrieb nachgeprüft. Jede Bewertung braucht Methode, Fundstelle und Begründung.'
  ],
  html: `
<p class="memo">Die Richtlinie der gematik zur Prüfung der Sicherheitseignung (gemRL_PruefSichEig_DS) legt fest, wie Gutachten in der TI prüfen und bewerten. Dieses Modul zeigt das Handwerk, das nächste Modul den Weg des fertigen Gutachtens zur Bestätigung ${S('rl-pruefsicheig')}.</p>
<h2>Zwei Gutachtentypen</h2>
<div class="cards">
<div class="card"><h4>Sicherheitsgutachten</h4><p>Schwerpunkt sind die Anforderungen an eine sichere Betriebsumgebung, etwa Rechenzentren und Entwicklungsstandorte, und vor allem die Prozesse der Informationssicherheit. Hard- und Software werden nachrangig betrachtet ${S('rl-pruefsicheig')}.</p></div>
<div class="card"><h4>Produktgutachten</h4><p>Schwerpunkt ist die vertiefte sicherheitstechnische Prüfung einer konkreten IT-Lösung, einschließlich Quellcode-Analyse und Penetrationstests. Die umgebenden Maßnahmen sind nur ein begleitender Teil ${S('rl-pruefsicheig')}.</p></div>
</div>
<p>Die zwei Fragen aus dem Modul ${ML('isms', 'Informationssicherheit organisieren')} passen genau dazu: Das Produktgutachten fragt, ob etwas richtig gebaut ist. Das Sicherheitsgutachten fragt, ob ein gelebter Prozess es richtig hält.</p>
<h2>Umsetzungsstatus</h2>
<div class="tw"><table>
<tr><th>Status</th><th>Bedeutung</th></tr>
<tr><td>Umgesetzt</td><td>Alle Maßnahmen sind vollständig, wirksam und angemessen.</td></tr>
<tr><td>Teilweise umgesetzt</td><td>Einige Maßnahmen fehlen. Zu beurteilen ist, wie schwer der Mangel wiegt.</td></tr>
<tr><td>Nicht umgesetzt</td><td>Die Maßnahmen decken die Anforderung überwiegend nicht ab.</td></tr>
<tr><td>Nicht anwendbar</td><td>Die Anforderung steht im Steckbrief, passt aber nicht zum Prüfgegenstand. Die Begründung muss nachvollziehbar sein und nennen, wer stattdessen verantwortlich ist.</td></tr>
</table></div>
<p>SOLL-Anforderungen sind nicht zwingend. Wer sie nicht umsetzt, muss das aber begründen. Einfach übergehen ist unzulässig ${S('rl-pruefsicheig')}.</p>
<h2>Sicherheitsbewertung</h2>
<div class="tw"><table>
<tr><th>Kürzel</th><th>Bedeutung</th></tr>
<tr><td><b>OK</b></td><td>Kein Sicherheitsmangel, die Anforderung ist vollständig erfüllt.</td></tr>
<tr><td><b>NC-A</b></td><td>Schwerwiegender Sicherheitsmangel: Die Schutzziele sind stark gefährdet, ein erheblicher Schaden ist zu erwarten. Die Lücke muss unverzüglich geschlossen werden.</td></tr>
<tr><td><b>NC-B</b></td><td>Sicherheitsmangel, der mittelfristig zu schließen ist: Die Erreichung der Schutzziele ist beeinträchtigt und nicht ausreichend gewährleistet.</td></tr>
<tr><td><b>PI</b></td><td>Sicherheitsempfehlung: umgesetzt, aber mit Verbesserungspotenzial.</td></tr>
</table></div>
<p>${S('rl-pruefsicheig')}</p>
${BOX(`<div class="tw"><table>
<tr><th>Umsetzungsstatus</th><th>Typische Sicherheitsbewertung</th></tr>
<tr><td>Umgesetzt</td><td>OK, mit Verbesserungspotenzial PI</td></tr>
<tr><td>Teilweise umgesetzt</td><td>NC-B oder NC-A, je nachdem, wie stark die Schutzziele betroffen sind</td></tr>
<tr><td>Nicht umgesetzt</td><td>In der Regel NC-A, NC-B nur bei geringer Auswirkung</td></tr>
<tr><td>Nicht anwendbar</td><td>Keine Mängelbewertung, aber eine nachvollziehbare Begründung</td></tr>
</table></div><p>Das ist eine Faustregel dieser Lernwelt, keine Tabelle der Richtlinie. Entscheidend ist immer die Begründung im Einzelfall.</p>`, 'Status und Bewertung zusammen lesen')}
<h2>Prüfmethoden</h2>
<p>Die Richtlinie definiert zehn Prüfmethoden mit festen Kürzeln. Im Gutachten steht zu jeder Anforderung, womit sie geprüft wurde ${S('rl-pruefsicheig')}.</p>
<div class="tw"><table>
<tr><th>Kürzel</th><th>Methode</th><th>Kurz erklärt</th></tr>
<tr><td>DOK</td><td>Aktenanalyse</td><td>Unterlagen auf Aktualität, Vollständigkeit und Anwendbarkeit prüfen</td></tr>
<tr><td>DA</td><td>Datenanalyse</td><td>Logs oder Konfigurationen mit Soll-Werten vergleichen</td></tr>
<tr><td>SCA</td><td>Quellcode-Analyse</td><td>Umsetzung im Quellcode prüfen, manuell oder mit Werkzeugen</td></tr>
<tr><td>BE</td><td>Befragung</td><td>Strukturiert mündlich oder schriftlich</td></tr>
<tr><td>IB</td><td>Inaugenscheinnahme und Beobachtung</td><td>Systematisch hinsehen oder explorativ beobachten</td></tr>
<tr><td>INF</td><td>Prüfung physischer Schutzmaßnahmen</td><td>Wirken Zutrittsschutz und Co. in der Praxis? Nichts zerstören</td></tr>
<tr><td>TP</td><td>Technische Prüfung ohne eigenen Systemzugriff</td><td>Der Auftraggeber führt aus, der Gutachter beobachtet</td></tr>
<tr><td>TP+</td><td>Technische Prüfung mit Systemzugriff</td><td>Der Gutachter prüft selbst mit administrativem Zugriff</td></tr>
<tr><td>PEN</td><td>Penetrationstest</td><td>Schwachstellen dynamisch ausnutzen. Ein reiner Scan genügt nicht</td></tr>
<tr><td>ZER</td><td>Verwendung bestehender Nachweise</td><td>Zertifikate oder Prüfberichte nutzen. Der Gutachter bleibt verantwortlich</td></tr>
</table></div>
<h3>Methoden kombinieren</h3>
<p>${U('Die folgende Zuordnung ist eine Arbeitshilfe dieser Lernwelt.', 'Eigene Zusammenstellung. Die Richtlinie definiert die Methoden, schreibt aber keine Kombination je Anforderungsart vor.')}</p>
<div class="tw"><table>
<tr><th>Art der Anforderung</th><th>Sinnvolle Kombination</th></tr>
<tr><td>Prozess, etwa Patch- oder Schlüsselmanagement</td><td>DOK, dann BE und IB: Steht es im Konzept, und wird es gelebt?</td></tr>
<tr><td>Konfiguration, etwa Firewall oder TLS</td><td>TP oder TP+ und DA</td></tr>
<tr><td>Produkteigenschaft, etwa Kryptografie in der App</td><td>SCA und PEN</td></tr>
<tr><td>Physischer Schutz</td><td>INF und IB</td></tr>
<tr><td>Vorhandenes Zertifikat oder Testat</td><td>ZER, mit Prüfung von Geltungsbereich und Datum. Ein früheres Vollgutachten zählt bei der Neubegutachtung nach drei Jahren nicht ${S('rl-pruefsicheig')}</td></tr>
</table></div>
<h2>Eine Zeile der Prüfmatrix</h2>
<p>So kann eine bewertete Zeile aussehen. Anforderung und Befund sind ausgedacht.</p>
<div class="tw"><table>
<tr><th>Feld</th><th>Inhalt</th></tr>
<tr><td>Anforderung</td><td>A_99999-01 (fiktiv): Sicherheitsrelevante Patches MÜSSEN innerhalb einer festgelegten Frist eingespielt werden.</td></tr>
<tr><td>Prüfmethoden</td><td>DOK, DA, BE</td></tr>
<tr><td>Nachweise</td><td>Patchrichtlinie Version 3.2, Kapitel 4; Auszug aus dem Ticketsystem für sechs Monate; Gespräch mit dem Betriebsleiter</td></tr>
<tr><td>Befund</td><td>Die Richtlinie legt sieben Tage für kritische Patches fest. Zwei von 25 kritischen Patches kamen nach 19 und 23 Tagen. Ursache war eine fehlende Vertretung, sie ist seit drei Wochen behoben.</td></tr>
<tr><td>Umsetzungsstatus</td><td>Teilweise umgesetzt</td></tr>
<tr><td>Sicherheitsbewertung</td><td>NC-B</td></tr>
<tr><td>Begründung</td><td>Die Maßnahme ist angemessen, ihre Wirksamkeit aber noch nicht über einen vollen Zyklus belegt. Nachprüfung anhand der Tickets der nächsten drei Monate.</td></tr>
</table></div>
<h2>Übung: Feststellung bewerten</h2>
${SIM('befund-bewerten')}
${GUT(`<ul><li>Jede Anforderung einzeln bewerten: Prüfmethode, Fundstelle des Nachweises, Umsetzungsstatus, Sicherheitsbewertung.</li><li>„Nachvollziehbar“ heißt: Ein Dritter erkennt aus dem Gutachten, warum eine Anforderung als umgesetzt gilt.</li><li>Bei „nicht anwendbar“ immer sagen, wer stattdessen verantwortlich ist.</li><li>Ausgelagerte Leistungen wie Dienstleister und Module ausdrücklich behandeln.</li><li>Unterlagen versioniert ablegen. Die gematik kann Rückfragen stellen.</li></ul>`, 'Gute Praxis')}
`,
  narration: `In der TI gibt es zwei Arten von Gutachten. Das Sicherheitsgutachten schaut vor allem auf die Betriebsumgebung und die Prozesse der Informationssicherheit, also zum Beispiel darauf, wie ein Hersteller sicher entwickelt oder wie ein Anbieter seinen Dienst betreibt. Das Produktgutachten prüft eine konkrete IT-Lösung in der Tiefe, bis hin zu Quellcode und Penetrationstest.
Bewertet wird jede Anforderung einzeln, und zwar zweimal. Zuerst der Umsetzungsstatus: umgesetzt, teilweise umgesetzt, nicht umgesetzt oder nicht anwendbar, letzteres immer mit Begründung. Dann die Sicherheitsbewertung. NC-A heißt: Die Schutzziele sind stark gefährdet, ein erheblicher Schaden ist zu erwarten, die Lücke muss sofort geschlossen werden. NC-B heißt: Die Schutzziele sind beeinträchtigt, der Mangel ist mittelfristig zu schließen. PI ist eine Empfehlung.
Für die Prüfung gibt es zehn feste Methoden, von der Aktenanalyse über Befragung und Beobachtung bis zum Penetrationstest. Eine gute Faustregel: Was im Konzept steht, prüfst du im Betrieb nach.
Und schreibe jede Zeile so, dass ein Dritter versteht, warum du so bewertet hast.`,
  quiz: [
    { q: 'Worauf liegt der Schwerpunkt eines Sicherheitsgutachtens?', a: ['Betriebsumgebung und Prozesse der Informationssicherheit', 'Nur der Quellcode', 'Die Wirtschaftlichkeit'], c: 0, e: 'Die IT-Lösung in der Tiefe prüft das Produktgutachten.' },
    { q: 'Was bedeutet NC-A?', a: ['Nicht anwendbar', 'Schwerwiegender Mangel: Schutzziele stark gefährdet, unverzüglich zu beheben', 'Sicherheitsempfehlung'], c: 1, e: 'NC-B ist ein Mangel, der mittelfristig zu schließen ist. PI ist eine Empfehlung.' },
    { q: 'Was unterscheidet TP von TP+?', a: ['Nichts', 'Bei TP+ hat der Gutachter selbst Systemzugriff', 'TP+ ist ein Penetrationstest'], c: 1, e: 'Bei TP führt der Auftraggeber aus und der Gutachter beobachtet.' },
    { q: 'Mit welcher Kombination prüfst du am besten, ob ein Patch-Prozess gelebt wird?', a: ['Nur DOK', 'DOK, dann BE und IB', 'Nur PEN'], c: 1, e: 'Erst das Konzept lesen, dann im Betrieb nachfragen und hinsehen.' },
    { q: 'Was muss bei „nicht anwendbar“ in der Begründung stehen?', a: ['Nichts', 'Warum die Anforderung nicht passt und wer stattdessen verantwortlich ist', 'Nur die Seitenzahl des Steckbriefs'], c: 1, e: 'So verlangt es gemRL_PruefSichEig_DS.' }
  ],
  sources: ['rl-pruefsicheig']
});

TI.module({
  id: 'gutachten-verfahren', stage: 6, order: 3, title: 'Vom Gutachten zur Bestätigung', minutes: 14, icon: 'layers',
  short: 'Scoping, Einreichung und Prüfung bei der gematik, Gültigkeit und Delta-Gutachten, Nachnutzung und wer begutachten darf.',
  goals: [
    'Du beschreibst den Weg vom Auftrag bis zur Bestätigung eines Sicherheitsgutachtens.',
    'Du kennst Gültigkeit, Delta-Gutachten und die Sonderregel der ePA-App.',
    'Du weißt, wann ein Anbieter ein Sicherheitsgutachten aus der Produktzulassung nachnutzen darf.',
    'Du kennst Qualifikation, Vier-Augen-Prinzip und Unabhängigkeit der Gutachter.'
  ],
  pre: ['gutachten'],
  key: [
    'Pro Verfahren ein Gutachten mit Verfahrensschlüssel, gegliedert nach Anhang A der Richtlinie und mit einer Anforderungstabelle als xlsx- oder ods-Datei.',
    'Die Fachabteilung der gematik beurteilt das Gutachten in einem Prüfbericht. Die Zulassungsstelle bestätigt oder lehnt ab.',
    'Gutachten gelten höchstens drei Jahre. Ein Delta-Gutachten deckt nur den geänderten Teil ab und verlängert nichts. Bei der ePA-App gibt es keine Delta-Gutachten.',
    'Erstgutachter ist immer ein anerkannter Sicherheitsgutachter, dazu kommt mindestens ein Zweitgutachter. Wer den Gegenstand in den 24 Monaten davor beraten hat, scheidet aus.'
  ],
  html: `
<p class="memo">Ein Gutachten nützt erst, wenn die gematik es bestätigt hat. Dieses Modul begleitet ein Sicherheitsgutachten vom Auftrag bis zur Bestätigung und zeigt, wie lange es gilt und wer es schreiben darf.</p>
<h2>Vom Auftrag zur Bestätigung</h2>
<ol class="steps">
<li><b>Scoping:</b> Gegenstand, Prozesse, Produkttyp und Steckbrief-Version festlegen. Das Gutachten muss eindeutig sein, mit exaktem Prozessnamen und Version ${S('zul-sigu')}.</li>
<li><b>Antrag</b> des Auftraggebers im Fachportal. Den Verfahrensschlüssel (VFS) ins Gutachten übernehmen.</li>
<li><b>Prüfen</b> mit den passenden Methoden, Abweichungen dokumentieren, Behebung nachprüfen.</li>
<li><b>Gutachten fertigstellen:</b> pro Verfahren ein Gutachten, gegliedert nach Anhang A der Richtlinie, mit einer Tabelle aller relevanten Anforderungen als xlsx- oder ods-Datei ${S('rl-pruefsicheig')}.</li>
<li><b>Einreichen:</b> per E-Mail an zulassung@gematik.de, in Kopie an sicherheitsgutachter@gematik.de ${S('zul-sigu')}.</li>
<li><b>Prüfung bei der gematik:</b> Die Zulassungsstelle prüft Anwendbarkeit und Versionsnummer. Die Abteilung Datenschutz und Informationssicherheit beurteilt, ob das Gutachten „vollständig, sorgfältig, objektiv und nachvollziehbar“ ist, und fasst das Ergebnis in einem Prüfbericht an die Zulassungsstelle zusammen. Die Zulassungsstelle bestätigt das Gutachten oder lehnt es ab ${S('zul-sigu')}.</li>
</ol>
<p>Feste Fristen für die Bestätigung gibt es nicht. Wirkt der Antragsteller nicht mit, wird die Bestätigung abgelehnt ${S('zul-sigu')}.</p>
<h2>Gültigkeit und Änderungen</h2>
<div class="tw"><table>
<tr><th>Gegenstand</th><th>Gültigkeit</th><th>Bei Änderungen</th></tr>
<tr><td><b>Sicherheitsgutachten</b></td><td>Höchstens drei Jahre ${S('rl-pruefsicheig')}</td><td>Solange die bescheinigten Maßnahmen gelten, ist kein Delta-Gutachten nötig ${S('rl-pruefsicheig')}. Wesentliche technische, organisatorische oder bauliche Änderungen brauchen ein neues Gutachten. Vor Ablauf rechtzeitig ein neues einreichen ${S('zul-sigu')}.</td></tr>
<tr><td><b>Produktgutachten</b></td><td>Höchstens drei Jahre. Das erste Release braucht ein Vollgutachten vor dem Produktiveinsatz. Laut Richtlinie ist „für das jeweilige Produkt jährlich ein Voll- bzw. Deltagutachten einzureichen“ ${S('rl-pruefsicheig')}.</td><td>Betrifft eine wesentliche Änderung nur einen kleinen Teil, genügt ein Delta-Gutachten. Es bewertet nur diesen Teil und verlängert die Gültigkeit des Vollgutachtens nicht ${S('rl-pruefsicheig')}.</td></tr>
<tr><td><b>Produktgutachten der ePA-App</b></td><td>Drei Jahre ${S('zul-fdv')}</td><td>Keine Delta-Gutachten. Jede Änderung bewertet der Hersteller in einem Impact-Assessment-Report. Ist sie wesentlich, meldet er sie der Zulassungsstelle, und die App wird erneut begutachtet ${S('zul-fdv')}.</td></tr>
</table></div>
<p>${U('Wie sich die jährliche Einreichung nach der Richtlinie und die dreijährige Gültigkeit nach der Verfahrensbeschreibung der ePA-App zueinander verhalten, geht aus den Dokumenten nicht eindeutig hervor.', 'Beide Aussagen sind belegt, ihr Zusammenspiel nicht. Vor der Planung mit der gematik klären.')}</p>
<h2>Nachnutzung von Sicherheitsgutachten</h2>
<p>Ein Anbieter braucht für die Anbieterzulassung ein bestätigtes Sicherheitsgutachten für seinen Betrieb. Ob er das Gutachten aus der Produktzulassung nachnutzen darf, hängt vom Anbietertyp ab ${S('zul-anb', 'zul-sigu')}:</p>
<div class="tw"><table>
<tr><th>Anbietertypen</th><th>Nachnutzung</th></tr>
<tr><td>Tabelle 2 in gemZul_Anbieter, etwa VPN-Zugangsdienst, Vertrauensdiensteanbieter und KIM</td><td>Erlaubt, wenn das Gutachten aus der Produktzulassung alle Anforderungen des Anbietertypsteckbriefs abdeckt</td></tr>
<tr><td>Tabelle 3, darunter ePA-Aktensystem, TI-Messenger, sektoraler IdP, VSDM-2-Fachdienst, PoPP-Service und Basis-Consumer</td><td>Nicht erlaubt. Der Anbieter braucht ein eigenes Sicherheitsgutachten</td></tr>
</table></div>
<p>Beim ePA-Aktensystem kann die Kasse als Anbieterin dafür die Bestätigung ihres Betreibers samt dessen bestätigtem Sicherheitsgutachten übernehmen ${S('zul-aks-betr')}.</p>
<h2>Wer darf begutachten?</h2>
<ul>
<li><b>Grundqualifikation,</b> eine davon: ISO-27001-Auditor auf Basis von IT-Grundschutz, ISO/IEC-27001-Lead-Auditor einer akkreditierten Zertifizierungsstelle, CISA (Certified Information Systems Auditor) plus CISSP (Certified Information Systems Security Professional), CISA plus T.I.S.P. (TeleTrusT Information Security Professional) oder Common-Criteria-Evaluator ${S('rl-pruefsicheig')}.</li>
<li><b>Zusatzqualifikation TI:</b> das Seminar „Sicherheitsgutachter TI“ der gematik mit Prüfung. Die Anerkennung gilt drei Jahre ${S('rl-pruefsicheig', 'agb-sigu')}.</li>
<li><b>Vier-Augen-Prinzip:</b> Erstgutachter ist immer ein anerkannter Sicherheitsgutachter. Dazu kommt mindestens ein Zweitgutachter. Beim Sicherheitsgutachten genügt für ihn die Grundqualifikation, beim Produktgutachten muss er Produktgutachter sein. Bei kleinen Delta-Gutachten darf mit Begründung vom Vier-Augen-Prinzip abgewichen werden ${S('rl-pruefsicheig')}.</li>
<li><b>Unabhängigkeit:</b> Gutachter erklären schriftlich, dass sie den Prüfgegenstand in den letzten 24 Monaten vor der Prüfung weder beraten noch mitgestaltet haben. Die Erklärung steht im Gutachten ${S('rl-pruefsicheig')}.</li>
</ul>
${DEEP('Sonderregeln aus dem Gutachter-Informationsblatt zur ePA-App (2020)', `<p>Ein Informationsblatt der gematik für Gutachter der ePA-App von 2020 enthält Regeln, die in der Praxis oft zitiert werden ${S('info-gut-fdv')}:</p><ul><li>Wird ein fremdes Modul eingebunden, muss das Modul die Produktanforderungen erfüllen, sein Hersteller die Anforderungen an den Entwicklungsprozess, und der Produktgutachter prüft die korrekte Integration.</li><li>Der Sicherheitsgutachter muss die Entwicklungsprozesse von Herstellern etablierter Standardkomponenten nicht prüfen.</li><li>Impact-Assessments des Herstellers prüft der Produktgutachter stichprobenartig.</li></ul><p>Das Blatt ist älter als die heutigen Steckbriefe. Ob eine Regel noch gilt, vor der Anwendung mit der gematik klären.</p>`)}
${GUT(`<p>Plane Gutachten rückwärts vom Ablaufdatum: Prüfzeitraum, Berichtserstellung, Prüfung bei der gematik und Puffer für Rückfragen. Weil es für die Bestätigung keine feste Frist gibt, ist ein großzügiger Puffer Pflicht. Und kläre früh, ob ein vorhandenes Gutachten nachgenutzt werden darf oder ein eigenes nötig ist.</p>`)}
`,
  narration: `Ein Gutachten nützt erst, wenn die gematik es bestätigt hat. Der Weg dahin beginnt mit dem Scoping: Welcher Gegenstand, welche Prozesse, welche Steckbrief-Version? Der Auftraggeber stellt den Antrag und bekommt einen Verfahrensschlüssel, der ins Gutachten gehört.
Das fertige Gutachten folgt dem Anhang A der Richtlinie und enthält eine Tabelle aller relevanten Anforderungen. Bei der gematik prüft zuerst die Zulassungsstelle, ob Gegenstand und Version passen. Dann beurteilt die Fachabteilung, ob das Gutachten vollständig, sorgfältig, objektiv und nachvollziehbar ist, und schreibt einen Prüfbericht. Auf dieser Grundlage bestätigt die Zulassungsstelle oder lehnt ab. Feste Fristen gibt es dafür nicht.
Gutachten gelten höchstens drei Jahre. Betrifft eine Änderung nur einen kleinen Teil eines Produkts, genügt oft ein Delta-Gutachten, das die Gültigkeit aber nicht verlängert. Bei der ePA-App gibt es keine Delta-Gutachten: Ist eine Änderung wesentlich, wird die App erneut begutachtet.
Ob ein Anbieter das Gutachten aus der Produktzulassung nachnutzen darf, hängt vom Anbietertyp ab. Beim ePA-Aktensystem, beim TI-Messenger oder beim VSDM-2-Fachdienst braucht er ein eigenes.
Begutachten darf nur, wer anerkannt ist. Erstgutachter ist immer ein Sicherheitsgutachter, dazu kommt mindestens ein Zweitgutachter. Und keiner von beiden darf den Gegenstand in den zwei Jahren davor beraten oder mitgestaltet haben.`,
  quiz: [
    { q: 'Wer bestätigt ein Sicherheitsgutachten am Ende?', a: ['Das BSI', 'Die Zulassungsstelle der gematik, auf Grundlage eines Prüfberichts der Fachabteilung', 'Der Zweitgutachter'], c: 1, e: 'Die Abteilung Datenschutz und Informationssicherheit beurteilt, die Zulassungsstelle entscheidet.' },
    { q: 'Verlängert ein Delta-Gutachten die Gültigkeit des Vollgutachtens?', a: ['Ja, um drei Jahre', 'Nein', 'Ja, um ein Jahr'], c: 1, e: 'Es deckt nur den geänderten Teil ab.' },
    { q: 'Die ePA-App bekommt eine wesentliche Änderung. Was passiert?', a: ['Ein Delta-Gutachten genügt', 'Der Hersteller meldet die Änderung, und die App wird erneut begutachtet, ohne Delta-Gutachten', 'Nichts bis zum Ablauf nach drei Jahren'], c: 1, e: 'Grundlage ist der Impact-Assessment-Report des Herstellers.' },
    { q: 'Darf der Anbieter eines VSDM-2-Fachdienstes das Sicherheitsgutachten aus der Produktzulassung nachnutzen?', a: ['Ja, immer', 'Nein, der VSDM-2-Fachdienst steht in Tabelle 3, der Anbieter braucht ein eigenes', 'Nur mit Zustimmung des BSI'], c: 1, e: 'Nachnutzen dürfen nur die Typen aus Tabelle 2, etwa KIM.' },
    { q: 'Eine Gutachterin hat das Sicherheitskonzept eines Dienstes vor einem Jahr mitgeschrieben. Darf sie ihn jetzt begutachten?', a: ['Ja', 'Nein, die Sperrfrist beträgt 24 Monate', 'Nur als Zweitgutachterin'], c: 1, e: 'Gutachter erklären, dass sie den Gegenstand in den 24 Monaten vor der Prüfung weder beraten noch mitgestaltet haben.' }
  ],
  sources: ['rl-pruefsicheig', 'zul-sigu', 'zul-anb', 'zul-fdv', 'zul-aks-betr', 'agb-sigu', 'info-gut-fdv']
});

TI.module({
  id: 'tr03161', stage: 6, order: 4, title: 'BSI TR-03161 und C5', minutes: 15, icon: 'phone',
  short: 'Sicherheitsanforderungen an Gesundheitsanwendungen, Zertifizierung beim BSI, DiGA, die Abgrenzung zur ePA-App und Cloud nach § 393 SGB V.',
  goals: [
    'Du kennst Aufbau und Zweck der TR-03161 und weißt, welche Teile für eine App gelten.',
    'Du beschreibst den Weg zum Zertifikat, seine Gültigkeit und was bei neuen Versionen passiert.',
    'Du grenzt TR-03161 (DiGA) vom Sicherheitsnachweis der ePA-App ab.',
    'Du erklärst, was § 393 SGB V für Cloud-Dienste verlangt und welche Rolle C5 spielt.'
  ],
  pre: ['gutachten', 'epa'],
  key: [
    'TR-03161 hat drei Teile: mobile Anwendungen, Web-Anwendungen und Hintergrundsysteme. Eine App mit Backend braucht Teil 1 und Teil 3.',
    'Das Zertifikat gilt grundsätzlich fünf Jahre, aber nur für die geprüfte Version.',
    'Für die ePA-App gibt es kein TR-03161-Zertifikat, sondern ein Produktgutachten nach einer eigenen Prüfvorschrift des BSI oder eine IT-Sicherheitsprüfung. Die Prüfvorschrift baut aber auf TR-03161 Teil 1 auf.',
    'Cloud-Dienste mit Gesundheitsdaten brauchen nach § 393 SGB V unter anderem ein aktuelles C5-Testat, seit 01.07.2025 grundsätzlich vom Typ 2. Ein C5-Testat allein genügt nicht.'
  ],
  html: `
<p class="memo">Die Technische Richtlinie TR-03161 des BSI legt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen fest. Sie ist die Prüfgrundlage für das Zertifikat, das jede DiGA vorlegen muss ${S('bsi-tr03161', 'sgbv-139e')}.</p>
<h2>Drei Teile</h2>
<div class="cards">
<div class="card"><h4>Teil 1: Mobile Anwendungen</h4><p>Gilt standardmäßig für jede App ${S('bsi-tr03161', 'bsi-tr03161-faq')}.</p></div>
<div class="card"><h4>Teil 2: Web-Anwendungen</h4><p>Zusätzlich nötig, wenn die App ein Web-Frontend hat oder Sicherheitsfunktionen über eine Weboberfläche erreichbar sind, etwa Administration oder Passwort-Zurücksetzen ${S('bsi-tr03161-faq')}.</p></div>
<div class="card"><h4>Teil 3: Hintergrundsysteme</h4><p>Zusätzlich nötig, sobald die App mit einem Backend spricht, weil sich ihre Sicherheit sonst nicht beurteilen lässt ${S('bsi-tr03161-faq')}.</p></div>
</div>
<p>Welche Fassung jedes Teils gerade gilt, steht auf der Seite des BSI zur TR-03161 ${S('bsi-tr03161')}.</p>
${DEEP('Prüfaspekte für mobile Apps', `<p>Teil 1 gliedert die Anforderungen in Prüfaspekte mit eigenen Kürzeln. In Version 3.0 sind es elf ${S('bsi-tr03161-1')}. Die früheren Kürzel O.Biom, O.Sess und O.Tokn gibt es dort nicht mehr.</p>
<div class="tw"><table>
<tr><th>Prüfaspekt</th><th>Kürzel</th></tr>
<tr><td>Anwendungszweck</td><td>O.Purp</td></tr>
<tr><td>Architektur</td><td>O.Arch</td></tr>
<tr><td>Quellcode</td><td>O.Source</td></tr>
<tr><td>Drittanbieter-Software</td><td>O.TrdP</td></tr>
<tr><td>Kryptographische Umsetzung</td><td>O.Cryp, O.Rand</td></tr>
<tr><td>Authentisierung und Authentifizierung</td><td>O.Auth, O.Pass</td></tr>
<tr><td>Datensicherheit</td><td>O.Data</td></tr>
<tr><td>Kostenpflichtige Ressourcen</td><td>O.Paid</td></tr>
<tr><td>Netzwerkkommunikation</td><td>O.Ntwk</td></tr>
<tr><td>Plattformspezifische Interaktionen</td><td>O.Plat</td></tr>
<tr><td>Resilienz</td><td>O.Resi</td></tr>
</table></div>`)}
<h2>Zertifizierung</h2>
<ol class="steps">
<li><b>Vorbereitung:</b> Antrag beim BSI, Planung und Abstimmung mit einer anerkannten Prüfstelle.</li>
<li><b>Prüfung:</b> Die Prüfstelle prüft gegen den abgestimmten Prüfplan und schreibt einen Prüfbericht. Die Zertifizierungsstelle des BSI begleitet und kann Nachbesserungen verlangen.</li>
<li><b>Zertifizierung:</b> Das BSI entscheidet und erteilt bei Erfolg Konformitätsbescheid und Zertifikat ${S('bsi-tr03161-faq')}.</li>
</ol>
<ul>
<li><b>Kein Automatismus:</b> Ein nicht erfüllter Prüfaspekt schließt das Zertifikat nicht automatisch aus. Grundlage des Prüfurteils ist ein dokumentiertes Risikomanagement. Entscheidend ist, wie stark das Restrisiko der ganzen Anwendung steigt ${S('bsi-tr03161-faq')}.</li>
<li><b>Gültigkeit:</b> grundsätzlich fünf Jahre, aber nur für die geprüfte Version. Kann eine Änderung die Konformität berühren, ist eine Re-Zertifizierung nötig. Lässt sich das klar ausschließen, genügt ein Verfahren zur Aufrechterhaltung ${S('bsi-tr03161-faq')}.</li>
</ul>
<h2>DiGA</h2>
<p>Nach § 139e Abs. 10 SGB V legt das BSI die Anforderungen an die Datensicherheit von DiGA fest, im Einvernehmen mit dem BfArM und im Benehmen mit dem Bundesdatenschutzbeauftragten. Zertifikate gibt es seit 01.06.2024, spätestens ab 01.01.2025 muss jede DiGA eines vorlegen. Das Gesetz nennt die TR-03161 nicht ausdrücklich. Sie ist die Prüfgrundlage des BSI. Nach Abs. 11 kommt seit 01.08.2024 ein Datenschutz-Zertifikat hinzu ${S('sgbv-139e', 'bmg-diga')}.</p>
<h2>Und die ePA-App?</h2>
<p>Die ePA-App braucht kein Zertifikat nach TR-03161. Die Richtlinie wirkt aber mit: Die Prüfvorschrift des BSI für den Produktgutachter baut auf Teil 1 auf. Weitere Komponenten des Hintergrundsystems, über die der Datenverkehr der App läuft, müssen Teil 3 erfüllen oder ein gleichwertiges, vom BSI zugelassenes Verfahren ${S('bsi-pv-fdv')}. Maßgeblich ist immer die Prüfvorschrift in ihrer aktuellen Fassung.</p>
<p>Die Verfahrensbeschreibung sieht zwei Wege vor ${S('zul-fdv')}:</p>
<ul>
<li>ein <b>Produktgutachten</b> nach gemRL_PruefSichEig_DS und der „Prüfvorschrift für den Produktgutachter des ePA-FdV und des E-Rezept-FdV“ des BSI (Version 3.0 vom 30.04.2024) ${S('bsi-pv-fdv')}, gültig drei Jahre, oder</li>
<li>eine <b>IT-Sicherheitsprüfung</b> durch eine vom BSI anerkannte Prüfstelle. Das BSI stellt Zertifikat, Bescheid und Bericht mit Bezug auf den VFS aus, gültig fünf Jahre.</li>
</ul>
<h2>Cloud und C5</h2>
<p>§ 393 SGB V regelt, wann Leistungserbringer, Krankenkassen und ihre Auftragsverarbeiter Gesundheits- und Sozialdaten mit Cloud-Diensten verarbeiten dürfen ${S('sgbv-393')}:</p>
<ul>
<li>Verarbeitung in Deutschland, der EU, einem gleichgestellten Staat oder einem Drittstaat mit Angemessenheitsbeschluss, und die verarbeitende Stelle hat eine Niederlassung in Deutschland.</li>
<li>Angemessene technische und organisatorische Maßnahmen.</li>
<li>Ein aktuelles C5-Testat für die Basiskriterien, und die Kriterien für Kunden sind umgesetzt.</li>
<li>Bis 30.06.2025 genügte ein Testat vom Typ 1, seit 01.07.2025 ist grundsätzlich Typ 2 nötig. Für Systeme, die nach dem 30.06.2025 erstmals in Verkehr gebracht werden, genügt Typ 1 in den ersten 18 Monaten.</li>
<li>Statt des C5-Testats genügt auch ein anderes Testat oder Zertifikat mit vergleichbarem oder höherem Sicherheitsniveau (Abs. 4 Satz 4). Welche Standards das sind, kann das BMG im Einvernehmen mit dem BSI per Rechtsverordnung festlegen (Abs. 4 Satz 5).</li>
</ul>
<p>Ein C5-Testat ist kein Zertifikat, sondern ein Prüfbericht nach dem Prüfstandard ISAE 3000. Der Prüfer wird vom Cloud-Anbieter beauftragt und bezahlt. Ein <b>Typ-1-Testat</b> bestätigt, dass die Kontrollen zum Prüfzeitpunkt angemessen gestaltet und eingerichtet sind, ein <b>Typ-2-Testat</b> zusätzlich, dass sie über einen Prüfzeitraum wirksam waren ${S('bsi-c5-intro')}. Neben C5:2020 gibt es inzwischen C5:2026 ${S('bsi-c5')}. Ein C5-Testat allein erfüllt § 393 nicht, die übrigen Bedingungen gelten zusätzlich.</p>
<h2>Welcher Nachweis wofür?</h2>
<div class="tw"><table>
<tr><th>Gegenstand</th><th>Sicherheitsnachweis</th><th>Wer entscheidet</th></tr>
<tr><td>ePA-App</td><td>Produktgutachten nach der Prüfvorschrift des BSI oder IT-Sicherheitsprüfung mit BSI-Zertifikat ${S('zul-fdv')}</td><td>gematik in der Produktzulassung</td></tr>
<tr><td>DiGA</td><td>Zertifikat nach den Anforderungen des BSI, Prüfgrundlage TR-03161 ${S('sgbv-139e')}</td><td>BSI, Aufnahme ins Verzeichnis durch das BfArM</td></tr>
<tr><td>Cloud-Dienst mit Gesundheits- oder Sozialdaten</td><td>Aktuelles C5-Testat oder gleichwertiger Nachweis, dazu Standort und technische und organisatorische Maßnahmen ${S('sgbv-393')}</td><td>Keine eigene Zulassung. Die verarbeitende Stelle, etwa die Kasse, stellt sicher, dass die Voraussetzungen erfüllt sind</td></tr>
<tr><td>Zentraler TI-Dienst</td><td>Nachweise laut Produkt- und Anbietertypsteckbrief, für den Betrieb in der Regel ein bestätigtes Sicherheitsgutachten ${S('kpt-zul', 'zul-anb')}</td><td>gematik in Produkt- und Anbieterzulassung</td></tr>
</table></div>
${GUT(`<ul><li>Früh klären, welche Teile der TR anwendbar sind: Hat die App ein Backend oder eine Weboberfläche?</li><li>Eine eigene Gap-Analyse vor dem Antrag spart Prüfrunden, ist aber kein Schritt des formalen Verfahrens.</li><li>Release-Planung und Zertifikat abstimmen: Jede Version, die die Konformität berühren kann, braucht eine Re-Zertifizierung.</li><li>Bei Cloud-Diensten nach Typ, Zeitraum und Geltungsbereich des C5-Testats fragen, nicht nur nach dem Logo.</li></ul>`, 'TR- und Cloud-Prozesse begleiten')}
`,
  narration: `Die Technische Richtlinie TR null drei eins sechs eins des BSI beschreibt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen. Sie hat drei Teile: mobile Apps, Web-Anwendungen und Hintergrundsysteme. Eine App, die mit einem Backend spricht, braucht neben Teil eins auch Teil drei. Die Anforderungen an Apps sind in Prüfaspekte gegliedert, etwa Architektur, Kryptografie, Authentifizierung, Datensicherheit und Netzwerkkommunikation.
Zertifiziert wird in drei Phasen: Vorbereitung, Prüfung durch eine anerkannte Prüfstelle und Entscheidung des BSI. Ein einzelner nicht erfüllter Prüfaspekt schließt das Zertifikat nicht automatisch aus, entscheidend ist das Restrisiko. Das Zertifikat gilt grundsätzlich fünf Jahre, aber nur für die geprüfte Version.
Digitale Gesundheitsanwendungen müssen seit Anfang 2025 ein solches Zertifikat vorlegen.
Wichtig ist die Abgrenzung zur ePA-App. Sie braucht kein Zertifikat nach dieser Richtlinie. Für den Produktgutachter gibt es eine eigene Prüfvorschrift des BSI, die auf Teil eins der Richtlinie aufbaut. Alternativ prüft eine anerkannte Prüfstelle, und das BSI stellt ein Zertifikat aus.
Für Cloud-Dienste mit Gesundheitsdaten gilt Paragraf 393 des SGB V. Er verlangt unter anderem ein aktuelles C5-Testat oder einen gleichwertigen Nachweis. Seit Juli 2025 muss es grundsätzlich ein Typ-2-Testat sein, das die Wirksamkeit der Kontrollen über einen Zeitraum belegt. Ein Testat allein reicht aber nicht: Auch Standort und Schutzmaßnahmen müssen stimmen.`,
  quiz: [
    { q: 'Eine DiGA-App spricht mit einem Backend. Welche Teile der TR-03161 sind nötig?', a: ['Nur Teil 1', 'Teil 1 und Teil 3', 'Nur Teil 2'], c: 1, e: 'Teil 3 für Hintergrundsysteme, Teil 2 zusätzlich bei Weboberflächen.' },
    { q: 'Führt ein nicht erfüllter Prüfaspekt automatisch zum Scheitern?', a: ['Ja', 'Nein, entscheidend ist das Restrisiko der ganzen Anwendung', 'Nur bei Kryptografie'], c: 1, e: 'Grundlage ist ein dokumentiertes Risikomanagement.' },
    { q: 'Womit weist der Hersteller die Sicherheit der ePA-App nach?', a: ['Mit einem Zertifikat nach TR-03161', 'Mit einem Produktgutachten nach der Prüfvorschrift des BSI oder einer IT-Sicherheitsprüfung', 'Mit einem C5-Testat'], c: 1, e: 'Die Prüfvorschrift baut auf TR-03161 Teil 1 auf. Gültigkeit: Produktgutachten drei Jahre, BSI-Zertifikat fünf Jahre.' },
    { q: 'Was belegt ein C5-Testat vom Typ 2?', a: ['Die Angemessenheit der Kontrollen zu einem Stichtag', 'Die Wirksamkeit der Kontrollen über einen Zeitraum', 'Die Zulassung durch die gematik'], c: 1, e: 'Typ 1 betrachtet einen Stichtag. Seit 01.07.2025 verlangt § 393 grundsätzlich Typ 2.' },
    { q: 'Ein Cloud-Anbieter legt ein aktuelles C5-Testat vom Typ 2 vor. Ist § 393 SGB V damit erfüllt?', a: ['Ja, vollständig', 'Nein, auch Standort, Niederlassung in Deutschland und technische und organisatorische Maßnahmen müssen stimmen', 'Nur mit Zertifikat der gematik'], c: 1, e: 'Das Testat ist eine von mehreren Bedingungen.' }
  ],
  sources: ['bsi-tr03161', 'bsi-tr03161-1', 'bsi-tr03161-faq', 'sgbv-139e', 'bmg-diga', 'zul-fdv', 'kpt-zul', 'zul-anb', 'bsi-pv-fdv', 'sgbv-393', 'bsi-c5', 'bsi-c5-intro']
});
