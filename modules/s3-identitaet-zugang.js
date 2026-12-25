TI.stage({ n: 3, title: 'Identität und Zugang', sub: 'Wer bin ich in der TI, und über welchen Weg komme ich hinein? Karten, GesundheitsID, Konnektor, TI-Gateway und Basis-Consumer.' });

TI.module({
  id: 'karten', stage: 3, order: 1, title: 'Karten: eGK, HBA, SMC-B und Co.', minutes: 11, icon: 'card',
  short: 'Welche Karte wofür da ist, wer sie ausgibt, was SM-B und HSM-B bedeuten und welche Kartenprozesse Kassen absichern müssen.',
  map: ['egk', 'hba', 'praxis', 'kk'],
  goals: [
    'Du ordnest eGK, HBA, SMC-B, gSMC-K und gSMC-KT ihren Inhabern und Zwecken zu.',
    'Du erklärst, was SM-B und HSM-B sind und wo sie eingesetzt werden.',
    'Du weißt, welche Kartenprozesse einer Krankenkasse die gematik bestätigt.'
  ],
  pre: ['pki'],
  key: [
    'Die eGK gibt die Krankenkasse aus, den HBA die zuständige Kammer, die SMC-B bekommen Einrichtungen, auch Kostenträger.',
    'SM-B ist der Oberbegriff für die Identität einer Institution, HSM-B die Variante in einem Hardware-Sicherheitsmodul.',
    'Für Krankenkassen sind Personalisierung, Ausgabe und Sperrung der eGK eigene, sicherheitskritische Prozesse.'
  ],
  html: `
<p class="memo">Karten sind die klassischen Identitätsträger der TI. Auf ihrem Chip liegen Zertifikate und private Schlüssel, mit denen sich Menschen, Einrichtungen und Geräte ausweisen.</p>
<h2>Die Karten im Überblick</h2>
<div class="tw"><table>
<tr><th>Karte</th><th>Für wen</th><th>Wofür</th></tr>
<tr><td><b>eGK</b>, elektronische Gesundheitskarte</td><td>Gesetzlich Versicherte. Die Krankenkasse stellt sie für jede versicherte Person aus ${S('sgbv-291')}.</td><td>Versicherungsnachweis, Nachweis des Behandlungskontexts beim Einlesen, Anmeldung in der ePA-App (mit PIN). Notfalldaten können auf ihr gespeichert sein.</td></tr>
<tr><td><b>HBA</b>, elektronischer Heilberufsausweis</td><td>Ärztinnen, Zahnärzte, Apotheker, Psychotherapeutinnen und weitere Heilberufe. Ausgegeben über die zuständige Kammer, hergestellt von Vertrauensdiensteanbietern.</td><td>Persönliche Authentisierung und qualifizierte elektronische Signatur (QES).</td></tr>
<tr><td><b>SMC-B</b>, Institutionskarte</td><td>Praxen, Apotheken, Krankenhäuser, Pflege. Für Kostenträger gibt es eine eigene Variante (SMC-B KTR).</td><td>Identität der Einrichtung, etwa für die Anmeldung an Fachdiensten und die Entschlüsselung von KIM-Nachrichten.</td></tr>
<tr><td><b>gSMC-K</b> und <b>gSMC-KT</b></td><td>Konnektor und Kartenterminal</td><td>Geräteidentität. Die gSMC-K trägt die Identitäten des Konnektors ${S('spec-kon')}.</td></tr>
</table></div>
<h2>Karten ohne Plastik: SM-B und HSM-B</h2>
<p><b>SM-B</b> ist der Oberbegriff für die Identität einer Institution. Sie kann auf einer SMC-B-Karte liegen oder als <b>HSM-B</b> in einem Hardware-Sicherheitsmodul im Rechenzentrum. Das ist zum Beispiel beim TI-Gateway relevant: Die Ausbaustufe TI-G 2.0.1 bringt laut Roadmap die HSM-B und PoPP-Unterstützung ${S('rm-q4-26-ue')}. Auch der Basis-Consumer der Kostenträger kann seine Schlüssel in einem HSM halten ${S('spec-bc')}.</p>
<h2>Was sich ändert</h2>
<ul>
<li><b>Kartenlose Identitäten:</b> Die Roadmap plant eID-LE 1.0 für Leistungserbringende (Spezifikation, 2028 H1) und eID-LEI 1.0 für Institutionen (Discovery) ${S('rm-q4-26', 'rm-q4-26-pdf')}.</li>
<li><b>eGK ohne Kartenterminal:</b> PoPP 1.0 erlaubt das Lesen der eGK auch mit Standard-Lesegeräten und NFC-Smartphones ${S('rm-q4-26')}.</li>
<li><b>Ausblick:</b> Im Backlog der Roadmap steht das Stichwort „eGK-Optimierungen ohne RSA, ggf. ohne eMP und NFD“. Ein Termin ist nicht genannt ${S('rm-q4-26-pdf')}.</li>
</ul>
${ZUL([
  ['eGK (Generation 2.1)', 'Produktzulassung, Produkttypsteckbrief eGK G2.1 (PTV 4.7.0-0)', 'Kartenhersteller', 'Zertifizierung des Kartenbetriebssystems nach Common Criteria, Schutzprofil COS G2 ' + S('bsi-pp-ehealth') + ', Tests laut Steckbrief'],
  ['Personalisierungsdaten der Karten', 'Bestätigung „Validierung Personalisierungsdaten“ ' + S('kpt-zul'), 'Kartenherausgeber', 'Prüfung der Personalisierungsdaten durch die gematik'],
  ['Herausgabe- und Nutzungsprozesse der eGK', 'Bestätigung „Sicherheit der Herausgabe- und Nutzungsprozesse der eGK“ ' + S('kpt-zul'), 'Herausgeber der eGK, also die Krankenkasse', 'Sicherheitsnachweise zu Identifikation, Versand, PIN, Sperrung'],
  ['SMC-B', 'Produktzulassung (PTV 4.10.0-0), Anbieterzulassung des Kartenanbieters (ATV 1.8.5-0)', 'Hersteller bzw. Anbieter', 'Laut Steckbrief, u. a. Sicherheitsgutachten des Anbieters']
])}
${GUT(`<p>Für Krankenkassen ist der <b>Kartenausgabeprozess</b> prüfrelevant: Identitätsprüfung der Versicherten, sicherer Versand, Trennung von Karte und PIN-Brief, Sperrprozesse. Nach den Angriffen auf die ePA Ende 2024 kündigte die Bundesregierung strengere Kartenausgabe- und Sperrprozesse an. Vor dem Versand von Karte oder PIN gleicht die Kasse die Anschrift mit dem Melderegister ab ${S('bt-20-14953')}. Missbrauch beginnt oft nicht bei der Technik, sondern bei einer falsch ausgegebenen Karte.</p>`)}
`,
  narration: `Karten sind die klassischen Ausweise der Telematikinfrastruktur. Auf ihrem Chip liegen Zertifikate und private Schlüssel.
Die elektronische Gesundheitskarte stellt die Krankenkasse für jede versicherte Person aus. Sie weist die Versicherung nach und zeigt beim Einlesen, dass ein Patient tatsächlich in der Praxis war. Mit PIN kann man sich mit ihr auch in der ePA-App anmelden.
Der Heilberufsausweis ist der persönliche Ausweis von Ärztinnen, Apothekern und anderen Heilberufen. Ausgegeben wird er über die Kammer. Mit ihm entsteht die qualifizierte elektronische Signatur, etwa für das E-Rezept.
Die SMC-B ist die Karte der Einrichtung, also der Praxis, der Apotheke oder des Krankenhauses. Für Krankenkassen gibt es eine eigene Variante. Im Rechenzentrum kann die Institutionsidentität auch ohne Plastik in einem Hardware-Sicherheitsmodul liegen. Dann spricht man von einer HSM-B.
Für Krankenkassen ist die Ausgabe der Karte selbst ein sicherheitskritischer Prozess. Die gematik bestätigt die Personalisierung und die Ausgabeprozesse. Nach den Angriffen auf die ePA Ende 2024 kündigte die Bundesregierung strengere Ausgabe- und Sperrprozesse an. Für die eGK gleicht die Kasse vor dem Versand die Anschrift mit dem Melderegister ab.`,
  quiz: [
    { q: 'Welche Karte nutzt eine Apotheke als Institution?', a: ['eGK', 'HBA', 'SMC-B'], c: 2, e: 'Die SMC-B ist die Institutionskarte.' },
    { q: 'Wer stellt die eGK aus?', a: ['Die Krankenkasse', 'Die gematik', 'Die Ärztekammer'], c: 0, e: '§ 291 SGB V. Den HBA gibt die zuständige Kammer aus.' },
    { q: 'Was ist eine HSM-B?', a: ['Ein Kartenterminal', 'Die Institutionsidentität in einem Hardware-Sicherheitsmodul', 'Ein Heilberufsausweis für Hebammen'], c: 1, e: 'SM-B ist der Oberbegriff, HSM-B die Variante im HSM.' },
    { q: 'Welchen Prozess einer Krankenkasse bestätigt die gematik in einem eigenen Verfahren?', a: ['Die Beitragsberechnung', 'Die Sicherheit der Herausgabe- und Nutzungsprozesse der eGK', 'Die Gestaltung des Kartenaufdrucks'], c: 1, e: 'Den Antrag stellt die Kasse als Herausgeberin der eGK. Prüfrelevant sind Identifikation, Versand, PIN und Sperrung.' }
  ],
  sources: ['sgbv-291', 'spec-kon', 'spec-bc', 'rm-q4-26', 'rm-q4-26-pdf', 'kpt-zul', 'bt-20-14953', 'rm-q4-26-ue', 'bsi-pp-ehealth']
});

TI.module({
  id: 'gesundheitsid', stage: 3, order: 2, title: 'GesundheitsID und Identity Provider', minutes: 15, icon: 'person',
  short: 'Digitale Identität der Versicherten, sektorale IdPs der Kassen, Föderation, der Anmeldeablauf mit OpenID Connect und die EUDI-Wallet.',
  map: ['vers', 'idp', 'fed', 'kk', 'aks'], scen: 'login',
  goals: [
    'Du kennst die gesetzliche Pflicht der Kassen zur digitalen Identität und ihre Sicherheitsvorgaben.',
    'Du erklärst die Rollen von sektoralem IdP, Federation Master und Fachdienst.',
    'Du beschreibst den Anmeldeablauf einer ePA-App und weißt, wer am Ende das Token erhält.'
  ],
  pre: ['pki', 'karten'],
  key: [
    'Die Krankenkasse muss ihren Versicherten auf Verlangen eine digitale Identität bereitstellen (§ 291 Abs. 8 SGB V).',
    'Die GesundheitsID kommt aus dem sektoralen IdP der Kasse. Der Federation Master der gematik ist der Vertrauensanker der Föderation.',
    'Beim Login holt der Fachdienst selbst das Token beim IdP ab. Die App transportiert nur einen Code.',
    'Ab 01.01.2027 dient die digitale Identität auch als Versicherungsnachweis wie die eGK.'
  ],
  html: `
<p class="memo">Die GesundheitsID ist die digitale Identität der Versicherten. Ihre Krankenkasse stellt sie über einen sektoralen Identity Provider (IdP) bereit, den sie selbst betreibt oder bei einem Dienstleister einkauft.</p>
<h2>Rechtlicher Rahmen</h2>
<ul>
<li>Die Krankenkasse muss ihren Versicherten <b>auf Verlangen</b> eine barrierefreie digitale Identität zur Verfügung stellen, zusätzlich zur eGK ${S('sgbv-291')}. Nach Angaben der gematik gilt diese Pflicht seit Januar 2024 ${S('gid-blick')}.</li>
<li>Ab <b>01.01.2027</b> dient die digitale Identität in gleicher Weise wie die eGK, auch als Versicherungsnachweis ${S('sgbv-291')}.</li>
<li>Die Anforderungen legt die gematik im Benehmen mit BSI und BfDI auf Grundlage der Technischen Richtlinien des BSI fest. Das Sicherheitsniveau muss mindestens dem Schutzbedarf entsprechen. Nach umfassender Information kann die versicherte Person in ein anderes angemessenes Niveau einwilligen ${S('sgbv-291')}.</li>
<li>Für den Zugriff auf die ePA ohne eGK verlangt § 336 einen hohen Sicherheitsstandard. Auch hier ist die Einwilligung in ein anderes angemessenes Sicherheitsniveau möglich ${S('sgbv-336')}.</li>
</ul>
<h2>Die Bausteine</h2>
<div class="cards">
<div class="card"><h4>Sektoraler IdP</h4><p>Identity Provider der Krankenkasse. Er prüft die Identität und stellt signierte Tokens aus. Mehrere Kassen können einen mandantenfähigen IdP eines Dienstleisters nutzen ${S('spec-idp')}.</p></div>
<div class="card"><h4>Authenticator</h4><p>Die App, in der sich die versicherte Person tatsächlich anmeldet, mit gebundenem Gerät und zum Beispiel Biometrie.</p></div>
<div class="card"><h4>Federation Master</h4><p>Zentraler Vertrauensanker der Föderation in der TI. Er bestätigt über signierte Entity Statements, welche IdPs und Fachdienste dazugehören (OpenID Connect Federation) ${S('spec-idp')}.</p></div>
<div class="card"><h4>Fachdienst</h4><p>Zum Beispiel das ePA-Aktensystem. Er ist der Dienst, der die Anmeldung anfordert und am Ende das Token bekommt.</p></div>
</div>
<h2>So läuft die Anmeldung</h2>
${MAP3D('login', ['vers', 'idp', 'fed', 'aks'])}
<ol class="steps">
<li>Die ePA-App wendet sich an den Autorisierungsdienst des Aktensystems.</li>
<li>Der Fachdienst schickt dem IdP der Kasse über eine gegenseitig authentisierte Verbindung (mTLS) eine vorab hinterlegte Anfrage (Pushed Authorization Request) mit PKCE-Schutz. Ob er dem IdP trauen darf, weiß er über die Föderation ${S('spec-idp')}.</li>
<li>Die versicherte Person meldet sich im Authenticator ihrer Kasse an.</li>
<li>Der IdP gibt einen kurzlebigen Code zurück, den die App an den Fachdienst weiterreicht.</li>
<li>Der Fachdienst tauscht den Code beim IdP gegen das ID-Token und richtet die Sitzung ein. Das Token landet also beim Fachdienst, nicht in der App ${S('spec-idp')}.</li>
</ol>
${DEEP('Warum PAR und PKCE?', `<p><b>Pushed Authorization Request (PAR):</b> Die Parameter der Anmeldung werden nicht über den Browser oder die App transportiert, sondern vorab direkt zwischen Fachdienst und IdP hinterlegt. Niemand kann sie unterwegs verändern.</p><p><b>PKCE (Proof Key for Code Exchange):</b> Der Fachdienst erzeugt ein Geheimnis und schickt nur dessen Hash mit. Beim Einlösen des Codes muss er das Geheimnis selbst vorlegen. Ein abgefangener Code ist für Angreifer damit wertlos.</p>`)}
<p>Wie das für eine DiGA aussieht, zeigt der Ablauf-Simulator: vom Knopf „Mit GesundheitsID anmelden“ über den Federation Master und den IdP der Kasse bis zum geprüften ID-Token im Backend der DiGA. Grundlage ist gemSpec_IDP_FD ${S('eb-spec-idp-fd-2-2-0')}.</p>
${FLOW('gid-diga')}
${BOX(`<ul>
<li><b>OAuth 2.0</b> regelt, wie ein Dienst im Auftrag einer Person Zugriff bekommt, ohne ihr Passwort zu kennen. <b>OpenID Connect</b> baut darauf auf und liefert zusätzlich die Identität der Person.</li>
<li>Ein <b>Token</b> ist ein signierter Datensatz, oft ein <b>JSON Web Token</b> (JWT) aus drei Teilen: Kopf, Inhalt und Signatur.</li>
<li>Das <b>ID-Token</b> sagt, wer sich angemeldet hat. Ein <b>Zugriffstoken</b> sagt, was sein Inhaber darf.</li>
<li>Wer ein Token annimmt, prüft Signatur, Aussteller, Gültigkeitsdauer und ob es für ihn bestimmt ist.</li>
<li>Ein einfaches Token kann jeder benutzen, der es hat. <b>DPoP</b> bindet ein Token an einen Schlüssel des Clients, ein gestohlenes Token allein reicht dann nicht. ZETA nutzt das für sein Zugriffstoken, mehr dazu im Modul ${ML('zerotrust', 'Zero Trust und ZETA')} ${S('spec-zeta')}.</li>
</ul>`, 'Tokens in fünf Sätzen')}
<p>Wie sich Versicherte bei der Einrichtung erstmals ausweisen, regelt jede Kasse im Rahmen der Vorgaben. ${U('Üblich sind der Online-Ausweis (eID) und die eGK mit PIN.', 'Identifizierungsverfahren wurden nicht gegen die aktuelle Spezifikation geprüft. Zulässige Verfahren in gemSpec_IDP_Sek und den Vorgaben zur Identifikation nachlesen.')}</p>
<h2>Was kommt</h2>
<p>Laut Roadmap bringt gID 3.0.1 die <b>EUDI-Wallet als Identmittel</b> (Entwicklung, 2027 H1). gID 3.0.2 soll die Wallet als Versicherungsnachweis nutzen (Discovery), gID 3.0.3 ist noch offen ${S('rm-q4-26', 'rm-q4-26-pdf')}. Mit PoPP 2.0 soll die GesundheitsID zusätzlich zur eGK als Nachweis in der Fernversorgung dienen ${S('rm-q4-26')}.</p>
${ZUL([
  ['Sektoraler IdP (Produkt)', 'Produktzulassung, gemProdT_IDP-Sek (PTV 3.2.0-0)', 'Hersteller', 'Tests, Sicherheitsnachweise laut Steckbrief ' + S('zul-idp')],
  ['Betrieb des IdP für Kassen', 'Anbieterzulassung, gemAnbT_IDP-Sek_KTR (ATV 1.8.0)', 'Anbieter (Krankenkasse oder Dienstleister)', 'Betriebliche Eignung, Sicherheitsgutachten']
])}
${GUT(`<p>Beim IdP liegt das Risiko im <b>Identifizierungsprozess</b> (Ersteinrichtung, Gerätebindung, Wiederherstellung nach Geräteverlust) und im Schlüsselmaterial für die Token-Signatur. Prüfpunkte: Ident-Verfahren, Geräteregistrierung, Missbrauchserkennung, Protokollierung, HSM-Betrieb. Ändert sich ein Ident-Verfahren, etwa durch die EUDI-Wallet, kann das eine wesentliche Änderung sein, die ein neues Gutachten auslöst.</p>`)}
`,
  narration: `Die GesundheitsID ist der digitale Ausweis der Versicherten. Sie kommt nicht von der gematik, sondern von der eigenen Krankenkasse. Die Kasse muss sie auf Verlangen bereitstellen, zusätzlich zur Gesundheitskarte. Ab 2027 dient sie auch als Versicherungsnachweis.
Jede Kasse betreibt dafür einen sektoralen Identity Provider oder nutzt den eines Dienstleisters. Welche Identity Provider und Fachdienste zur Föderation gehören, bestätigt der Federation Master der gematik.
Die Anmeldung läuft nach OpenID Connect. Die ePA-App wendet sich an das Aktensystem. Das Aktensystem schickt dem Identity Provider eine vorab hinterlegte, geschützte Anfrage. Die versicherte Person meldet sich in der Authenticator-App ihrer Kasse an. Zurück kommt ein kurzlebiger Code, den die App an das Aktensystem weiterreicht. Das Aktensystem tauscht den Code selbst gegen das Token. Das Token landet also beim Fachdienst, nicht in der App.
Für die nächsten Jahre plant die gematik die europäische EUDI-Wallet als weiteres Identmittel.
Im Gutachten liegt der Fokus auf der Ersteinrichtung, der Gerätebindung und der Wiederherstellung, wenn das Handy verloren geht.`,
  quiz: [
    { q: 'Wer stellt die GesundheitsID bereit?', a: ['Die gematik zentral', 'Die Krankenkasse über ihren sektoralen IdP', 'Das BSI'], c: 1, e: '§ 291 Abs. 8 SGB V: auf Verlangen der versicherten Person.' },
    { q: 'Welche Rolle hat der Federation Master?', a: ['Er speichert Gesundheitsdaten', 'Er ist Vertrauensanker und bestätigt die Mitglieder der Föderation', 'Er druckt Karten'], c: 1, e: 'Über signierte Entity Statements nach OpenID Connect Federation.' },
    { q: 'Wer erhält beim ePA-Login am Ende das ID-Token?', a: ['Die App', 'Der Fachdienst (Aktensystem)', 'Der Federation Master'], c: 1, e: 'Die App reicht nur den Code weiter. Der Fachdienst tauscht ihn beim IdP.' },
    { q: 'Was ändert sich am 01.01.2027?', a: ['Die eGK wird abgeschafft', 'Die digitale Identität dient auch als Versicherungsnachweis', 'Die GesundheitsID wird Pflicht für alle'], c: 1, e: 'Sie dient dann in gleicher Weise wie die eGK.' },
    { q: 'Ein Angreifer fängt beim Login den Autorisierungscode ab. Warum kann er ihn nicht einlösen?', a: ['Weil der Code verschlüsselt ist', 'Weil beim Einlösen das Geheimnis vorgelegt werden muss, dessen Hash vorher mitgeschickt wurde (PKCE)', 'Weil der Code nur eine Sekunde gilt'], c: 1, e: 'PKCE bindet den Code an den, der die Anmeldung gestartet hat.' }
  ],
  sources: ['sgbv-291', 'sgbv-336', 'gid-blick', 'spec-idp', 'zul-idp', 'rm-q4-26', 'rm-q4-26-pdf', 'spec-zeta', 'eb-spec-idp-fd-2-2-0']
});

TI.module({
  id: 'zugang', stage: 3, order: 3, title: 'Konnektor, TI-Gateway und Basis-Consumer', minutes: 15, icon: 'plug',
  short: 'Drei Wege in die heutige TI: vor Ort, im Rechenzentrum, für Kostenträger. Und wohin es mit TI-G 3.0 und ZETA geht.',
  map: ['praxis', 'kon', 'tig', 'bc', 'kk', 'kim'], scen: 'kim',
  goals: [
    'Du erklärst, was ein Konnektor leistet und welche Fachmodule er heute noch enthält.',
    'Du unterscheidest Konnektor, TI-Gateway und Basis-Consumer nach Standort, Nutzern und Anbindung.',
    'Du weißt, welche Zulassungen für Hersteller und Anbieter dieser Zugänge nötig sind.'
  ],
  pre: ['karten', 'krypto'],
  key: [
    'Konnektor und TI-Gateway verbinden per VPN. Der Basis-Consumer ist über einen sicheren zentralen Zugangspunkt angebunden. Neue Dienste der TI 2.0 erreicht man über ZETA.',
    'Der Konnektor enthält nur noch die Fachmodule VSDM, AMTS und NFDM, kein ePA- und kein KIM-Fachmodul.',
    'Der Basis-Consumer ist für berechtigte Organisationen wie Kostenträger. Gedacht ist er für KIM und den Verzeichnisdienst, ohne Fachmodule. Beim E-Rezept für DiGA dient er der Kasse aber als Netzzugang zu IDP-Dienst und E-Rezept-Fachdienst.',
    'Ein TI-Gateway-Anbieter braucht eine Anbieterzulassung, die zugelassene Produkte voraussetzt.'
  ],
  html: `
<p class="memo">Wer in die heutige TI will, braucht einen zugelassenen Zugang. Wo er steht und wer ihn betreibt, unterscheidet die drei Varianten. Ein reines VPN-Modell ist das aber nicht mehr überall.</p>
<div class="cards">
<div class="card"><h4>Konnektor (vor Ort)</h4><p>Gerät in der Einrichtung. Baut das VPN zur TI auf, spricht die Kartenterminals an und stellt Basisdienste für das Primärsystem bereit ${S('spec-kon')}.</p></div>
<div class="card"><h4>TI-Gateway (Rechenzentrum)</h4><p>Ein Anbieter betreibt Highspeed-Konnektoren (HSK) im Rechenzentrum. Die Einrichtung verbindet sich über ein Zugangsmodul per VPN dorthin.</p></div>
<div class="card"><h4>Basis-Consumer (Kostenträger)</h4><p>Produkttyp für berechtigte Organisationen, etwa Krankenkassen. Gedacht für KIM und den Verzeichnisdienst, ohne Fachmodule. Seine Spezifikation schließt Fachanwendungen für diese Nutzergruppe aus ${S('spec-bc')}. Für das E-Rezept zu DiGA nutzt die Kasse ihn laut gemF_eRp_DiGA aber als Netzzugang zu IDP-Dienst und E-Rezept-Fachdienst ${S('eb-f-erp-diga-1-0-0')}. Zum Begriff siehe ${ML('ueberblick', 'Die TI als Landkarte')}.</p></div>
</div>
<h2>Was ein Konnektor tut</h2>
<ul>
<li><b>Netz:</b> VPN zur TI und optional zum Sicheren Internet Service, Firewall, DNS, Zeitsynchronisation.</li>
<li><b>Karten:</b> Ansteuerung der Kartenterminals, PIN-Eingabe, Kartensitzungen.</li>
<li><b>Basisdienste:</b> Signatur, Verschlüsselung und Zertifikatsprüfung für das Primärsystem.</li>
<li><b>Fachmodule:</b> nur noch VSDM (Versichertenstammdatenmanagement), AMTS (Arzneimitteltherapiesicherheit) und NFDM (Notfalldatenmanagement). Ein ePA- oder KIM-Fachmodul gibt es nicht ${S('spec-kon')}. Das KIM-Clientmodul ist ein eigenes Produkt mit eigenem Steckbrief ${S('steckbriefe')}.</li>
</ul>
<p>Konnektoren werden nach Common Criteria gegen Schutzprofile des BSI zertifiziert ${S('spec-kon', 'bsi-pp-ehealth')}. Ihre Identitäten liegen auf der gSMC-K ${S('spec-kon')}.</p>
<h2>Der Basis-Consumer</h2>
<p>Der Basis-Consumer richtet sich an Organisationen mit einer SMC-B für Kostenträger oder sonstige Organisationen. Er enthält ein integriertes KIM-Clientmodul, einen Proxy für den Verzeichnisdienst und kryptografische Grunddienste. Die Schlüssel liegen in einem HSM oder auf einer Karte. Fachmodule wie der Konnektor hat er nicht. Im Systemüberblick seiner Spezifikation steht: „Der Zugriff auf Fachanwendungen der TI ist dieser Nutzergruppe nicht gestattet.“ Dieser Satz ist keine AFO ${S('spec-bc')}. Für das E-Rezept zu DiGA legt das Feature-Dokument gemF_eRp_DiGA fest: Das Clientsystem der Kasse verbindet sich über den Basis-Consumer mit dem zentralen Netz der TI. Er dient dort der Anbindung an IDP-Dienst und E-Rezept-Fachdienst, die Anmeldung am IDP-Dienst signiert er mit der SM-B KTR ${S('eb-f-erp-diga-1-0-0')}. Mehr dazu im Modul ${ML('diga', 'DiGA in der TI')}. Angebunden wird er über einen sicheren zentralen Zugangspunkt, nicht über das VPN eines Konnektors ${S('spec-bc')}.</p>
<p>Alle Teile des Basis-Consumers mit ihren AFOs, vom Netzanschluss über die Basisdienste bis zum KIM-Clientmodul, zeigt seine Innenansicht auf der <a href="#karte:bc">Landkarte</a>. Zum Zuhören gibt es eine <a href="#sprecher:bc">Hörreihe</a> mit kurzen Erklärungen.</p>
${MAP3D('kim', ['praxis', 'kon', 'kim', 'vzd', 'bc', 'kk'])}
<h2>Roadmap</h2>
<ul>
<li><b>TI-G 3.0 – Optimierung Cloud-Anbindung:</b> einfachere, skalierbare Anbindung cloudbasierter Clientsysteme, in der Phase Inbetriebnahme, eingeplant für 2027 H1 ${S('rm-q4-26', 'rm-q4-26-ue')}.</li>
<li><b>TI-G 2.0.1 – HSM-B und PoPP</b> sowie der Konnektor mit PoPP-Unterstützung (Konn 1.2.1, PTV6 Teil 2) sind im Rollout ${S('rm-q4-26-ue')}.</li>
<li><b>BaCo 1.3</b> für den Basis-Consumer ist im Rollout ${S('rm-q4-26-ue')}.</li>
<li>Neue Dienste erreicht man über ZETA, also über einen abgesicherten Zugang vor dem jeweiligen Dienst. Mehr dazu im Modul ${ML('zerotrust', 'Zero Trust und ZETA')}.</li>
</ul>
${ZUL([
  ['Konnektor', 'Produktzulassung, gemProdT_Kon_PTV6 (6.0.3-0)', 'Hersteller', 'CC-Zertifikat des BSI, Tests laut Steckbrief'],
  ['Highspeed-Konnektor und TI-Gateway-Zugangsmodul', 'Produktzulassungen (HSK 2.1.1-0, Zugangsmodul 1.4.1-0)', 'Hersteller', 'Laut Steckbrief'],
  ['Betrieb eines TI-Gateways', 'Anbieterzulassung, gemAnbT_TI_Gateway (1.2.6-0)', 'Anbieter', 'Zugelassene Produkte, betriebliche Eignung, Sicherheitsgutachten'],
  ['Basis-Consumer', 'Produktzulassung (PTV 1.10.3-0) und Anbieterzulassung (ATV 1.6.1-0)', 'Hersteller bzw. Anbieter', 'Laut Steckbrief, beim Anbieter u. a. Sicherheitsgutachten und Anbietererklärungen']
])}
${GUT(`<p>Beim TI-Gateway und beim Basis-Consumer liegt viel Verantwortung beim Betreiber: Netztrennung, Mandantentrennung, HSM-Betrieb, Monitoring, Patch-Management. Diese Anforderungen landen typischerweise im <b>Sicherheitsgutachten des Anbieters</b>.</p>`, 'Anbieterseite')}
`,
  narration: `Wer in die heutige TI will, braucht einen zugelassenen Zugang. Es gibt drei typische Varianten.
Die klassische Variante ist der Konnektor in der Praxis. Er baut ein VPN zur TI auf, steuert die Kartenterminals und bietet dem Praxissystem Signatur, Verschlüsselung und Zertifikatsprüfung. Fachmodule enthält er nur noch für die Versichertenstammdaten, die Arzneimitteltherapiesicherheit und die Notfalldaten. Ein ePA- oder KIM-Modul gibt es im Konnektor nicht.
Beim TI-Gateway steht der Konnektor als Highspeed-Konnektor im Rechenzentrum eines Anbieters. Die Praxis verbindet sich über ein Zugangsmodul per VPN dorthin. Der Anbieter braucht dafür eine Anbieterzulassung, und die eingesetzten Produkte müssen selbst zugelassen sein.
Für Krankenkassen und andere berechtigte Organisationen gibt es den Basis-Consumer. Er läuft im Rechenzentrum, ist über einen sicheren zentralen Zugangspunkt angebunden und erlaubt zum Beispiel KIM und den Verzeichnisdienst. Seine Spezifikation schließt Fachanwendungen aus. Beim E-Rezept für DiGA nutzt die Kasse ihn trotzdem als Netzzugang. Das Modul DiGA erklärt, warum.
Laut Roadmap kommt 2027 das TI-Gateway 3.0 für cloudbasierte Systeme. Und die neuen Dienste der TI 2.0 erreicht man über den Zero-Trust-Zugang ZETA.`,
  quiz: [
    { q: 'Wofür nutzt eine Krankenkasse typischerweise den Basis-Consumer?', a: ['Für den Zugriff auf ePA-Dokumente', 'Für KIM und den Verzeichnisdienst aus dem Rechenzentrum', 'Für die Kartenausgabe'], c: 1, e: 'Gedacht ist er für KIM und den Verzeichnisdienst. Seine Spezifikation schließt Fachanwendungen für diese Nutzergruppe aus, nur beim E-Rezept für DiGA dient er laut gemF_eRp_DiGA als Netzzugang.' },
    { q: 'Welche Fachmodule enthält ein heutiger Konnektor?', a: ['ePA und KIM', 'VSDM, AMTS und NFDM', 'Keine'], c: 1, e: 'Ein ePA- oder KIM-Fachmodul gibt es nicht.' },
    { q: 'Stimmt die Aussage „Heute läuft jeder TI-Zugang über ein VPN“?', a: ['Ja', 'Nein: Der Basis-Consumer hängt an einem sicheren zentralen Zugangspunkt, neue Dienste laufen über ZETA', 'Nur bei Apotheken'], c: 1, e: 'Konnektor und TI-Gateway nutzen VPN, andere Wege nicht.' },
    { q: 'Was braucht ein TI-Gateway-Anbieter?', a: ['Nichts, das Gateway ist zertifiziert', 'Eine Anbieterzulassung, die zugelassene Produkte voraussetzt', 'Nur eine Herstellererklärung'], c: 1, e: 'Highspeed-Konnektor und Zugangsmodul brauchen eigene Produktzulassungen.' }
  ],
  sources: ['spec-kon', 'spec-bc', 'eb-f-erp-diga-1-0-0', 'rm-q4-26', 'rm-q4-26-pdf', 'rm-q4-26-ue', 'steckbriefe', 'bsi-pp-ehealth']
});
