TI.stage({ n: 7, title: 'Praxis', sub: 'Alles zusammen: Roadmap lesen und Gutachten planen, der Weg einer ePA-App an den Markt, Werkzeugkasten und Abschlussquiz.' });

TI.module({
  id: 'roadmap-lesen', stage: 7, order: 1, title: 'Die gematik-Roadmap lesen', minutes: 14, icon: 'road',
  short: 'OneRoadmap, Halbjahresspalten, acht Phasen und Status, was davon eine Krankenkasse betrifft und wie daraus ein Gutachten-Kalender wird.',
  sim: 'roadmap',
  goals: [
    'Du liest die OneRoadmap: Halbjahresspalte, aktuelle Phase und Status.',
    'Du unterscheidest eine Planung der gematik von einer gesetzlichen Frist.',
    'Du erkennst, welche Vorhaben eine Krankenkasse betreffen, und planst daraus Gutachten.'
  ],
  pre: ['gutachten-verfahren', 'vsdm2', 'gesundheitsid'],
  key: [
    'Die gematik veröffentlicht die OneRoadmap vierteljährlich. Die Ausgabe Q4 2026 hat den Datenstand 03.12.2026.',
    'Acht Phasen von Discovery bis Rollout, jede endet mit einem Meilenstein. Manche Vorhaben haben statt einer Phase einen Status wie Open. Spätere Vorhaben sammelt der Backlog im Detail-PDF.',
    'Die Roadmap ist eine Planung. Fristen stehen im Gesetz oder in Festlegungen.',
    'Ein Gutachten-Kalender verbindet Roadmap, Steckbrief-Versionen und Gültigkeiten.'
  ],
  html: `
<p class="memo">Die gematik veröffentlicht jedes Quartal eine OneRoadmap. Die Ausgabe Q4 2026 hat den Datenstand 03.12.2026 und erschien am 07.12.2026 ${S('rm-q4-26')}.</p>
<h2>Drei Unterlagen, drei Fragen</h2>
<div class="cards">
<div class="card"><h4>Roadmap-Seite</h4><p><b>Wann?</b> Vorhaben in Halbjahresspalten, von 2026 H2 bis 2028 H1, mit Kurzbeschreibung ${S('rm-q4-26')}.</p></div>
<div class="card"><h4>Übersichts-PDF</h4><p><b>Wo steht es?</b> Die aktuelle Phase jedes Vorhabens, auch für Vorhaben ohne Halbjahresspalte ${S('rm-q4-26-ue')}.</p></div>
<div class="card"><h4>Detail-PDF</h4><p><b>Was noch?</b> Hinweise, Abhängigkeiten und Backlog, etwa „ZETA Stufe 3 (in 2027)“ ${S('rm-q4-26-pdf')}.</p></div>
</div>
<h2>Phasen und Status</h2>
<p>Die Roadmap kennt acht Phasen. Jede endet mit einem Meilenstein, und nicht jedes Vorhaben durchläuft jede Phase ${S('rm-q4-26')}. Die Erklärungen rechts sind Kurzdeutungen dieser Lernwelt.</p>
<div class="tw"><table>
<tr><th>Phase</th><th>Grob gesagt</th></tr>
<tr><td>1 Discovery</td><td>Problem und Lösungsraum werden erkundet.</td></tr>
<tr><td>2 Konzeption</td><td>Ein Fachkonzept entsteht.</td></tr>
<tr><td>3 Spezifikation</td><td>Spezifikationen und Steckbriefe entstehen. Ab hier lohnt sich das Mitlesen.</td></tr>
<tr><td>4 Entwicklung</td><td>Die Industrie baut.</td></tr>
<tr><td>5 Zulassung</td><td>Meilenstein: Produktzulassung erteilt ${S('rm-q4-26-ue')}.</td></tr>
<tr><td>6 Inbetriebnahme</td><td>Start im Produktivbetrieb.</td></tr>
<tr><td>7 Hypercare/Pilot</td><td>Enge Begleitung nach dem Start oder Pilotbetrieb.</td></tr>
<tr><td>8 Rollout</td><td>Flächige Einführung.</td></tr>
</table></div>
<p>Bei manchen Vorhaben steht im Übersichts-PDF statt einer Phase ein Status: <b>Open</b> oder, beim App Project, <b>In Progress</b> ${S('rm-q4-26-ue')}. Der <b>Backlog</b> ist dagegen eine eigene Zeile je Produktgruppe im Detail-PDF. Dort sammelt die gematik spätere Vorhaben, etwa „ZETA Stufe 3 (in 2027)“ ${S('rm-q4-26-pdf')}.</p>
${SIM('roadmap')}
<h2>Was eine Krankenkasse betrifft</h2>
<p>Stand Q4 2026 ${S('rm-q4-26', 'rm-q4-26-ue')}:</p>
<div class="tw"><table>
<tr><th>Vorhaben</th><th>Phase</th><th>Warum es die Kasse betrifft</th></tr>
<tr><td>ePA 3.1.3 Teil 1 und Teil 2</td><td>Rollout, Hypercare</td><td>Neue Funktionen der ePA-App: Medikationsplan, Push, Volltextsuche, Forschungsdatenfreigabe</td></tr>
<tr><td>ePA 27 (2027 H2)</td><td>Spezifikation</td><td>Laborbefunde in der ePA. Das Release ePA_27 steht seit 08.12.2026 auf gemspec ${S('gemspec')}</td></tr>
<tr><td>VSDM 2.0</td><td>Hypercare</td><td>Fachdienst der Kasse oder ihres Dienstleisters hinter einem ZETA-Guard, siehe ${ML('vsdm2', 'VSDM 2.0')}</td></tr>
<tr><td>ZETA 2.0 (2027 H1)</td><td>Entwicklung</td><td>Zugang für Versicherte mit eGK oder GesundheitsID</td></tr>
<tr><td>gID 3.0.1 bis 3.0.3</td><td>Entwicklung bis Open</td><td>EUDI-Wallet für die GesundheitsID, die die Kasse bereitstellt</td></tr>
<tr><td>PoPP 2.0 (2027 H2)</td><td>Spezifikation</td><td>Fernversorgung, auch mit der GesundheitsID</td></tr>
<tr><td>KIM 1.5.5</td><td>Hypercare</td><td>Nur noch ECC-Zertifikate. Kassen nutzen KIM etwa für die eAU</td></tr>
</table></div>
${WARN(`<p>Die Halbjahresangaben sind Planungen. Verbindliche Termine stehen im SGB V, in Verordnungen oder in Festlegungen der gematik, nicht in der Roadmap. Vergleiche zwei Ausgaben, etwa Q3 und Q4 2026, um Verschiebungen zu erkennen ${S('rm-q3-26')}.</p>`, 'Roadmap ist keine Frist')}
${GUT(`<p>Lege für jede betreute Kasse einen Gutachten-Kalender an:</p><ul><li>Produkt oder Dienst und beantragte Steckbrief-Version (PTV oder ATV)</li><li>Gutachtenart, Datum der Bestätigung und Ablauf: höchstens drei Jahre, beim BSI-Zertifikat fünf ${S('rl-pruefsicheig', 'zul-fdv')}</li><li>Beim Produktgutachten die jährlichen Voll- oder Delta-Gutachten. Bei der ePA-App sind Delta-Gutachten ausgeschlossen</li><li>Nächste Version laut Roadmap und gemspec</li></ul><p>So siehst du früh, wann ein neues Gutachten fällig wird.</p>`, 'Gutachten-Kalender')}
`,
  narration: `Die gematik veröffentlicht jedes Quartal eine Roadmap, die OneRoadmap. Die aktuelle Ausgabe hat den Datenstand dritter Dezember 2026.
Drei Unterlagen gehören dazu. Die Roadmap-Seite zeigt, in welchem Halbjahr ein Vorhaben kommen soll. Das Übersichts-PDF zeigt, in welcher Phase es gerade steckt. Und das Detail-PDF enthält Hinweise und den Backlog mit späteren Vorhaben.
Es gibt acht Phasen: Discovery, Konzeption, Spezifikation, Entwicklung, Zulassung, Inbetriebnahme, Hypercare oder Pilot und schließlich Rollout. Nicht jedes Vorhaben durchläuft jede Phase, und manche haben statt einer Phase nur einen Status wie Open.
Für Krankenkassen sind vor allem die neuen Funktionen der ePA-App wichtig, außerdem VSDM 2.0 mit einem Fachdienst, den die Kasse selbst oder ein Dienstleister betreibt, ZETA für Versicherte und die EUDI-Wallet für die GesundheitsID.
Denk daran: Die Roadmap zeigt Planungen, keine gesetzlichen Fristen. Führe deshalb einen Gutachten-Kalender, der Roadmap, Steckbrief-Versionen und Gültigkeiten verbindet.`,
  quiz: [
    { q: 'Wo findest du die aktuelle Phase eines Vorhabens ohne Halbjahresspalte?', a: ['Im Übersichts-PDF der Roadmap', 'Im SGB V', 'In der Prüfvorschrift des BSI'], c: 0, e: 'Die Roadmap-Seite zeigt Halbjahre, das Übersichts-PDF die Phasen.' },
    { q: 'Die Roadmap zeigt ein Vorhaben in 2027 H1. Was folgt daraus?', a: ['Eine gesetzliche Frist', 'Eine Planung der gematik, die sich verschieben kann', 'Die Zulassung ist bereits erteilt'], c: 1, e: 'Fristen stehen im Gesetz oder in Festlegungen.' },
    { q: 'Was ist der „Backlog“ der OneRoadmap?', a: ['Die letzte Phase', 'Eine eigene Zeile je Produktgruppe im Detail-PDF, die spätere Vorhaben sammelt', 'Ein Prüfverfahren'], c: 1, e: 'Phasen stehen im Übersichts-PDF. Manche Vorhaben haben dort statt einer Phase einen Status wie Open.' },
    { q: 'Ein Sicherheitsgutachten gilt höchstens drei Jahre. Was gehört deshalb in den Gutachten-Kalender?', a: ['Nur das Datum des Antrags', 'Das Ablaufdatum und davor genug Zeit für Prüfung, Bericht und Bestätigung', 'Nichts, die gematik erinnert rechtzeitig'], c: 1, e: 'Für die Bestätigung gibt es keine feste Frist. Deshalb rückwärts planen und einen Puffer einbauen.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-ue', 'rm-q4-26-pdf', 'rm-q3-26', 'gemspec', 'rl-pruefsicheig', 'zul-fdv', 'zul-sigu']
});

TI.module({
  id: 'kk-epa-app', stage: 7, order: 2, title: 'Der Weg einer ePA-App an den Markt', minutes: 20, icon: 'rocket',
  short: 'Aus Sicht der Krankenkasse: Pflichten, Partner, Zulassungen und Gutachten, Start und Betrieb.',
  sim: 'kk-journey',
  goals: [
    'Du benennst die Pflichten einer Krankenkasse rund um ePA, App, Messenger und GesundheitsID.',
    'Du ordnest jedem Beteiligten seine Zulassung oder Bestätigung zu.',
    'Du planst den Weg von der Anforderung bis zum Betrieb in sinnvoller Reihenfolge.',
    'Du kennst das Nachweisportfolio einer Kasse über die App hinaus.'
  ],
  pre: ['epa', 'gutachten-verfahren', 'tr03161'],
  key: [
    'Die Krankenkasse ist Anbieterin der ePA und stellt ihren Versicherten die App bereit. Hersteller der App ist teils die Kasse selbst, häufig ein IT-Dienstleister.',
    'Die App braucht eine Produktzulassung. Das Sicherheitsgutachten des Herstellers wird vorab in einem eigenen Verfahren bestätigt, dazu kommt ein Produktgutachten oder ein BSI-Zertifikat.',
    'Messenger- oder E-Rezept-Module lösen zusätzlich eine Herstellerzulassung aus.',
    'Im Betrieb bestimmen neue Releases, wesentliche Änderungen und Gültigkeiten den Takt der Gutachten.'
  ],
  html: `
<p class="memo">Eine Krankenkasse entwickelt ihre ePA-App selten selbst. Sie steuert Hersteller, Betreiber, Gutachter und Prüfstellen und trägt als Anbieterin die Verantwortung gegenüber ihren Versicherten ${S('sgbv-342')}.</p>
<p>Die Reihenfolge unten ist ${U('ein typisches Vorgehen, kein von der gematik vorgeschriebener Plan', 'Zusammengesetzt aus den Verfahrensbeschreibungen. Projekte unterscheiden sich.')}.</p>
<h2>1. Pflichten klären</h2>
<ul>
<li>ePA für alle gesetzlich Versicherten, die nicht widersprechen, seit 15.01.2025, dazu die App ${S('sgbv-342')}.</li>
<li>TI-Messenger in der App seit spätestens 15.07.2025 ${S('sgbv-342')}. Den Messenger-Dienst stellt immer die jeweilige Krankenkasse bereit ${S('spec-tim-epa')}.</li>
<li>Eine Ombudsstelle für Beratung, Widersprüche und Protokolldaten ${S('sgbv-342a')}.</li>
<li>Eine GesundheitsID auf Verlangen der Versicherten ${S('sgbv-291')}.</li>
</ul>
<h2>2. Umfang und Partner festlegen</h2>
<ul>
<li><b>Funktionsumfang</b> nach dem aktuellen Release, etwa ePA 3.1.3, und der Steckbrief-Version der App ${S('steckbriefe')}.</li>
<li><b>Module:</b> Sollen der TI-Messenger-Client oder das E-Rezept in die App? Beides löst eine Herstellerzulassung aus ${S('zul-fdv')}.</li>
<li><b>Zusatzfunktionen</b> der Kasse in derselben App, etwa Bonusprogramm oder Postfach: Laut dem Gutachter-Informationsblatt von 2020 umfasst die Sicherheitsaussage des Produktgutachtens das gesamte FdV, also auch solche Funktionen ${S('info-gut-fdv')}. Früh mit der gematik klären.</li>
<li><b>Partner:</b> App-Hersteller, Aktensystem und Betreiber, Anbieter für Messenger-Fachdienst und Identity Provider. Mitwirkung an Gutachten und Audits vertraglich regeln.</li>
</ul>
<h2>3. Zulassungen und Nachweise</h2>
${ZUL([
  ['ePA-App (FdV)', 'Produktzulassung, bei Messenger- oder E-Rezept-Modul zusätzlich Herstellerzulassung ' + S('zul-fdv'), 'Hersteller der App, teils die Kasse selbst, häufig ein IT-Dienstleister ' + S('fp-zul'), 'EvT, Zulassungstest, vorab bestätigtes Sicherheitsgutachten des Herstellers, Produktgutachten (3 Jahre, kein Delta) oder BSI-Zertifikat (5 Jahre)'],
  ['Aktensystem', 'Produktzulassung', 'Hersteller des Aktensystems', 'Laut Steckbrief'],
  ['Betrieb des Aktensystems', 'Bestätigung des Betreibers ' + S('zul-aks-betr'), 'Betreiber', 'Bestätigtes Sicherheitsgutachten, Prozessprüfung, Betriebshandbuch'],
  ['ePA als Dienst der Kasse', 'Anbieterzulassung ' + S('zul-anb'), 'Krankenkasse', 'Bestätigtes Sicherheitsgutachten für den Betrieb. Das Gutachten aus der Produktzulassung des Aktensystems lässt sich nicht nachnutzen (Tabelle 3 in gemZul_Anbieter). Die Kasse kann aber die Bestätigung ihres Betreibers samt dessen bestätigtem Sicherheitsgutachten übernehmen ' + S('zul-aks-betr')],
  ['TI-Messenger-Fachdienst ePA', 'Produkt- und Anbieterzulassung ' + S('zul-timfd'), 'Hersteller bzw. Anbieter', 'Anbieterzulassung vor der kontrollierten Inbetriebnahme'],
  ['GesundheitsID (sektoraler IdP)', 'Produkt- und Anbieterzulassung ' + S('zul-idp'), 'Hersteller bzw. Anbieter', 'Laut Steckbrief']
], 'Wer braucht was?')}
<h2>4. Start</h2>
<ol class="steps">
<li>Umsetzungsbeschreibung für die kontrollierte Inbetriebnahme einreichen, noch vor der Zulassung ${S('zul-fdv')}.</li>
<li>Bescheid, gegebenenfalls mit Nebenbestimmungen.</li>
<li>Kontrollierte Inbetriebnahme, danach Abschlussbericht und Abschlussgespräch ${S('zul-fdv')}.</li>
<li>Übergang in den Regelbetrieb: Versicherte informieren, Support und Meldewege aufbauen.</li>
</ol>
<h2>5. Betrieb</h2>
<ul>
<li>Jedes neue Release, etwa ePA 27, bringt neue Steckbrief-Versionen und damit eine Folgezulassung ${S('gemspec')}.</li>
<li>Gültigkeiten im Blick behalten: Sicherheitsgutachten und Produktgutachten höchstens drei Jahre, BSI-Zertifikat fünf Jahre ${S('rl-pruefsicheig', 'zul-fdv')}.</li>
<li>Jede Änderung der App bewertet der Hersteller in einem Impact-Assessment-Report. Ist sie wesentlich, meldet er sie der Zulassungsstelle, und die App wird erneut begutachtet. Delta-Gutachten gibt es bei der App nicht ${S('zul-fdv')}.</li>
<li>Schwachstellenmanagement, Penetrationstests und Meldewege für Sicherheitsvorfälle laufen dauerhaft.</li>
</ul>
<h2>6. Über die App hinaus: das Nachweisportfolio einer Kasse</h2>
<p>Die ePA-App ist nur ein Teil. Diese Verfahren betreffen eine Krankenkasse als Antragstellerin, Anbieterin oder Auftraggeberin:</p>
<div class="tw"><table>
<tr><th>Gegenstand</th><th>Verfahren</th><th>Rolle der Kasse</th><th>Mehr dazu</th></tr>
<tr><td>ePA als Dienst</td><td>Anbieterzulassung ${S('zul-anb')}</td><td>Anbieterin. Sie kann die Bestätigung ihres Betreibers übernehmen ${S('zul-aks-betr')}</td><td>${ML('epa', 'ePA')}</td></tr>
<tr><td>ePA-App</td><td>Produktzulassung ${S('zul-fdv')}</td><td>Herstellerin oder Auftraggeberin des Herstellers ${S('fp-zul')}</td><td>dieses Modul</td></tr>
<tr><td>eGK: Personalisierungsdaten, Herausgabe- und Nutzungsprozesse</td><td>Bestätigungen ${S('kpt-zul')}</td><td>Herausgeberin der eGK</td><td>${ML('karten', 'Karten')}</td></tr>
<tr><td>VSDM-Schnittstellen</td><td>Bestätigung ${S('kpt-zul')}</td><td>Antragstellerin</td><td>${ML('vsdm', 'VSDM')}</td></tr>
<tr><td>VSDM-2.0-Fachdienst</td><td>Anbieterzulassung für den Betrieb ${S('zul-vsdm2')}</td><td>Anbieterin oder Auftraggeberin eines Dienstleisters</td><td>${ML('vsdm2', 'VSDM 2.0')}</td></tr>
<tr><td>GesundheitsID (sektoraler IdP)</td><td>Anbieterzulassung für den Betrieb ${S('zul-idp')}</td><td>Anbieterin oder Auftraggeberin eines Dienstleisters</td><td>${ML('gesundheitsid', 'GesundheitsID')}</td></tr>
<tr><td>TI-Messenger-Fachdienst ePA</td><td>Produkt- und Anbieterzulassung ${S('zul-timfd')}</td><td>Stellt den Messenger ihren Versicherten bereit ${S('spec-tim-epa')}</td><td>${ML('timessenger', 'TI-Messenger')}</td></tr>
<tr><td>Basis-Consumer</td><td>Produkt- und Anbieterzulassung ${S('steckbriefe')}</td><td>Nutzerin, als Betreiberin auch Anbieterin</td><td>${ML('zugang', 'Zugang')}</td></tr>
<tr><td>Cloud-Dienste mit Sozial- oder Gesundheitsdaten</td><td>Keine Zulassung, aber Voraussetzungen nach § 393 SGB V, etwa ein C5-Testat ${S('sgbv-393')}</td><td>Verarbeitende Stelle</td><td>${ML('tr03161', 'TR-03161 und C5')}</td></tr>
</table></div>
<p>Wer Kassen begleitet, legt aus dieser Liste den Gutachten-Kalender an, wie im Modul ${ML('roadmap-lesen', 'Die gematik-Roadmap lesen')} beschrieben.</p>
<h2>Übung: den Weg ordnen</h2>
${SIM('kk-journey')}
${GUT(`<ul><li><b>Version fixieren:</b> Steckbrief-Version des Antrags früh festlegen und im ganzen Projekt verwenden.</li><li><b>Abhängigkeiten kennen:</b> Das Sicherheitsgutachten des Herstellers stammt aus einem vorgelagerten Verfahren und muss bestätigt sein, wenn es in der Produktzulassung der App als Nachweis dient ${S('zul-fdv')}. Der Messenger-Fachdienst braucht seine Anbieterzulassung vor der kontrollierten Inbetriebnahme.</li><li><b>Unabhängig bleiben:</b> Wer die Kasse oder den Hersteller zum Prüfgegenstand berät, darf ihn 24 Monate lang nicht begutachten ${S('rl-pruefsicheig')}.</li></ul>`, 'Rolle der Begleitung')}
`,
  narration: `Wie kommt eine ePA-App an den Markt? Die Krankenkasse ist Anbieterin der Akte und stellt die App bereit. Sie entwickelt selten selbst, sondern steuert ein Netz aus Herstellern, Betreibern, Gutachtern und Prüfstellen.
Am Anfang stehen die Pflichten: die ePA für alle, die nicht widersprechen, die App mit dem TI-Messenger, eine Ombudsstelle und die GesundheitsID auf Verlangen.
Dann legt die Kasse den Umfang fest. Welches Release, welche Steckbrief-Version, und sollen Messenger oder E-Rezept in die App? Beides löst eine Herstellerzulassung aus.
Die App braucht eine Produktzulassung mit Tests, einem Sicherheitsgutachten des Herstellers, das vorab in einem eigenen Verfahren bestätigt wurde, und einem Produktgutachten oder einem Zertifikat des BSI. Das Aktensystem braucht eine eigene Zulassung, sein Betreiber eine Bestätigung, und die Kasse eine Anbieterzulassung. Dafür kann sie die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen. Dazu kommen Messenger-Fachdienst und Identity Provider.
Vor dem Start beschreibt der Antragsteller die kontrollierte Inbetriebnahme. Nach dem Bescheid läuft sie an, dann folgen Abschlussbericht und Abschlussgespräch.
Im Betrieb geben neue Releases und ablaufende Gutachten den Takt vor. Jede Änderung der App bewertet der Hersteller. Ist sie wesentlich, meldet er sie, und die App wird erneut begutachtet, denn Delta-Gutachten gibt es bei der App nicht.
Und die App ist nur ein Teil: Eine Kasse braucht auch Nachweise für ihre Kartenprozesse, ihre VSDM-Schnittstellen, die GesundheitsID und ihre Cloud-Dienste.`,
  quiz: [
    { q: 'Wer ist Anbieterin der ePA und stellt den Versicherten die App bereit?', a: ['Die gematik', 'Die Krankenkasse', 'Der Betreiber des Aktensystems'], c: 1, e: 'Der Betreiber erhält eine Bestätigung, die Kasse braucht die Anbieterzulassung.' },
    { q: 'Was löst die Einbindung des TI-Messenger-Clients in die ePA-App aus?', a: ['Nichts', 'Eine Herstellerzulassung mit Prozessprüfung', 'Eine neue eGK'], c: 1, e: 'Laut gemZul_Prod_ePA_FdV, ebenso beim E-Rezept-Modul.' },
    { q: 'Woher kommt das bestätigte Sicherheitsgutachten, das der App-Hersteller in der Produktzulassung vorlegt?', a: ['Es entsteht im Zulassungstest der gematik', 'Aus einem eigenen, vorgelagerten Bestätigungsverfahren', 'Vom BSI'], c: 1, e: 'Im Zulassungsverfahren der App weist der Hersteller es als Kopie oder über seine Nummer nach.' },
    { q: 'Darf die Kasse für ihre Anbieterzulassung das Sicherheitsgutachten aus der Produktzulassung des Aktensystems nachnutzen?', a: ['Ja, immer', 'Nein, aber sie kann die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen', 'Nur mit Zustimmung des BSI'], c: 1, e: 'Das ePA-Aktensystem steht in gemZul_Anbieter in Tabelle 3. Die Übernahme regelt die Verfahrensbeschreibung für Betreiber eines Aktensystems.' },
    { q: 'Ein neues Release der App ändert die Anmeldung wesentlich. Was folgt daraus?', a: ['Nichts, die Zulassung gilt drei Jahre', 'Der Hersteller meldet die Änderung, und die App wird erneut begutachtet', 'Ein Delta-Gutachten genügt'], c: 1, e: 'Grundlage ist der Impact-Assessment-Report. Delta-Gutachten gibt es bei der App nicht.' },
    { q: 'Welche Rolle hat die Kasse beim VSDM-2.0-Fachdienst?', a: ['Keine, das macht die gematik', 'Sie ist Anbieterin des Fachdienstes oder beauftragt einen Dienstleister', 'Sie stellt den Konnektor her'], c: 1, e: 'Für den Betrieb braucht der Anbieter eine Anbieterzulassung.' }
  ],
  sources: ['sgbv-342', 'sgbv-342a', 'sgbv-291', 'spec-tim-epa', 'steckbriefe', 'zul-fdv', 'info-gut-fdv', 'fp-zul', 'zul-aks-betr', 'zul-anb', 'zul-timfd', 'zul-idp', 'zul-vsdm2', 'kpt-zul', 'sgbv-393', 'gemspec', 'rl-pruefsicheig']
});

TI.module({
  id: 'werkzeugkasten', stage: 7, order: 3, title: 'Werkzeugkasten für Gutachten', minutes: 12, icon: 'wrench',
  short: 'Prüfmatrix als Vorlage, Dokumentenliste, Interviewfragen, typische Feststellungen und Checkliste vor dem Einreichen.',
  goals: [
    'Du baust eine Prüfmatrix mit den Begriffen der gematik-Richtlinie.',
    'Du bereitest Dokumentenanforderung und Interviews vor.',
    'Du prüfst ein Gutachten vor dem Einreichen auf formale Vollständigkeit.'
  ],
  pre: ['gutachten-verfahren'],
  key: [
    'Die Prüfmatrix enthält je Anforderung Prüfmethode, Nachweis, Umsetzungsstatus und Sicherheitsbewertung.',
    'Dokumentenliste und Interviewfragen helfen, Konzept und gelebte Praxis zu vergleichen.',
    'Vor dem Einreichen: VFS, exakter Gegenstand und Version, vollständige Tabelle, Begründungen, Unabhängigkeitserklärung.'
  ],
  html: `
<p class="memo">Hier liegen Arbeitshilfen für Gutachten in der TI. ${U('Sie sind eine eigene Zusammenstellung und keine Vorgabe der gematik.', 'Verbindlich sind gemRL_PruefSichEig_DS, die Verfahrensbeschreibungen und die Steckbriefe.')} Die Begriffe folgen der Richtlinie ${S('rl-pruefsicheig')}.</p>
<h2>Prüfmatrix</h2>
<div class="tw"><table>
<tr><th>Spalte</th><th>Inhalt</th></tr>
<tr><td>AFO-ID</td><td>Mit Versionsendung, aus dem Steckbrief der beantragten Version</td></tr>
<tr><td>Bezeichnung und Quelle</td><td>Wie im Steckbrief, mit Referenz auf die Spezifikation</td></tr>
<tr><td>Kapitel im Steckbrief</td><td>Daraus ergibt sich die Nachweisart</td></tr>
<tr><td>Verbindlichkeit</td><td>MUSS, SOLL, KANN</td></tr>
<tr><td>Prüfmethode</td><td>DOK, DA, SCA, BE, IB, INF, TP, TP+, PEN, ZER</td></tr>
<tr><td>Nachweis</td><td>Dokument, Version, Kapitel oder Beweisstück</td></tr>
<tr><td>Umsetzungsstatus</td><td>Umgesetzt, teilweise umgesetzt, nicht umgesetzt, nicht anwendbar</td></tr>
<tr><td>Begründung</td><td>Pflicht bei „nicht anwendbar“, mit verantwortlicher Instanz, und bei nicht umgesetzten SOLL-Anforderungen</td></tr>
<tr><td>Sicherheitsbewertung</td><td>OK, NC-A, NC-B, PI</td></tr>
<tr><td>Feststellung, Maßnahme, Nachprüfung</td><td>Was fehlt, bis wann, wie geprüft</td></tr>
</table></div>
<p><button class="btn small ghost" data-dl="matrix">Prüfmatrix als CSV-Vorlage herunterladen</button></p>
<p>Welche Prüfmethoden zu welcher Art von Anforderung passen, steht im Modul ${ML('gutachten', 'Gutachten bewerten')}.</p>
<h2>Dokumentenliste</h2>
<ul>
<li>Sicherheitskonzept, Netzplan, Datenflüsse, Systemgrenzen</li>
<li>Rollen- und Berechtigungskonzept, Schlüsselmanagement, HSM-Betrieb</li>
<li>Entwicklungsprozess, Code-Review, Abhängigkeits- und Build-Management, Signatur von Releases</li>
<li>Patch- und Schwachstellenmanagement, Berichte über Penetrationstests</li>
<li>Protokollierung und Monitoring, Incident-Management, Meldewege</li>
<li>Betriebshandbuch, Notfallkonzept, Tests von Backup und Wiederherstellung</li>
<li>Verträge mit Dienstleistern und deren Nachweise</li>
</ul>
<h2>Interviewfragen</h2>
<ul>
<li>„Zeigen Sie mir, wie ein Schlüssel im HSM erzeugt wird und wer dabei anwesend ist.“</li>
<li>„Wie erfahren Sie von einer neuen Schwachstelle in einer Bibliothek, und was passiert dann?“</li>
<li>„Wer darf ein neues Release freigeben und signieren?“</li>
<li>„Woran würden Sie erkennen, dass ein Administrator Daten abzieht?“</li>
</ul>
<h2>Typische Feststellungen</h2>
<ul>
<li>Das Konzept beschreibt den Soll-Zustand, der Betrieb weicht ab.</li>
<li>Dokumente ohne Version oder Freigabe.</li>
<li>Dienstleister sind nicht vertraglich zur Mitwirkung verpflichtet.</li>
<li>Protokolle werden geschrieben, aber nicht ausgewertet.</li>
<li>Die Steckbrief-Version im Gutachten passt nicht zum Antrag.</li>
</ul>
<h2>Checkliste vor dem Einreichen</h2>
<ul class="checklist">
<li>VFS im Gutachten, Prüfgegenstand mit exaktem Namen und Version ${S('zul-sigu')}</li>
<li>Gliederung nach Anhang A der Richtlinie, Tabelle aller relevanten Anforderungen als xlsx- oder ods-Datei ${S('rl-pruefsicheig')}</li>
<li>Jede Anforderung mit Prüfmethode, Nachweis, Umsetzungsstatus und Sicherheitsbewertung</li>
<li>Begründungen bei „nicht anwendbar“ und bei nicht umgesetzten SOLL-Anforderungen</li>
<li>Erst- und Zweitgutachter benannt, Unabhängigkeitserklärung enthalten ${S('rl-pruefsicheig')}</li>
<li>Versand an zulassung@gematik.de, in Kopie an sicherheitsgutachter@gematik.de ${S('zul-sigu')}</li>
</ul>
`,
  narration: `Im Werkzeugkasten findest du Arbeitshilfen für die Praxis.
Das wichtigste Werkzeug ist die Prüfmatrix. Für jede Anforderung aus dem Steckbrief stehen dort die Nummer, die Prüfmethode, der konkrete Nachweis, der Umsetzungsstatus und die Sicherheitsbewertung, also OK, NC-A, NC-B oder PI. Du kannst sie als Tabellenvorlage herunterladen.
Dazu kommen eine Dokumentenliste, Beispielfragen für Interviews und typische Feststellungen. Sie helfen dir, Konzept und Betrieb zu vergleichen, denn was im Konzept steht, prüfst du im Betrieb nach. Ein Klassiker: Das Konzept beschreibt den Soll-Zustand, aber der Betrieb sieht anders aus.
Vor dem Einreichen gehst du die Checkliste durch: Verfahrensschlüssel, exakter Gegenstand und Version, vollständige Anforderungstabelle, Begründungen, zwei Gutachter und die Unabhängigkeitserklärung.`,
  quiz: [
    { q: 'Was muss vor dem Einreichen auf jeden Fall im Gutachten stehen?', a: ['Der Verfahrensschlüssel und der exakte Prüfgegenstand mit Version', 'Ein Foto des Rechenzentrums', 'Die Rechnung des Gutachters'], c: 0, e: 'Ohne VFS lässt sich das Gutachten keinem Verfahren zuordnen.' },
    { q: 'Das Konzept beschreibt eine tägliche Auswertung der Protokolle. Im Interview zeigt sich, dass niemand sie auswertet. Wie ordnest du das ein?', a: ['Umgesetzt, das Konzept liegt ja vor', 'Als Feststellung: angemessen beschrieben, aber nicht wirksam umgesetzt', 'Nicht anwendbar'], c: 1, e: 'Ein klassischer Fall: Konzept und Betrieb weichen ab. Status und Bewertung hängen dann von der Schwere ab.' },
    { q: 'In welchem Format gehört die Anforderungstabelle zum Gutachten?', a: ['Als PDF-Bild', 'Als xlsx- oder ods-Datei', 'Gar nicht'], c: 1, e: 'So verlangt es gemRL_PruefSichEig_DS.' }
  ],
  sources: ['rl-pruefsicheig', 'zul-sigu']
});

TI.module({
  id: 'abschluss', stage: 7, order: 4, title: 'Abschlussquiz', minutes: 15, icon: 'flag', finalQuiz: true,
  short: 'Fünfzehn gemischte Fragen mit Schwerpunkt Zulassung und Gutachten und ein Ausblick, wie du auf dem Laufenden bleibst.',
  goals: ['Du prüfst dein Wissen über alle Stufen hinweg.', 'Du weißt, wo du künftig nachsiehst, wenn sich etwas ändert.'],
  pre: [],
  key: ['Ab 80 Prozent gilt die Lernwelt als abgeschlossen.', 'Spezifikationen, Verfahren und Roadmap ändern sich laufend. Prüfe vor jeder Arbeit die aktuelle Fassung.'],
  html: `
<p class="memo">Fünfzehn Fragen, jedes Mal neu gemischt: acht aus Zulassung, Gutachten, Praxis und den Grundbegriffen, sieben aus den übrigen Stufen. Ab 80 Prozent gilt die Lernwelt als abgeschlossen. Du kannst das Quiz beliebig oft wiederholen.</p>
<h2>Auf dem Laufenden bleiben</h2>
<ul>
<li><b>gemspec:</b> neue Releases, Spezifikationen und Steckbriefe ${S('gemspec')}.</li>
<li><b>Fachportal, Zulassungen:</b> Verfahrensbeschreibungen und zugelassene Produkte ${S('fp-zul')}.</li>
<li><b>OneRoadmap:</b> vierteljährlich, am besten zwei Ausgaben vergleichen ${S('rm-q4-26')}.</li>
<li><b>Gesetze im Internet:</b> die aktuelle Fassung des SGB V ${S('sgbv')}.</li>
<li><b>BSI:</b> TR-03161 und C5 ${S('bsi-tr03161', 'bsi-c5')}.</li>
</ul>
`,
  narration: `Zum Abschluss kommen fünfzehn gemischte Fragen. Gut die Hälfte stammt aus Zulassung, Gutachten und Praxis, der Rest aus den übrigen Stufen. Ab achtzig Prozent hast du die Lernwelt bestanden.
Und danach? Die TI ändert sich ständig. Schau regelmäßig auf gemspec nach neuen Releases, im Fachportal nach Verfahren und Zulassungen, in die Roadmap jedes Quartal und ins SGB V. Viel Erfolg.`,
  quiz: [], sources: ['gemspec', 'fp-zul', 'rm-q4-26', 'sgbv', 'bsi-tr03161', 'bsi-c5']
});
