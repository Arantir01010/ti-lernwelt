TI.stage({ n: 5, title: 'TI 2.0', sub: 'Weg vom geschlossenen Netz: Zero Trust mit ZETA, Nachweis des Patientenkontakts mit PoPP, VSDM 2.0 und neue Identitäten.' });

TI.module({
  id: 'zerotrust', stage: 5, order: 1, title: 'Zero Trust und ZETA', minutes: 15, icon: 'shield',
  short: 'Warum das reine Netzmodell abgelöst wird und wie ZETA-Guards jede Anfrage vor einem Dienst prüfen.',
  map: ['zeta', 'praxis', 'vers', 'vsdm', 'popp'], scen: 'zeta',
  goals: [
    'Du erklärst den Unterschied zwischen Netzvertrauen und Zero Trust.',
    'Du beschreibst die Bausteine eines ZETA-Guards (PEP, PDP, Richtlinie) und wer ihn betreibt.',
    'Du kennst die Ausbaustufen von ZETA und weißt, welche Dienste zuerst dahinter liegen.'
  ],
  pre: ['zugang', 'pki'],
  key: [
    'Jeder Dienst der TI 2.0 bekommt einen eigenen ZETA-Guard. Die gematik stellt ihn bei, der Anbieter des Dienstes integriert und betreibt ihn.',
    'Der Guard besteht aus einem Durchsetzungspunkt (PEP) und einem Autorisierungsserver (PDP), der eine von der gematik signierte Richtlinie auswertet.',
    'Die ersten Dienste hinter ZETA sind VSDM 2.0 und der PoPP-Dienst. ePA und E-Rezept folgen später.'
  ],
  html: `
<p class="memo">„Niemandem vertrauen, jeden Zugriff prüfen.“ In der TI 2.0 entscheidet nicht mehr, ob jemand im Netz ist, sondern ob diese Identität mit diesem Gerät gerade diese Anfrage stellen darf.</p>
<h2>Vom Burggraben zur Einzelprüfung</h2>
<p>Die heutige TI ist im Kern ein geschlossenes Netz: Wer über Konnektor oder TI-Gateway drin ist, erreicht die Dienste. Das macht jeden Zugangspunkt wertvoll und die Hardware aufwendig. Zero Trust verschiebt die Kontrolle direkt vor jeden einzelnen Dienst ${S('spec-zeta')}.</p>
${MAP3D('zeta', ['praxis', 'vers', 'zeta', 'vsdm', 'popp'])}
<h2>Bausteine</h2>
<div class="cards">
<div class="card"><h4>ZETA-Guard</h4><p>Jeder Dienst der TI 2.0 hat seinen eigenen Guard. Er besteht aus einem <b>Policy Enforcement Point</b> (PEP), der alle Anfragen entgegennimmt, und einem <b>Policy Decision Point</b> (PDP), einem OAuth-2.0-Autorisierungsserver ${S('spec-zeta')}. Die gematik beschafft den Guard als quelloffene Referenzimplementierung, die Anbieter integrieren ihn als Container und betreiben ihn ${S('vsdm-zeta-popp')}.</p></div>
<div class="card"><h4>Richtlinie</h4><p>Der PDP entscheidet mit dem Open Policy Agent anhand einer Richtlinie, die die gematik als signiertes Paket bereitstellt ${S('spec-zeta')}.</p></div>
<div class="card"><h4>ZETA-Client</h4><p>Teil des Primärsystems oder der App. Er registriert sich bei jedem Guard, belegt den Zustand des Geräts (Attestierung, etwa über ein TPM) und holt Zugriffstoken ${S('spec-zeta')}. Laut den Informationsfolien der gematik gibt es dafür ein SDK, als Quellcode in Kotlin Multiplatform ${S('vsdm-zeta-popp')}.</p></div>
</div>
<h2>Eine Anfrage durch den Guard</h2>
<ol class="steps">
<li>Der Client registriert sich beim Guard des Dienstes und weist den Zustand seines Geräts nach.</li>
<li>Er authentisiert sich, in einer Einrichtung mit deren Institutionsidentität (SM-B).</li>
<li>Der PDP prüft Identität, Gerät und Kontext gegen die Richtlinie und stellt ein Zugriffstoken aus, das per DPoP an einen Schlüssel des Clients gebunden ist ${S('spec-popp')}.</li>
<li>Jede Anfrage geht mit diesem Token an den PEP. Er prüft es und leitet erst dann an den Dienst weiter.</li>
</ol>
<p>Im Ablauf-Simulator gehst du diese Schritte einzeln durch, vom Token-Austausch bis zum Abruf beim Fachdienst VSDM 2.0, jeweils mit den passenden AFOs. Er folgt gemSpec_ZETA ${S('spec-zeta')}. Endpunkte und Beispielnachrichten stammen teils aus dem Entwurf des Implementierungsleitfadens gemILF_ZETA_API ${S('fl-zeta-api')}.</p>
${FLOW('zeta')}
<h2>Ausbaustufen laut Roadmap</h2>
<ul>
<li><b>ZETA 1.0, Ausbaustufe 1:</b> stationärer Zugang für Leistungserbringerinstitutionen. Erste Dienste dahinter sind VSDM 2.0 und der PoPP-Dienst. In der Hypercare ${S('rm-q4-26-pdf', 'rm-q4-26-ue')}.</li>
<li><b>ZETA 2.0, Ausbaustufe 2:</b> mobiler und stationärer Zugang für Versicherte, in Entwicklung, eingeplant für 2027 H1 ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li>Im Detail-PDF steht als Hinweis „ZETA Stufe 3 (in 2027)“ ${S('rm-q4-26-pdf')}.</li>
</ul>
<p>ePA und E-Rezept erreicht man heute noch ohne ZETA. Ein Guard vor jedem Dienst ist das Zielbild.</p>
${ZUL([
  ['ZETA-Guard eines Dienstes', 'Kein eigenes Zulassungsverfahren gefunden. Der Nachweis läuft mit der Zulassung des Fachdienstes, der den Guard einsetzt. Beim VSDM-2-Fachdienst enthält der Anbietersteckbrief dafür eine eigene Tabelle „Sicherheitsgutachten – Anteil ZETA“ ' + S('anbt-vsdm2-fd') + ' ' + S('zul-vsdm2'), 'Anbieter des Dienstes', 'Die gematik stellt den Guard bei, der Anbieter integriert und betreibt ihn ' + S('vsdm-zeta-popp', 'spec-popp')]
])}
${GUT(`<p>Zero Trust verschiebt die Prüfpunkte: weniger Netzgrenzen, mehr <b>Richtlinienverteilung</b> (Wird die signierte Richtlinie geprüft und zeitnah eingespielt?), <b>Attestierung</b> (Was genau wird belegt, wie robust ist das gegen manipulierte Geräte?), <b>Lebensdauer von Tokens</b> und <b>Protokollierung</b> jeder Entscheidung. Für Anbieter eines Fachdienstes ist der Guard ein neuer, sicherheitskritischer Baustein im eigenen Betrieb.</p>`)}
`,
  narration: `Zero Trust heißt: Niemandem wird automatisch vertraut, jeder Zugriff wird geprüft.
In der heutigen TI gilt im Kern: Wer über einen Konnektor im Netz ist, kommt an die Dienste. Das ist wie eine Burg mit Graben. In der TI 2.0 bekommt jeder Dienst seinen eigenen Wächter, den ZETA-Guard. Die gematik stellt ihn bereit, betrieben wird er vom Anbieter des Dienstes.
Der Guard hat zwei Teile. Ein Durchsetzungspunkt nimmt alle Anfragen entgegen. Ein Entscheidungspunkt, technisch ein OAuth-Autorisierungsserver, prüft Identität, Gerät und Kontext gegen eine Richtlinie, die die gematik signiert bereitstellt. Nur dann gibt es ein Zugriffstoken, das an den Client gebunden ist.
Auf der anderen Seite steckt im Praxissystem oder in der App ein ZETA-Client. Er registriert sich bei jedem Guard, belegt den Zustand des Geräts und holt die Tokens.
ZETA kommt in Ausbaustufen. Die erste für Einrichtungen läuft bereits, die ersten Dienste dahinter sind VSDM 2.0 und der PoPP-Dienst. Die zweite für Versicherte ist für 2027 eingeplant. ePA und E-Rezept erreicht man heute noch ohne ZETA.
Für Gutachten heißt das: weniger Netzgrenzen, mehr Richtlinien, Geräteprüfung, Tokens und Protokolle.`,
  quiz: [
    { q: 'Wer betreibt den ZETA-Guard eines Fachdienstes?', a: ['Die Praxis', 'Der Anbieter des jeweiligen Dienstes', 'Das BSI'], c: 1, e: 'Jeder Dienst der TI 2.0 hat seinen eigenen Guard.' },
    { q: 'Was ist der PDP im ZETA-Guard?', a: ['Ein Kartenterminal', 'Ein OAuth-2.0-Autorisierungsserver, der die Richtlinie auswertet', 'Ein VPN-Gateway'], c: 1, e: 'Der PEP setzt durch, der PDP entscheidet.' },
    { q: 'Welche Dienste liegen in der ersten Ausbaustufe von ZETA zuerst hinter einem Guard?', a: ['ePA und E-Rezept', 'VSDM 2.0 und der PoPP-Dienst', 'KIM und TI-Messenger'], c: 1, e: 'ePA und E-Rezept folgen später.' },
    { q: 'Was ist der Kern von Zero Trust?', a: ['Wer im Netz ist, darf alles', 'Jede einzelne Anfrage wird anhand von Identität, Gerät und Richtlinie geprüft', 'Alle Daten werden doppelt verschlüsselt'], c: 1, e: 'Nicht der Ort im Netz entscheidet, sondern die Prüfung jeder einzelnen Anfrage.' }
  ],
  sources: ['anbt-vsdm2-fd', 'spec-zeta', 'spec-popp', 'rm-q4-26', 'rm-q4-26-pdf', 'rm-q4-26-ue', 'zul-vsdm2', 'vsdm-zeta-popp', 'fl-zeta-api']
});

TI.module({
  id: 'popp', stage: 5, order: 2, title: 'PoPP – Proof of Patient Presence', minutes: 13, icon: 'pin',
  short: 'Wie ein signiertes Token den Kontakt zwischen versicherter Person und Einrichtung belegt und was es nicht leistet.',
  map: ['popp', 'praxis', 'egk', 'zeta', 'aks', 'vsdm'], sim: 'popp-flow',
  goals: [
    'Du erklärst, welche Frage ein PoPP-Token beantwortet und welche Daten es enthält.',
    'Du beschreibst den Ablauf vom Einlesen der eGK bis zur Nutzung des Tokens.',
    'Du grenzt PoPP von Signatur, Leistungsnachweis und Abrechnung ab.'
  ],
  pre: ['zerotrust', 'vsdm', 'karten'],
  key: [
    'Ein PoPP-Token belegt: Diese versicherte Person und diese Einrichtung hatten zu diesem Zeitpunkt Kontakt.',
    'Der PoPP-Dienst liegt hinter ZETA. Die eGK authentisiert sich ohne PIN gegenüber dem Dienst.',
    'Das Token berechtigt nur die Einrichtung und ist weder Signatur noch Leistungsnachweis.',
    'PoPP 1.0 läuft. PoPP 2.0 soll die Fernversorgung abdecken und die GesundheitsID zusätzlich zur eGK nutzbar machen.'
  ],
  html: `
<p class="memo">PoPP beantwortet eine einzige Frage: Waren diese versicherte Person und diese Einrichtung zu diesem Zeitpunkt zusammen? Die Antwort ist ein kryptografisch signiertes Token.</p>
<h2>Was im Token steht</h2>
<p>Das Token ist ein vom PoPP-Dienst signiertes JSON Web Token. Es enthält unter anderem die Krankenversichertennummer, das Institutionskennzeichen der Kasse, die Telematik-ID und die Berufsgruppe der Einrichtung, den Zeitpunkt des Nachweises und die Nachweismethode ${S('spec-popp')}. Wie lange nach der Ausstellung ein Token akzeptiert wird, entscheidet jede Anwendung selbst ${S('kpt-popp')}.</p>
${WARN(`<p>Das PoPP-Konzept von 2024 sah vor, das Token per DPoP an den Client zu binden, der es abgerufen hat ${S('kpt-popp')}. In der Spezifikation in Version 1.1.0 findet sich keine solche Bindung des PoPP-Tokens. Per DPoP gebunden ist dort das Zugriffstoken von ZETA ${S('spec-popp')}. Zitiere im Gutachten deshalb immer die Spezifikation in der geltenden Version, nicht das Konzept.</p>`, 'Konzept und Spezifikation unterscheiden sich')}
<h2>Schritt für Schritt</h2>
<ol class="steps">
<li>Das Primärsystem meldet sich über den ZETA-Guard des PoPP-Dienstes an, mit der Institutionsidentität der Einrichtung ${S('spec-popp')}.</li>
<li>Die eGK wird gelesen, am Kartenterminal oder per NFC. Sie authentisiert sich direkt gegenüber dem PoPP-Dienst (Card-to-Card). Eine PIN-Eingabe findet nicht statt ${S('kpt-popp')}.</li>
<li>Der PoPP-Dienst stellt das signierte Token aus.</li>
<li>Das Primärsystem legt es dem Fachdienst vor: VSDM 2.0 über ZETA, ePA und E-Rezept derzeit noch ohne ZETA.</li>
<li>Der Fachdienst prüft Signatur und Zeitpunkt des Tokens und gibt Zugriff, bei der ePA als befristete Befugnis.</li>
</ol>
${SIM('popp-flow')}
<p>Mit allen Nachrichten und den AFOs je Schritt zeigt der Ablauf-Simulator, wie das Token entsteht und wie der Fachdienst es prüft. Grundlage ist gemSpec_PoPP_Service ${S('spec-popp')}.</p>
${FLOW('popp')}
<h2>Was PoPP nicht ist</h2>
<ul>
<li>Keine Signatur und kein Nachweis, dass eine Leistung erbracht wurde.</li>
<li>Nicht an Dokumente koppelbar und nicht weitergebbar.</li>
<li>Berechtigt wird nur die Einrichtung, nicht einzelne Personen ${S('vsdm-zeta-popp')}.</li>
</ul>
<h2>Ausbaustufen</h2>
<ul>
<li><b>PoPP 1.0 – eGK lokal:</b> Standard-Lesegeräte und NFC-Smartphones lesen die eGK. In der Hypercare ${S('rm-q4-26', 'rm-q4-26-ue')}. Den Dienst setzt RISE im Auftrag der gematik um. Ende Juli 2026 meldete RISE die erste Ausbaustufe als erfolgreich in Betrieb ${S('rise-popp-1', 'rise-popp-2')}.</li>
<li><b>PoPP 2.0 – gID und eGK in der Fernversorgung:</b> für die Telemedizin, mit der GesundheitsID zusätzlich zur eGK. Soll CardLink ablösen. In Spezifikation, eingeplant für 2027 H2 ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
</ul>
<p>Laut PoPP-Konzept sollen ePA und E-Rezept beide Nachweise parallel annehmen, die Prüfziffer aus dem VSDM-Abgleich und das PoPP-Token. Die Informationsfolien der gematik sprechen von „Dualmode“ ${S('kpt-popp', 'vsdm-zeta-popp')}. Ein Enddatum für die Prüfziffer nennt die Roadmap nicht ${S('rm-q4-26')}.</p>
${ZUL([
  ['PoPP-Dienst', 'Produktzulassung (PTV 1.1.0-0) und Anbieterzulassung (ATV 1.1.0-0)', 'Hersteller bzw. Anbieter im Auftrag der gematik', 'Laut Steckbrief ' + S('steckbriefe')],
  ['PoPP im Konnektor', 'Teil der Konnektorzulassung (PTV6, Teil 2 PoPP)', 'Konnektorhersteller', 'Laut Steckbrief']
])}
${GUT(`<p>PoPP ist ein klassisches Ziel für Missbrauch: Wer Tokens fälschen oder fremde Karten nutzen kann, kommt an Akten. Prüfpunkte: Schutz der Signaturschlüssel im HSM, Akzeptanzdauer der Tokens im Fachdienst, Schutz gegen Wiedereinspielen, Umgang mit gesperrten Karten, Ratenbegrenzung und Protokollierung. Der PoPP-Dienst verarbeitet in einer VAU, und auch sein ZETA-Guard muss darin laufen ${S('spec-popp')}.</p>`)}
`,
  narration: `PoPP steht für Proof of Patient Presence, also den Nachweis, dass Patient und Einrichtung tatsächlich Kontakt hatten.
Bisher diente dafür die Prüfziffer aus dem Stammdatenabgleich. Mit PoPP kommt ein zentraler Dienst dazu, und eine Zeit lang sollen beide Nachweise parallel gelten. Das Praxissystem meldet sich über den Zero-Trust-Zugang des PoPP-Dienstes an. Dann wird die Gesundheitskarte gelesen, am Terminal oder per Smartphone. Die Karte weist sich direkt gegenüber dem Dienst aus, eine PIN wird dabei nicht abgefragt. Zurück kommt ein signiertes Token.
Im Token stehen die Versichertennummer, die Kennung der Einrichtung und ein Zeitstempel. Es ist weder Unterschrift noch Leistungsnachweis. Achtung: Das Konzept sah eine Bindung des Tokens an einen Schlüssel des Praxissystems vor. In der aktuellen Spezifikation ist nur das Zugriffstoken von ZETA so gebunden.
Das Token legt das Praxissystem dem Fachdienst vor. Bei VSDM 2.0 läuft das über ZETA, bei ePA und E-Rezept derzeit noch direkt.
PoPP eins für das Einlesen vor Ort ist im Betrieb. PoPP zwei soll die Telemedizin abdecken, die GesundheitsID zusätzlich zur Karte nutzbar machen und das Übergangsverfahren CardLink ablösen.`,
  quiz: [
    { q: 'Was belegt ein PoPP-Token?', a: ['Dass eine Leistung erbracht wurde', 'Dass versicherte Person und Einrichtung zu einem Zeitpunkt Kontakt hatten', 'Dass ein Rezept signiert wurde'], c: 1, e: 'Es ist kein Leistungsnachweis und keine Signatur.' },
    { q: 'Wird für PoPP mit der eGK eine PIN abgefragt?', a: ['Ja, immer', 'Nein, die Karte authentisiert sich Card-to-Card gegenüber dem Dienst', 'Nur in Apotheken'], c: 1, e: 'So beschreibt es das PoPP-Konzept der gematik.' },
    { q: 'Was gilt laut PoPP-Konzept für ePA und E-Rezept während der Einführung?', a: ['Sie akzeptieren nur noch PoPP-Token', 'Sie sollen Prüfziffer und PoPP-Token parallel annehmen', 'Sie brauchen keinen Nachweis mehr'], c: 1, e: 'Die Informationsfolien der gematik sprechen von „Dualmode“. Ein Enddatum für die Prüfziffer nennt die Roadmap nicht.' },
    { q: 'Was soll PoPP 2.0 ablösen?', a: ['CardLink', 'KIM', 'Die SMC-B'], c: 0, e: 'Fernversorgung mit GesundheitsID oder eGK.' }
  ],
  sources: ['spec-popp', 'kpt-popp', 'vsdm-zeta-popp', 'rm-q4-26', 'rm-q4-26-ue', 'rise-popp-1', 'rise-popp-2', 'steckbriefe']
});

TI.module({
  id: 'vsdm2', stage: 5, order: 3, title: 'VSDM 2.0: Stammdaten aus dem Fachdienst', minutes: 11, icon: 'refresh',
  short: 'Online-Abruf der Versichertenstammdaten beim Fachdienst der eigenen Kasse, über ZETA und mit PoPP-Token.',
  map: ['egk', 'praxis', 'popp', 'zeta', 'vsdm', 'kk'], scen: 'vsdm',
  goals: [
    'Du erklärst, was sich mit VSDM 2.0 gegenüber dem Abgleich auf der Karte ändert.',
    'Du beschreibst den Ablauf mit PoPP-Token und ZETA-Guard.',
    'Du kennst die Zulassungsreihenfolge für den Fachdienst einer Kasse.'
  ],
  pre: ['popp', 'zerotrust', 'vsdm'],
  key: [
    'Die Stammdaten kommen aus dem Fachdienst der Kasse oder ihres Dienstleisters. Ein Dienstleister kann einen Fachdienst für mehrere Kassen betreiben.',
    'Die Praxis holt die Stammdaten online, mit PoPP-Token, über den ZETA-Guard des Fachdienstes. Die Karte wird nicht mehr beschrieben.',
    'Erst wird das Sicherheitsgutachten bestätigt, dann folgt die Produktzulassung, danach die Anbieterzulassung.',
    'VSDM 2.0 wird nach eigenem Konzept kontrolliert in Betrieb genommen und ist laut Roadmap in der Hypercare. VSDM 1 läuft parallel weiter.'
  ],
  html: `
<p class="memo">Mit VSDM 2.0 kommen die Versichertenstammdaten nicht mehr von der Karte, sondern direkt aus einem Fachdienst der Krankenkasse. Die Karte wird dabei nicht mehr beschrieben.</p>
<h2>Was sich ändert</h2>
<div class="tw"><table>
<tr><th></th><th>VSDM 1 (heute)</th><th>VSDM 2.0</th></tr>
<tr><td>Datenquelle</td><td>Daten auf der eGK, Abgleich mit Diensten der Kasse</td><td>Fachdienst der Kasse oder ihres Dienstleisters</td></tr>
<tr><td>Logik in der Praxis</td><td>Fachmodul im Konnektor</td><td>Primärsystem mit ZETA-Client</td></tr>
<tr><td>Zugang</td><td>VPN über Konnektor oder TI-Gateway</td><td>ZETA-Guard vor dem Fachdienst</td></tr>
<tr><td>Nachweis des Kontakts</td><td>Prüfungsnachweis mit Prüfziffer</td><td>PoPP-Token</td></tr>
</table></div>
<h2>Schritt für Schritt</h2>
${MAP3D('vsdm', ['egk', 'praxis', 'popp', 'zeta', 'vsdm'])}
<ol class="steps">
<li>Das Primärsystem meldet sich über ZETA beim PoPP-Dienst an. Die eGK wird gelesen, authentisiert sich Card-to-Card, und der PoPP-Dienst stellt ein Token aus.</li>
<li>Das Primärsystem fragt über den ZETA-Guard beim Fachdienst an und legt das Token vor.</li>
<li>Der Guard prüft Client, Gerät und Richtlinie, der Fachdienst prüft das Token.</li>
<li>Die aktuellen Stammdaten kommen zurück. Die Karte bleibt unverändert.</li>
</ol>
<p>Wie das Primärsystem über den ZETA Guard beim Fachdienst anfragt, zeigt der Ablauf-Simulator. Der eigentliche Abruf der Stammdaten beginnt bei Schritt 12. Die Schritte davor zeigen, wie der ZETA-Client sein Token bekommt. Für den Abruf gilt gemSpec_VSDM_2 ${S('eb-spec-vsdm-2-1-5-0')}.</p>
${FLOW('zeta')}
<h2>Fachdienst der Krankenkasse</h2>
<p>Den Fachdienst betreibt die Kasse selbst oder ein Dienstleister. Ein Fachdienst kann mehrere Kassen bedienen: Im Inbetriebnahmekonzept werden dafür die Institutionskennzeichen der beteiligten Kassen aufgelistet ${S('kpt-ibn-vsdm2')}. Vor jedem Fachdienst steht ein eigener ZETA-Guard. Laut Verfahrensbeschreibung braucht der Fachdienst zuerst ein bestätigtes Sicherheitsgutachten, dann die Produktzulassung und danach die Anbieterzulassung ${S('zul-vsdm2')}.</p>
<h2>Stand</h2>
<p>VSDM 2.0 wird nach einem eigenen Konzept kontrolliert in Betrieb genommen. VSDM 1 läuft parallel weiter, ein Enddatum ist dort nicht festgelegt ${S('kpt-ibn-vsdm2')}. Laut Roadmap Q4 2026 sind sowohl die Fachdienste als auch die Clientsysteme in der Hypercare ${S('rm-q4-26-ue')}.</p>
${ZUL([
  ['VSDM-2.0-Fachdienst (Produkt)', 'Produktzulassung, gemProdT_VSDM_2_FD (PTV 1.3.1-0)', 'Hersteller', 'Bestätigtes Sicherheitsgutachten vorab, Tests laut Steckbrief'],
  ['Betrieb des Fachdienstes', 'Anbieterzulassung', 'Krankenkasse oder ihr Dienstleister', 'Betriebliche Eignung, Sicherheitsgutachten']
])}
${GUT(`<p>Für Krankenkassen bedeutet VSDM 2.0 einen neuen, hochverfügbaren Fachdienst mit den Stammdaten aller Versicherten, erreichbar über einen eigenen ZETA-Guard. Prüfrelevant sind Verfügbarkeit, Mandantentrennung bei Dienstleistern, das Einspielen der signierten Richtlinien, Protokollierung und die Reihenfolge der Verfahren: Ohne bestätigtes Sicherheitsgutachten gibt es keine Produktzulassung.</p>`)}
`,
  narration: `Mit VSDM 2.0 holt die Praxis die Versichertenstammdaten online beim Fachdienst der Krankenkasse. Die Karte wird nicht mehr beschrieben.
Der Abruf der Stammdaten verbindet alles, was du in dieser Stufe gelernt hast. Das Praxissystem meldet sich über ZETA beim PoPP-Dienst an, die Gesundheitskarte wird gelesen, und der Dienst stellt ein Token aus. Dann fragt das Praxissystem über den ZETA-Guard beim Fachdienst an und legt das Token vor. Der Guard prüft Client, Gerät und Richtlinie, der Fachdienst prüft das Token, und die aktuellen Daten kommen zurück.
Den Fachdienst betreibt die Kasse selbst oder ein Dienstleister, der auch mehrere Kassen bedienen kann. Vor jedem Fachdienst steht ein eigener ZETA-Guard. Die Reihenfolge der Zulassung ist festgelegt: zuerst ein bestätigtes Sicherheitsgutachten, dann die Produktzulassung, danach die Anbieterzulassung.
VSDM 2.0 wird kontrolliert in Betrieb genommen und ist laut Roadmap in der Hypercare. Die alte Variante läuft parallel weiter.`,
  quiz: [
    { q: 'Was ändert sich mit VSDM 2.0 grundlegend?', a: ['Die Karte speichert mehr Daten', 'Stammdaten werden online aus dem Fachdienst der Kasse abgerufen', 'VSDM wird abgeschafft'], c: 1, e: 'Das Schreiben auf die Karte entfällt.' },
    { q: 'Wer betreibt den VSDM-2.0-Fachdienst?', a: ['Die gematik zentral für alle', 'Die Kasse selbst oder ein Dienstleister, der auch mehrere Kassen bedienen kann', 'Die Kassenärztliche Vereinigung'], c: 1, e: 'Vor jedem Fachdienst steht ein eigener ZETA-Guard.' },
    { q: 'Was muss vor der Produktzulassung des Fachdienstes vorliegen?', a: ['Eine Anbieterzulassung', 'Ein bestätigtes Sicherheitsgutachten', 'Nichts'], c: 1, e: 'Laut gemZul_Prod_VSDM_2_FD.' }
  ],
  sources: ['zul-vsdm2', 'kpt-ibn-vsdm2', 'rm-q4-26-pdf', 'rm-q4-26-ue', 'eb-spec-vsdm-2-1-5-0']
});

TI.module({
  id: 'ti20-weitere', stage: 5, order: 4, title: 'Cloud, neue Identitäten und EUDI-Wallet', minutes: 9, icon: 'cloud',
  short: 'TI-Gateway 3.0, kartenlose Identitäten, Vertretungsregister, Fernsignatur, Cloud Service und die europäische Wallet.',
  goals: [
    'Du kennst die weiteren Vorhaben der TI 2.0 und ihren Stand.',
    'Du schätzt ein, welche davon Krankenkassen betreffen.'
  ],
  pre: ['gesundheitsid', 'zugang'],
  key: [
    'TI 2.0 heißt auch: cloudfähige Zugänge, kartenlose Identitäten und europäische Identitäten.',
    'Die EU-Staaten müssen eine EUDI-Wallet innerhalb von 24 Monaten nach den Durchführungsrechtsakten bereitstellen. Die GesundheitsID soll sie als Identmittel nutzen.',
    'Neue Ident-Verfahren können für Kassen eine wesentliche Änderung bedeuten und ein neues Gutachten auslösen.'
  ],
  html: `
<p class="memo">TI 2.0 ist mehr als Zero Trust: Zugänge werden cloudfähig, Identitäten kartenlos, und europäische Identitäten werden eingebunden.</p>
<h2>Vorhaben im Überblick</h2>
<div class="tw"><table>
<tr><th>Vorhaben</th><th>Ziel</th><th>Stand ${S('rm-q4-26', 'rm-q4-26-pdf', 'rm-q4-26-ue')}</th></tr>
<tr><td>TI-G 3.0</td><td>Skalierbare TI-Anbindung für cloudbasierte Clients</td><td>Inbetriebnahme, 2027 H1</td></tr>
<tr><td>eID-LE 1.0</td><td>Kartenlose Identität für Leistungserbringende</td><td>Spezifikation, 2028 H1</td></tr>
<tr><td>eID-LEI 1.0</td><td>Kartenlose Identität für Institutionen</td><td>Discovery</td></tr>
<tr><td>VertrReg 1.0</td><td>Anwendungsübergreifende Vertretungsfunktion</td><td>Konzeption</td></tr>
<tr><td>FeSi 1.0</td><td>(Fern-)Signaturdienst</td><td>Spezifikation</td></tr>
<tr><td>CloSer 1.0</td><td>Cloud Service</td><td>Entwicklung</td></tr>
<tr><td>gID 3.0.1 bis 3.0.3</td><td>EUDI-Wallet als Identmittel, als Versicherungsnachweis, native Anbindung</td><td>Entwicklung, Discovery, Open</td></tr>
</table></div>
<h2>Die europäische Wallet</h2>
<p>Mit der überarbeiteten eIDAS-Verordnung muss jeder Mitgliedstaat innerhalb von 24 Monaten nach Inkrafttreten der Durchführungsrechtsakte eine europäische Brieftasche für die digitale Identität (EUDI-Wallet) bereitstellen, so Art. 5a Abs. 1 ${S('eidas2', 'bt-21-7408')}. Die ersten Durchführungsrechtsakte gelten seit dem 24.12.2024, die Frist endete also am 24.12.2026. Deutschland plant den Start für den 2. Januar 2027 ${S('bt-21-7319')}. Die Roadmap plant sie als Identmittel für die GesundheitsID (gID 3.0.1, 2027 H1) ${S('rm-q4-26')}.</p>
<h2>Cloud</h2>
<p>Wer Gesundheitsdaten in der Cloud verarbeitet, muss die Vorgaben des § 393 SGB V erfüllen, unter anderem ein aktuelles C5-Testat. Das behandelt Stufe 6 im Modul zu TR-03161 und C5 ${S('sgbv-393')}.</p>
${GUT(`<p>Für Kassen besonders relevant: Mit der EUDI-Wallet kann sich der Identifizierungsprozess der GesundheitsID ändern. Wer heute IdP-Prozesse begutachtet, sollte Änderungen der Ident-Verfahren als mögliche <b>wesentliche Änderung</b> im Blick behalten, die ein neues Gutachten auslöst.</p>`)}
`,
  narration: `Die TI 2.0 umfasst mehr als Zero Trust. Mit dem TI-Gateway 3.0 werden cloudbasierte Praxissysteme einfacher angebunden. Leistungserbringer und Einrichtungen sollen kartenlose digitale Identitäten bekommen. Ein Vertretungsregister soll regeln, wer für wen handeln darf, und ein Fernsignaturdienst ermöglicht Signaturen ohne Karte vor Ort.
Für Versicherte wird die europäische Wallet wichtig. Die EU-Staaten müssen eine solche Wallet innerhalb von zwei Jahren nach den technischen Durchführungsrechtsakten bereitstellen, also etwa bis Ende 2026, und die gematik plant sie als Identmittel für die GesundheitsID. Für Krankenkassen kann das bedeuten, dass sich Identifizierungsprozesse ändern und neu begutachtet werden müssen.`,
  quiz: [
    { q: 'Was plant die Roadmap mit gID 3.0.1?', a: ['Die GesundheitsID abzuschaffen', 'Die EUDI-Wallet als Identmittel für die GesundheitsID', 'Eine neue eGK-Generation'], c: 1, e: 'In Entwicklung, eingeplant für 2027 H1. Für Kassen kann sich damit der Ident-Prozess ihres IdP ändern.' },
    { q: 'Was meint „kartenlose Identität“ bei eID-LE 1.0?', a: ['Leistungserbringende sollen sich auch ohne Karte digital ausweisen können', 'Versicherte brauchen keine eGK mehr', 'Kartenterminals werden abgeschafft'], c: 0, e: 'Laut Roadmap in der Spezifikation, eingeplant für 2028 H1.' },
    { q: 'Eine Kasse stellt die Identifizierung für die GesundheitsID auf die EUDI-Wallet um. Was bedeutet das für ein bestätigtes Sicherheitsgutachten des IdP?', a: ['Nichts', 'Es kann eine wesentliche Änderung sein, die ein neues Gutachten verlangt', 'Das Gutachten verlängert sich automatisch'], c: 1, e: 'Wesentliche Änderungen brauchen ein neues Gutachten.' }
  ],
  sources: ['bt-21-7319', 'rm-q4-26', 'rm-q4-26-pdf', 'eidas2', 'bt-21-7408', 'sgbv-393', 'rm-q4-26-ue']
});
