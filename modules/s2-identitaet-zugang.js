TI.stage({ n: 2, title: 'Identität und Zugang', sub: 'Wer bin ich in der TI, und über welchen Weg komme ich hinein?' });

TI.module({
  id: 'karten', stage: 2, order: 1, title: 'Karten: eGK, HBA, SMC-B und Co.', minutes: 10, icon: '💳',
  short: 'Welche Karte wofür da ist, wer sie ausgibt und was SM-B im HSM bedeutet.',
  map: ['egk', 'hba', 'praxis', 'kk'],
  html: `
<p class="memo">Karten sind die klassischen Identitätsträger der TI. Sie enthalten private Schlüssel, die den Chip nie verlassen.</p>
<div class="tw"><table>
<tr><th>Karte</th><th>Für wen</th><th>Wofür</th></tr>
<tr><td><b>eGK</b> – elektronische Gesundheitskarte</td><td>Gesetzlich Versicherte, ausgegeben von der Krankenkasse</td><td>Versicherungsnachweis, Nachweis des Behandlungskontexts (Stecken in der Praxis), künftig auch per NFC am Smartphone (PoPP)</td></tr>
<tr><td><b>HBA</b> – elektronischer Heilberufsausweis</td><td>Ärzte, Zahnärzte, Apotheker, Psychotherapeuten u. a., ausgegeben über die Kammern</td><td>Persönliche Authentisierung, qualifizierte elektronische Signatur (QES)</td></tr>
<tr><td><b>SMC-B</b> – Institutionskarte</td><td>Praxen, Apotheken, Krankenhäuser, Pflege, Kostenträger</td><td>Identität der Einrichtung, z. B. für den Aufbau der TI-Verbindung und die Entschlüsselung von KIM-Nachrichten</td></tr>
<tr><td><b>gSMC-K / gSMC-KT</b></td><td>Konnektor, Kartenterminal</td><td>Geräteidentität</td></tr>
<tr><td><b>SM-B im HSM</b></td><td>Institutionen im Rechenzentrum</td><td>SMC-B-Funktion ohne physische Karte, etwa im TI-Gateway („TI-G 2.0.1 – HSM-B“) ${S('rm-q3-26')}</td></tr>
</table></div>
<h3>Was sich ändert</h3>
<ul>
<li><b>Kartenlose Identitäten:</b> Die Roadmap plant eID-LE 1.0 (kartenlose Identität für Leistungserbringende) und eID-LEI 1.0 (für Institutionen) ${S('rm-q4-26')}.</li>
<li><b>eGK ohne Stecken:</b> PoPP 1.0 erlaubt das Lesen der eGK auch mit Standard-Lesern und NFC-Smartphones ${S('rm-q4-26')}.</li>
<li><b>Notfalldaten und Medikationsplan</b> wandern von der Karte in die ePA. ${U('Die Roadmap erwähnt „eGK-Optimierungen ohne RSA, ggf. ohne eMP und NFD“.', 'Nur als Stichwort im Backlog der Roadmap Q3 2026')} ${S('rm-q3-26')}</li>
</ul>
${GUT(`<p>Für Krankenkassen ist der <b>Kartenausgabeprozess</b> prüfrelevant: Identitätsprüfung der Versicherten, sicherer Versand, PIN-Brief-Trennung, Sperrprozesse. Die gematik nennt im Zulassungskonzept dazu eigene Bestätigungsverfahren für die Kartenpersonalisierung und für eGK-Übergabeprozesse ${S("kpt-zul")}.</p>`)}
`,
  narration: `Karten sind die klassischen Ausweise der Telematikinfrastruktur. Auf ihrem Chip liegen private Schlüssel, die ihn nie verlassen.
Die elektronische Gesundheitskarte bekommen gesetzlich Versicherte von ihrer Krankenkasse. Sie weist die Versicherung nach und zeigt, dass ein Patient tatsächlich in der Praxis war. Der Heilberufsausweis ist der persönliche Ausweis von Ärztinnen, Apothekern und anderen Heilberufen. Mit ihm wird zum Beispiel ein E-Rezept qualifiziert signiert. Die SMC-B ist die Karte der Einrichtung, also der Praxis, der Apotheke oder auch der Krankenkasse.
Im Rechenzentrum gibt es die SMC-B auch ohne Plastik, als Schlüssel in einem Hardware-Sicherheitsmodul. Und die Roadmap zeigt den Weg zu kartenlosen Identitäten für Leistungserbringer.
Für Krankenkassen ist die Ausgabe der Karte selbst ein sicherheitskritischer Prozess, den die gematik bestätigt.`,
  quiz: [
    { q: 'Welche Karte nutzt eine Apotheke als Institution?', a: ['eGK', 'HBA', 'SMC-B'], c: 2, e: 'Die SMC-B ist die Institutionskarte.' },
    { q: 'Wer gibt die eGK aus?', a: ['Die Krankenkasse', 'Die gematik', 'Die Ärztekammer'], c: 0, e: 'HBA kommen über die Kammern, eGK von den Krankenkassen.' }
  ],
  sources: ['rm-q4-26', 'rm-q3-26', 'kpt-zul']
});

TI.module({
  id: 'gesundheitsid', stage: 2, order: 2, title: 'GesundheitsID und Identity Provider', minutes: 12, icon: '🪪',
  short: 'Digitale Identität der Versicherten, sektorale IdPs der Kassen, Föderation und EUDI-Wallet.',
  map: ['vers', 'idp', 'fed', 'kk', 'aks'], scen: 'login',
  html: `
<p class="memo">Die GesundheitsID ist die digitale Identität der Versicherten. Ihre Krankenkasse stellt sie über einen eigenen, von der gematik zugelassenen Identity Provider (IdP) bereit.</p>
<h3>So funktioniert es</h3>
<ol class="steps">
<li>Die Versicherte registriert sich einmalig in der App ihrer Kasse und weist sich aus, etwa mit dem Online-Ausweis oder der eGK mit PIN ${S('gid-blick')}.</li>
<li>Der <b>sektorale IdP</b> der Kasse ist in der TI-Föderation registriert. Der <b>Federation Master</b> der gematik hält die Liste der vertrauenswürdigen IdPs und Fachdienste ${S('spec-idp')}.</li>
<li>Will die App auf einen Fachdienst zugreifen, etwa das ePA-Aktensystem, leitet dieser zur Anmeldung an den IdP der Kasse weiter (OpenID Connect).</li>
<li>Der IdP stellt nach erfolgreicher Anmeldung ein Token aus. Der Fachdienst prüft es und gibt Zugriff.</li>
</ol>
${MAP3D('login', ['vers', 'idp', 'fed', 'aks'])}
<h3>Rechtlicher und regulatorischer Rahmen</h3>
<ul>
<li>Die Krankenkassen müssen ihren Versicherten eine digitale Identität anbieten (§ 291 SGB V) ${S('sgbv')}. ${U('Pflicht seit 1. Januar 2024.', 'Termin laut DigiG; im Gesetzestext prüfen')}</li>
<li>Der sektorale IdP braucht eine Produktzulassung (gemZul_Prod_IDP_Sek) ${S('zul-idp')}.</li>
<li>Das Vertrauensniveau richtet sich nach eIDAS und den Vorgaben von BSI und BfDI. ${U('Für den Zugriff auf die ePA wird grundsätzlich das Niveau „hoch“ verlangt; Versicherte können in bestimmten Fällen ein niedrigeres Niveau wählen.', 'Regelungen zum Vertrauensniveau im aktuellen § 291 SGB V und gemSpec_IDP_Sek prüfen')}</li>
</ul>
<h3>Roadmap</h3>
<p>gID 3.0.1 bringt die <b>EUDI-Wallet als Identmittel</b> (eIDAS 2.0), geplant 2027 H1. gID 3.0.2 soll die Wallet als Versicherungsnachweis nutzen, gID 3.0.3 sie nativ anbinden. PoPP 2.0 macht die GesundheitsID zur Alternative zur eGK in der Fernversorgung ${S('rm-q4-26')}.</p>
${GUT(`<p>Beim IdP liegt das Risiko im <b>Identifizierungsprozess</b> (Ersteinrichtung, Geräte-Bindung, Wiederherstellung bei Geräteverlust) und im Schlüsselmaterial für die Token-Signatur. Im Gutachten: Ident-Verfahren, Geräte-Registrierung, Missbrauchserkennung, Protokollierung, HSM-Betrieb.</p>`)}
`,
  narration: `Die GesundheitsID ist der digitale Ausweis der Versicherten. Sie wird nicht von der gematik ausgegeben, sondern von der eigenen Krankenkasse.
Jede Kasse betreibt dafür einen sektoralen Identity Provider oder lässt ihn betreiben. Bei der Einrichtung weist sich die Versicherte einmal sicher aus, zum Beispiel mit dem Online-Ausweis. Danach ist ihr Smartphone an die Identität gebunden.
Will die ePA-App auf das Aktensystem zugreifen, schickt das Aktensystem die App zum Identity Provider der Kasse. Nach der Anmeldung bekommt die App ein signiertes Token, das der Fachdienst prüft. Welche Identity Provider vertrauenswürdig sind, regelt der Federation Master der gematik.
Der Identity Provider braucht eine Produktzulassung. Für die nächsten Jahre plant die gematik die europäische EUDI-Wallet als weiteres Identmittel.
Im Gutachten liegt der Fokus auf der Ersteinrichtung, der Gerätebindung und der Wiederherstellung, wenn das Handy verloren geht.`,
  quiz: [
    { q: 'Wer stellt die GesundheitsID bereit?', a: ['Die gematik zentral', 'Die Krankenkasse über ihren sektoralen IdP', 'Das BSI'], c: 1, e: 'Jede Kasse betreibt einen zugelassenen sektoralen IdP.' },
    { q: 'Welche Rolle hat der Federation Master?', a: ['Er speichert Gesundheitsdaten', 'Er führt die Liste vertrauenswürdiger IdPs und Fachdienste', 'Er druckt Karten'], c: 1, e: 'Er ist der Vertrauensanker der Föderation.' },
    { q: 'Was plant gID 3.0.1?', a: ['Die EUDI-Wallet als Identmittel', 'Das Ende der eGK', 'Einen neuen Konnektor'], c: 0, e: 'Laut Roadmap 2027 H1.' }
  ],
  sources: ['gid-blick', 'spec-idp', 'zul-idp', 'sgbv', 'rm-q4-26']
});

TI.module({
  id: 'zugang', stage: 2, order: 3, title: 'Konnektor, TI-Gateway und Basis-Consumer', minutes: 14, icon: '🔌',
  short: 'Drei Wege in die TI: vor Ort, im Rechenzentrum, für Kostenträger. Und wohin es mit TI-G 3.0 geht.',
  map: ['praxis', 'kon', 'tig', 'bc', 'kk', 'kim'], scen: 'kim',
  html: `
<p class="memo">Heute führt der Weg in die TI über ein VPN. Wer ihn wo aufbaut, unterscheidet die drei Zugangsvarianten.</p>
<div class="cards">
<div class="card"><h4>Konnektor (vor Ort)</h4><p>Hardware in der Praxis. Baut das VPN zur TI auf, spricht Kartenterminals an, enthält Fachmodule (z. B. VSDM, ePA, KIM-Anbindung). BSI-zertifiziert nach Common Criteria.</p></div>
<div class="card"><h4>TI-Gateway (Rechenzentrum)</h4><p>Ein Anbieter betreibt Highspeed-Konnektoren im Rechenzentrum. Die Einrichtung verbindet sich über einen gesicherten Zugang dorthin. Die SMC-B kann als SM-B im HSM liegen.</p></div>
<div class="card"><h4>Basis-Consumer (Kostenträger)</h4><p>Produkttyp für Rechenzentren, über den etwa Krankenkassen an KIM teilnehmen. Kein Zugriff auf Fachanwendungen, keine Fachmodule ${S('spec-bc')}.</p></div>
</div>
${MAP3D('kim', ['praxis', 'kon', 'kim', 'bc', 'kk'])}
<h3>Was ein Konnektor alles tut</h3>
<ul>
<li>Netz: VPN zur TI und optional zum Sicheren Internet Service, Firewall, Paketfilter, DNS, Zeitsynchronisation.</li>
<li>Karten: Ansteuerung der Kartenterminals, PIN-Eingabe, Kartensitzungen.</li>
<li>Basisdienste: Signatur, Verschlüsselung, Zertifikatsprüfung für Primärsysteme.</li>
<li>Fachmodule: Logik der Anwendungen, z. B. Abgleich der Versichertenstammdaten.</li>
</ul>
<h3>Roadmap</h3>
<p>Laut Roadmap Q4 2026 ist <b>TI-G 3.0 – Optimierung Cloud-Anbindung</b> in der Inbetriebnahme, geplant für 2027 H1: einfachere, skalierbare Anbindung cloudbasierter Clients. Der Konnektor PTV6 hat in „Teil 2 PoPP“ PoPP-Unterstützung erhalten ${S('rm-q4-26', 'rm-q3-26')}. Langfristig löst der Zero-Trust-Zugang (ZETA) das reine VPN-Modell ab.</p>
${GUT(`<p>Beim TI-Gateway und Basis-Consumer liegt viel Verantwortung beim Betreiber: Netztrennung, Mandantentrennung, HSM-Betrieb, Monitoring, Patch-Management. Diese AFOs landen typischerweise im <b>Anbietergutachten</b>. Der Lernpfad zum Basis-Consumer vertieft die Netz-AFOs.</p>`, 'Anbieterseite')}
`,
  narration: `Heute führt der Weg in die TI über ein virtuelles privates Netz. Es gibt drei typische Varianten.
Die klassische Variante ist der Konnektor in der Praxis. Er baut das VPN auf, steuert die Kartenterminals, prüft Zertifikate und enthält die Logik einiger Fachanwendungen.
Beim TI-Gateway steht der Konnektor nicht mehr in der Praxis, sondern als Highspeed-Konnektor im Rechenzentrum eines Anbieters. Die Praxis verbindet sich gesichert dorthin. Die Institutionskarte kann dann als Schlüssel in einem Sicherheitsmodul liegen.
Für Krankenkassen und andere Organisationen gibt es den Basis-Consumer. Er wird im Rechenzentrum betrieben und erlaubt zum Beispiel die Teilnahme an KIM, aber keinen Zugriff auf Fachanwendungen.
Laut Roadmap kommt 2027 das TI-Gateway 3.0 für cloudbasierte Clients. Langfristig ersetzt der Zero-Trust-Zugang das reine VPN-Modell.`,
  quiz: [
    { q: 'Wofür nutzt eine Krankenkasse typischerweise den Basis-Consumer?', a: ['Für den Zugriff auf ePA-Dokumente', 'Für die Teilnahme an KIM aus dem Rechenzentrum', 'Für die Kartenausgabe'], c: 1, e: 'Der Basis-Consumer erlaubt keinen Zugriff auf Fachanwendungen.' },
    { q: 'Was unterscheidet das TI-Gateway vom Konnektor vor Ort?', a: ['Es braucht keine Zertifikate', 'Der Highspeed-Konnektor steht im Rechenzentrum eines Anbieters', 'Es funktioniert nur für Apotheken'], c: 1, e: 'Die Einrichtung verbindet sich zum Gateway-Anbieter.' }
  ],
  sources: ['spec-bc', 'rm-q4-26', 'rm-q3-26']
});

TI.module({
  id: 'vsdm', stage: 2, order: 4, title: 'Versichertenstammdaten: VSDM 1 bis 2.0', minutes: 10, icon: '🗂️',
  short: 'Vom Abgleich auf der Karte zum Online-Fachdienst der Krankenkasse.',
  map: ['praxis', 'popp', 'zeta', 'vsdm', 'kk'], scen: 'vsdm',
  html: `
<p class="memo">Beim Versichertenstammdatenmanagement (VSDM) prüft die Praxis, ob jemand versichert ist und ob die Daten aktuell sind. Mit VSDM 2.0 kommen die Daten nicht mehr von der Karte, sondern aus einem Fachdienst.</p>
<h3>VSDM 1: Daten auf der Karte</h3>
<p>Beim Stecken der eGK gleicht der Konnektor die Daten mit dem Dienst der Kasse ab und schreibt Änderungen auf die Karte. Der Nachweis über diese Prüfung (Prüfungsnachweis) diente bisher auch als Beleg für den Behandlungskontext bei ePA und E-Rezept („VSDM++“).</p>
<h3>VSDM 2.0: Daten aus dem Fachdienst</h3>
<ul>
<li>Die Versichertenstammdaten liegen in einem zentralen Fachdienst. Die Praxis ruft sie direkt ab. Das Aktualisieren der Karte entfällt, auch mobile Szenarien werden möglich ${S('vsdm-zeta-popp', 'rm-q4-26')}.</li>
<li>Der Abruf läuft über <b>ZETA</b> und braucht ein <b>PoPP-Token</b> als Nachweis des Patientenkontakts ${S('vsdm-zeta-popp')}.</li>
<li>${U('Die VSDM-2.0-Fachdienste werden von den Krankenkassen bzw. deren Dienstleistern betrieben.', 'Betreibermodell im Anbietertypsteckbrief VSDM 2.0 prüfen')} Laut Roadmap Q3 2026 waren die „VSDM 2.0 – Fachdienste – V1.0“ in der Zulassung ${S('rm-q3-26')}.</li>
</ul>
${MAP3D('vsdm', ['praxis', 'popp', 'zeta', 'vsdm', 'kk'])}
<p>Laut Infoveranstaltung der gematik sollten VSDM 2.0 und PoPP ab 30.06.2026 verfügbar sein, VSDM 1 läuft in einer Dual-Mode-Phase aus, die vollständige Migration war um 2027 vorgesehen ${S('vsdm-zeta-popp')}. ${U('Termine haben sich in der Vergangenheit häufig verschoben.', 'Aktuelle Roadmap prüfen')}</p>
${GUT(`<p>Für Krankenkassen bedeutet VSDM 2.0: ein neuer, hochverfügbarer Fachdienst mit Personendaten aller Versicherten, erreichbar über ZETA. Prüfrelevant sind Verfügbarkeit, Mandantentrennung bei Dienstleistern, Protokollierung und die Integration des ZETA-Guards.</p>`)}
`,
  narration: `Wenn du in der Praxis deine Gesundheitskarte steckst, wird geprüft, ob du versichert bist. Das nennt man Versichertenstammdatenmanagement, kurz VSDM.
Bisher lagen die Daten auf der Karte. Der Konnektor glich sie mit dem Dienst der Krankenkasse ab und schrieb Änderungen zurück. Der Prüfungsnachweis diente gleichzeitig als Beleg, dass der Patient wirklich da war, damit die Praxis auf ePA und E-Rezept zugreifen durfte.
Mit VSDM 2.0 ändert sich das grundlegend. Die Daten liegen in einem Fachdienst und werden online abgerufen. Den Patientenkontakt belegt künftig ein PoPP-Token, und der Zugriff läuft über den Zero-Trust-Zugang ZETA.
Für Krankenkassen heißt das: ein neuer, hochverfügbarer Dienst mit Daten aller Versicherten, der zugelassen und abgesichert werden muss.`,
  quiz: [
    { q: 'Was ändert sich mit VSDM 2.0 grundlegend?', a: ['Die Karte speichert mehr Daten', 'Stammdaten werden online aus einem Fachdienst abgerufen', 'VSDM wird abgeschafft'], c: 1, e: 'Das Schreiben auf die Karte entfällt.' },
    { q: 'Was ersetzt den Prüfungsnachweis als Beleg für den Behandlungskontext?', a: ['Ein PoPP-Token', 'Eine KIM-Nachricht', 'Ein Foto der Karte'], c: 0, e: 'PoPP löst VSDM++ ab.' }
  ],
  sources: ['vsdm-zeta-popp', 'rm-q4-26', 'rm-q3-26']
});
