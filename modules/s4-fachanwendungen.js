TI.stage({ n: 4, title: 'Anwendungen', sub: 'Womit Menschen in der TI arbeiten: Versichertenstammdaten, KIM, E-Rezept, ePA, TI-Messenger und weitere Anwendungen.' });

TI.module({
  id: 'vsdm', stage: 4, order: 1, title: 'Versichertenstammdaten heute (VSDM)', minutes: 10, icon: 'folder',
  short: 'Was beim Einlesen der eGK passiert, was die Prüfziffer ist und warum sie für die ePA wichtig wurde.',
  map: ['egk', 'praxis', 'kon', 'kk'],
  goals: [
    'Du beschreibst, was beim Einlesen der eGK in der Praxis technisch passiert.',
    'Du erklärst, was der Prüfungsnachweis und die Prüfziffer belegen.',
    'Du erkennst, warum der Schlüssel hinter der Prüfziffer ein Angriffsziel ist.'
  ],
  pre: ['karten', 'zugang'],
  key: [
    'Beim Einlesen gleicht das VSDM-Fachmodul des Konnektors die Daten auf der eGK mit Diensten der Krankenkasse ab und aktualisiert die Karte.',
    'Die Prüfziffer ist ein MAC-Wert der Kasse. Sie belegt, dass die Karte online geprüft wurde, und dient bisher als Nachweis des Behandlungskontexts für die ePA.',
    'Mit VSDM 2.0 kommen die Daten online aus einem Fachdienst der Kasse (Stufe 5).'
  ],
  html: `
<p class="memo">Beim Versichertenstammdatenmanagement (VSDM) prüft die Praxis, ob jemand versichert ist und ob die Daten auf der Karte aktuell sind. Was als Verwaltungsprozess begann, wurde zum Türöffner für die ePA.</p>
<h2>Was beim Einlesen passiert</h2>
<ol class="steps">
<li>Die eGK steckt im Kartenterminal. Das Primärsystem ruft beim Konnektor das Fachmodul VSDM auf ${S('spec-kon')}.</li>
<li>Das Fachmodul fragt über die TI bei den Diensten der Krankenkasse nach, ob für diese Karte Änderungen vorliegen.</li>
<li>Falls ja, werden die neuen Stammdaten auf die Karte geschrieben, etwa nach einem Umzug.</li>
<li>Das Fachmodul legt einen <b>Prüfungsnachweis</b> ab. Er enthält eine <b>Prüfziffer</b>, die der Dienst der Kasse mit einem geheimen Schlüssel als MAC berechnet hat.</li>
</ol>
<h2>Vom Prüfungsnachweis zur ePA-Befugnis</h2>
<p>Die Prüfziffer belegt, dass die Karte zu einem bestimmten Zeitpunkt online geprüft wurde. Genau das braucht die ePA: einen Nachweis, dass die Patientin gerade in der Einrichtung ist. Das Primärsystem legt die Prüfziffer dem Aktensystem vor, und die Einrichtung erhält eine zeitlich begrenzte Befugnis ${S('ilf-ps-epa')}. Die Bundesregierung bezeichnet dieses Verfahren als „VSDM++“ ${S('bt-20-14953')}. Mit PoPP kommt ein zweiter Nachweis dazu, das PoPP-Token (Stufe 5). Laut PoPP-Konzept sollen ePA und E-Rezept beide Nachweise parallel annehmen ${S('kpt-popp', 'vsdm-zeta-popp')}.</p>
${WARN(`<p>Wer den Schlüssel hinter der Prüfziffer kennt oder Prüfziffern für fremde Karten erzeugen kann, kommt an Patientenakten. Nach den Angriffen Ende 2024 kündigte die Bundesregierung deshalb an, das Verfahren zu verschärfen ${S('bt-20-14953')}.</p>`, 'Angriffsziel Prüfziffer')}
<h2>Was die Krankenkasse betreibt</h2>
<p>Die Dienste für den Online-Abgleich gehören zur Krankenkasse, die sie selbst oder über Dienstleister betreibt. Die gematik bestätigt die VSDM-Schnittstellen der Kassen zur TI in einem eigenen Verfahren. Diese Bestätigung ist Voraussetzung für die Produktzulassung der Fachdienste VSDM für Krankenkassen ${S('kpt-zul')}.</p>
${ZUL([
  ['VSDM-Schnittstellen der Kasse zur TI', 'Bestätigung ' + S('kpt-zul'), 'Krankenkasse', 'Laut Verfahrensbeschreibung'],
  ['Fachdienste VSDM für Krankenkassen', 'Produktzulassung ' + S('kpt-zul'), 'Hersteller', 'Bestätigte VSDM-Schnittstellen, weitere Nachweise laut Verfahrensbeschreibung'],
  ['Fachmodul VSDM', 'Teil der Produktzulassung des Konnektors', 'Konnektorhersteller', 'CC-Zertifikat, Tests']
])}
${GUT(`<p>Für Krankenkassen sind die VSDM-Dienste kritisch: Fallen sie aus, stockt das Einlesen in den Praxen. Prüfpunkte: Verfügbarkeit, Schutz und Wechsel des Schlüssels für die Prüfziffer (am besten im HSM), Protokollierung, Erkennung auffälliger Abfragen und sofortige Wirkung von Kartensperren.</p>`)}
`,
  narration: `Wenn du in der Praxis deine Gesundheitskarte steckst, wird geprüft, ob du versichert bist. Das nennt man Versichertenstammdatenmanagement, kurz VSDM.
Das Praxissystem ruft dafür das VSDM-Modul im Konnektor auf. Dieses fragt über die TI bei den Diensten deiner Krankenkasse nach, ob sich etwas geändert hat, und schreibt neue Daten auf die Karte. Am Ende entsteht ein Prüfungsnachweis mit einer Prüfziffer. Diese Ziffer berechnet die Kasse mit einem geheimen Schlüssel.
Die Prüfziffer wurde für die elektronische Patientenakte wichtig. Sie belegt, dass die Karte gerade in dieser Praxis geprüft wurde. Legt das Praxissystem sie dem Aktensystem vor, bekommt die Praxis für eine begrenzte Zeit Zugriff. Die Bundesregierung nennt das VSDM plus plus.
Das macht den Schlüssel hinter der Prüfziffer zu einem Angriffsziel. Nach den Angriffen Ende 2024 kündigte die Bundesregierung an, das Verfahren zu verschärfen. Und mit VSDM 2.0 und PoPP kommt in der TI 2.0 ein neuer Weg, den du in Stufe fünf kennenlernst.`,
  quiz: [
    { q: 'Wo läuft die VSDM-Logik in der Praxis heute?', a: ['Im Kartenterminal', 'Im Fachmodul VSDM des Konnektors', 'In der ePA-App'], c: 1, e: 'VSDM ist eines der drei verbliebenen Fachmodule im Konnektor.' },
    { q: 'Was belegt die Prüfziffer im Prüfungsnachweis?', a: ['Dass die Karte zu einem Zeitpunkt online bei der Kasse geprüft wurde', 'Dass die Behandlung abgerechnet ist', 'Die PIN der Versicherten'], c: 0, e: 'Sie wird als Nachweis des Behandlungskontexts für die ePA genutzt.' },
    { q: 'Warum ist der Schlüssel hinter der Prüfziffer schützenswert?', a: ['Weil er die Karte verschlüsselt', 'Weil gefälschte Prüfziffern Zugriff auf Patientenakten öffnen könnten', 'Er ist nicht schützenswert'], c: 1, e: 'Deshalb gehört er in ein HSM und unter strenge Kontrolle.' }
  ],
  sources: ['spec-kon', 'ilf-ps-epa', 'bt-20-14953', 'kpt-zul', 'kpt-popp', 'vsdm-zeta-popp']
});

TI.module({
  id: 'kim', stage: 4, order: 2, title: 'KIM – Kommunikation im Medizinwesen', minutes: 12, icon: 'mail',
  short: 'Die sichere E-Mail der TI: Clientmodul, Verzeichnisdienst, Ende-zu-Ende-Verschlüsselung, eAU und die Rolle der Krankenkassen.',
  map: ['praxis', 'kon', 'kim', 'vzd', 'bc', 'kk'], scen: 'kim',
  goals: [
    'Du verfolgst eine KIM-Nachricht von der Praxis bis in das System der Krankenkasse.',
    'Du erklärst, welche Aufgaben Clientmodul, Verzeichnisdienst und Fachdienst übernehmen.',
    'Du weißt, welche Zulassungen Hersteller und Anbieter von KIM brauchen.'
  ],
  pre: ['zugang', 'pki'],
  key: [
    'Das Clientmodul arbeitet wie ein Mail-Proxy zwischen Mailprogramm und KIM-Fachdienst und signiert und verschlüsselt mit S/MIME.',
    'Die Verschlüsselungszertifikate der Empfänger stehen im Verzeichnisdienst.',
    'Entschlüsselt wird erst beim Empfänger, mit dessen Institutionskarte oder HSM.',
    'Für Krankenkassen ist KIM ein Hauptkanal, etwa für die elektronische Arbeitsunfähigkeitsbescheinigung.'
  ],
  html: `
<p class="memo">KIM ist die sichere E-Mail der TI. Nachrichten werden beim Absender signiert und verschlüsselt und erst beim Empfänger wieder entschlüsselt. Dazwischen sieht niemand den Inhalt.</p>
<h2>Die Bausteine</h2>
<div class="cards">
<div class="card"><h4>Clientmodul</h4><p>Sitzt zwischen Mailprogramm und KIM-Fachdienst und spricht SMTP und POP3. Es signiert mit der Institutionsidentität und verschlüsselt im S/MIME-Format, die Kryptografie übernimmt der Konnektor oder der Basis-Consumer ${S('spec-cm-komle')}.</p></div>
<div class="card"><h4>Verzeichnisdienst (VZD)</h4><p>Das Telefonbuch der TI: KIM-Adressen und Verschlüsselungszertifikate aller Teilnehmer ${S('spec-cm-komle')}.</p></div>
<div class="card"><h4>KIM-Fachdienst</h4><p>Mailserver eines zugelassenen Anbieters. Er transportiert und speichert nur verschlüsselte Nachrichten.</p></div>
</div>
<h2>Der Weg einer eAU</h2>
${MAP3D('kim', ['praxis', 'kon', 'kim', 'vzd', 'bc', 'kk'])}
<ol class="steps">
<li>Das Praxissystem erstellt die Arbeitsunfähigkeitsbescheinigung und übergibt sie als Mail an das Clientmodul.</li>
<li>Das Clientmodul holt das Verschlüsselungszertifikat der Krankenkasse aus dem Verzeichnisdienst.</li>
<li>Es signiert mit der SMC-B der Praxis und verschlüsselt für die Kasse, beides über den Konnektor.</li>
<li>Die Nachricht geht an den KIM-Fachdienst.</li>
<li>Die Kasse holt sie über das Clientmodul in ihrem Basis-Consumer ab und entschlüsselt mit ihrer SM-B, die dort in einem HSM liegen kann ${S('spec-bc')}.</li>
<li>Das System der Kasse verarbeitet die eAU weiter.</li>
</ol>
<p>Die Pflicht, Arbeitsunfähigkeitsdaten elektronisch an die Krankenkasse zu übermitteln, steht in § 295 SGB V ${S('sgbv-295')}. In der Praxis läuft sie über KIM.</p>
<h2>Roadmap</h2>
<ul>
<li><b>KIM 1.5.5 – Sicherheitsupdates und BDE 2:</b> in der Hypercare. Laut Roadmap-Seite folgt die Version dem Prinzip „ECC-only“ ${S('rm-q4-26', 'rm-q4-26-pdf')}.</li>
<li><b>VZD FHIR 1.5:</b> bessere Suche und Adressierung, etwa für eArztbriefe und KIM-Nachrichten (Spezifikation, 2028 H1). VZD FHIR 1.6 ist in Discovery ${S('rm-q4-26', 'rm-q4-26-pdf')}.</li>
</ul>
${ZUL([
  ['KIM-Clientmodul', 'Produktzulassung, gemProdT_CM_KOMLE (1.6.5-1)', 'Hersteller', 'Tests, Sicherheitsnachweise laut Steckbrief'],
  ['KIM-Fachdienst', 'Produktzulassung, gemProdT_FD_KOMLE (1.6.5-1)', 'Hersteller', 'Tests, Sicherheitsnachweise laut Steckbrief'],
  ['Betrieb eines KIM-Dienstes', 'Anbieterzulassung (ATV 1.6.8-0)', 'Anbieter', 'Betriebliche Eignung, Sicherheitsgutachten']
])}
${GUT(`<p>Für Krankenkassen ist KIM ein Hauptkanal mit großen Mengen eingehender Nachrichten. Prüfpunkte beim Basis-Consumer: Schutz der SM-B im HSM, Netzsegmentierung, Verfügbarkeit, Protokollierung und die sichere Übergabe entschlüsselter Nachrichten an die Fachverfahren der Kasse.</p>`)}
`,
  narration: `KIM steht für Kommunikation im Medizinwesen und ist die sichere E-Mail der Telematikinfrastruktur.
Zwischen dem Mailprogramm und dem KIM-Fachdienst sitzt ein Clientmodul. Für das Mailprogramm sieht es aus wie ein normaler Mailserver. Tatsächlich holt es das Zertifikat des Empfängers aus dem Verzeichnisdienst, signiert die Nachricht mit der Institutionskarte des Absenders und verschlüsselt sie für den Empfänger.
Ein großer Anwendungsfall ist die elektronische Arbeitsunfähigkeitsbescheinigung. Die Praxis schickt sie per KIM an die Krankenkasse. Die Kasse holt sie über ihren Basis-Consumer ab und entschlüsselt sie mit ihrer Institutionsidentität, die dort in einem Hardware-Sicherheitsmodul liegen kann. Erst dann verarbeitet das System der Kasse die Bescheinigung.
Clientmodul und Fachdienst brauchen eine Produktzulassung, der Betreiber eine Anbieterzulassung. Die aktuelle Version KIM 1.5.5 bringt Sicherheitsupdates und folgt laut Roadmap dem Prinzip, nur noch elliptische Kurven zu nutzen.`,
  quiz: [
    { q: 'Wo findet das Clientmodul das Verschlüsselungszertifikat des Empfängers?', a: ['Im Verzeichnisdienst (VZD)', 'In der TSL', 'In der ePA'], c: 0, e: 'Der VZD ist das Telefonbuch der TI.' },
    { q: 'Wo wird eine KIM-Nachricht an die Kasse entschlüsselt?', a: ['Im KIM-Fachdienst', 'Beim Empfänger, also im Clientmodul der Kasse mit deren SM-B', 'Im Konnektor der Praxis'], c: 1, e: 'Ende-zu-Ende: Der Fachdienst sieht nur verschlüsselte Daten.' },
    { q: 'Ein Dienstleister will KIM für Krankenkassen betreiben. Was braucht er?', a: ['Nur einen zugelassenen Fachdienst', 'Einen zugelassenen KIM-Fachdienst und eine eigene Anbieterzulassung', 'Eine Bestätigung des BSI'], c: 1, e: 'Clientmodul und Fachdienst brauchen Produktzulassungen, der Betrieb eine Anbieterzulassung.' }
  ],
  sources: ['spec-cm-komle', 'spec-bc', 'sgbv-295', 'rm-q4-26', 'rm-q4-26-pdf']
});

TI.module({
  id: 'erezept', stage: 4, order: 3, title: 'E-Rezept', minutes: 14, icon: 'pill',
  short: 'Vom Ausstellen über die Signatur bis zur Quittung: Fachdienst, Einlösewege, die Rolle der Kassen-App und die nächsten Ausbaustufen.',
  map: ['praxis', 'hba', 'erp', 'vers', 'apo'], scen: 'erp',
  goals: [
    'Du beschreibst den Lebenszyklus eines E-Rezepts im Fachdienst.',
    'Du kennst die Einlösewege und weißt, was CardLink ist.',
    'Du erklärst, unter welcher Bedingung eine Kassen-App E-Rezept-Funktionen anbieten darf.'
  ],
  pre: ['karten', 'pki', 'zugang'],
  key: [
    'Das E-Rezept liegt im zentralen E-Rezept-Fachdienst, nicht auf der Karte. Die Ärztin signiert es qualifiziert mit dem HBA.',
    'Der Fachdienst verarbeitet Rezepte in einer vertrauenswürdigen Ausführungsumgebung und stellt der Apotheke eine signierte Quittung aus.',
    'Kassen dürfen E-Rezept-Funktionen in ihrer ePA-App nur mit Komponenten der gematik anbieten, deren Sicherheit das BSI bestätigt hat.'
  ],
  html: `
<p class="memo">Seit 01.01.2024 ist das E-Rezept für verschreibungspflichtige Arzneimittel in der gesetzlichen Krankenversicherung verbindlicher Standard ${S('bmg-erp')}. Der Datensatz liegt im zentralen E-Rezept-Fachdienst, die Karte dient nur als Schlüssel zum Abruf.</p>
<h2>Lebenszyklus eines E-Rezepts</h2>
${MAP3D('erp', ['praxis', 'hba', 'erp', 'vers', 'apo'])}
<ol class="steps">
<li><b>Anlegen:</b> Das Praxissystem legt im Fachdienst einen Vorgang an und erhält eine Rezept-ID ${S('spec-fd-erp')}.</li>
<li><b>Signieren:</b> Die Ärztin signiert die Verordnung qualifiziert mit ihrem HBA über den Konnektor, einzeln, als Stapel oder per Komfortsignatur.</li>
<li><b>Aktivieren:</b> Das Praxissystem stellt die signierte Verordnung in den Fachdienst ein. Er prüft sie in einer vertrauenswürdigen Ausführungsumgebung (VAU), die auch den Betreiber vom Klartext ausschließen soll.</li>
<li><b>Weitergeben:</b> Die versicherte Person sieht das Rezept in der App oder bekommt einen Ausdruck mit Data-Matrix-Code.</li>
<li><b>Einlösen:</b> Die Apotheke erhält den Zugriff über die eGK, über den Code oder über CardLink.</li>
<li><b>Abgeben und quittieren:</b> Die Apotheke übernimmt das Rezept, dokumentiert die Abgabe und schließt den Vorgang. Der Fachdienst stellt eine signierte Quittung aus ${S('spec-fd-erp')}.</li>
<li><b>Medikationsliste:</b> Verordnungs- und Abgabedaten fließen in die elektronische Medikationsliste der ePA, sofern die Person nicht widersprochen hat ${S('kpt-epa')}.</li>
</ol>
<h2>Einlösewege und CardLink</h2>
<p>Die eGK in der Apotheke vor Ort, der Code aus App oder Ausdruck und CardLink. CardLink ist ein Übergangsverfahren: Die eGK wird per NFC am Smartphone über die App einer Apotheke gelesen, auch bei Versandapotheken ${S('steckbriefe')}. Laut Roadmap soll PoPP 2.0 die Fernversorgung übernehmen. Ein offizielles Enddatum für CardLink ist nicht veröffentlicht ${S('rm-q4-26')}.</p>
<p>Verordnungen für digitale Gesundheitsanwendungen laufen anders: Dort ruft die Krankenkasse das Rezept ab, nicht eine Apotheke ${S('eb-f-erp-diga-1-0-0')}. Das zeigt das Modul ${ML('diga', 'DiGA in der TI')}.</p>
<h2>E-Rezept in der App der Krankenkasse</h2>
<p>Die Komponenten für Versicherte entwickelt die gematik. Ihre Sicherheit wird durch ein externes Sicherheitsgutachten belegt, das das BSI prüft und bestätigt. Krankenkassen <b>dürfen</b> ihren Versicherten nur so bestätigte Komponenten anbieten, und zwar über die ePA-App ${S('sgbv-360')}. Für die Zulassung der ePA-App bedeutet das eine Herstellerzulassung, wenn das E-Rezept-Modul eingebunden wird ${S('zul-fdv')}.</p>
<p>Wie sich eine E-Rezept-App, also das E-Rezept-Frontend des Versicherten (FdV), mit der eGK am zentralen IDP-Dienst anmeldet und danach Rezepte abruft, kannst du im Ablauf-Simulator Schritt für Schritt nachspielen. Grundlage sind der Produkttypsteckbrief des E-Rezept-FdV und die Spezifikation des IDP-Frontends ${S('eb-prodt-erp-fdv-1-0-0', 'eb-spec-idp-frontend-2-0-0')}, ergänzt um die Umsetzungshinweise zur E-Rezept-App der gematik für iOS ${S('fl-erp-ios-notes')}.</p>
${FLOW('erp-app')}
<h2>Rechtlicher Rahmen</h2>
<p>§ 360 SGB V regelt die elektronischen Verordnungen. Für Betäubungsmittel und T-Rezepte sieht das Gesetz die elektronische Form ab 01.07.2025 vor, sofern sie technisch möglich ist ${S('sgbv-360')}. Das elektronische T-Rezept kam mit eRp 26.4 und ist in der Hypercare, das E-BtM-Rezept folgt mit eRp 27.3 ${S('rm-q4-26-ue')}.</p>
<h2>Roadmap</h2>
<ul>
<li><b>eRp 26.1 – Rezeptanforderung per KIM:</b> im Rollout. <b>eRp 26.3 – Anpassungen PoPP</b> und <b>eRp 26.4 – T-Rezepte:</b> in der Hypercare ${S('rm-q4-26-ue')}.</li>
<li><b>eRp 27.3 – E-BtM-Rezept:</b> Discovery, eingeplant für 2027 H2 ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li><b>eRp 27.2 – Häusliche Krankenpflege:</b> Konzeption, eingeplant für 2028 H1 ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li><b>eRp 29.1 – Verordnung von Heilmitteln:</b> Konzeption. Hilfsmittel und die Anbindung der Pflege stehen als eigene Vorhaben noch offen ${S('rm-q4-26-pdf', 'rm-q4-26-ue')}.</li>
<li><b>TI Flow 1.0:</b> neuer E-Rezept-Fachdienst, in Entwicklung ${S('rm-q4-26-pdf')}.</li>
</ul>
${ZUL([
  ['E-Rezept-Fachdienst', 'Produktzulassung (PTV 1.10.0-0) und Anbieterzulassung (ATV 1.13.0-0)', 'Hersteller bzw. Anbieter', 'Laut Steckbrief, u. a. Sicherheitsgutachten'],
  ['E-Rezept-Modul in der ePA-App', 'Herstellerzulassung im Rahmen der ePA-FdV-Zulassung', 'Hersteller der App', 'Bestätigung des BSI nach § 360 Abs. 10 SGB V, Prozessprüfung'],
  ['CardLink', 'Produkt- und Anbieterzulassung eHealth-CardLink', 'Hersteller bzw. Anbieter', 'Laut Steckbrief']
])}
${GUT(`<p>Bei Kassen-Apps mit E-Rezept-Funktion gehört die Bestätigung des BSI in den Projektplan. Gut zu wissen: Wird bei einer Folgezulassung der App das E-Rezept-Modul nicht verändert, ist keine neue Bestätigung des BSI nötig ${S('zul-fdv')}.</p>`)}
`,
  narration: `Das E-Rezept ist seit Januar 2024 der Standard für verschreibungspflichtige Arzneimittel in der gesetzlichen Krankenversicherung.
Die Praxis legt im zentralen E-Rezept-Fachdienst einen Vorgang an. Die Ärztin signiert die Verordnung qualifiziert mit ihrem Heilberufsausweis, und das Praxissystem stellt sie ein. Der Fachdienst verarbeitet sie in einer abgeschotteten Umgebung, die auch den Betreiber vom Klartext ausschließen soll.
Die versicherte Person sieht das Rezept in der App oder bekommt einen Ausdruck mit Code. In der Apotheke öffnet die Gesundheitskarte oder der Code den Zugriff. Übergangsweise gibt es CardLink, bei dem die Karte über das Smartphone und die App einer Apotheke gelesen wird. Die Apotheke gibt ab, schließt den Vorgang und bekommt vom Fachdienst eine signierte Quittung. Verordnung und Abgabe landen in der Medikationsliste der ePA, wenn niemand widersprochen hat.
Krankenkassen dürfen E-Rezept-Funktionen in ihrer App nur anbieten, wenn sie die Komponenten der gematik nutzen, deren Sicherheit das BSI bestätigt hat.
Das elektronische T-Rezept ist schon in der Hypercare. Als Nächstes kommen laut Roadmap Betäubungsmittelrezepte, häusliche Krankenpflege und ein neuer Fachdienst namens TI Flow.`,
  quiz: [
    { q: 'Wo liegt das E-Rezept nach dem Einstellen?', a: ['Auf der eGK', 'Im E-Rezept-Fachdienst', 'Im KIM-Postfach'], c: 1, e: 'Die Karte dient nur als Schlüssel zum Abruf.' },
    { q: 'Womit wird ein E-Rezept qualifiziert signiert?', a: ['Mit der SMC-B', 'Mit dem HBA', 'Mit der eGK'], c: 1, e: 'Die QES ist an die Person der Ärztin gebunden.' },
    { q: 'Unter welcher Bedingung darf eine Kassen-App E-Rezept-Funktionen anbieten?', a: ['Immer', 'Nur mit Komponenten der gematik, deren Sicherheit das BSI bestätigt hat', 'Nur mit einer eigenen Entwicklung der Kasse'], c: 1, e: '§ 360 Abs. 10 SGB V.' },
    { q: 'Was ist CardLink?', a: ['Ein neues Kartenterminal für Praxen', 'Ein Übergangsverfahren, bei dem die eGK per NFC am Smartphone über die App einer Apotheke gelesen wird', 'Die Verbindung zwischen zwei Konnektoren'], c: 1, e: 'Laut Roadmap soll PoPP 2.0 die Fernversorgung übernehmen. Ein offizielles Enddatum für CardLink ist nicht veröffentlicht.' }
  ],
  sources: ['bmg-erp', 'spec-fd-erp', 'kpt-epa', 'sgbv-360', 'zul-fdv', 'rm-q4-26', 'rm-q4-26-pdf', 'steckbriefe', 'rm-q4-26-ue', 'eb-prodt-erp-fdv-1-0-0', 'eb-spec-idp-frontend-2-0-0', 'eb-f-erp-diga-1-0-0', 'fl-erp-ios-notes']
});

TI.module({
  id: 'epa', stage: 4, order: 4, title: 'Elektronische Patientenakte (ePA für alle)', minutes: 22, icon: 'doc',
  short: 'Opt-out, Architektur mit VAU, die App der Krankenkasse, Befugnisse, Ombudsstellen, Medikation und wer was zulassen muss.',
  map: ['vers', 'praxis', 'aks', 'popp', 'kk', 'idp'], scen: 'epa',
  goals: [
    'Du erklärst das Opt-out-Prinzip mit seinen Fristen und Widerspruchsmöglichkeiten.',
    'Du beschreibst Aktensystem, VAU, App und Primärsysteme und wie eine Einrichtung eine Befugnis erhält.',
    'Du kennst die Pflichten der Krankenkasse, vom Messenger bis zur Ombudsstelle.',
    'Du ordnest Produktzulassung, Betreiberbestätigung und Anbieterzulassung den richtigen Antragstellern zu.'
  ],
  pre: ['gesundheitsid', 'vsdm', 'erezept'],
  key: [
    'Seit 15.01.2025 bekommt jede gesetzlich versicherte Person eine ePA, außer sie widerspricht. Widersprechen geht jederzeit.',
    'Die Daten werden in einer VAU verarbeitet, die auch den Betreiber technisch ausschließt.',
    'Einrichtungen erhalten eine befristete Befugnis über einen Nachweis des Behandlungskontexts: Prüfziffer oder PoPP-Token. Standard sind 90 oder 3 Tage.',
    'Anbieterin der ePA ist die Krankenkasse. Sie braucht eine Anbieterzulassung und kann dafür die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen.'
  ],
  html: `
<p class="memo">Seit 2025 bekommt jede gesetzlich versicherte Person eine ePA, außer sie widerspricht („Opt-out“). Die Krankenkasse ist Anbieterin von Akte und App. Gespeichert wird in einem zugelassenen Aktensystem, das ein Betreiber im Auftrag der Kasse betreibt.</p>
<h2>Opt-out und Zeitleiste</h2>
<ul>
<li>Ab 15.01.2025 stellt jede Kasse ihren Versicherten eine ePA bereit, wenn diese nicht innerhalb von sechs Wochen nach der Information durch die Kasse widersprechen ${S('sgbv-342')}. Widersprechen kann man auch später jederzeit. Dann wird die Akte gelöscht ${S('sgbv-344')}.</li>
<li>Am 15.01.2025 startete die „ePA für alle“ in Modellregionen (Franken, Hamburg und Umland, Teile Nordrhein-Westfalens), am 29.04.2025 bundesweit ${S('bmg-pm-150125', 'bmg-pm-280425')}.</li>
<li>Seit 01.10.2025 ist die Nutzung für Leistungserbringer verpflichtend ${S('bmg-epa')}.</li>
</ul>
<h2>Architektur</h2>
${MAP3D('epa', ['egk', 'praxis', 'popp', 'aks', 'vers', 'idp'])}
<div class="cards">
<div class="card"><h4>Aktensystem</h4><p>Zentraler Dienst, den ein Betreiber für viele Kassen betreibt. Die Daten werden in einer <b>vertrauenswürdigen Ausführungsumgebung (VAU)</b> verarbeitet, die auch den Betreiber technisch vom Klartext ausschließt ${S('kpt-epa')}.</p></div>
<div class="card"><h4>ePA-App (FdV)</h4><p>Frontend des Versicherten, angeboten von der Kasse, mobil und stationär nutzbar ${S('sgbv-342')}. Anmeldung mit GesundheitsID oder mit der eGK per NFC und PIN.</p></div>
<div class="card"><h4>Primärsysteme</h4><p>Praxis-, Apotheken- und Krankenhaussoftware lesen und schreiben, sobald eine Befugnis besteht ${S('ilf-ps-epa')}.</p></div>
<div class="card"><h4>Medikation</h4><p>Die elektronische Medikationsliste (eML) füllt sich aus verordneten und eingelösten E-Rezepten. ePA 3.1.3 ergänzt den elektronischen Medikationsplan (eMP) ${S('kpt-epa', 'rm-q4-26')}.</p></div>
</div>
<h2>Was Versicherte in der App steuern</h2>
<ul>
<li>Dokumente ansehen, hochladen, verbergen oder löschen.</li>
<li>Befugnisse von Einrichtungen verwalten, Einrichtungen ganz ausschließen, Zugriffsdauer festlegen.</li>
<li>Bis zu fünf Vertreterinnen oder Vertreter benennen ${S('kpt-epa')}.</li>
<li>Den TI-Messenger nutzen. Die Kasse muss ihn spätestens ab 15.07.2025 in der App anbieten ${S('sgbv-342')}.</li>
</ul>
<h2>Wer darf wann zugreifen?</h2>
<ol class="steps">
<li>Die Patientin ist in der Einrichtung, die eGK wird eingelesen.</li>
<li>Das Primärsystem legt dem Aktensystem einen Nachweis des Behandlungskontexts vor: die Prüfziffer aus dem VSDM-Abgleich ${S('ilf-ps-epa')} oder ein PoPP-Token. Laut PoPP-Konzept sollen ePA und E-Rezept beide Nachweise parallel annehmen ${S('kpt-popp', 'vsdm-zeta-popp')}.</li>
<li>Die Einrichtung erhält eine befristete <b>Befugnis</b>. Standard sind <b>90 Tage</b>, etwa für Arzt- und Zahnarztpraxen, Psychotherapie, Krankenhäuser, Pflege und Hebammen, und <b>3 Tage</b>, etwa für Apotheken, den öffentlichen Gesundheitsdienst und die Arbeitsmedizin ${S('sgbv-342')}.</li>
<li>In der App kann die versicherte Person die Dauer ändern, von einem Tag bis unbegrenzt ${S('sgbv-342')}.</li>
</ol>
<h2>Ombudsstellen</h2>
<p>Jede Krankenkasse muss eine eigene Ombudsstelle einrichten. Sie berät alle Versicherten, nicht nur solche ohne App, nimmt Widersprüche entgegen und setzt sie um und gibt auf Wunsch die Protokolldaten heraus. Für einen Teil dieser Aufgaben kann eine gemeinsame, kassenübergreifende Stelle bestimmt werden ${S('sgbv-342a')}. Auf Inhalte der Akte hat die Ombudsstelle keinen Zugriff ${S('kpt-epa')}.</p>
<h2>Weiterentwicklung</h2>
<ul>
<li><b>ePA 3.1.3 Teil 1:</b> elektronischer Medikationsplan und Push-Benachrichtigungen, im Rollout ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li><b>ePA 3.1.3 Teil 2:</b> Volltextsuche und Freigabe für die Forschung, in der Hypercare ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li><b>ePA 27 – Laborprozess:</b> strukturierte Laborbefunde kurz nach Erstellung in der Akte, in der Phase Spezifikation, eingeplant für 2027 H2. Das Release ePA_27 ist seit 08.12.2026 auf gemspec veröffentlicht ${S('rm-q4-26', 'rm-q4-26-ue', 'gemspec')}.</li>
<li><b>ePA 28</b> (Patientenkurzakte, Entlassbericht) und <b>ePA 29</b> (Bildbefunde) sind noch „Open“, ohne Termin ${S('rm-q4-26-pdf')}.</li>
</ul>
<h2>Wer muss was zulassen?</h2>
${ZUL([
  ['Aktensystem (Produkt)', 'Produktzulassung, gemProdT_Aktensystem_ePA', 'Hersteller', 'Tests, Sicherheitsnachweise laut Steckbrief'],
  ['Betrieb des Aktensystems', 'Bestätigung Betreiber Aktensystem ' + S('zul-aks-betr'), 'Betreiber, als Unterauftragnehmer des Anbieters', 'Zugelassenes Aktensystem, bestätigtes Sicherheitsgutachten, Prozessprüfung, Betriebshandbuch'],
  ['ePA als Dienst', 'Anbieterzulassung, gemAnbT_Aktensystem_ePA ' + S('zul-anb'), 'Krankenkasse (oder PKV-Unternehmen) als Anbieter', 'Bestätigtes Sicherheitsgutachten. Die Kasse kann die Bestätigung ihres Betreibers samt dessen bestätigtem Sicherheitsgutachten übernehmen ' + S('zul-aks-betr')],
  ['ePA-App (FdV)', 'Produktzulassung, bei TI-M- oder E-Rezept-Modul zusätzlich Herstellerzulassung ' + S('zul-fdv'), 'Hersteller der App, teils die Kasse selbst, häufig ein IT-Dienstleister ' + S('fp-zul'), 'Tests, Produktgutachten oder BSI-Zertifikat, bestätigtes Sicherheitsgutachten'],
  ['TI-Messenger-Fachdienst ePA', 'Produktzulassung und Anbieterzulassung ' + S('zul-timfd'), 'Hersteller bzw. Anbieter', 'Laut Steckbrief']
])}
<p>Welche Produkte und Anbieter aktuell zugelassen sind, zeigt die Zulassungsübersicht der gematik. Dort erscheinen Kranken- und PKV-Versicherer als Anbieter eines ePA-Aktensystems. Hersteller der ePA-Apps sind teils die Kassen selbst, häufig IT-Dienstleister ${S('fp-zul')}.</p>
${WARN(`<p>Ende 2024 zeigten Sicherheitsforschende, wie sich mit unrechtmäßig beschafften Karten und gefälschten Nachweisen Zugriff auf fremde Akten verschaffen ließ. Die Bundesregierung nannte im Februar 2025 als Maßnahmen unter anderem eine Positivliste der teilnehmenden Einrichtungen in den Modellregionen und vor dem bundesweiten Start strengere Kartenausgabe- und Sperrprozesse, ein weiterentwickeltes VSDM++-Verfahren sowie Monitoring und Anomalieerkennung ${S('bt-20-14953')}. Für Gutachten heißt das: Missbrauch über Karten und Nachweise gehört in jede Bedrohungsanalyse.</p>`, 'Lehre aus dem Rollout')}
${GUT(`<p>Bei der ePA-App prüft das <b>Produktgutachten</b> die App selbst, das <b>Sicherheitsgutachten</b> die Prozesse des Herstellers, etwa die sichere Entwicklung. Vorsicht bei Zusatzfunktionen der Kasse, etwa einem Bonusprogramm oder Postfach in derselben App: Laut einem Informationsblatt der gematik für Gutachter von 2020 umfasst die Sicherheitsaussage des Produktgutachters das gesamte ePA-FdV einschließlich solcher Funktionen ${S('info-gut-fdv')}. Das Blatt ist älter als die heutigen Steckbriefe. Kläre die aktuelle Behandlung vor Projektbeginn mit der gematik.</p>`)}
`,
  narration: `Seit 2025 gilt die ePA für alle. Jede gesetzlich versicherte Person bekommt eine elektronische Patientenakte, es sei denn, sie widerspricht. Widersprechen kann man auch später jederzeit, dann wird die Akte gelöscht. Gestartet ist die ePA im Januar 2025 in Modellregionen, Ende April bundesweit, und seit Oktober 2025 müssen Praxen und Kliniken sie nutzen.
Technisch besteht die ePA aus einem Aktensystem, das ein Betreiber für viele Krankenkassen betreibt. Verarbeitet werden die Daten in einer vertrauenswürdigen Ausführungsumgebung, die auch den Betreiber technisch ausschließt. Die Versicherten nutzen die App ihrer Kasse auf dem Smartphone oder am Rechner und melden sich mit der GesundheitsID oder mit Karte und PIN an. In der App verwalten sie Dokumente und Befugnisse, benennen bis zu fünf Vertreter und nutzen den TI-Messenger, den jede Kasse anbieten muss.
Eine Praxis darf zugreifen, wenn sie einen Behandlungskontext nachweist: mit der Prüfziffer aus dem Stammdatenabgleich oder mit einem PoPP-Token. Dann gilt die Befugnis standardmäßig neunzig Tage, für Apotheken drei Tage.
Jede Kasse braucht außerdem eine Ombudsstelle. Sie berät, nimmt Widersprüche entgegen und gibt Protokolldaten heraus, sieht aber keine Inhalte der Akte.
Bei den Zulassungen gilt: Das Aktensystem braucht eine Produktzulassung, der Betreiber eine Bestätigung, und die Krankenkasse als Anbieterin eine Anbieterzulassung. Dafür kann sie die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen. Die App braucht eine eigene Produktzulassung.`,
  quiz: [
    { q: 'Was bedeutet „Opt-out“ bei der ePA für alle?', a: ['Versicherte müssen die ePA beantragen', 'Jede Person bekommt eine ePA, außer sie widerspricht', 'Nur Privatversicherte bekommen eine ePA'], c: 1, e: 'Widerspruch innerhalb von sechs Wochen nach der Information oder später jederzeit.' },
    { q: 'Wie lange gilt eine Befugnis für eine Apotheke standardmäßig?', a: ['90 Tage', '3 Tage', 'Unbegrenzt'], c: 1, e: '90 Tage etwa für Praxen und Krankenhäuser, 3 Tage etwa für Apotheken.' },
    { q: 'Wer beantragt die Anbieterzulassung für die ePA?', a: ['Der Betreiber des Aktensystems', 'Die Krankenkasse als Anbieterin', 'Die gematik'], c: 1, e: 'Der Betreiber erhält eine Bestätigung. Anbieterin ist die Kasse.' },
    { q: 'Was darf die Ombudsstelle einer Kasse nicht?', a: ['Widersprüche entgegennehmen', 'Protokolldaten herausgeben', 'Inhalte der Akte einsehen'], c: 2, e: 'Sie berät und nimmt Widersprüche entgegen (§ 342a SGB V). Auf Inhalte der Akte hat sie laut ePA-Konzept der gematik keinen Zugriff.' },
    { q: 'Was leistet die vertrauenswürdige Ausführungsumgebung (VAU) im Aktensystem?', a: ['Sie beschleunigt Downloads', 'Sie verarbeitet die Daten so, dass auch der Betreiber technisch vom Klartext ausgeschlossen ist', 'Sie ersetzt die Anmeldung der Versicherten'], c: 1, e: 'So beschreibt es das ePA-Konzept der gematik. Prüfrelevant ist, ob diese Abschottung auch im Betrieb wirksam bleibt.' }
  ],
  sources: ['sgbv-342', 'sgbv-344', 'sgbv-342a', 'bmg-pm-150125', 'bmg-pm-280425', 'bmg-epa', 'kpt-epa', 'ilf-ps-epa', 'rm-q4-26', 'rm-q4-26-pdf', 'gemspec', 'zul-aks-betr', 'zul-anb', 'zul-fdv', 'zul-timfd', 'fp-zul', 'bt-20-14953', 'info-gut-fdv', 'kpt-popp', 'vsdm-zeta-popp', 'rm-q4-26-ue']
});

TI.module({
  id: 'timessenger', stage: 4, order: 5, title: 'TI-Messenger', minutes: 9, icon: 'chat',
  short: 'Chat in der TI auf Matrix-Basis: TI-M Pro für Einrichtungen, TI-M ePA für Versicherte und was das für Kassen-Apps bedeutet.',
  map: ['tim', 'praxis', 'vers', 'vzd'],
  goals: [
    'Du erklärst, was ein föderierter Messenger auf Matrix-Basis ist.',
    'Du unterscheidest TI-M Pro und TI-M ePA.',
    'Du weißt, welche Pflichten und Zulassungsfolgen der Messenger für Kassen hat.'
  ],
  pre: ['epa'],
  key: [
    'Der TI-Messenger basiert auf Matrix. Verschiedene Anbieter betreiben Fachdienste, die miteinander sprechen.',
    'Kassen müssen den TI-Messenger spätestens ab 15.07.2025 in ihrer ePA-App anbieten. Den Dienst für Versicherte stellt immer die jeweilige Kasse bereit.',
    'Wer den TI-M-Client in die ePA-App einbindet, braucht eine Herstellerzulassung mit Prozessprüfung.'
  ],
  html: `
<p class="memo">Der TI-Messenger bringt Sofortnachrichten in die TI. Er basiert auf dem offenen Matrix-Protokoll und ist föderiert: Verschiedene Anbieter betreiben Fachdienste, die miteinander kommunizieren.</p>
<h2>Zwei Welten</h2>
<div class="cards">
<div class="card"><h4>TI-M Pro</h4><p>Für Leistungserbringer und Institutionen, etwa für den Austausch zwischen Praxis und Klinik.</p></div>
<div class="card"><h4>TI-M ePA</h4><p>Für Versicherte, eingebaut in die ePA-App ihrer Kasse. „Der Messenger-Service wird für den Versicherten immer von der jeweiligen Krankenkasse bereitgestellt“ ${S('spec-tim-epa')}.</p></div>
</div>
<p>Die Kassen müssen den Messenger spätestens ab 15.07.2025 in der ePA-App anbieten ${S('sgbv-342')}. Er ist also kein optionales Extra.</p>
<h2>Roadmap</h2>
<p><b>TI-M Pro 1.1 – Technische Enabler Automation und Bots</b> ist in Entwicklung und für 2027 H2 eingeplant ${S('rm-q4-26', 'rm-q4-26-ue')}. Die Vorhaben TI-M Pro 1.2 und TI-M Connect 1.0 aus früheren Ausgaben stehen in der Roadmap Q4 2026 nicht mehr ${S('rm-q4-26-pdf', 'rm-q3-26')}.</p>
${ZUL([
  ['TI-M-Fachdienst ePA', 'Produktzulassung (PTV 1.1.2-0) ' + S('zul-timfd'), 'Hersteller', 'Laut Steckbrief'],
  ['Betrieb des TI-M-Fachdienstes ePA', 'Anbieterzulassung (ATV 1.0.3), vor der kontrollierten Inbetriebnahme', 'Anbieter', 'Betriebliche Eignung, Sicherheitsgutachten'],
  ['TI-M-Client in der ePA-App', 'Über die Zulassung der ePA-App mit Herstellerzulassung ' + S('zul-fdv'), 'Hersteller der App', 'Prozessprüfung'],
  ['TI-M Pro', 'Produkt- und Anbieterzulassung (Fachdienst 1.0.2-1, Client 1.0.2-0, ATV 1.1.7)', 'Hersteller bzw. Anbieter', 'Laut Steckbrief']
])}
${GUT(`<p>Bindet eine Kasse den TI-M-Client in ihre ePA-App ein, verlangt die Verfahrensbeschreibung eine Herstellerzulassung mit Prozessprüfung ${S('zul-fdv')}. Das verlängert den Zeitplan und sollte früh eingeplant werden. Außerdem braucht der Messenger-Fachdienst seine Anbieterzulassung vor der kontrollierten Inbetriebnahme.</p>`)}
`,
  narration: `Der TI-Messenger ist der Chat der Telematikinfrastruktur. Er basiert auf dem offenen Matrix-Protokoll. Verschiedene Anbieter betreiben eigene Fachdienste, die sich untereinander verbinden.
Es gibt zwei Welten: TI-M Pro für Praxen, Kliniken und andere Einrichtungen, und TI-M ePA für Versicherte, eingebaut in die ePA-App der Krankenkasse. Den Dienst für Versicherte stellt immer die jeweilige Kasse bereit, und seit Juli 2025 muss sie ihn in der App anbieten.
Für die Zulassung heißt das: Der Fachdienst braucht eine Produktzulassung, der Betreiber eine Anbieterzulassung. Und wer den Messenger-Client in die App einbaut, braucht eine Herstellerzulassung mit Prozessprüfung. Das sollte man früh im Projektplan berücksichtigen.`,
  quiz: [
    { q: 'Was bedeutet „föderiert“ beim TI-Messenger?', a: ['Alle Nachrichten laufen über einen zentralen Server der gematik', 'Verschiedene Anbieter betreiben eigene Fachdienste, die miteinander kommunizieren, ähnlich wie E-Mail-Anbieter', 'Nur Versicherte derselben Kasse können miteinander schreiben'], c: 1, e: 'Wie bei E-Mail erreichen sich Nutzer verschiedener Anbieter. Technische Grundlage ist das Matrix-Protokoll.' },
    { q: 'Ist der TI-Messenger in der ePA-App optional?', a: ['Ja, Kassen entscheiden frei', 'Nein, Kassen müssen ihn spätestens ab 15.07.2025 anbieten', 'Nur für Privatversicherte'], c: 1, e: '§ 342 Abs. 2 SGB V.' },
    { q: 'Wer stellt den Messenger-Service für Versicherte bereit?', a: ['Die gematik', 'Die jeweilige Krankenkasse', 'Die Arztpraxis'], c: 1, e: 'So steht es in gemSpec_TI-M_ePA.' }
  ],
  sources: ['spec-tim-epa', 'sgbv-342', 'rm-q4-26', 'rm-q4-26-pdf', 'rm-q3-26', 'zul-timfd', 'zul-fdv', 'rm-q4-26-ue']
});

TI.module({
  id: 'diga', stage: 4, order: 6, title: 'DiGA in der TI', minutes: 25, icon: 'phone',
  short: 'Digitale Gesundheitsanwendungen und die TI: Anmeldung mit GesundheitsID, Daten in die ePA, E-Rezept mit Freischaltcode, Gerätedaten über HDDT und die Bestätigung durch die gematik.',
  goals: [
    'Du erklärst, was eine DiGA ist und welche Aufgaben BfArM, BSI und gematik dabei haben.',
    'Du ordnest die vier Berührungspunkte einer DiGA mit der TI ein: GesundheitsID, ePA, E-Rezept und HDDT.',
    'Du beschreibst, wie die Krankenkasse beim E-Rezept für DiGA das Rezept abruft und den Freischaltcode bereitstellt.',
    'Du kennst die Nachweise für die Bestätigung durch die gematik und grenzt sie vom Zertifikat des BSI ab.',
    'Du prüfst, ob AFO-Nummern und Fundstellen in Unterlagen zu einer DiGA aktuell sind.'
  ],
  pre: ['gesundheitsid', 'erezept', 'epa'],
  key: [
    'Eine DiGA ist eine digitale Gesundheitsanwendung nach § 33a SGB V. Das BfArM nimmt sie nach § 139e SGB V in sein Verzeichnis auf.',
    'Die TI berührt eine DiGA an vier Stellen: Anmeldung mit der GesundheitsID, Daten in die ePA, E-Rezept mit Freischaltcode und ab 01.07.2027 Gerätedaten über HDDT.',
    'Beim E-Rezept für DiGA (Flowtype 162) ruft die Krankenkasse das Rezept ab und schreibt den Freischaltcode in die Abgabeinformation. Der Hersteller der DiGA hat keinen Zugriff auf den Fachdienst.',
    'Die gematik bestätigt jede DiGA nach § 327 SGB V. Sie verlangt einen erfolgreichen Test, eine Anbietererklärung und den Bescheid des BfArM, aber weder Sicherheitsgutachten noch Penetrationstest. Die Datensicherheit belegt das Zertifikat des BSI.',
    'Der Steckbrief gemAnw_DiGA verweist noch auf gemSpec_IDP_FD 2.1.0. In der aktuellen Version 2.2.0 haben vier dieser AFOs eine neue Endung, sechs fehlen ganz.'
  ],
  html: `
<p class="memo">Eine DiGA nutzt die TI an vier Stellen: bei der Anmeldung, bei der ePA, beim E-Rezept und künftig bei Gerätedaten. Für diese Anbindung bestätigt die gematik jede DiGA in einem eigenen Verfahren ${S('diga-zul-best')}.</p>
<h2>Was eine DiGA ist</h2>
<p>Versicherte haben nach § 33a SGB V Anspruch auf digitale Gesundheitsanwendungen, kurz DiGA ${S('diga-sgbv-33a')}. ${U('Das sind Medizinprodukte, deren Hauptfunktion auf digitaler Technik beruht, meist Apps oder Webanwendungen.', 'Eigene Zusammenfassung von § 33a SGB V. Die Definition wurde nicht Wort für Wort gegen das Gesetz geprüft.')} Ärztinnen, Ärzte, Psychotherapeutinnen und Psychotherapeuten können sie verordnen ${S('diga-kbv-pn')}. Einzelheiten regelt die Digitale Gesundheitsanwendungen-Verordnung (DiGAV) ${S('diga-digav')}. Drei Stellen sind beteiligt:</p>
<div class="cards">
<div class="card"><h4>BfArM</h4><p>Das Bundesinstitut für Arzneimittel und Medizinprodukte führt das Verzeichnis der DiGA und entscheidet über die Aufnahme ${S('sgbv-139e')}.</p></div>
<div class="card"><h4>BSI</h4><p>Legt im Einvernehmen mit dem BfArM die Anforderungen an die Datensicherheit fest. Seit 01.01.2025 braucht jede DiGA ein Zertifikat des BSI ${S('sgbv-139e')}.</p></div>
<div class="card"><h4>gematik</h4><p>Legt Schnittstellen der TI fest, etwa zur ePA, und bestätigt jede DiGA als Anwendung in der TI ${S('diga-digav-6a', 'diga-zul-best')}.</p></div>
</div>
<h2>Vier Berührungspunkte mit der TI</h2>
<div class="tw"><table>
<thead><tr><th>Berührungspunkt</th><th>Was passiert</th><th>Beteiligt</th><th>Grundlage</th></tr></thead>
<tbody>
<tr><td>Anmelden mit der GesundheitsID</td><td>Versicherte melden sich in der DiGA mit ihrer digitalen Identität an.</td><td>DiGA, Federation Master, Identity Provider der Kasse</td><td>§ 7 Abs. 5 DiGAV, gemSpec_IDP_FD ${S('diga-digav-7', 'eb-spec-idp-fd-2-2-0')}</td></tr>
<tr><td>Daten in die ePA schreiben</td><td>Mit Einwilligung stellt die DiGA Daten in die ePA ein.</td><td>DiGA, ePA-Aktensystem</td><td>§ 6a DiGAV, gemSST_CS_ePA_DiGA ${S('diga-digav-6a', 'diga-sst-epa')}</td></tr>
<tr><td>E-Rezept für DiGA</td><td>Die Kasse ruft die Verordnung ab und stellt einen Freischaltcode bereit.</td><td>Praxis, E-Rezept-Fachdienst, Kasse und ihre E-Rezept-App, nicht der Hersteller der DiGA</td><td>gemF_eRp_DiGA, Flowtype 162 ${S('eb-f-erp-diga-1-0-0')}</td></tr>
<tr><td>Gerätedaten über HDDT</td><td>Hilfsmittel und Implantate übermitteln ihre Daten mit Einwilligung an die DiGA.</td><td>Hersteller von Hilfsmitteln und Implantaten, DiGA</td><td>§ 374a SGB V, Leitfaden HDDT 1.0.1 ${S('diga-sgbv-374a', 'hddt-ig')}</td></tr>
</tbody></table></div>
<h3>1. Anmelden mit der GesundheitsID</h3>
<p>Nach § 7 Abs. 5 DiGAV müssen sich Versicherte in der DiGA mit ihrer GesundheitsID anmelden können, der digitalen Identität nach § 291 Abs. 8 SGB V ${S('diga-digav-7', 'sgbv-291')}. Die DiGA wird dafür Teil der TI-Föderation, des Verbunds aus Federation Master, Identity Providern und Fachdiensten. Sie ist darin eine <b>Relying Party</b>: Sie identifiziert Nutzer nicht selbst, sondern verlässt sich auf die Bestätigung des Identity Providers der Krankenkasse ${S('eb-spec-idp-fd-2-2-0')}. Ihr Backend muss dafür die Anforderungen an Fachdienste aus gemSpec_IDP_FD erfüllen ${S('diga-anw')}. Nach der aktuellen Version 2.2.0 dieser Spezifikation läuft die Anmeldung so ab ${S('eb-spec-idp-fd-2-2-0')}:</p>
<ol class="steps">
<li><b>Liste holen:</b> Das Backend holt beim Federation Master die signierte Liste der Identity Provider, wenn es sie nicht kennt oder seine Kopie älter als 24 Stunden ist. Die App prüft, ob die Liste unverändert ist.</li>
<li><b>Auswählen:</b> Die Nutzerin wählt den Identity Provider ihrer Kasse. Dessen Entity Statement, eine signierte Selbstauskunft mit Schlüsseln und Adressen, lädt das Backend ebenfalls, wenn es dieses nicht kennt oder seine Kopie älter als 24 Stunden ist.</li>
<li><b>Anfrage vorab schicken:</b> Per Pushed Authorization Request (PAR) schickt das Backend die Anfrage direkt an den Identity Provider und erhält eine <code>request_uri</code>.</li>
<li><b>Anmelden:</b> Mit der <code>request_uri</code> öffnet die App den Identity Provider. Wie sich die Nutzerin dort ausweist, ist Sache des Identity Providers.</li>
<li><b>Code einlösen:</b> Das Backend löst den Autorisierungscode ein und erhält ein signiertes und verschlüsseltes ID_TOKEN, das die Anmeldung bestätigt.</li>
</ol>
${FLOW('gid-diga')}
${DEEP('Technische Details der Anmeldung', `<ul>
<li>Die drei Anwendungsfälle heißen AF_10116 „Bereitstellung Liste registrierte Identity Provider“, AF_10117 „OAuth 2.0 Pushed Authorization Request“ und AF_10118 „Benutzerauthentifizierung und Erhalt des ID_TOKEN“.</li>
<li>Der PAR enthält zufällige Werte für <code>state</code> und <code>nonce</code>. Das Backend weist sich mit einem selbst signierten TLS-Zertifikat aus (<code>self_signed_tls_client_auth</code>, A_23183). PKCE schützt den Code davor, dass ein anderer ihn einlöst (A_23047).</li>
<li>Das ID_TOKEN ist mit ES256 signiert und mit ECDH-ES und A256GCM verschlüsselt.</li>
<li>Nach zehn Minuten ohne Aktivität muss die DiGA die Token verwerfen (A_23204 „Verwerfen der Token bei Inaktivität“) ${S('eb-spec-idp-fd-2-2-0')}.</li>
</ul>`)}
${DEEP('Warum die Fundstelle für die GesundheitsID gewechselt hat', `<p>Die Pflicht zur Anmeldung mit der GesundheitsID gilt seit Januar 2024. Damals stand sie in Anlage 1 der DiGAV, laut TI-Leitfaden der gematik unter Punkt 15a ${S('diga-wiki')}. Als die DiGAV Anfang 2025 durch das Krankenhaus&shy;versorgungs&shy;verbesserungs&shy;gesetz geändert wurde, wurde dieser Punkt nicht übernommen. Laut einem Pressebericht mit Auskunft des BfArM fehlte danach zeitweise die Rechtsgrundlage. Bereits gelistete DiGA waren nicht betroffen ${S('diga-heise')}. Heute steht die Pflicht in § 7 Abs. 5 DiGAV ${S('diga-digav-7', 'diga-digav')}. Prüfe deshalb in älteren Unterlagen, ob noch Anlage 1 als Fundstelle genannt ist.</p>`)}
<h3>2. Daten in die ePA schreiben</h3>
<p>Nach § 6a DiGAV muss eine DiGA ihre Daten mit Einwilligung der Versicherten in die ePA übermitteln können, über die Schnittstelle, die die gematik nach § 354 Abs. 2 Nr. 6 SGB V festgelegt hat. Die Daten müssen für Menschen lesbar sein und zusätzlich den Festlegungen zur semantischen und syntaktischen Interoperabilität nach § 355 Abs. 2a SGB V folgen, also zu Bedeutung und Format der Daten ${S('diga-digav-6a')}. Konkrete Formate nennt die DiGAV nicht.</p>
<p>Was der Client der DiGA können muss, steht im Steckbrief gemSST_CS_ePA_DiGA 1.2.0-0 ${S('diga-sst-epa')}. Die gematik gliedert den Ablauf in drei Schritte ${S('fl-epa-diga-folien')}:</p>
<ol class="steps">
<li><b>Akte finden:</b> Die DiGA ermittelt, welches Aktensystem das Aktenkonto der Person führt.</li>
<li><b>Nutzersitzung aufbauen:</b> Sie baut über TLS und das VAU-Protokoll einen geschützten Kanal in die vertrauenswürdige Ausführungsumgebung (VAU) des Aktensystems auf und meldet sich an.</li>
<li><b>Dokument hochladen:</b> Sie stellt das Dokument ein. Das Aktensystem prüft das Format und legt das Dokument automatisch im Ordner für DiGA ab ${S('diga-sst-epa')}.</li>
</ol>
${FLOW('diga-epa')}
${DEEP('Die Anforderungen im Steckbrief', `<p>Beispiele aus gemSST_CS_ePA_DiGA 1.2.0-0 vom 08.12.2026, geordnet nach den drei Schritten ${S('diga-sst-epa')}:</p>
<ul>
<li><b>Akte finden:</b> A_24435-02 „Ermitteln des zuständigen Service-Endpunkts zu einem Aktenkonto“.</li>
<li><b>Nutzersitzung:</b> A_24494 „Kommunikation mit der Vertrauenswürdigen Ausführungsumgebung (VAU)“, A_24760 „Start der Nutzerauthentifizierung“, A_20665-02 „CS: Signatur der Challenge des IdP-Dienstes“, A_24401-01 „Mandantenweite Verwendung der korrekten SMC-B“ und A_24998-01 „InsurantID im Nachrichtenheader“.</li>
<li><b>Dokument hochladen:</b> A_24661-04 „Nutzung der Dokumentenmanagement-Schnittstelle I_Document_Management“, A_24864-06 „XDS Document Service - Prüfen auf zulässiges Format beim Einstellen von Dokumenten“, A_22994-01 „XDS Document Service - automatische Folder-Zuordnung für DiGA“, A_25233 „XDS Document Service - erlaubte Formate für PDF-Dokumente“ und A_26443 „Pflicht zur Verwendung des Implementation Guides für strukturierte Dokumente“.</li>
</ul>
<p>Als Prüfverfahren nennt der Steckbrief die Konformitätsbestätigung, nur für A_16187 und A_25392-01 die Herstellererklärung. A_20667 steht zweimal darin, als A_20667-02 und als A_20667-03 ${S('diga-sst-epa')}.</p>`)}
<h3>3. E-Rezept für DiGA</h3>
<p>Für DiGA gibt es im E-Rezept-Fachdienst einen eigenen Ablauf, den Flowtype 162. Er nutzt das Statusmodell des Flowtype 160 ${S('eb-f-erp-diga-1-0-0')}. ${U('Der Flowtype 160 ist der Ablauf für gewöhnliche Arzneimittelrezepte.', 'Eigene Erklärung, nicht gegen die Spezifikation geprüft.')} Der Unterschied: Statt einer Apotheke ruft die Krankenkasse das Rezept ab, prüft den Anspruch und stellt einen Freischaltcode bereit. Der Hersteller der DiGA hat keinen Zugriff auf den Fachdienst ${S('eb-f-erp-diga-1-0-0')}.</p>
<p>Laut der Kassenärztlichen Bundesvereinigung (KBV) ist die elektronische Verordnung für Ärztinnen, Ärzte, Psychotherapeutinnen und Psychotherapeuten bis auf Weiteres freiwillig. Das Papierformular Muster 16 bleibt möglich, und den Code übermittelt die Kasse digital, per Post oder auf beiden Wegen. Den freiwilligen Start meldete die KBV im März 2026 ${S('diga-kbv-pn', 'diga-kbv-pi')}. Ein genaues technisches Startdatum nennen die geprüften Quellen nicht. Zulasten von Berufsgenossenschaften und Unfallkassen gibt es keine elektronische Verordnung einer DiGA (A_26373) ${S('eb-ilf-ps-erp-1-14-0')}. Was die Kasse im Einzelnen tut, steht weiter unten.</p>
${FLOW('erp-diga')}
<h3>4. Gerätedaten über HDDT</h3>
<p>Ab 01.07.2027 müssen Hilfsmittel und Implantate, die Daten über öffentliche Netze an ihren Hersteller oder an Dritte senden, diese Daten mit Einwilligung der Versicherten auch an gelistete DiGA übermitteln können. Das BfArM führt ein Verzeichnis der Schnittstellen. Die technischen Festlegungen trifft das Kompetenzzentrum für Interoperabilität im Gesundheitswesen ${S('diga-sgbv-374a')}.</p>
<p>Die Schnittstelle beschreibt der Implementierungsleitfaden Health Device Data Transfer (HDDT) 1.0.1 mit Stand 30.04.2026. Version 1 deckt drei Bereiche ab: Diabetes-Selbstmanagement mit Blutzuckermessung und kontinuierlicher Glukosemessung, Lungenfunktionsprüfung und Blutdruckmessung. Eine Reihenfolge zwischen den Bereichen nennt der Leitfaden nicht ${S('hddt-ig', 'diga-hddt-roadmap')}. Den Stand laut Roadmap zeigt das Modul ${ML('weitere', 'Weitere Anwendungen und Standards')}.</p>
<h2>Die Krankenkasse beim E-Rezept für DiGA</h2>
<p>Beim Flowtype 162 übernimmt die Krankenkasse als Kostenträger die Aufgabe, die bei Arzneimitteln die Apotheke hat ${S('eb-f-erp-diga-1-0-0', 'eb-api-erp-docs-erp-diga-adoc')}.</p>
<ol class="steps">
<li><b>Verordnen:</b> Die Praxis signiert die Verordnung qualifiziert und stellt sie in den Fachdienst ein. Wer keine App nutzt, bekommt einen Patientenausdruck (A_28862) ${S('eb-f-erp-diga-1-0-0', 'eb-ilf-ps-erp-1-14-0')}.</li>
<li><b>Zuweisen:</b> Die Person weist die Verordnung in der E-Rezept-App ihrer Kasse dieser Kasse zu (A_26007). Die App nutzt dafür dieselbe Nachricht wie bei einer Apotheke, das Profil <code>GEM_ERP_PR_<wbr>Communication_<wbr>DispReq</code>. Ohne App reicht die Person den Ausdruck bei der Kasse ein ${S('eb-spec-erp-fdv-2-6-0', 'eb-api-erp-docs-erp-diga-adoc', 'eb-f-erp-diga-1-0-0')}.</li>
<li><b>Anmelden:</b> Die Kasse ist über den Basis-Consumer an die TI angebunden. Mit ihrer Institutionsidentität für Kostenträger (SM-B KTR, als Karte oder im HSM) meldet sie sich am zentralen IDP-Dienst an. Die Signatur dafür erzeugt der Basis-Consumer mit der Operation <code>ExternalAuthenticate</code>. Die Kasse erhält ein ACCESS_TOKEN, also einen Zugriffsnachweis für den Fachdienst ${S('eb-f-erp-diga-1-0-0', 'spec-bc')}.</li>
<li><b>Abrufen:</b> Über TLS und die VAU des Fachdienstes ruft die Kasse die Verordnung ab. Der Status wechselt auf „in Abgabe“ ${S('eb-f-erp-diga-1-0-0')}.</li>
<li><b>Prüfen und Code hinterlegen:</b> Die Kasse prüft den Leistungsanspruch. Den Freischaltcode schreibt sie in die Abgabeinformation. Das ist eine Ressource im Datenstandard FHIR namens MedicationDispense, mit dem Profil <code>GEM_ERP_PR_<wbr>MedicationDispense_<wbr>DiGA</code> (A_26004-01). Ohne Anspruch steht dort ein Hinweis auf den Grund ${S('eb-ilf-ps-erp-1-14-0', 'eb-f-erp-diga-1-0-0')}. Der Fachdienst prüft das Profil (A_26003-01), setzt den Status „quittiert“, und die Kasse erhält eine signierte Quittung ${S('eb-prodt-erp-fd-1-10-0-0', 'eb-f-erp-diga-1-0-0')}.</li>
<li><b>Code anzeigen:</b> Die E-Rezept-App ruft die Abgabeinformation ab und zeigt den Freischaltcode an (A_26013) ${S('eb-spec-erp-fdv-2-6-0')}.</li>
</ol>
<p>Hat die Person die falsche Kasse gewählt, gibt die Kasse die Verordnung zurück und schickt eine Nachricht ${S('eb-f-erp-diga-1-0-0')}. Für das Clientsystem der Kasse gilt der Steckbrief gemSST_CS_eRp_KTR 1.3.0-0 ${S('eb-sst-cs-erp-ktr-1-3-0-0')}.</p>
${WARN(`<p>Die Spezifikation des Basis-Consumers schließt Fachanwendungen für diese Nutzergruppe aus. Der Satz steht im Systemüberblick und ist keine AFO ${S('spec-bc')}. Das Feature-Dokument gemF_eRp_DiGA ist das speziellere Dokument für genau diesen Anwendungsfall: Das Clientsystem der Kasse verbindet sich über den Basis-Consumer mit dem zentralen Netz der TI. Er dient dort der Anbindung an IDP-Dienst und E-Rezept-Fachdienst ${S('eb-f-erp-diga-1-0-0')}. Welcher Weg im Einzelfall gilt, vor Projektbeginn mit der gematik klären. Mehr zum Basis-Consumer steht im Modul ${ML('zugang', 'Konnektor, TI-Gateway und Basis-Consumer')}.</p>`, 'Basis-Consumer und Fachanwendungen')}
<h2>Bestätigung durch die gematik</h2>
<p>Die gematik bestätigt DiGA als Anwendung in der TI nach § 327 SGB V. Das Verfahren regelt gemZul_Best_Anw_DiGA, Version 1.0.1 vom 06.03.2024. Eine neuere Fassung wurde nicht gefunden ${S('diga-zul-best')}.</p>
<ol class="steps">
<li><b>Testen:</b> Erst nach einem erfolgreichen Test in der Testumgebung der gematik darf der Hersteller den Antrag stellen.</li>
<li><b>Beantragen:</b> Für jede DiGA stellt er einen eigenen Antrag über das Antragsportal der gematik.</li>
<li><b>Erklären:</b> Mit seiner Unterschrift gibt er eine Anbietererklärung ab. Er erklärt damit, dass er die Anforderungen an die funktionale und sicherheitstechnische Eignung und an den Datenschutz erfüllt.</li>
<li><b>BfArM-Bescheid beilegen:</b> Dazu gehört eine Kopie des Bescheids über die Aufnahme ins DiGA-Verzeichnis. Sie kann als Auflage nachgereicht werden ${S('diga-zul-best')}.</li>
<li><b>Gebühr:</b> Die gematik erhebt eine Gebühr nach § 328 SGB V und der Telematik-Gebührenverordnung, per gesondertem Gebührenbescheid ${S('diga-zul-best', 'diga-telegebv')}. ${U('Ein älterer Text im Wiki der gematik nennt 500 Euro je DiGA.', 'Steht nur im TI-Leitfaden für DiGA-Hersteller im gematik-Wiki. Dessen jüngster datierter Hinweis stammt vom 10.09.2024, Teile sind veraltet. Die Verfahrensbeschreibung nennt keinen Betrag. Den aktuellen Betrag bei der gematik erfragen.')} ${S('diga-wiki')}</li>
</ol>
<p><b>Nicht verlangt</b> sind ein Sicherheitsgutachten und ein Penetrationstest, also ein gezielter Angriffsversuch durch Fachleute ${S('diga-zul-best')}. Auch der Anwendungssteckbrief gemAnw_DiGA 2.1.0 mit Steckbrief 1.1.0 vom 02.04.2026 sieht nur Anbietererklärungen zur funktionalen, sicherheitstechnischen und betrieblichen Eignung vor. Seine Abschnitte für Sicherheitsgutachten und Prozessprüfung sind leer ${S('diga-anw')}.</p>
<p>Die Sicherheit wird an anderer Stelle geprüft. Im Verfahren zur Aufnahme ins Verzeichnis kann das BfArM nach § 7 Abs. 3 DiGAV Berichte über Penetrationstests oder Sicherheitsgutachten verlangen. Die Datensicherheit belegt das Zertifikat des BSI ${S('diga-digav-7', 'diga-zul-best', 'sgbv-139e')}.</p>
<h2>Drei Verfahren für eine DiGA</h2>
<p>Bei einer DiGA laufen drei Verfahren bei verschiedenen Stellen nebeneinander. Zum Vergleich steht die ePA-App der Krankenkasse darunter.</p>
${ZUL([
  ['Aufnahme ins DiGA-Verzeichnis', 'Entscheidung des BfArM nach § 139e SGB V ' + S('sgbv-139e'), 'Hersteller der DiGA', 'Nachweise laut DiGAV, darunter das Zertifikat des BSI. Das BfArM kann Berichte über Penetrationstests oder Sicherheitsgutachten verlangen ' + S('diga-digav-7')],
  ['Datensicherheit der DiGA', 'Zertifikat des BSI nach § 139e Abs. 10 SGB V, Pflicht seit 01.01.2025 ' + S('sgbv-139e'), 'Hersteller der DiGA', 'Prüfung nach den Anforderungen der BSI-Richtlinie TR-03161, die das Gesetz selbst nicht nennt ' + S('bsi-tr03161', 'sgbv-139e')],
  ['DiGA als Anwendung in der TI', 'Bestätigung der gematik nach § 327 SGB V, gemZul_Best_Anw_DiGA 1.0.1 ' + S('diga-zul-best'), 'Hersteller der DiGA, ein Antrag je DiGA', 'Erfolgreicher Test, Anbietererklärung, Kopie des BfArM-Bescheids. Kein Sicherheitsgutachten, kein Penetrationstest'],
  ['Zum Vergleich: ePA-App der Krankenkasse', 'Produktzulassung der gematik ' + S('zul-fdv'), 'Hersteller der App', 'Tests und Produktgutachten nach der Prüfvorschrift des BSI oder IT-Sicherheitsprüfung mit Zertifikat des BSI ' + S('zul-fdv', 'bsi-pv-fdv')]
], 'DiGA und ePA-App: welcher Nachweis wofür')}
<p>Mehr zum Zertifikat steht im Modul ${ML('tr03161', 'BSI TR-03161 und C5')}. Wie Zulassungen und Bestätigungen allgemein ablaufen, erklärt ${ML('zulassung', 'Zulassungsverfahren der gematik')}, wie man ein Produktgutachten bewertet, zeigt ${ML('gutachten', 'Gutachten bewerten')}.</p>
${GUT(`<ul>
<li><b>Bezugsversion festlegen:</b> Der Anwendungssteckbrief gemAnw_DiGA 2.1.0 ist weiterhin die aktuelle Fassung, verweist aber auf gemSpec_IDP_FD 2.1.0 vom 14.11.2025. Aktuell ist gemSpec_IDP_FD 2.2.0 vom 16.07.2026 ${S('diga-anw', 'diga-idp-fd-210', 'eb-spec-idp-fd-2-2-0')}. Lege fest, gegen welche Fassung du prüfst, und mische die beiden nicht.</li>
<li><b>Endungen abgleichen:</b> Vier Anforderungen zur Anmeldung tragen in 2.2.0 eine neue Endung, etwa A_23004-01 statt A_23004. Sechs stehen dort gar nicht mehr, etwa A_23045-02 „Registrierung des Fachdienstes“. Die Vertiefung unten listet alle.</li>
<li><b>Alle Steckbriefe einbeziehen:</b> Für die ePA gilt zusätzlich gemSST_CS_ePA_DiGA mit eigenem Prüfverfahren. Dort steht A_14932-02, im Anwendungssteckbrief noch A_14932-01 ${S('diga-sst-epa', 'diga-anw')}.</li>
<li><b>Fundstellen prüfen:</b> Die GesundheitsID regelt heute § 7 Abs. 5 DiGAV, die ePA § 6a DiGAV. Veraltet sind Verweise auf Anlage 1 der DiGAV oder auf § 6 Abs. 1 DiGAV für die ePA ${S('diga-digav-7', 'diga-digav-6a')}.</li>
<li><b>Gebühr und Verfahrensbeschreibung:</b> Nenne keinen Betrag aus dem Wiki, sondern verweise auf den Gebührenbescheid. Die Verfahrensbeschreibung 1.0.1 ist von 2024. Frage nach, ob es eine neuere gibt ${S('diga-zul-best', 'diga-telegebv')}.</li>
<li><b>Abgrenzung zum Zertifikat:</b> Kläre, ob die Anbindung an die TI, etwa Anmeldung und ePA-Client, im Prüfumfang des BSI-Zertifikats lag. Die gematik prüft sie in der Bestätigung nicht mit einem Gutachten.</li>
</ul>`, 'Worauf du bei einer DiGA-Bestätigung achtest')}
${DEEP('Geänderte AFO-Nummern im Überblick', `<p>Der Anwendungssteckbrief gemAnw_DiGA 2.1.0 übernimmt die Anforderungen zur Anmeldung aus gemSpec_IDP_FD 2.1.0. So sieht es in der aktuellen Fassung 2.2.0 aus ${S('diga-anw', 'diga-idp-fd-210', 'eb-spec-idp-fd-2-2-0')}:</p>
<div class="tw"><table>
<thead><tr><th>Im Steckbrief</th><th>In gemSpec_IDP_FD 2.2.0</th><th>Titel</th></tr></thead>
<tbody>
<tr><td>A_23004</td><td>A_23004-01</td><td>Anforderung eines Vertrauensniveaus</td></tr>
<tr><td>A_23034-01</td><td>A_23034-02</td><td>Entity Statement veröffentlichen</td></tr>
<tr><td>A_23042</td><td>A_23042-01</td><td>Verifikation der Certificate Transparency für TLS Verbindungen in die VAU</td></tr>
<tr><td>A_27504</td><td>A_27504-01</td><td>Informationspflicht bei Änderungen der benötigten Werte „scope“ und „redirect_uris“</td></tr>
<tr><td>A_23038</td><td>nicht mehr enthalten</td><td>Entity Statement abrufen</td></tr>
<tr><td>A_23039</td><td>nicht mehr enthalten</td><td>Entity Statement vorhalten</td></tr>
<tr><td>A_23040</td><td>nicht mehr enthalten</td><td>Fachdienst: Prüfung der Signatur des Entity Statements</td></tr>
<tr><td>A_23045-02</td><td>nicht mehr enthalten</td><td>Registrierung des Fachdienstes</td></tr>
<tr><td>A_23046</td><td>nicht mehr enthalten</td><td>öffentlicher Schlüssel des Federation Master</td></tr>
<tr><td>A_27989</td><td>nicht mehr enthalten</td><td>Bekanntgabe von Änderungen im Entity Statement einer Relying Party der TI-Föderation</td></tr>
</tbody></table></div>
<p>A_23185-01 behält Nummer und Endung, heißt in 2.2.0 aber „Maximale Verwendungsdauer für Schlüssel von Relying Parties der TI-Föderation“. Im Steckbrief steht noch „Maximale Verwendungsdauer für Schlüssel von Fachdienst Authorization Servern“. Kapitel 4 von 2.2.0 enthält nur noch einen Einleitungstext ohne Anforderungen ${S('eb-spec-idp-fd-2-2-0')}.</p>
<p>Auch beim E-Rezept für DiGA haben sich Endungen geändert. Das Feature-Dokument gemF_eRp_DiGA 1.0.0 nennt noch die alten Nummern ${S('eb-f-erp-diga-1-0-0')}:</p>
<div class="tw"><table>
<thead><tr><th>In gemF_eRp_DiGA 1.0.0</th><th>Aktuell</th><th>Dokument</th></tr></thead>
<tbody>
<tr><td>A_26003</td><td>A_26003-01</td><td>gemProdT_eRp_FD 1.10.0-0 ${S('eb-prodt-erp-fd-1-10-0-0')}</td></tr>
<tr><td>A_20524-06</td><td>A_20524-07</td><td>gemSpec_IDP_Dienst 2.2.0 ${S('diga-idp-dienst')}</td></tr>
<tr><td>A_22271-02</td><td>A_22271-04</td><td>gemSpec_IDP_Dienst 2.2.0 ${S('diga-idp-dienst')}</td></tr>
<tr><td>A_20297-06</td><td>A_20297-07</td><td>gemSpec_IDP_FD 2.2.0 ${S('eb-spec-idp-fd-2-2-0')}</td></tr>
</tbody></table></div>`)}
`,
  narration: `Digitale Gesundheitsanwendungen, kurz DiGA, sind Anwendungen, auf die Versicherte einen gesetzlichen Anspruch haben. Das Bundesinstitut für Arzneimittel und Medizinprodukte nimmt sie in sein Verzeichnis auf. Mit der Telematikinfrastruktur hat eine DiGA an vier Stellen zu tun.
Erstens die Anmeldung: Versicherte müssen sich mit ihrer GesundheitsID anmelden können. Die DiGA prüft die Identität dabei nicht selbst, sondern verlässt sich auf den Anmeldedienst der Krankenkasse.
Zweitens die elektronische Patientenakte: Mit Einwilligung überträgt die DiGA Daten in die Akte, lesbar für Menschen und nach festen Regeln strukturiert.
Drittens das E-Rezept: Hier ruft nicht eine Apotheke das Rezept ab, sondern die Krankenkasse. Sie prüft den Anspruch und hinterlegt einen Freischaltcode, den ihre App anzeigt. Für Praxen ist das bisher freiwillig, das Papierrezept bleibt möglich.
Viertens Gerätedaten: Ab Juli 2027 müssen Hilfsmittel und Implantate ihre Daten an DiGA weitergeben können.
Für die Anbindung bestätigt die gematik jede DiGA nach Paragraf 327 des Fünften Buchs Sozialgesetzbuch. Nötig sind ein erfolgreicher Test, eine Erklärung des Herstellers und der Bescheid des Bundesinstituts, aber kein Sicherheitsgutachten. Die Datensicherheit weist die DiGA getrennt davon mit einem Zertifikat des Bundesamts für Sicherheit in der Informationstechnik nach.
Wer solche Unterlagen prüft, achtet auf Versionen. Der Steckbrief der gematik verweist noch auf eine ältere Fassung der Spezifikation zur Anmeldung, und in der neuen haben sich Nummern geändert.`,
  quiz: [
    { q: 'Welche Rolle hat eine DiGA, wenn sich Versicherte mit der GesundheitsID anmelden?', a: ['Sie ist selbst ein Identity Provider', 'Sie ist Relying Party der TI-Föderation und verlässt sich auf den Identity Provider der Kasse', 'Sie meldet sich mit der SMC-B der Praxis an'], c: 1, e: 'Nach § 7 Abs. 5 DiGAV muss die DiGA die Anmeldung mit der GesundheitsID ermöglichen. In der Föderation ist sie Relying Party. Die Identität prüft der Identity Provider.' },
    { q: 'Wer ruft beim E-Rezept für DiGA (Flowtype 162) die Verordnung beim Fachdienst ab?', a: ['Der Hersteller der DiGA', 'Eine Apotheke', 'Die Krankenkasse'], c: 2, e: 'Die Kasse ruft ab, prüft den Anspruch und schreibt den Freischaltcode in die MedicationDispense. Der Hersteller hat keinen Zugriff auf den Fachdienst.' },
    { q: 'Was verlangt die gematik für die Bestätigung einer DiGA nicht?', a: ['Einen erfolgreichen Test in der Testumgebung', 'Ein Sicherheitsgutachten', 'Eine Kopie des BfArM-Bescheids'], c: 1, e: 'Laut gemZul_Best_Anw_DiGA 1.0.1 gehören Test, Anbietererklärung und BfArM-Bescheid dazu, aber weder Sicherheitsgutachten noch Penetrationstest.' },
    { q: 'Eine Prüfunterlage nennt A_23038 „Entity Statement abrufen“ und verweist auf gemSpec_IDP_FD 2.2.0. Was stimmt?', a: ['Alles korrekt', 'A_23038 steht im Steckbrief und in gemSpec_IDP_FD 2.1.0, aber nicht mehr in 2.2.0', 'In 2.2.0 heißt sie A_23038-01'], c: 1, e: 'Der Steckbrief gemAnw_DiGA verweist auf gemSpec_IDP_FD 2.1.0. In 2.2.0 enthält Kapitel 4 keine Anforderungen mehr. Bezugsversion festlegen und nicht mischen.' },
    { q: 'Welche Vorschrift verpflichtet DiGA, ihre Daten mit Einwilligung in die ePA übermitteln zu können?', a: ['§ 6a DiGAV', '§ 6 Abs. 1 DiGAV', '§ 374a SGB V'], c: 0, e: '§ 6a DiGAV regelt die Übermittlung in die ePA über die Schnittstelle der gematik. § 374a SGB V betrifft Daten aus Hilfsmitteln und Implantaten.' }
  ],
  sources: ['diga-zul-best', 'diga-sgbv-33a', 'diga-kbv-pn', 'sgbv-139e', 'diga-digav', 'diga-digav-6a', 'diga-digav-7', 'eb-spec-idp-fd-2-2-0', 'diga-sst-epa', 'eb-f-erp-diga-1-0-0', 'diga-sgbv-374a', 'hddt-ig', 'sgbv-291', 'diga-anw', 'diga-wiki', 'diga-heise', 'diga-kbv-pi', 'eb-ilf-ps-erp-1-14-0', 'diga-hddt-roadmap', 'eb-api-erp-docs-erp-diga-adoc', 'eb-spec-erp-fdv-2-6-0', 'spec-bc', 'eb-prodt-erp-fd-1-10-0-0', 'eb-sst-cs-erp-ktr-1-3-0-0', 'diga-telegebv', 'bsi-tr03161', 'zul-fdv', 'bsi-pv-fdv', 'diga-idp-fd-210', 'diga-idp-dienst', 'fl-epa-diga-folien']
});

TI.module({
  id: 'weitere', stage: 4, order: 7, title: 'Weitere Anwendungen und Standards', minutes: 10, icon: 'grid',
  short: 'eAU, Notfalldaten, DiPag, E-Überweisung, MyHealth@EU und EHDS, ISiK, HDDT und Terminologieserver.',
  goals: [
    'Du kannst die kleineren Anwendungen und Standards der TI einordnen.',
    'Du kennst die EU-Fristen des Europäischen Gesundheitsdatenraums.',
    'Du ordnest HDDT als Verbindung zwischen Hilfsmitteln und DiGA ein.'
  ],
  pre: ['kim', 'epa'],
  key: [
    'Viele kleinere Bausteine stehen noch in frühen Phasen. Die Roadmap zeigt den aktuellen Stand.',
    'Der Europäische Gesundheitsdatenraum setzt Fristen: 2029 für Patientenkurzakte und E-Rezept, 2031 für Labor, Entlassberichte und Bilder.',
    'Ab 01.07.2027 müssen Hilfsmittel und Implantate ihre Daten an DiGA weitergeben können. Die Schnittstelle beschreibt der Leitfaden HDDT.'
  ],
  html: `
<p class="memo">Neben den großen Anwendungen gibt es viele kleinere oder neue Bausteine. Für die Beratung von Kassen sind vor allem HDDT und die EU-Anbindung relevant. DiGA selbst behandelt das Modul ${ML('diga', 'DiGA in der TI')}.</p>
<h2>Überblick</h2>
<div class="tw"><table>
<tr><th>Baustein</th><th>Worum es geht</th><th>Stand laut Roadmap Q4 2026 ${S('rm-q4-26', 'rm-q4-26-ue')}</th></tr>
<tr><td>eAU</td><td>Arbeitsunfähigkeitsdaten elektronisch an die Kasse ${S('sgbv-295')}</td><td>Kein eigenes Roadmap-Vorhaben, läuft über KIM</td></tr>
<tr><td>NFDM, eMP</td><td>Notfalldaten und Medikationsplan auf der eGK</td><td>Der eMP kommt mit ePA 3.1.3 in die Akte. Im Backlog steht „eGK-Optimierungen ohne RSA, ggf. ohne eMP und NFD“.</td></tr>
<tr><td>DiPag</td><td>Digitale Patientenrechnung für Privatversicherte</td><td>DiPag 1.0 in Entwicklung, weitere Versionen offen</td></tr>
<tr><td>eÜB</td><td>E-Überweisung</td><td>Konzeption</td></tr>
<tr><td>NCPeH / MyHealth@EU</td><td>Grenzüberschreitender Austausch: E-Rezept, Patientenkurzakte und mehr</td><td>2.1 in Entwicklung (2027 H1), 3.0 Spezifikation, 4.0 Discovery, 5.0 und 6.0 offen</td></tr>
<tr><td>ISiK</td><td>Informationstechnische Systeme in Krankenhäusern: verbindliche FHIR-Schnittstellen (§ 373 SGB V)</td><td>ISiK 5 und 6 in der Inbetriebnahme, ISiK 7 in Discovery</td></tr>
<tr><td>HDDT</td><td>Health Device Data Transfer: Daten aus Hilfsmitteln und Implantaten für DiGA</td><td>HDDT 1.0 in Entwicklung (2027 H1), HDDT 2.0 im Backlog</td></tr>
<tr><td>ZTS</td><td>Zentraler Terminologieserver</td><td>ZTS 2.0 in Entwicklung, ZTS 3.0 im Backlog</td></tr>
</table></div>
<h2>Europa: der Gesundheitsdatenraum</h2>
<p>Die Verordnung (EU) 2025/327 über den Europäischen Gesundheitsdatenraum (EHDS) verlangt den grenzüberschreitenden Austausch in Stufen: Patientenkurzakte und E-Rezept ab 26.03.2029, Laborbefunde, Entlassberichte und Bildbefunde ab 26.03.2031 ${S('ehds')}. Die gematik plant die deutsche Anbindung über den nationalen Kontaktpunkt (NCPeH), wie die Roadmap zeigt.</p>
<h2>HDDT: Gerätedaten für DiGA</h2>
<p>Ab 01.07.2027 müssen Hilfsmittel und Implantate ihre Daten an DiGA weitergeben können ${S('diga-sgbv-374a')}. Die technische Grundlage beschreibt die gematik im Implementierungsleitfaden HDDT ${S('hddt-ig')}.</p>
<p>Wie DiGA selbst an die TI angebunden sind, mit GesundheitsID, ePA und E-Rezept, und wie sie ihre Datensicherheit nachweisen, zeigt das Modul ${ML('diga', 'DiGA in der TI')}.</p>
${GUT(`<p>Neue Anwendungen bringen neue Datenflüsse. Prüfe bei jedem neuen Baustein, ob er die Systemgrenze eines bestehenden Gutachtens überschreitet, etwa wenn eine App neue Daten aus anderen Systemen empfängt oder weitergibt. Dann kann eine wesentliche Änderung vorliegen, die neue Nachweise auslöst.</p>`)}
`,
  narration: `Neben ePA, E-Rezept, KIM und Messenger gibt es viele weitere Bausteine.
Die elektronische Arbeitsunfähigkeitsbescheinigung ist gesetzlich vorgeschrieben und läuft über KIM. Der Medikationsplan zieht von der Karte in die ePA. Neu entstehen die digitale Patientenrechnung für Privatversicherte und die E-Überweisung. Für Krankenhäuser legt ISiK verbindliche Schnittstellen fest.
Europa setzt Fristen. Nach der Verordnung über den Europäischen Gesundheitsdatenraum sollen Patientenkurzakte und E-Rezept ab März 2029 grenzüberschreitend austauschbar sein, Laborbefunde, Entlassberichte und Bilder ab März 2031.
Über eine neue Schnittstelle für Gerätedaten sollen Daten aus Hilfsmitteln und Implantaten in digitale Gesundheitsanwendungen fließen. Ab Juli 2027 ist das Pflicht. Wie digitale Gesundheitsanwendungen selbst an die Telematikinfrastruktur angebunden sind, erklärt das vorige Modul.`,
  quiz: [
    { q: 'Was legt ISiK fest?', a: ['Verbindliche FHIR-Schnittstellen für Krankenhäuser', 'Eine neue Karte für Krankenhäuser', 'Den Austausch mit dem EU-Ausland'], c: 0, e: 'ISiK steht für Informationstechnische Systeme in Krankenhäusern. Die verbindlichen Schnittstellen beruhen auf § 373 SGB V.' },
    { q: 'Ab wann verlangt der EHDS den Austausch von Patientenkurzakte und E-Rezept?', a: ['26.03.2027', '26.03.2029', '26.03.2035'], c: 1, e: 'Labor, Entlassberichte und Bilder folgen ab 26.03.2031.' },
    { q: 'Was soll HDDT ermöglichen?', a: ['Daten aus Hilfsmitteln und Implantaten für DiGA nutzbar machen', 'Ein neues Kartenterminal', 'Die E-Überweisung'], c: 0, e: 'Health Device Data Transfer, HDDT 1.0 ist für 2027 H1 geplant.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf', 'sgbv-295', 'ehds', 'hddt-ig', 'diga-sgbv-374a', 'rm-q4-26-ue']
});
