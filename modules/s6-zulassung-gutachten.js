TI.stage({ n: 6, title: 'Zulassung und Gutachten', sub: 'Wie die gematik zulässt, was Sicherheits- und Produktgutachten leisten und welche Rolle die BSI TR-03161 spielt.' });

TI.module({
  id: 'zulassung', stage: 6, order: 1, title: 'Zulassungsverfahren der gematik', minutes: 16, icon: '✅',
  short: 'Produktzulassung, Anbieterzulassung, Bestätigung: Antrag, Verfahrensschlüssel, Nachweise, Bescheid, KIB.',
  sim: 'zul-flow',
  html: `
<p class="memo">Die gematik kennt drei große Verfahrensarten: Produktzulassung (für Hersteller), Anbieterzulassung (für Betreiber) und Bestätigung (für Weiteres, etwa Gutachten oder Betreiber). Am Ende steht immer ein Verwaltungsakt ${S('kpt-zul')}.</p>
<h3>Verfahrensarten</h3>
<div class="tw"><table>
<tr><th>Verfahren</th><th>Wofür</th><th>Rechtsgrundlage</th></tr>
<tr><td><b>Produktzulassung</b></td><td>Zentrale und dezentrale TI-Produkte. Nachweis von Funktionalität, Interoperabilität und Sicherheit.</td><td>§ 325 SGB V</td></tr>
<tr><td><b>Anbieterzulassung</b></td><td>Betreiber zentraler Dienste, „transparent und diskriminierungsfrei“.</td><td>§ 324 SGB V</td></tr>
<tr><td><b>Bestätigung</b></td><td>u. a. Sicherheitsgutachten, ISiK, KOPs, Primärsysteme, Kartenpersonalisierung, VSDM-Schnittstellen, eGK-Übergabe, Betreiber ePA. Teils freiwillig, teils Pflicht.</td><td>je nach Gegenstand</td></tr>
</table></div>
<p>${S('kpt-zul', 'sgbv')}</p>
<h3>Nachweisarten</h3>
<ul>
<li><b>Funktionalität:</b> eigenverantwortliche Tests des Herstellers (EvT) bis 100 % Abdeckung, dann Zulassungstests im Testlabor der gematik ${S('zul-fdv')}.</li>
<li><b>Interoperabilität:</b> durch die gematik.</li>
<li><b>Sicherheit:</b> Sicherheitsgutachten (bestätigt von der gematik), Produktgutachten oder BSI-Zertifikat ${S('kpt-zul')}.</li>
<li><b>Betrieb:</b> Prozessprüfung durch die Abteilung Operations, Betriebshandbuch ${S('zul-aks-betr')}.</li>
<li><b>Konformitätsbewertung nach eIDAS</b>, wo nötig (BNetzA) ${S('kpt-zul')}.</li>
</ul>
${SIM('zul-flow')}
<h3>Ablauf am Beispiel der ePA-App</h3>
<ol class="steps">
<li><b>Antrag</b> über das Fachportal. Die Zulassungsstelle bestätigt und vergibt den <b>Verfahrensschlüssel (VFS)</b> ${S('zul-fdv')}.</li>
<li><b>Vollständigkeitsprüfung</b> der Unterlagen.</li>
<li><b>Funktionaler Test:</b> EvT-Bericht (signiert), dann Zulassungstests im Testlabor.</li>
<li><b>Sicherheit:</b> Produktgutachten nach gemRL_PruefSichEig_DS und BSI-Prüfvorschrift, <i>oder</i> IT-Sicherheitsprüfung durch eine vom BSI anerkannte Prüfstelle mit Zertifikat. Dazu die Bestätigung des Sicherheitsgutachtens für den Entwicklungsprozess.</li>
<li>Bei E-Rezept-Funktionen: Bestätigung des BSI nach § 360 Abs. 10 SGB V. Bei TI-M- oder E-Rezept-Modulen: <b>Herstellerzulassung</b> mit Prozessprüfung.</li>
<li><b>Bescheid.</b> Gibt es Nebenbestimmungen, folgt eine <b>kontrollierte Inbetriebnahme (KIB)</b> mit Umsetzungsbeschreibung und Abschlussbericht.</li>
</ol>
${GUT(`<p>Der VFS ist der rote Faden: Er muss im Sicherheitsgutachten stehen, und das Gutachten wird mit Verweis darauf an die Zulassungsstelle geschickt ${S("zul-sigu")}. Kläre mit dem Auftraggeber vor Beginn, ob der Antrag schon gestellt ist. Ohne VFS kann das Gutachten nicht sauber zugeordnet werden.</p>`)}
`,
  narration: `Die gematik kennt drei große Verfahrensarten. Die Produktzulassung beantragen Hersteller für ihre Produkte, zum Beispiel für eine ePA-App. Die Anbieterzulassung brauchen Betreiber von Diensten. Und mit einer Bestätigung bestätigt die gematik weitere Dinge, etwa ein Sicherheitsgutachten oder den Betreiber eines Aktensystems. Am Ende steht immer ein Verwaltungsakt.
Nachgewiesen werden Funktion, Interoperabilität, Sicherheit und, bei Betreibern, der Betrieb.
Am Beispiel der ePA-App: Der Hersteller stellt den Antrag im Fachportal und bekommt einen Verfahrensschlüssel. Er testet selbst, bis alle Testfälle abgedeckt sind, und das Testlabor der gematik testet nach. Für die Sicherheit braucht er entweder ein Produktgutachten oder ein Zertifikat des BSI, dazu ein bestätigtes Sicherheitsgutachten für seinen Entwicklungsprozess. Dann kommt der Bescheid. Gibt es Auflagen, folgt eine kontrollierte Inbetriebnahme.
Merke dir den Verfahrensschlüssel. Er verbindet Antrag, Gutachten und Bescheid.`,
  quiz: [
    { q: 'Was erhält der Antragsteller nach Antragseingang?', a: ['Einen Verfahrensschlüssel (VFS)', 'Ein Zertifikat', 'Einen HBA'], c: 0, e: 'Der VFS muss u. a. im Sicherheitsgutachten stehen.' },
    { q: 'Wer führt die Zulassungstests durch?', a: ['Der Hersteller allein', 'Das Testlabor der gematik', 'Die Krankenkasse'], c: 1, e: 'Nach den eigenverantwortlichen Tests des Herstellers.' },
    { q: 'Wann folgt eine kontrollierte Inbetriebnahme?', a: ['Immer', 'Wenn die Zulassung Nebenbestimmungen hat', 'Nie bei Apps'], c: 1, e: 'Mit Umsetzungsbeschreibung und Abschlussbericht.' },
    { q: 'Welche zwei Wege gibt es für den Sicherheitsnachweis der ePA-App als Produkt?', a: ['Produktgutachten oder BSI-Zertifikat', 'Selbsterklärung oder Pentest', 'ISO 27001 oder C5'], c: 0, e: 'Produktgutachten (3 Jahre) oder BSI-Zertifikat (5 Jahre).' }
  ],
  sources: ['kpt-zul', 'zul-fdv', 'zul-sigu', 'zul-aks-betr', 'sgbv']
});

TI.module({
  id: 'gutachten', stage: 6, order: 2, title: 'Sicherheitsgutachten und Produktgutachten', minutes: 18, icon: '🔎',
  short: 'Was geprüft wird, wer prüft, Gültigkeit, Einreichung, Bewertung durch die gematik.',
  sim: 'nachweis-sort',
  html: `
<p class="memo">Das Sicherheitsgutachten bewertet <b>Prozesse</b>, mit denen ein Produkt hergestellt oder ein Dienst betrieben wird. Das Produktgutachten bewertet das <b>Produkt</b> selbst. Beide sind drei Jahre gültig ${S('zul-sigu', 'zul-fdv')}.</p>
<div class="cards">
<div class="card"><h4>Sicherheitsgutachten (SiGu)</h4><p>Gegenstand: Herstellungs- oder Betriebsprozesse, Umgang mit sicherheitsrelevanten Daten. Anforderungen stehen im Steckbrief unter „Festlegungen zur sicherheitstechnischen Eignung“. Grundlage: gemRL_PruefSichEig_DS ${S('zul-sigu')}.</p></div>
<div class="card"><h4>Produktgutachten</h4><p>Gegenstand: Sicherheitseigenschaften des Produkts, etwa Kryptografie, Schlüsselverwaltung, Protokollierung. Bei der ePA-App inklusive Zusatzfunktionen der Kasse ${S('info-gut-fdv', 'tuev-gut')}.</p></div>
<div class="card"><h4>BSI-Zertifikat</h4><p>Alternative zum Produktgutachten bei manchen Produkten, z. B. der ePA-App: Prüfung durch eine vom BSI anerkannte Prüfstelle, Zertifikat gültig fünf Jahre ${S('zul-fdv')}.</p></div>
</div>
<h3>Vom Auftrag zur Bestätigung</h3>
<ol class="steps">
<li><b>Scoping:</b> Gegenstand, Prozesse, Produkttyp, Steckbrief-Version festlegen. Das SiGu muss eindeutig identifizierbar sein, mit exaktem Prozessnamen und Versionsnummer; mehrere Prozesse oder Produkttypen müssen alle genannt werden ${S('zul-sigu')}.</li>
<li><b>Antrag</b> des Auftraggebers im Fachportal, VFS ins Gutachten übernehmen.</li>
<li><b>Dokumentenprüfung</b> (Konzepte, Richtlinien, Nachweise), danach <b>Vor-Ort- oder Remote-Audit</b> mit Interviews und Stichproben. ${U('Viele Gutachter arbeiten in zwei Stufen: Stage 1 Dokumente, Stage 2 Vor-Ort-Audit.', 'Beschreibung eines Prüfdienstleisters, kein gematik-Vorgabe')} ${S('tuev-gut')}</li>
<li><b>Abweichungen</b> dokumentieren, Behebung durch den Auftraggeber, Nachprüfung.</li>
<li><b>Gutachten</b> fertigstellen; der Gutachter sendet es an zulassung@gematik.de mit Kopie an sicherheitsgutachter@gematik.de ${S('zul-sigu')}.</li>
<li><b>Bewertung</b> durch die gematik-Abteilung Datenschutz und Informationssicherheit: Ist das Gutachten „vollständig, sorgfältig, objektiv und nachvollziehbar“? Positiv: schriftliche Bestätigung. Negativ: Ablehnung ${S('zul-sigu')}.</li>
</ol>
<h3>Gültigkeit und Änderungen</h3>
<ul>
<li>Gültigkeit drei Jahre, neuer Antrag und neues Gutachten vor Ablauf ${S('zul-sigu')}.</li>
<li>Wesentliche technische, organisatorische oder strukturelle Änderungen erfordern ein neues Gutachten. Änderungen sind über Versionsnummern kenntlich zu machen ${S('zul-sigu')}.</li>
<li>Ein SiGu aus einer Produktzulassung kann für eine Anbieterzulassung wiederverwendet werden, wenn es alle betrieblichen Sicherheitsanforderungen abdeckt (Modularisierung) ${S('zul-sigu')}.</li>
<li>Bei Wiederholungsbegutachtungen der ePA-App prüft der Gutachter die Impact-Assessment-Berichte des Herstellers stichprobenartig ${S('info-gut-fdv')}.</li>
</ul>
<h3>Wer darf begutachten?</h3>
<p>${U('Sicherheitsgutachten dürfen nur von der gematik anerkannte Sicherheitsgutachter erstellen. Die gematik regelt das über eigene Bedingungen (gemAGB_SiGu_TI) und bietet Seminare für Sicherheitsgutachter an.', 'Anerkennungsvoraussetzungen in gemAGB_SiGu_TI und auf der Fachportal-Seite für Gutachter prüfen')} ${S('agb-sigu', 'tuev-gut')} Unabhängigkeit vom Prüfgegenstand ist dabei Grundvoraussetzung.</p>
${SIM('nachweis-sort')}
${GUT(`<ul><li>Jede AFO einzeln bewerten, mit Prüfmethode, Fundstelle des Nachweises und Ergebnis.</li><li>„Nachvollziehbar“ heißt: Ein Dritter kann aus dem Gutachten erkennen, warum eine AFO als erfüllt gilt.</li><li>Ausgelagerte Komponenten (Dienstleister, Module) ausdrücklich behandeln. Etablierte Standardbibliotheken müssen nicht geprüft werden ${S("info-gut-fdv")}.</li><li>Unterlagen versioniert ablegen; die gematik kann Rückfragen stellen.</li></ul>`, 'Gute Praxis')}
`,
  narration: `In der TI gibt es zwei Arten von Gutachten, die man auseinanderhalten muss.
Das Sicherheitsgutachten bewertet Prozesse: Wie entwickelt ein Hersteller sicher, wie betreibt ein Anbieter seinen Dienst, wie geht er mit sicherheitsrelevanten Daten um. Das Produktgutachten bewertet das Produkt selbst, also zum Beispiel, ob eine App die vorgeschriebene Kryptografie und Protokollierung umsetzt. Beide gelten drei Jahre. Bei manchen Produkten kann statt des Produktgutachtens ein BSI-Zertifikat stehen, das fünf Jahre gilt.
Der Ablauf: Zuerst wird der Gegenstand genau festgelegt, mit Prozessname und Version. Der Auftraggeber stellt den Antrag und bekommt einen Verfahrensschlüssel. Dann prüft der Gutachter Dokumente, führt Audits und Interviews durch, dokumentiert Abweichungen und prüft deren Behebung. Das fertige Gutachten geht direkt an die Zulassungsstelle der gematik. Dort prüft die Abteilung Datenschutz und Informationssicherheit, ob es vollständig, sorgfältig, objektiv und nachvollziehbar ist.
Bei wesentlichen Änderungen braucht es ein neues Gutachten. Und ganz wichtig: Jede Anforderung muss einzeln und für Dritte nachvollziehbar bewertet werden.`,
  quiz: [
    { q: 'Was bewertet ein Sicherheitsgutachten?', a: ['Die Prozesse der Herstellung oder des Betriebs', 'Nur den Quellcode', 'Die Wirtschaftlichkeit'], c: 0, e: 'Das Produkt selbst bewertet das Produktgutachten.' },
    { q: 'Wie lange ist ein Sicherheitsgutachten gültig?', a: ['Ein Jahr', 'Drei Jahre', 'Unbegrenzt'], c: 1, e: 'Vor Ablauf ist ein neues Gutachten einzureichen.' },
    { q: 'Nach welchen Kriterien bewertet die gematik ein Gutachten?', a: ['Kurz und günstig', 'Vollständig, sorgfältig, objektiv und nachvollziehbar', 'Nach Seitenzahl'], c: 1, e: 'So steht es in gemZul_Best_SiGu.' },
    { q: 'An wen sendet der Gutachter das fertige Gutachten?', a: ['An das BSI', 'An die Zulassungsstelle der gematik, Kopie an das Gutachter-Postfach', 'An die Krankenkasse zur Freigabe'], c: 1, e: 'zulassung@gematik.de, Kopie an sicherheitsgutachter@gematik.de.' }
  ],
  sources: ['zul-sigu', 'zul-fdv', 'info-gut-fdv', 'tuev-gut', 'agb-sigu', 'kpt-zul']
});

TI.module({
  id: 'tr03161', stage: 6, order: 3, title: 'BSI TR-03161 und C5', minutes: 14, icon: '📱',
  short: 'Sicherheitsanforderungen an Gesundheits-Apps, Web und Backend; Zertifizierung; Bezug zu DiGA und ePA-App.',
  html: `
<p class="memo">Die Technische Richtlinie TR-03161 des BSI legt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen fest. Für DiGA ist ein Zertifikat danach seit 2025 Pflicht ${S('bsi-tr03161', 'pwc-tr')}.</p>
<h3>Drei Teile</h3>
<div class="cards">
<div class="card"><h4>Teil 1: Mobile Anwendungen</h4><p>Version 3.0. Apps auf Smartphones und Tablets ${S('bsi-tr03161')}.</p></div>
<div class="card"><h4>Teil 2: Web-Anwendungen</h4><p>Version 2.0.</p></div>
<div class="card"><h4>Teil 3: Hintergrundsysteme</h4><p>Version 2.0. Backends; für Cloud-Infrastruktur wird ein C5-Testat erwartet ${S('pwc-tr')}.</p></div>
</div>
<h3>Typische Prüfaspekte</h3>
<ul>
<li>Sichere Authentisierung und Sitzungsverwaltung.</li>
<li>Kryptografie nach Stand der Technik, Schlüsselablage auf dem Gerät.</li>
<li>Sichere Netzwerkkommunikation, Zertifikats-Pinning.</li>
<li>Datenspeicherung, Datensparsamkeit, Schutz vor Datenabfluss an Dritte (Tracking, Logs).</li>
<li>Plattformschutz, Schutz gegen Manipulation, sicherer Entwicklungsprozess und Updates.</li>
</ul>
<p>${U('Der genaue Anforderungskatalog und die Prüftiefe stehen in den Prüfspezifikationen zur TR; die Liste oben ist eine Orientierung.', 'Katalog in der TR selbst prüfen')}</p>
<h3>Zertifizierung</h3>
<ol class="steps">
<li>Gap-Analyse gegen TR-03161 (und ggf. C5).</li>
<li>Anwendbare Teile festlegen und umsetzen.</li>
<li>Prüfung durch eine vom BSI anerkannte Prüfstelle.</li>
<li>Prüfstelle reicht Bericht und Nachweise (z. B. C5-Testate) beim BSI ein.</li>
<li>Das BSI erteilt das Zertifikat ${S('pwc-tr')}.</li>
</ol>
<h3>Cloud und C5</h3>
<p>Nach § 393 SGB V dürfen Cloud-Dienste Gesundheitsdaten verarbeiten, wenn ein aktuelles C5-Testat vorliegt. ${U('Ab 01.07.2025 wird ein C5-Typ-2-Testat verlangt; neue Dienste dürfen nach BEEP-Gesetz zunächst 18 Monate mit Typ 1 arbeiten.', 'Darstellung eines Beratungsunternehmens; im Gesetz prüfen')} ${S('pwc-tr')}</p>
<h3>Und die ePA-App?</h3>
<p>Für die ePA-App gibt es laut Verfahrensbeschreibung zwei Wege für den Produkt-Sicherheitsnachweis: ein Produktgutachten nach gematik-Richtlinie <i>und BSI-Prüfvorschrift</i> oder eine IT-Sicherheitsprüfung durch eine vom BSI anerkannte Prüfstelle mit Zertifikat ${S('zul-fdv')}. ${U('Welche BSI-Prüfvorschrift gemeint ist (z. B. TR-03161 Teil 1 und 3) und ob Kassen-Zusatzfunktionen mit TR-Zertifikat abgedeckt werden, ist im aktuellen Produkttypsteckbrief zu prüfen.', 'Bezug ePA-FdV zu TR-03161 nicht gegen Primärquelle bestätigt')}</p>
${GUT(`<p>TR-Prozesse begleiten heißt in der Praxis: früh klären, welche Teile anwendbar sind, die Prüfstelle frühzeitig einbinden, Nachweise aus gematik-Gutachten und TR-Prüfung wiederverwenden, wo sie sich überschneiden, und Release-Planung mit Zertifikatsgültigkeit abstimmen. Prüfstelle und Gutachter sollten unterschiedliche Rollen bleiben, wenn Unabhängigkeit gefordert ist.</p>`, 'TR-Prozesse begleiten')}
`,
  narration: `Die Technische Richtlinie TR null drei eins sechs eins des BSI beschreibt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen. Sie hat drei Teile: mobile Apps, Web-Anwendungen und Hintergrundsysteme.
Digitale Gesundheitsanwendungen auf Rezept müssen seit 2025 ein Zertifikat nach dieser Richtlinie vorweisen. Der Weg dorthin: Zuerst eine Lückenanalyse, dann die Umsetzung, dann die Prüfung durch eine vom BSI anerkannte Prüfstelle. Die Prüfstelle reicht ihren Bericht beim BSI ein, und das BSI erteilt das Zertifikat.
Für Backends in der Cloud kommt der C5-Katalog des BSI ins Spiel. Cloud-Dienste brauchen für Gesundheitsdaten ein entsprechendes Testat.
Auch für die ePA-App sieht die Zulassung eine Prüfung durch eine BSI-anerkannte Prüfstelle als Alternative zum Produktgutachten vor. Wer solche Prozesse begleitet, sollte früh klären, welche Teile anwendbar sind, und Nachweise geschickt wiederverwenden.`,
  quiz: [
    { q: 'Welcher Teil der TR-03161 betrifft Backends?', a: ['Teil 1', 'Teil 2', 'Teil 3'], c: 2, e: 'Teil 1 Mobile, Teil 2 Web, Teil 3 Hintergrundsysteme.' },
    { q: 'Wer erteilt das TR-03161-Zertifikat?', a: ['Die Prüfstelle', 'Das BSI', 'Die gematik'], c: 1, e: 'Die Prüfstelle prüft, das BSI zertifiziert.' },
    { q: 'Seit wann brauchen DiGA ein TR-03161-Zertifikat?', a: ['Seit 2020', 'Seit 1. Januar 2025', 'Ab 2028'], c: 1, e: '§ 139e Abs. 10 SGB V.' }
  ],
  sources: ['bsi-tr03161', 'pwc-tr', 'zul-fdv', 'bmg-diga']
});
