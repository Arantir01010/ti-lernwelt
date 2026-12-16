TI.stage({ n: 3, title: 'Fachanwendungen', sub: 'Die Anwendungen, mit denen Menschen tatsächlich arbeiten: ePA, E-Rezept, KIM, TI-Messenger und mehr.' });

TI.module({
  id: 'epa', stage: 3, order: 1, title: 'Elektronische Patientenakte (ePA 3.x)', minutes: 20, icon: '📁',
  short: 'ePA für alle: Architektur, Zugriffe, App der Krankenkasse, Versionen 3.0 bis ePA 29.',
  map: ['vers', 'praxis', 'aks', 'popp', 'zeta', 'kk', 'idp'], scen: 'epa',
  html: `
<p class="memo">Seit 2025 bekommt jede gesetzlich versicherte Person eine ePA, außer sie widerspricht („Opt-out“). Die Krankenkasse stellt Akte und App bereit, gespeichert wird bei einem zugelassenen Aktensystem-Betreiber.</p>
<h3>Zeitleiste</h3>
<ul>
<li>${U('15.01.2025: Start der „ePA für alle“ in Modellregionen; 29.04.2025 bundesweit; ab 01.10.2025 Pflicht für Leistungserbringer, die ePA zu befüllen.', 'Termine aus Presse und BMG-Informationen; Details beim BMG prüfen')} ${S('bmg-epa')}</li>
<li>2026 H2: ePA 3.1.3 Teil 1 mit elektronischem Medikationsplan und Push-Benachrichtigungen ${S('rm-q4-26')}.</li>
<li>2027 H1: ePA 3.1.3 Teil 2 mit Volltextsuche und Forschungsdatenfreigabe (Q4 2026 bereits in Hypercare) ${S('rm-q4-26', 'rm-q4-26-pdf')}.</li>
<li>2027 H2: <b>ePA 27 – Laborprozess</b>, Laborbefunde kurz nach Erstellung in der Akte. Das Release ePA_27 steht seit Dezember 2026 auf gemspec ${S('rm-q4-26', 'gemspec')}.</li>
<li>Danach: ePA 28 (Patient Summary und Entlassbericht), ePA 29 (Bildbefunde), beide noch „Open“ ${S('rm-q4-26-pdf')}.</li>
</ul>
<h3>Architektur</h3>
${MAP3D('epa', ['praxis', 'popp', 'zeta', 'aks', 'vers', 'idp'])}
<div class="cards">
<div class="card"><h4>Aktensystem</h4><p>Zentraler Dienst eines Betreibers. Daten liegen verschlüsselt, Verarbeitung in einer vertrauenswürdigen Ausführungsumgebung (VAU). Mehrere Kassen nutzen dasselbe Aktensystem.</p></div>
<div class="card"><h4>ePA-App (FdV)</h4><p>Frontend des Versicherten, von der Kasse angeboten. Login per GesundheitsID. Dokumente ansehen, Zugriffe steuern, Vertreter benennen, Widersprüche erklären.</p></div>
<div class="card"><h4>Primärsysteme</h4><p>Praxis-, Apotheken- und Krankenhaussoftware schreiben und lesen Dokumente, sobald ein Behandlungskontext besteht.</p></div>
<div class="card"><h4>Medikationsliste und -plan</h4><p>Die eML füllt sich automatisch aus E-Rezept-Daten. ePA 3.1.3 ergänzt den eMP.</p></div>
</div>
<h3>Wie der Zugriff geregelt ist</h3>
<ol class="steps">
<li>Die Versicherte ist in der Praxis, die eGK wird eingelesen. Das belegt den Behandlungskontext, künftig per PoPP-Token ${S('vsdm-zeta-popp')}.</li>
<li>Die Praxis darf für eine begrenzte Zeit zugreifen. ${U('Standard sind 90 Tage für Praxen und Krankenhäuser und 3 Tage für Apotheken; Versicherte können das in der App ändern.', 'Fristen laut gängiger Informationen von BMG und KBV; im aktuellen Gesetz prüfen')}</li>
<li>Versicherte können einzelne Dokumente verbergen, Einrichtungen sperren oder ganz widersprechen. Ohne App helfen die Ombudsstellen der Kassen.</li>
</ol>
<h3>Wer muss was zulassen?</h3>
<div class="tw"><table>
<tr><th>Element</th><th>Verfahren</th><th>Antragsteller</th></tr>
<tr><td>Aktensystem (Produkt)</td><td>Produktzulassung</td><td>Hersteller</td></tr>
<tr><td>Betrieb des Aktensystems</td><td>Bestätigung Betreiber Aktensystem, vorausgesetzt: Produktzulassung und bestätigtes Sicherheitsgutachten ${S('zul-aks-betr')}</td><td>Betreiber</td></tr>
<tr><td>Anbieter Aktensystem</td><td>Anbieterzulassung (gemAnbT_Aktensystem_ePA) ${S('zul-aks-betr')}</td><td>Anbieter</td></tr>
<tr><td>ePA-App (FdV)</td><td>Produktzulassung mit Produktgutachten oder BSI-Zertifikat ${S('zul-fdv')}</td><td>Hersteller der App</td></tr>
<tr><td>TI-Messenger in der App</td><td>Produktzulassung TI-M-Fachdienst und -Client ePA ${S('zul-timfd')}</td><td>Hersteller</td></tr>
</table></div>
<p>${U('Die ersten Aktensysteme (IBM und RISE) erhielten Anfang 2025 ihre Zulassung; weitere Anbieter befinden sich in Zulassungsverfahren.', 'Presseberichte')} ${S('pz-aks')}</p>
${WARN(`<p>Vor dem bundesweiten Start zeigten Sicherheitsforschende Ende 2024 Schwachstellen beim Zugriff auf Akten. ${U("Die gematik und die Betreiber führten daraufhin zusätzliche Schutzmaßnahmen ein.", "Presseberichte zum 38C3; Maßnahmen im Detail nicht geprüft")} Für Gutachten heißt das: Missbrauchsszenarien wie unberechtigte Kartenausgabe oder gefälschte Behandlungskontexte gehören in jede Bedrohungsanalyse.</p>`, 'Lehre aus dem Rollout')}
${GUT(`<p>Bei der ePA-App prüft das <b>Produktgutachten</b> das Produkt (App, inklusive Zusatzfunktionen der Kasse), das <b>Sicherheitsgutachten</b> den sicheren Entwicklungsprozess des Herstellers. Wichtige Detailregel aus den gematik-Informationen für Gutachter: Für ePA-Funktionen gelten alle Anforderungen wörtlich; bei Zusatzfunktionen der Kasse darf eine Anforderung abweichend umgesetzt sein, wenn der Gutachter begründet dokumentiert, dass die Sicherheit trotzdem gewährleistet ist ${S("info-gut-fdv")}.</p>`)}
`,
  narration: `Seit 2025 gilt die ePA für alle. Jede gesetzlich versicherte Person bekommt eine elektronische Patientenakte, es sei denn, sie widerspricht.
Technisch besteht die ePA aus einem Aktensystem, das ein zugelassener Betreiber für mehrere Krankenkassen betreibt. Die Daten liegen verschlüsselt und werden in einer vertrauenswürdigen Ausführungsumgebung verarbeitet. Die Versicherten greifen über die App ihrer Kasse zu und melden sich mit der GesundheitsID an.
Praxen, Apotheken und Krankenhäuser dürfen zugreifen, wenn ein Behandlungskontext besteht. Bisher entsteht der beim Einlesen der Gesundheitskarte. Künftig belegt ihn ein PoPP-Token.
Die ePA wächst in Stufen. Ende 2026 kamen Medikationsplan und Push-Benachrichtigungen, Anfang 2027 folgen Volltextsuche und die Freigabe von Daten für die Forschung. Mit ePA 27 kommen Laborbefunde, danach Patientenkurzakte, Entlassbericht und Bildbefunde.
Für die Zulassung gilt: Das Aktensystem braucht eine Produktzulassung, der Betreiber eine Bestätigung und Anbieterzulassung, und die App eine eigene Produktzulassung mit Produktgutachten oder BSI-Zertifikat.`,
  quiz: [
    { q: 'Was bedeutet „Opt-out“ bei der ePA für alle?', a: ['Versicherte müssen die ePA beantragen', 'Jede Person bekommt eine ePA, außer sie widerspricht', 'Nur Privatversicherte bekommen eine ePA'], c: 1, e: 'Widerspruchslösung seit 2025.' },
    { q: 'Wo werden ePA-Daten serverseitig verarbeitet?', a: ['Im Konnektor', 'In einer vertrauenswürdigen Ausführungsumgebung des Aktensystems', 'Auf der eGK'], c: 1, e: 'Die VAU soll auch den Betreiber vom Klartext ausschließen.' },
    { q: 'Was bringt ePA 27 laut Roadmap?', a: ['Bildbefunde', 'Den Laborprozess', 'Die Abschaffung der App'], c: 1, e: 'Laborbefunde kurz nach Erstellung, geplant 2027 H2.' },
    { q: 'Welches Gutachten bewertet die ePA-App als Produkt?', a: ['Sicherheitsgutachten', 'Produktgutachten', 'Betriebsgutachten'], c: 1, e: 'Alternativ ein BSI-Zertifikat; das SiGu betrifft den Entwicklungsprozess.' }
  ],
  sources: ['bmg-epa', 'rm-q4-26', 'rm-q4-26-pdf', 'zul-fdv', 'zul-aks-betr', 'zul-timfd', 'info-gut-fdv', 'pz-aks', 'dkg-epa', 'fp-epa']
});

TI.module({
  id: 'erezept', stage: 3, order: 2, title: 'E-Rezept', minutes: 12, icon: '💊',
  short: 'Verordnung, Signatur, Fachdienst, Einlösewege und die nächsten Ausbaustufen bis BtM.',
  map: ['praxis', 'hba', 'erp', 'vers', 'apo'], scen: 'erp',
  html: `
<p class="memo">Das E-Rezept ist seit 2024 Pflicht für verschreibungspflichtige Arzneimittel in der GKV. Der Datensatz liegt im zentralen E-Rezept-Fachdienst, nicht auf der Karte.</p>
${MAP3D('erp', ['praxis', 'hba', 'erp', 'vers', 'apo'])}
<h3>Ablauf</h3>
<ol class="steps">
<li>Die Praxis erstellt die Verordnung im Primärsystem (FHIR-Datensatz).</li>
<li>Die Ärztin signiert qualifiziert mit dem HBA (QES), auf Wunsch per Stapel- oder Komfortsignatur.</li>
<li>Das Primärsystem stellt das E-Rezept in den Fachdienst ein. Der Fachdienst arbeitet in einer vertrauenswürdigen Ausführungsumgebung.</li>
<li>Einlösen: per eGK in der Apotheke, per E-Rezept-App oder mit einem Papierausdruck mit Token. ${U('Versandapotheken nutzen übergangsweise CardLink.', 'CardLink soll mit PoPP 2.0 abgelöst werden')}</li>
<li>Die Apotheke ruft das Rezept ab, gibt ab und quittiert. Die Abgabedaten fließen in die Medikationsliste der ePA.</li>
</ol>
<h3>Roadmap</h3>
<ul>
<li>eRp 26.4 – T-Rezepte (Inbetriebnahme, Halbjahr 2027 H1) ${S('rm-q4-26')}</li>
<li>eRp 27.3 – E-BtM-Rezept (Discovery, 2027 H2)</li>
<li>eRp 27.2 – Häusliche Krankenpflege (2028 H1), eRp 29.1 – Heilmittel, Hilfsmittel und Anbindung der Pflege (offen)</li>
<li>TI Flow 1.0 – neuer E-Rezept-Fachdienst, in Entwicklung ${S('rm-q4-26-pdf')}</li>
<li>NCPeH 2.1 – E-Rezepte im EU-Ausland einlösen (2027 H1)</li>
</ul>
${GUT(`<p>Für Apps mit E-Rezept-Funktion (etwa in der Kassen-App) verlangt die Zulassung der ePA-App zusätzlich eine Bestätigung des BSI nach § 360 Abs. 10 SGB V und gegebenenfalls eine Herstellerzulassung ${S("zul-fdv")}. Die gematik stellt außerdem ein eigenes Dokumentenpaket für E-Rezept-Gutachten bereit.</p>`)}
`,
  narration: `Das E-Rezept ist seit 2024 in der gesetzlichen Krankenversicherung Pflicht.
Die Praxis erstellt die Verordnung als strukturierten Datensatz, die Ärztin signiert ihn qualifiziert mit ihrem Heilberufsausweis, und das Primärsystem stellt ihn in den zentralen E-Rezept-Fachdienst ein. Auf der Karte liegt dabei nichts.
Einlösen können Versicherte auf drei Wegen: mit der Gesundheitskarte in der Apotheke, mit der E-Rezept-App oder mit einem Papierausdruck, auf dem ein Code steht. Die Apotheke ruft das Rezept ab, gibt das Medikament ab und quittiert. Die Abgabedaten landen automatisch in der Medikationsliste der ePA.
Als nächstes kommen laut Roadmap T-Rezepte, dann Betäubungsmittelrezepte, häusliche Krankenpflege und ein neuer Fachdienst namens TI Flow.`,
  quiz: [
    { q: 'Wo liegt das E-Rezept nach dem Einstellen?', a: ['Auf der eGK', 'Im E-Rezept-Fachdienst', 'Im KIM-Postfach'], c: 1, e: 'Die Karte dient nur als Schlüssel zum Abruf.' },
    { q: 'Was ist eRp 27.3?', a: ['E-BtM-Rezept', 'T-Rezept', 'Heilmittel'], c: 0, e: 'Elektronische Betäubungsmittelverordnung, 2027 H2.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf', 'zul-fdv']
});

TI.module({
  id: 'kim', stage: 3, order: 3, title: 'KIM – Kommunikation im Medizinwesen', minutes: 10, icon: '✉️',
  short: 'Sichere E-Mail der TI: Verzeichnisdienst, Ende-zu-Ende-Verschlüsselung, eAU, Kostenträger.',
  map: ['praxis', 'kon', 'kim', 'vzd', 'bc', 'kk'], scen: 'kim',
  html: `
<p class="memo">KIM ist die sichere E-Mail der TI. Nachrichten werden beim Absender verschlüsselt und signiert und erst beim Empfänger wieder entschlüsselt.</p>
<ul>
<li><b>Adressen</b> stehen im Verzeichnisdienst (VZD) zusammen mit den Verschlüsselungszertifikaten der Empfänger.</li>
<li><b>Clientmodul:</b> Zwischen Mailprogramm und KIM-Fachdienst sitzt ein Clientmodul, das über Konnektor oder Basis-Consumer signiert und ver- und entschlüsselt.</li>
<li><b>Anwendungsfälle:</b> elektronische Arbeitsunfähigkeitsbescheinigung (eAU) an die Kasse, Arztbriefe, Befunde, Kommunikation mit Kostenträgern.</li>
<li><b>KIM 1.5.5:</b> Sicherheitsupdates und nur noch ECC-Zertifikate, Q4 2026 in Hypercare ${S('rm-q4-26', 'rm-q4-26-pdf')}.</li>
<li><b>FHIR-VZD 1.5</b> verbessert die Suche nach KIM-Adressen (2028 H1).</li>
</ul>
${MAP3D('kim', ['praxis', 'kon', 'kim', 'vzd', 'bc', 'kk'])}
${GUT(`<p>Für Krankenkassen ist KIM der Hauptkanal, z. B. für eAU-Eingänge in großer Zahl. Prüfrelevant beim Basis-Consumer: Schutz der SMC-B im HSM, Netzsegmentierung, Verfügbarkeit, Protokollierung. Siehe Lernpfad Basis-Consumer.</p>`)}
`,
  narration: `KIM steht für Kommunikation im Medizinwesen und ist die sichere E-Mail der Telematikinfrastruktur.
Wer eine Nachricht schickt, sucht den Empfänger im Verzeichnisdienst. Dort steht auch dessen Verschlüsselungszertifikat. Ein Clientmodul verschlüsselt und signiert die Nachricht, bevor sie zum KIM-Fachdienst geht. Entschlüsselt wird erst beim Empfänger, mit dessen Institutionskarte.
Ein großer Anwendungsfall ist die elektronische Arbeitsunfähigkeitsbescheinigung, die Praxen per KIM an die Krankenkassen schicken. Krankenkassen nehmen dafür aus dem Rechenzentrum teil, zum Beispiel über den Basis-Consumer.
Mit KIM 1.5.5 sind nur noch Zertifikate mit elliptischen Kurven erlaubt.`,
  quiz: [
    { q: 'Wo findet man KIM-Adressen und Zertifikate?', a: ['Im Verzeichnisdienst (VZD)', 'In der TSL', 'In der ePA'], c: 0, e: 'Der VZD ist das Telefonbuch der TI.' },
    { q: 'Welcher Anwendungsfall läuft typischerweise über KIM an die Krankenkasse?', a: ['E-Rezept', 'eAU', 'ePA-Upload'], c: 1, e: 'Die elektronische Arbeitsunfähigkeitsbescheinigung.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf', 'spec-bc']
});

TI.module({
  id: 'timessenger', stage: 3, order: 4, title: 'TI-Messenger', minutes: 8, icon: '💬',
  short: 'Chat in der TI auf Matrix-Basis: TI-M Pro für Einrichtungen, TI-M ePA für Versicherte.',
  map: ['tim', 'praxis', 'vers', 'vzd'],
  html: `
<p class="memo">Der TI-Messenger bringt Sofortnachrichten in die TI. Er basiert auf dem offenen Matrix-Protokoll und ist föderiert: Verschiedene Anbieter betreiben Fachdienste, die miteinander sprechen.</p>
<ul>
<li><b>TI-M Pro:</b> für Leistungserbringer und Institutionen. TI-M Pro 1.1 bringt technische Grundlagen für Automation und Bots und die Integration in Primärsysteme, geplant 2027 H2 ${S('rm-q4-26')}.</li>
<li><b>TI-M ePA:</b> für Versicherte, integriert in die ePA-App der Kasse. Dafür gibt es eigene Zulassungsverfahren für den TI-M-Fachdienst ePA ${S('zul-timfd')}.</li>
<li><b>TI-M Connect 1.0</b> und TI-M Pro 1.2 sind laut Roadmap Q3 2026 in Discovery ${S('rm-q3-26')}.</li>
</ul>
${GUT(`<p>Bindet eine Kasse den TI-M-Client in ihre ePA-App ein, wird laut Verfahrensbeschreibung der FdV-Zulassung zusätzlich eine Herstellerzulassung mit Prozessprüfung nötig ${S("zul-fdv")}. Das verlängert den Zeitplan und sollte früh eingeplant werden.</p>`)}
`,
  narration: `Der TI-Messenger ist der Chat der Telematikinfrastruktur. Er basiert auf dem offenen Matrix-Protokoll. Verschiedene Anbieter betreiben eigene Fachdienste, die sich untereinander verbinden.
Es gibt zwei Welten: TI-M Pro für Praxen, Kliniken und andere Einrichtungen, und TI-M ePA für Versicherte, eingebaut in die ePA-App der Krankenkasse.
Wichtig für Krankenkassen: Wer den Messenger in die App integriert, braucht zusätzlich eine Herstellerzulassung mit Prozessprüfung. Das sollte man früh im Projektplan berücksichtigen.`,
  quiz: [
    { q: 'Auf welchem Protokoll basiert der TI-Messenger?', a: ['XMPP', 'Matrix', 'SMTP'], c: 1, e: 'Matrix, föderiert über mehrere Anbieter.' }
  ],
  sources: ['rm-q4-26', 'rm-q3-26', 'zul-timfd', 'zul-fdv']
});

TI.module({
  id: 'weitere', stage: 3, order: 5, title: 'Weitere Anwendungen und Standards', minutes: 10, icon: '🧩',
  short: 'eAU, NFDM und eMP, DiPag, E-Überweisung, MyHealth@EU, ISiK, HDDT, DiGA-Anbindung.',
  html: `
<p class="memo">Neben den großen Anwendungen gibt es viele kleinere oder neue Bausteine. Für die Beratung von Kassen sind vor allem DiPag, HDDT, DiGA und die EU-Anbindung relevant.</p>
<div class="tw"><table>
<tr><th>Baustein</th><th>Worum es geht</th><th>Stand laut Roadmap Q4 2026 ${S('rm-q4-26', 'rm-q4-26-pdf')}</th></tr>
<tr><td>eAU</td><td>Arbeitsunfähigkeitsbescheinigung digital an die Kasse, über KIM</td><td>Im Betrieb</td></tr>
<tr><td>NFDM, eMP auf der Karte</td><td>Notfalldaten und Medikationsplan auf der eGK</td><td>${U('Wandern perspektivisch in die ePA', 'Ableitung aus ePA 3.1.3 und Backlog-Stichwort der Roadmap')}</td></tr>
<tr><td>DiPag</td><td>Digitale Patientenrechnung</td><td>DiPag 1.0 in Entwicklung (2026 H2), 1.1 und 2.x offen</td></tr>
<tr><td>eÜB</td><td>E-Überweisung</td><td>Konzeption</td></tr>
<tr><td>NCPeH / MyHealth@EU</td><td>Grenzüberschreitend: E-Rezept, Patient Summary, Labor, Entlassbericht, Bilder</td><td>2.1 in Entwicklung (2027 H1), 4.0 Discovery, 5.0/6.0 offen; EU-Fristen 2029 und 2031</td></tr>
<tr><td>ISiK</td><td>Informationstechnische Systeme in Krankenhäusern: verbindliche FHIR-Schnittstellen</td><td>ISiK 5 und 6 Inbetriebnahme, ISiK 7 Discovery</td></tr>
<tr><td>HDDT</td><td>Gesundheitsdaten aus Hilfsmitteln und Implantaten für DiGA</td><td>HDDT 1.0 in Entwicklung (2027 H1)</td></tr>
<tr><td>ZTS</td><td>Zentraler Terminologieserver</td><td>ZTS 2.0 in Entwicklung, ZTS 3.0 ab 01.01.2027</td></tr>
<tr><td>Fernsignatur, CloSer</td><td>Signatur ohne Karte vor Ort; Cloud-Services</td><td>FeSi 1.0 Spezifikation, CloSer 1.0 Entwicklung</td></tr>
</table></div>
<h3>DiGA und ePA</h3>
<p>DiGA sind Apps auf Rezept nach § 139e SGB V. Seit 2025 müssen sie ihre Datensicherheit mit einem BSI-Zertifikat nach TR-03161 nachweisen ${S('pwc-tr')}. ${U('Perspektivisch sollen DiGA Daten in die ePA schreiben können; die Roadmap nennt im Backlog unter HDDT das Koppeln von DiGA und Hilfsmitteln.', 'Umfang und Termin offen')} ${S('rm-q3-26')} Mehr dazu im Modul TR-03161.</p>
`,
  narration: `Neben ePA, E-Rezept, KIM und Messenger gibt es viele weitere Bausteine.
Die elektronische Arbeitsunfähigkeitsbescheinigung läuft bereits über KIM. Notfalldaten und Medikationsplan wandern von der Karte in die ePA. Neu entstehen die digitale Patientenrechnung, die E-Überweisung und die Anbindung an das europäische Netz MyHealth at EU, mit dem E-Rezepte und Patientenkurzakten grenzüberschreitend nutzbar werden.
Für Krankenhäuser legt ISiK verbindliche Schnittstellen fest. Und mit HDDT sollen Daten aus Hilfsmitteln und Implantaten in digitale Gesundheitsanwendungen fließen. Diese DiGA müssen seit 2025 ein BSI-Zertifikat nach TR-03161 vorweisen.`,
  quiz: [
    { q: 'Wofür steht DiPag?', a: ['Digitale Patientenrechnung', 'Digitaler Pflegeausweis', 'DiGA-Paket'], c: 0, e: 'DiPag 1.0 ist in Entwicklung.' },
    { q: 'Was soll HDDT ermöglichen?', a: ['Daten aus Hilfsmitteln und Implantaten für DiGA nutzbar machen', 'Ein neues Kartenterminal', 'Die E-Überweisung'], c: 0, e: 'HDDT 1.0 ist für 2027 H1 geplant.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf', 'rm-q3-26', 'pwc-tr']
});
