/* Ablauf-Simulatoren: was in einer App passiert und welche Nachrichten zwischen den Anwendungen laufen, mit den passenden AFOs.
   Gelesen von js/flows.js. Aufbau eines Ablaufs:
   TI.flow({ id, group, order, title, short, intro, note, module, modules, nodes,
     appLabel: Kopf der Gruppe „in der App“, appOne: Name der zusammengefassten Spalte im Modus „Nur zwischen Anwendungen“,
     lanes: [{ id, n, sub, grp: 'app' (in der App bzw. im Primärsystem) | 'sys' (andere Anwendungen und Dienste), box, inn }],
     steps: [{ f, t, m, d, app: [], inn, msg, draft, pk, ans, afo: [], gut, src: [], variant, open, via, link: { h, t } }],
     faults: [{ id, n, at, sev: 'red' | 'orange', d, steps: [ … wie oben … ] }],
     sources: [] })
   f === t: Schritt innerhalb einer Spalte. box: gemeinsamer Rahmen mehrerer Spalten. inn: Überschrift der Teilschritte dieser Spalte
   (beim Schritt: abweichende Überschrift für app; sonst gilt die Spalte des Schritts, bei einer Nachricht die beteiligte App-Spalte, zwischen zwei Diensten der Empfänger).
   msg: gekürzte Beispielnachricht, alle Werte erfunden. draft: Nachricht oder Endpunkt aus dem Entwurf gemILF_ZETA_API 2.0.0-draft-1.
   pk: Beschriftung des Datenpakets in der Animation. ans: Antwort auf einen vorherigen Schritt.
   variant: Der Schritt zeigt nur eine von mehreren Varianten (Text der Marke). open: offener Punkt, wird als eigener Kasten gezeigt.
   via: Spalte, durch die die Nachricht läuft (zum Beispiel der Basis-Consumer als Netzzugang). link: weiterführender Link unter dem Prüfblick.
   at: Schritt, nach dem der Fehlerzweig abbiegt. Belegt in research/_flows_facts.md, research/gegenpruefung.json und den Bausteinen in research/*.json (Stand 16.12.2026). */

TI.flow({
  id: 'zeta', group: 'TI 2.0', order: 1,
  title: 'Zero Trust: Token-Austausch bis VSDM 2.0',
  short: 'Wie ein Primärsystem über den ZETA-Client ein Token bekommt und damit die Versichertenstammdaten abruft.',
  intro: 'Eine Patientin ist in der Praxis, ihr PoPP-Token liegt schon vor. Jetzt soll das Primärsystem ihre Versichertenstammdaten (VSD) beim Fachdienst VSDM 2.0 abrufen. Jeder Dienst der TI 2.0 steht hinter einem eigenen ZETA Guard, und der Guard lässt nur Anfragen durch, die er einzeln geprüft hat.',
  note: 'Endpunkte und Beispielnachrichten stammen zum Teil aus dem Entwurf gemILF_ZETA_API 2.0.0-draft-1 vom 27.10.2026. Sie sind mit „Entwurf“ markiert und können sich noch ändern. Verbindlich ist gemSpec_ZETA V1.3.2.',
  module: 'zerotrust', modules: ['zerotrust', 'vsdm2', 'popp'], nodes: ['praxis', 'zeta', 'vsdm'],
  appLabel: 'Im Primärsystem', appOne: 'Primärsystem',
  lanes: [
    { id: 'pvs', n: 'Fachlogik', sub: 'z. B. Praxissoftware', grp: 'app' },
    { id: 'zc', n: 'ZETA-Client', sub: 'holt die Tokens', grp: 'app' },
    { id: 'smcb', n: 'SM(C)-B', sub: 'über Konnektor oder TI-Gateway', grp: 'sys', inn: 'An der SM(C)-B' },
    { id: 'pep', n: 'PEP', sub: 'HTTP-Proxy', grp: 'sys', box: 'ZETA Guard', inn: 'Im PEP' },
    { id: 'as', n: 'Authorization Server', sub: 'PDP', grp: 'sys', box: 'ZETA Guard', inn: 'Im Authorization Server' },
    { id: 'pe', n: 'Policy Engine', sub: 'PDP (OPA)', grp: 'sys', box: 'ZETA Guard', inn: 'In der Policy Engine' },
    { id: 'rs', n: 'VSDM 2.0', sub: 'Fachdienst der Kasse', grp: 'sys', inn: 'Im Fachdienst' }
  ],
  steps: [
    { f: 'pvs', t: 'zc', m: 'Stammdaten anfordern', pk: 'Auftrag',
      d: 'Die Fachlogik des Primärsystems möchte die Stammdaten der Patientin abrufen. Sie übergibt die Anfrage an den ZETA-Client, denn die gesamte Kommunikation mit dem Fachdienst muss über ihn laufen.',
      app: ['Das Primärsystem setzt die Funktionen eines ZETA-Clients selbst um (A_26724).', 'Das PoPP-Token der Patientin liegt bereits vor; wie es entsteht, zeigt der Ablauf „PoPP-Token mit der eGK“.'],
      afo: ['A_27357', 'A_26724'], src: ['eb-spec-vsdm-2-1-5-0'],
      gut: 'Prüfe, ob wirklich jeder Aufruf des Fachdienstes über den ZETA-Client läuft und kein Weg daran vorbeiführt.' },
    { f: 'zc', t: 'pep', m: 'Geschützte Ressource erkunden', pk: 'Discovery', draft: true,
      d: 'Der ZETA-Client fragt beim PEP (Policy Enforcement Point), wie die Ressource geschützt ist. Die Antwort ist ein Metadaten-Dokument nach RFC 9728. Darin steht unter anderem, welcher Authorization Server zuständig ist.',
      msg: `GET /.well-known/oauth-protected-resource

HTTP/1.1 200 OK
ETag: "a1b2"
{ "resource": "https://vsdm.beispiel.test",
  "authorization_servers": ["https://zeta.beispiel.test"] }`,
      afo: ['A_27266', 'A_27798', 'A_28420-01'], src: ['spec-zeta', 'fl-zeta-api'] },
    { f: 'zc', t: 'as', m: 'Authorization Server erkunden', pk: 'Discovery', draft: true,
      d: 'Danach lädt der Client das Metadaten-Dokument des Authorization Servers mit dessen Endpunkten (RFC 8414). Beide Dokumente lädt er mindestens alle 24 Stunden neu. Mit dem Header If-None-Match fragt er nur nach, ob sich etwas geändert hat.',
      msg: `GET /.well-known/oauth-authorization-server
If-None-Match: "c3d4"

HTTP/1.1 304 Not Modified`,
      afo: ['A_28426', 'A_28421-01'], src: ['spec-zeta', 'fl-zeta-api'] },
    { f: 'zc', t: 'zc', m: 'Schlüssel erzeugen',
      d: 'Ist der Client noch nicht registriert, erzeugt er zuerst lokal seine Schlüsselpaare: Client.Sig für die eigene Signatur und DPoP.Sig für DPoP-Nachweise. DPoP (RFC 9449) heißt: Jede Anfrage trägt einen frischen Nachweis, dass der Absender den privaten Schlüssel besitzt. Ein gestohlenes Token allein nützt dann nichts.',
      app: ['Schlüsselpaar Client.Sig erzeugen', 'Schlüsselpaar DPoP.Sig erzeugen', 'Nur in der Variante mit TPM-Attestierung: Das Gerät bereitet die Attestierung vor.'],
      afo: ['A_25432-01', 'A_25767', 'A_25782'], src: ['spec-zeta'],
      gut: 'Der Client muss Access Token, Refresh Token und DPoP-Schlüssel sicher aufbewahren (A_25782). Frag nach, wo die privaten Schlüssel liegen und wie sie geschützt sind.' },
    { f: 'zc', t: 'as', m: 'Client registrieren', pk: 'Registrierung', draft: true,
      variant: 'Variante mit TPM-Attestierung',
      d: 'Der Client registriert sich am Authorization Server (Dynamic Client Registration) und schickt seinen öffentlichen Schlüssel PuK.Client.Sig mit. Gezeigt ist hier die Variante mit einer Attestierung über das TPM: Dann kommen PuK.AK.Sig, PuK.EK.Sig und C.EK.Sig dazu, und laut Entwurf antwortet der Server zuerst mit einer Aufgabe.',
      open: 'Ob Primärsysteme in Stufe 1 schon per TPM attestieren müssen, ist noch offen. Belegt ist für Stufe 1 eine vereinfachte Prüfung: Der Guard bindet das Access Token an die IP-Adresse des Clients (A_28827) und prüft bei jeder Anfrage auf unmögliche Ortswechsel (A_28803).',
      msg: `POST /register
{ "attestation_type": "tpm",
  "jwks": { "keys": [ { "kty": "EC", "kid": "client-sig-1", … } ] } }

HTTP/1.1 202 Accepted
{ "challenge_type": "tpm_activation", … }`,
      afo: ['A_25644-01', 'A_25650', 'A_25434', 'A_25768'], src: ['spec-zeta', 'fl-zeta-api'],
      gut: 'Hier entscheidet sich, ob nur echte Clients Token bekommen. Prüfe, welche Attestierung das Produkt nutzt: das TPM bei stationären Geräten, Key and ID Attestation bei Android (A_25434) oder die Variante für Apple (A_25768).' },
    { f: 'zc', t: 'as', m: 'TPM-Aufgabe lösen', pk: 'Antwort', draft: true, variant: 'Variante mit TPM-Attestierung',
      d: 'Der Client löst die Aufgabe mit seinem TPM (Trusted Platform Module, ein Sicherheitschip im Rechner) und schickt das entschlüsselte Geheimnis zurück. Der Server bestätigt die Registrierung und vergibt eine client_id.',
      msg: `POST /register/verify
{ "tpm_decrypted_secret": "…" }

HTTP/1.1 201 Created
{ "client_id": "c-4711" }`,
      afo: ['A_25432-01'], src: ['spec-zeta', 'fl-zeta-api'] },
    { f: 'zc', t: 'as', m: 'Nonce holen', pk: 'Nonce', draft: true,
      d: 'Für die Anmeldung holt der Client eine Nonce, eine Zufallszahl für genau einen Versuch. Laut Entwurf gilt sie 300 Sekunden. So kann niemand eine alte Anmeldung noch einmal abspielen.',
      msg: `GET /nonce

HTTP/1.1 200 OK
"n-8f3a…"`,
      afo: ['A_28144'], src: ['spec-zeta', 'fl-zeta-api'] },
    { f: 'zc', t: 'smcb', m: 'Subject Token signieren lassen', pk: 'Subject Token',
      d: 'Der Client baut ein Subject Token, ein JSON Web Token (JWT). Es enthält die Nonce und bindet die öffentlichen Schlüssel PuK.Client.Sig und PuK.DPoP.Sig. Signiert wird es mit der SM(C)-B der Einrichtung, und zwar über den Konnektor oder das TI-Gateway. Beim TI-Gateway kann die Identität der Einrichtung auch als HSM-B in einem Hardware-Sicherheitsmodul liegen. So weist sich die Einrichtung aus.',
      msg: `Subject Token (JWT, vereinfacht)
  Inhalt:   Nonce "n-8f3a…"
            PuK.Client.Sig, PuK.DPoP.Sig
  Signatur: SM(C)-B der Einrichtung (über Konnektor oder TI-Gateway)`,
      afo: ['A_26984', 'A_25645-01', 'A_26985'], src: ['spec-zeta', 'fl-zeta-api', 'eb-spec-vsdm-2-1-5-0'],
      gut: 'Wie oft die SM(C)-B gebraucht wird, regelt für VSDM 2.0 die A_26985 („Authentifizierung mit SM(C)-B einmal am Tag“). Dazwischen erneuert der Client seine Tokens mit dem Refresh Token.' },
    { f: 'zc', t: 'as', m: 'Token Exchange', pk: 'Subject Token', draft: true,
      d: 'Der Client tauscht das Subject Token am Token-Endpunkt gegen ein Access Token (OAuth 2.0 Token Exchange, RFC 8693). Er legt eine Client Assertion bei, signiert mit PrK.Client.Sig, und im Header DPoP einen DPoP-Nachweis.',
      msg: `POST /token
DPoP: eyJ…  (DPoP-Nachweis)

grant_type=urn:ietf:params:oauth:grant-type:token-exchange
&subject_token=eyJ…
&subject_token_type=urn:ietf:params:oauth:token-type:jwt
&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer
&client_assertion=eyJ…`,
      afo: ['A_25338-01', 'A_25760'], src: ['spec-zeta', 'fl-zeta-api'] },
    { f: 'as', t: 'pe', m: 'Policy Engine entscheidet', pk: 'Anfrage', inn: 'Im ZETA Guard',
      d: 'Der Authorization Server prüft die Anfrage und übernimmt die Daten der Einrichtung aus der SM(C)-B. Dann fragt er die Policy Engine (OPA). Sie entscheidet mit Sitzungs-, Client- und Anmeldedaten, ob ein Token ausgestellt wird.',
      msg: `Anfrage:  Sitzung, Client, Anmeldung (vereinfacht)
Antwort:  erlaubt, Scope vsdservice.read`,
      app: ['Nutzer-Daten aus der SM(C)-B übernehmen (A_26972-02)', 'Entscheidung der Policy Engine einholen (A_27401)', 'VSDM 2.0: nur Berufsgruppen, deren ProfessionOID auf der Positivliste steht (A_26743)'],
      afo: ['A_26972-02', 'A_27401', 'A_25739-02', 'A_26743'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0', 'fl-zeta-api'],
      gut: 'Für VSDM 2.0 stellt der Authorization Server nur Berufsgruppen der Positivliste ein Token aus. Teste auch eine Berufsgruppe, die nicht auf der Liste steht.' },
    { f: 'as', t: 'zc', m: 'Tokens ausgeben', pk: 'Access Token', ans: true, draft: true,
      d: 'Der Client bekommt ein Access Token und ein Refresh Token. Das Access Token ist an seinen DPoP-Schlüssel und an seine Registrierung gebunden; in Stufe 1 steht auch seine IP-Adresse darin. Es gilt nur kurz, für VSDM 2.0 standardmäßig 5 Minuten.',
      msg: `HTTP/1.1 200 OK
{ "access_token": "eyJ…",
  "token_type": "DPoP",
  "expires_in": 300,
  "refresh_token": "r-…" }`,
      afo: ['A_26944', 'A_25663', 'A_28827', 'A_28527', 'A_26746', 'A_26281-01'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0', 'fl-zeta-api'],
      gut: 'Laut Entwurf der ZETA-API gilt das Refresh Token einen Tag (86.400 Sekunden) und lässt sich nur einmal einlösen. Bei jeder Nutzung gibt es ein neues (Rotation, A_25662).' },
    { f: 'zc', t: 'pep', m: 'Stammdaten abrufen', pk: 'Anfrage mit Tokens',
      d: 'Jetzt ruft der Client den Fachdienst auf, aber nur über den PEP. Er schickt das Access Token, einen neuen DPoP-Nachweis für genau diese Anfrage, das PoPP-Token und den zuletzt erhaltenen Änderungsindikator (ETag).',
      msg: `GET /vsdservice/…
Authorization: DPoP eyJ…  (Access Token)
DPoP: eyJ…  (neuer Nachweis)
PoPP: eyJ…  (PoPP-Token)
If-None-Match: "17"`,
      app: ['Beim ersten Abruf steht in If-None-Match ein Nullwert (A_26712-01).', 'Die Nachricht läuft zusätzlich durch einen verschlüsselten ZETA/ASL-Kanal bis zum Guard (A_26681-01).'],
      afo: ['A_26710-02', 'A_26711-01', 'A_26712-01', 'A_25781', 'A_26681-01'], src: ['eb-spec-vsdm-2-1-5-0', 'spec-zeta', 'fl-zeta-api'],
      gut: 'Fehlt der Header If-None-Match, lehnt der Fachdienst mit Status 428 ab (A_26755-03). Das gehört in jeden Test des Clientsystems.' },
    { f: 'pep', t: 'pep', m: 'PEP prüft die Anfrage',
      d: 'Der PEP prüft jede einzelne Anfrage: das Access Token, den DPoP-Nachweis und das PoPP-Token. Außerdem vergleicht er die IP-Adresse im Token mit der tatsächlichen. Nur wenn alles stimmt, geht die Anfrage weiter.',
      app: ['Access Token als JWT prüfen (A_27802-02)', 'DPoP-Nachweis passt zum Schlüssel, an den das Token gebunden ist (A_28963)', 'PoPP-Token: Signatur über die Schlüssel (JWKS) des PoPP-Dienstes, ausgestellt im laufenden Quartal (A_26477, A_26493-01, A_27329, A_27330)', 'IP-Adresse wie im Token, sonst Sperre wegen Impossible Travel (A_28803)'],
      afo: ['A_27802-02', 'A_28963', 'A_26477', 'A_26493-01', 'A_27329', 'A_27330', 'A_28803'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0'],
      gut: 'Hier liegt der Kern von Zero Trust: Geprüft wird jede Anfrage, nicht nur die erste Anmeldung. Weicht die IP-Adresse ab, sperrt der Guard Access Token und Refresh Token.' },
    { f: 'pep', t: 'rs', m: 'An den Fachdienst weiterleiten', pk: 'geprüfte Anfrage',
      d: 'Der PEP leitet die geprüfte Anfrage an den Resource Server weiter und gibt ihm geprüfte Angaben in zusätzlichen HTTP-Headern mit. Der Fachdienst ordnet die Stammdaten über die KVNR (Krankenversichertennummer) aus dem PoPP-Token zu. Laut gemSpec_VSDM_2 gibt der Guard den Inhalt des PoPP-Tokens im Header ZETA-PoPP-Token-Content weiter (A_26759).',
      afo: ['A_25669-01', 'A_26759', 'A_26763'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0'],
      gut: 'Der Fachdienst gibt nur das Bundle zur KVNR aus dem Token zurück, keine Sammlungen mit Daten anderer Versicherter (A_26763).' },
    { f: 'rs', t: 'zc', m: 'Antwort: 200 oder 304', pk: 'VSD oder 304', ans: true,
      d: 'Haben sich die Stammdaten geändert, kommt das Bundle mit Status 200 zurück, sonst nur Status 304 ohne Daten. Jede fehlerfreie Antwort enthält den neuen Änderungsindikator als ETag und die Prüfziffer im Header vsdm-pz. Die Antwort läuft über den PEP zurück.',
      msg: `HTTP/1.1 304 Not Modified
ETag: "17"
vsdm-pz: …  (Prüfziffer)`,
      afo: ['A_26761', 'A_26757-01', 'A_26764-01'], src: ['eb-spec-vsdm-2-1-5-0'] },
    { f: 'zc', t: 'pvs', m: 'Speichern und abrechnen', pk: 'VSD', ans: true,
      d: 'Das Primärsystem speichert die Stammdaten, den Änderungsindikator und die Prüfziffer. Die Prüfziffer verwendet es für die Abrechnungsunterlagen.',
      app: ['Stammdaten speichern (A_26701)', 'Prüfziffer speichern und für die Abrechnung verwenden (A_26702, A_26900-01)', 'Versorgungskontextnachweis, also das PoPP-Token, speichern (A_26700-01)'],
      afo: ['A_26701', 'A_26702', 'A_26900-01', 'A_26700-01'], src: ['eb-spec-vsdm-2-1-5-0'] }
  ],
  faults: [
    { id: 'dpop', n: 'Der DPoP-Nachweis passt nicht zum Token', at: 12, sev: 'red',
      d: 'Angenommen, jemand hat das Access Token abgefangen und schickt es mit einem DPoP-Nachweis, den er mit seinem eigenen Schlüssel signiert hat. Im Bild steht er an der Stelle des ZETA-Clients.',
      steps: [
        { f: 'pep', t: 'pep', m: 'DPoP-Prüfung schlägt fehl',
          d: 'Das Access Token ist an den DPoP-Schlüssel des echten Clients gebunden, der Nachweis ist aber mit einem anderen Schlüssel signiert. Der PEP erkennt das bei der DPoP-Prüfung.',
          afo: ['A_28963', 'A_25663'], src: ['spec-zeta'] },
        { f: 'pep', t: 'zc', m: 'Abgelehnt', pk: 'Fehler', ans: true,
          d: 'Der PEP lehnt die Anfrage mit einem HTTP-Fehler ab, zum Beispiel 401. Die Anfrage erreicht den Fachdienst nie.',
          msg: `HTTP/1.1 401 Unauthorized`,
          afo: ['A_26661'], src: ['spec-zeta'] },
        { f: 'zc', t: 'pvs', m: 'Fehler auswerten', pk: 'Fehler', ans: true,
          d: 'Der Client wertet den Statuscode aus und meldet den Fehler an die Fachlogik. Ohne den privaten DPoP-Schlüssel nützt das abgefangene Token nichts.',
          afo: ['A_27007', 'A_27014-03'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0'] }
      ] },
    { id: 'abgelaufen', n: 'Das Access Token ist abgelaufen', at: 12, sev: 'orange',
      d: 'Das Access Token gilt nur 5 Minuten. Fragt die Praxis später noch einmal an, ist es abgelaufen.',
      steps: [
        { f: 'pep', t: 'zc', m: 'Token abgelaufen', pk: 'Fehler', ans: true,
          d: 'Der PEP stellt bei der Prüfung fest, dass das Access Token abgelaufen ist, und weist die Anfrage mit einem Fehler ab.',
          afo: ['A_27802-02', 'A_26661'], src: ['spec-zeta'] },
        { f: 'zc', t: 'as', m: 'Refresh Token einlösen', pk: 'Refresh Token', draft: true,
          d: 'Der Client erneuert das Access Token mit dem Refresh Token. Eine neue Anmeldung mit der SM(C)-B ist dafür nicht nötig.',
          msg: `POST /token
DPoP: eyJ…

grant_type=refresh_token
&refresh_token=r-…`,
          afo: ['A_25782', 'A_25660'], src: ['spec-zeta', 'fl-zeta-api'] },
        { f: 'as', t: 'zc', m: 'Neue Tokens, das alte Refresh Token ist verbraucht', pk: 'Access Token', ans: true, draft: true,
          d: 'Der Client bekommt ein neues Access Token und ein neues Refresh Token (Rotation). Das alte Refresh Token gilt danach nicht mehr. Dann stellt er seine Anfrage noch einmal.',
          msg: `HTTP/1.1 200 OK
{ "access_token": "eyJ…", "token_type": "DPoP",
  "expires_in": 300, "refresh_token": "r-neu…" }`,
          afo: ['A_25662', 'A_28527'], src: ['spec-zeta', 'fl-zeta-api'] }
      ] },
    { id: 'offline', n: 'Der Fachdienst ist nicht erreichbar', at: 12, sev: 'orange',
      d: 'Der Client schickt seine Anfrage, aber vom Fachdienst kommt keine Antwort.',
      steps: [
        { f: 'zc', t: 'zc', m: 'Mit Pausen wiederholen',
          d: 'Der Client wiederholt die Anfrage mit immer längeren Pausen (Exponential Backoff), statt den Dienst mit Anfragen zu überfluten.',
          afo: ['A_25339'], src: ['spec-zeta'] },
        { f: 'zc', t: 'pvs', m: 'Ersatzverfahren', pk: 'Hinweis', ans: true,
          d: 'Bleibt der Fachdienst unerreichbar, liest das Primärsystem die Stammdaten aus dem ungeschützten Bereich der eGK. So bleibt die Abrechnung über ein Ersatzverfahren möglich.',
          afo: ['A_28038', 'A_27014-03'], src: ['eb-spec-vsdm-2-1-5-0'] }
      ] },
    { id: 'ip', n: 'Die IP-Adresse passt nicht zum Token', at: 12, sev: 'red',
      d: 'In Stufe 1 steht im Access Token die IP-Adresse, von der aus der Client es geholt hat. Angenommen, jemand nutzt das Token von einem anderen Ort aus, oder die Praxis bekommt zwischendurch eine neue Adresse.',
      steps: [
        { f: 'pep', t: 'pep', m: 'Unmöglicher Ortswechsel erkannt',
          d: 'Der PEP vergleicht die IP-Adresse im Token mit der Adresse, von der die Anfrage tatsächlich kommt. Weichen sie ab, wertet er das als unmöglichen Ortswechsel (Impossible Travel) und sperrt Access Token und Refresh Token.',
          afo: ['A_28827', 'A_28803'], src: ['spec-zeta'] },
        { f: 'pep', t: 'zc', m: 'Abgelehnt', pk: 'Fehler', ans: true,
          d: 'Der PEP lehnt die Anfrage mit einem HTTP-Fehler ab. Der Fachdienst bekommt sie nie zu sehen.',
          afo: ['A_26661'], src: ['spec-zeta'] },
        { f: 'zc', t: 'pvs', m: 'Neu anmelden', pk: 'Fehler', ans: true,
          d: 'Weil auch das Refresh Token gesperrt ist, hilft kein einfaches Erneuern. Der Client wertet den Fehler aus und meldet sich neu an, also wieder mit der SM(C)-B wie in den Schritten 7 bis 11.',
          afo: ['A_27007', 'A_27014-03'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0'],
          gut: 'Prüfe, was das Clientsystem macht, wenn sich die IP-Adresse der Einrichtung ändert, zum Beispiel nach einer Zwangstrennung des Internetanschlusses.' }
      ] },
    { id: 'popp-falsch', n: 'Das PoPP-Token ist falsch signiert oder zu alt', at: 12, sev: 'red',
      d: 'Angenommen, das PoPP-Token wurde verändert, ist nicht mit einem Schlüssel des PoPP-Dienstes signiert oder stammt aus einem früheren Quartal.',
      steps: [
        { f: 'pep', t: 'pep', m: 'PoPP-Prüfung schlägt fehl',
          d: 'Der PEP prüft das PoPP-Token mit den Schlüsseln (JWKS) des PoPP-Dienstes. Die Signatur passt nicht zum Schlüssel, auf den kid zeigt, oder die Angaben iss, iat oder actorId stimmen nicht. Für VSDM 2.0 muss das Token außerdem im laufenden Quartal ausgestellt sein.',
          afo: ['A_26477', 'A_26493-01', 'A_26450', 'A_26452', 'A_27330'], src: ['spec-zeta', 'spec-popp', 'eb-spec-vsdm-2-1-5-0'] },
        { f: 'pep', t: 'zc', m: 'Abgelehnt', pk: 'Fehler', ans: true,
          d: 'Der PEP lehnt die Anfrage mit einem HTTP-Fehler ab. Access Token und DPoP-Nachweis allein reichen nicht, wenn der Nachweis über die Patientin fehlt.',
          afo: ['A_26661'], src: ['spec-zeta'] },
        { f: 'zc', t: 'pvs', m: 'Neuer Nachweis nötig', pk: 'Fehler', ans: true,
          d: 'Der Client meldet den Fehler an die Fachlogik. Für ein neues PoPP-Token braucht die Praxis wieder die eGK der Patientin, wie im Ablauf „PoPP-Token mit der eGK“.',
          afo: ['A_27007', 'A_27014-03'], src: ['spec-zeta', 'eb-spec-vsdm-2-1-5-0'] }
      ] }
  ],
  sources: ['spec-zeta', 'eb-vz-afo-zeta-guard-1-3-0-0', 'fl-zeta-api', 'eb-spec-vsdm-2-1-5-0', 'eb-sst-cs-vsdm-2-1-2-1-0', 'vsdm-zeta-popp']
});

TI.flow({
  id: 'popp', group: 'TI 2.0', order: 2,
  title: 'PoPP-Token mit der eGK',
  short: 'Wie die Praxis mit der eGK der Patientin einen fälschungssicheren Nachweis bekommt, dass die Behandlung gerade stattfindet.',
  intro: 'Mit dem PoPP-Token (Proof of Patient Presence) weist eine Einrichtung nach, dass eine Patientin gerade bei ihr ist, dass also ein Versorgungskontext besteht. In Stufe 1 geschieht das mit der eGK in der Einrichtung. Die GesundheitsID und die Fernversorgung kommen in Stufe 2 dazu.',
  module: 'popp', modules: ['popp', 'zerotrust', 'vsdm2'], nodes: ['praxis', 'egk', 'popp', 'zeta'],
  appLabel: 'Im Primärsystem', appOne: 'Primärsystem',
  lanes: [
    { id: 'pvs', n: 'Fachlogik', sub: 'z. B. Praxissoftware', grp: 'app' },
    { id: 'pc', n: 'PoPP-Client', sub: 'holt das Token', grp: 'app' },
    { id: 'egk', n: 'eGK', sub: 'im Kartenleser', grp: 'sys', inn: 'An der eGK' },
    { id: 'guard', n: 'ZETA Guard', sub: 'vor dem Dienst', grp: 'sys', box: 'PoPP-Dienst', inn: 'Im Guard' },
    { id: 'popp', n: 'PoPP-Service', sub: 'stellt das Token aus', grp: 'sys', box: 'PoPP-Dienst', inn: 'Im PoPP-Service' },
    { id: 'fd', n: 'Prüfer', sub: 'z. B. Guard von VSDM 2.0', grp: 'sys', inn: 'Beim Prüfer' }
  ],
  steps: [
    { f: 'pvs', t: 'pc', m: 'Nachweis anfordern', pk: 'Auftrag',
      d: 'Die Patientin legt ihre eGK vor. Das Primärsystem braucht jetzt einen Nachweis, dass sie wirklich da ist. Den Ablauf übernimmt der PoPP-Client.',
      app: ['Die eGK steckt in einem Standard-Kartenleser oder in einem eHealth-Kartenterminal (eH-KT).', 'Laut Konzept ist keine PIN nötig. Kontaktlos braucht die Karte ihre CAN, die Zugangsnummer auf der Karte.'],
      afo: ['AF_10387', 'AF_10393'], src: ['spec-popp', 'kpt-popp'] },
    { f: 'pc', t: 'guard', m: 'Am Guard anmelden', pk: 'Anmeldung',
      d: 'Auch der PoPP-Service steht hinter einem ZETA Guard. Beim ersten Token-Abruf registriert sich der PoPP-Client dort und meldet die Einrichtung mit ihrer SM(C)-B an. Er bekommt ein Access Token, das per DPoP an seinen Schlüssel gebunden ist.',
      app: ['Wie Registrierung und Anmeldung im Einzelnen laufen, zeigt der Ablauf „Zero Trust: Token-Austausch bis VSDM 2.0“.'],
      afo: ['AF_10402', 'A_26361'], src: ['spec-popp'] },
    { f: 'pc', t: 'popp', m: 'Verbindung öffnen', pk: 'Access Token',
      d: 'Über den Guard öffnet der PoPP-Client eine WebSocket-Verbindung zum PoPP-Service, also einen Kanal, der offen bleibt und in beide Richtungen funktioniert. Über diese Verbindung steuert der Dienst gleich die Karte.',
      msg: `WebSocket-Verbindung zum PoPP-Service (vereinfacht)
Authorization: DPoP eyJ…  (Access Token)
DPoP: eyJ…`,
      afo: ['A_26345', 'A_26361'], src: ['spec-popp'] },
    { f: 'popp', t: 'pc', m: 'Kartenkommandos schicken', pk: 'APDUs', ans: true,
      d: 'Der PoPP-Service schickt Kartenkommandos, sogenannte APDUs. Der PoPP-Client leitet sie an die Karte weiter: direkt an den Standard-Kartenleser oder über den Konnektor an das eH-KT.',
      msg: `Kartenkommandos (APDUs, hexadezimal, vereinfacht)
00 A4 04 0C …
00 B0 …`,
      afo: ['AF_10387', 'AF_10393'], src: ['spec-popp'] },
    { f: 'pc', t: 'egk', m: 'An die eGK weitergeben', pk: 'APDUs',
      d: 'Die Kommandos erreichen die eGK. Die Karte beantwortet jedes Kommando.',
      afo: ['AF_10387'], src: ['spec-popp'] },
    { f: 'pc', t: 'popp', m: 'Antworten der Karte weiterleiten', pk: 'Antwort der eGK (weitergeleitet)', ans: true,
      d: 'Der PoPP-Client schickt die Antworten der Karte zurück an den Dienst. So liest der Dienst die Karte aus, obwohl sie in der Praxis steckt.',
      afo: ['AF_10387', 'AF_10393'], src: ['spec-popp'] },
    { f: 'popp', t: 'popp', m: 'Karte und Zertifikat prüfen',
      d: 'Der Dienst prüft mit dem CV-Zertifikat, dass es eine echte eGK ist. Dann liest er das Zertifikat C.CH.AUT der Karte und prüft es: Aussteller laut TSL (Liste der vertrauenswürdigen Aussteller in der TI), Gültigkeit und Sperrstatus per OCSP.',
      app: ['CV-Zertifikat der eGK prüfen', 'Zertifikat C.CH.AUT lesen', 'Aussteller laut TSL, Gültigkeit und OCSP-Status prüfen (A_27130)'],
      afo: ['A_27130'], src: ['spec-popp'] },
    { f: 'popp', t: 'popp', m: 'Token bauen und signieren',
      d: 'Jetzt baut der Dienst das PoPP-Token, ein JWT. Darin steht, wer wann bei wem war: KVNR und IK der Kasse, Telematik-ID der Einrichtung und ihre Berufsgruppe. Signiert wird mit ES256 und einem Schlüssel im HSM (Hardware-Sicherheitsmodul).',
      msg: `{ "typ": "vnd.telematik.popp+jwt", "alg": "ES256", "kid": "popp-1" }
.
{ "version": "1.0.0",
  "iss": "https://popp.beispiel.test",
  "iat": 1797400000,
  "proofMethod": "…",
  "patientProofTime": 1797399990,
  "patientId": "X123456789",
  "insurerId": "109999999",
  "actorId": "1-2-BEISPIEL",
  "actorProfessionOid": "1.2.276.0.76.4.…" }`,
      afo: ['A_26432', 'A_26431', 'A_26433', 'A_26961', 'A_26962'], src: ['spec-popp'],
      gut: 'Daten der Patientin dürfen nur nach erfolgreicher Prüfung der eGK und nur unverändert ins Token (A_26962). Die Angaben zur Einrichtung müssen von der Einrichtung stammen, die sich angemeldet hat (A_26961).' },
    { f: 'popp', t: 'pc', m: 'Token zurückgeben', pk: 'PoPP-Token', ans: true,
      d: 'Der Dienst schickt das signierte Token über die WebSocket-Verbindung zurück an den PoPP-Client.',
      afo: ['AF_10387'], src: ['spec-popp'] },
    { f: 'pc', t: 'pvs', m: 'Token speichern', pk: 'PoPP-Token', ans: true,
      d: 'Der PoPP-Client gibt das Token an die Fachlogik. Das Primärsystem speichert es als Versorgungskontextnachweis und schickt es bei Anfragen an Dienste wie VSDM 2.0 mit.',
      afo: ['A_26700-01'], src: ['eb-spec-vsdm-2-1-5-0'] },
    { f: 'pvs', t: 'fd', m: 'Token mitsenden', pk: 'PoPP-Token',
      d: 'Bei jeder Anfrage an VSDM 2.0 steht das PoPP-Token im Header PoPP. Prüfen muss es der Guard des Fachdienstes.',
      msg: `GET /vsdservice/…
Authorization: DPoP eyJ…
DPoP: eyJ…
PoPP: eyJ…  (PoPP-Token)`,
      afo: ['A_26711-01', 'A_26477'], src: ['eb-spec-vsdm-2-1-5-0', 'spec-zeta'] },
    { f: 'fd', t: 'popp', m: 'Prüfschlüssel holen', pk: 'JWKS',
      d: 'Der Prüfer holt stündlich das JWK-Set des PoPP-Dienstes ab, die Liste seiner öffentlichen Prüfschlüssel. Er prüft dessen Signatur mit dem Schlüssel aus dem Entity Statement des Dienstes. Daten, die älter als 24 Stunden sind, verwirft er.',
      afo: ['A_26449-01', 'A_26534', 'A_26533', 'A_26493-01'], src: ['spec-popp', 'spec-zeta'] },
    { f: 'fd', t: 'fd', m: 'Token prüfen',
      d: 'Der Prüfer prüft die Signatur mit dem Schlüssel, auf den die Angabe kid zeigt, und die Angaben iss, iat und actorId. Für VSDM 2.0 muss das Token außerdem im laufenden Quartal ausgestellt sein.',
      app: ['Signatur nach RFC 7515 mit dem Schlüssel zu kid (A_26450)', 'Claims iss, iat und actorId (A_26452)', 'VSDM 2.0: ausgestellt im laufenden Quartal, 5 Minuten Kulanz beim Quartalswechsel (A_27330)'],
      afo: ['A_26450', 'A_26452', 'A_27329', 'A_27330'], src: ['spec-popp', 'eb-spec-vsdm-2-1-5-0'],
      gut: 'Ein PoPP-Token gilt nicht für immer: VSDM 2.0 akzeptiert es nur in dem Quartal, in dem es ausgestellt wurde.' }
  ],
  faults: [
    { id: 'gesperrt', n: 'Das Zertifikat der eGK ist gesperrt', at: 6, sev: 'red',
      d: 'Die Karte wurde gesperrt, zum Beispiel nach einer Verlustmeldung.',
      steps: [
        { f: 'popp', t: 'popp', m: 'OCSP meldet: gesperrt',
          d: 'Die Prüfung des Zertifikats C.CH.AUT ergibt, dass es gesperrt ist. Daten der Patientin dürfen nur nach erfolgreicher Prüfung der Karte ins Token, also stellt der Dienst kein PoPP-Token aus.',
          afo: ['A_27130', 'A_26962'], src: ['spec-popp'] },
        { f: 'popp', t: 'pc', m: 'Kein Token', pk: 'Fehler', ans: true,
          d: 'Der PoPP-Client bekommt eine Fehlermeldung statt eines Tokens. Ohne gültigen Nachweis kann die Praxis die Stammdaten nicht über VSDM 2.0 abrufen.',
          afo: ['A_26711-01'], src: ['spec-popp', 'eb-spec-vsdm-2-1-5-0'] }
      ] },
    { id: 'quartal', n: 'Das Token stammt aus dem letzten Quartal', at: 12, sev: 'orange',
      d: 'Die Patientin war im letzten Quartal in der Praxis. Das damals ausgestellte Token liegt noch im Primärsystem.',
      steps: [
        { f: 'fd', t: 'fd', m: 'Token zu alt',
          d: 'Der Prüfer stellt fest, dass das Token nicht im laufenden Quartal ausgestellt wurde. Außer in den 5 Minuten Kulanz beim Quartalswechsel lehnt er es ab.',
          afo: ['A_27330'], src: ['eb-spec-vsdm-2-1-5-0'] },
        { f: 'fd', t: 'pvs', m: 'Abgelehnt: neuer Nachweis nötig', pk: 'Fehler', ans: true,
          d: 'Die Anfrage wird abgelehnt. Für ein neues PoPP-Token braucht die Praxis wieder die eGK der Patientin.',
          afo: ['A_27329'], src: ['eb-spec-vsdm-2-1-5-0'] }
      ] },
    { id: 'fremd', n: 'Das Token gehört zu einer anderen Einrichtung', at: 12, sev: 'red',
      d: 'Jemand versucht, ein PoPP-Token zu nutzen, das für eine andere Einrichtung ausgestellt wurde.',
      steps: [
        { f: 'fd', t: 'fd', m: 'actorId passt nicht',
          d: 'Im Token steht als actorId die Telematik-ID einer anderen Einrichtung. Der Prüfer muss actorId prüfen und lehnt ab.',
          afo: ['A_26452', 'A_26961'], src: ['spec-popp'] },
        { f: 'fd', t: 'pvs', m: 'Abgelehnt', pk: 'Fehler', ans: true,
          d: 'Die Anfrage wird abgewiesen. So lässt sich ein PoPP-Token nicht an andere Einrichtungen weitergeben.',
          afo: ['A_26477'], src: ['spec-zeta'] }
      ] }
  ],
  sources: ['spec-popp', 'eb-prodt-popp-service-1-1-0-0', 'kpt-popp', 'eb-spec-ilf-popp-client-github-der-gematik', 'spec-zeta', 'eb-spec-vsdm-2-1-5-0', 'vsdm-zeta-popp']
});

TI.flow({
  id: 'erp-app', group: 'E-Rezept', order: 1,
  title: 'E-Rezept-App: Anmeldung mit der eGK',
  short: 'Wie sich die E-Rezept-App mit eGK und PIN am IDP-Dienst anmeldet und danach die Rezepte abruft.',
  intro: 'Die Versicherte öffnet die E-Rezept-App und will ihre Rezepte sehen. Dafür braucht die App ein ACCESS_TOKEN vom IDP-Dienst, dem zentralen Identity Provider der TI. In der App arbeiten zwei Teile zusammen: die Oberfläche (Anwendungsfrontend) und das Authenticator-Modul, das die eGK anspricht.',
  note: 'Viele Anforderungen an das Authenticator-Modul stehen in gemSpec_IDP_Frontend, aber nicht im Produkttypsteckbrief der E-Rezept-App. Für sie gibt es dort kein eigenes Prüfverfahren.',
  module: 'erezept', modules: ['erezept', 'gesundheitsid'], nodes: ['vers', 'egk', 'idpd', 'erp'],
  appLabel: 'In der E-Rezept-App', appOne: 'E-Rezept-App',
  lanes: [
    { id: 'af', n: 'Oberfläche', sub: 'Anwendungsfrontend', grp: 'app' },
    { id: 'auth', n: 'Authenticator-Modul', sub: 'für die Anmeldung', grp: 'app' },
    { id: 'egk', n: 'eGK', sub: 'kontaktlos, mit PIN', grp: 'sys', inn: 'An der eGK' },
    { id: 'idp', n: 'IDP-Dienst', sub: 'zentraler Identity Provider', grp: 'sys', inn: 'Im IDP-Dienst' },
    { id: 'erp', n: 'E-Rezept-Fachdienst', sub: 'mit VAU', grp: 'sys', inn: 'Im Fachdienst' }
  ],
  steps: [
    { f: 'af', t: 'auth', m: 'Anmeldung anstoßen', pk: 'Auftrag',
      d: 'Die Versicherte öffnet ihre Rezepte. Die App braucht für den Fachdienst ein ACCESS_TOKEN und hat keines, also startet sie die Anmeldung. Das Authenticator-Modul ist in der E-Rezept-App eingebaut; es darf auch aus einer anderen zugelassenen App kommen.',
      app: ['PKCE vorbereiten (Proof Key for Code Exchange): einen geheimen CODE_VERIFIER bilden und daraus die CODE_CHALLENGE. Nur wer den Verifier kennt, kann den Code später einlösen (A_20309).'],
      afo: ['A_20117-01', 'A_20167-02', 'A_20309'], src: ['eb-spec-erp-fdv-2-6-0', 'eb-spec-idp-frontend-2-0-0'] },
    { f: 'auth', t: 'idp', m: 'Discovery Document laden', pk: 'Discovery',
      d: 'Bevor das Modul den IDP-Dienst anspricht, braucht es dessen Discovery Document. Darin stehen seine Endpunkte und Schlüssel. Das Modul liest es regelmäßig neu ein, spätestens alle 24 Stunden, und prüft seine Signatur.',
      msg: `GET /.well-known/openid-configuration

HTTP/1.1 200 OK
(signiertes JWT mit Endpunkten und Schlüsseln)`,
      app: ['Neu laden, wenn die gespeicherte Fassung älter als 24 Stunden ist (A_20613)', 'Signatur prüfen mit dem Zertifikat C.FD.SIG, das die Rolle oid_idpd tragen muss (A_20614)'],
      afo: ['A_20613', 'A_20614'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'auth', t: 'idp', m: 'Authorization Request', pk: 'Anfrage',
      d: 'Zuerst prüft das Modul, ob ein gültiges SSO_TOKEN vorliegt; damit ginge die Anmeldung ohne Karte. Hier gibt es keines, also beginnt eine neue Anmeldung. Das Modul schickt den Authorization Request mit der code_challenge und dem Verfahren S256.',
      msg: `GET /auth?response_type=code
  &client_id=app-beispiel
  &redirect_uri=https://app.beispiel.test/callback
  &code_challenge=K2s…&code_challenge_method=S256
  &state=…&nonce=…`,
      afo: ['A_20917', 'A_20601-02'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'idp', t: 'auth', m: 'CHALLENGE_TOKEN und Einwilligung', pk: 'Challenge', ans: true,
      d: 'Der IDP-Dienst antwortet mit einem CHALLENGE_TOKEN und dem user_consent, der Liste der Daten, die weitergegeben werden. Das Modul prüft die Signatur des CHALLENGE_TOKEN mit dem Schlüssel PUK_AUTH aus dem Discovery Document.',
      afo: ['A_20600', 'A_19908-01'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'auth', t: 'auth', m: 'Einwilligung zeigen, PIN abfragen',
      d: 'Die App zeigt, welche Daten weitergegeben werden, und fragt die PIN der eGK ab. Für das kontaktlose Lesen braucht sie außerdem die CAN der Karte.',
      app: ['user_consent anzeigen', 'PIN-Dialog (A_20525)', 'In der iOS-App der gematik liegt die CAN mit den Sitzungsdaten in der Keychain.'],
      afo: ['A_20525'], src: ['eb-spec-idp-frontend-2-0-0', 'fl-erp-ios-notes'] },
    { f: 'auth', t: 'egk', m: 'Challenge signieren', pk: 'Hashwert',
      d: 'Die eGK signiert den Hashwert des CHALLENGE_TOKEN mit dem Schlüssel zu ihrem Zertifikat C.CH.AUT und gibt die Signatur zurück. Ohne die richtige PIN gibt die Karte den Schlüssel nicht frei.',
      afo: ['A_20700-07'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'auth', t: 'idp', m: 'Signierte Challenge senden', pk: 'JWE',
      d: 'Das Modul packt die Signatur mit dem Zertifikat der Karte (x5c) in ein JWS, ein signiertes JSON-Objekt. Dieses verschlüsselt es für den IDP-Dienst (JWE an PuK_IDP_ENC) und schickt es per POST an den Authorization-Endpunkt.',
      msg: `POST (Authorization-Endpunkt, vereinfacht)

JWE, verschlüsselt an PuK_IDP_ENC
  └ JWS: signierte Challenge
         x5c: Zertifikat C.CH.AUT`,
      afo: ['A_20526-01'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'idp', t: 'auth', m: 'AUTHORIZATION_CODE und SSO_TOKEN', pk: 'Code', ans: true,
      d: 'Der IDP-Dienst antwortet mit einer Weiterleitung (HTTP 302), die den AUTHORIZATION_CODE enthält; dazu kommt ein SSO_TOKEN. Das Modul nimmt das SSO_TOKEN nur innerhalb der TLS-Verbindung an und speichert es sicher.',
      msg: `HTTP/1.1 302 Found
Location: https://app.beispiel.test/callback?code=c0d3…&state=…
(dazu das SSO_TOKEN)`,
      afo: ['A_20284-01', 'A_21322'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'auth', t: 'af', m: 'Code an die Oberfläche', pk: 'Code',
      d: 'Das Modul gibt den AUTHORIZATION_CODE an das Anwendungsfrontend weiter, über die Redirect-URI, die das Frontend bekannt gegeben hat.',
      afo: ['A_20527', 'A_20740'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'af', t: 'af', m: 'KEY_VERIFIER bilden',
      d: 'Die App erzeugt einen zufälligen Token-Key. Den Token-Key und den CODE_VERIFIER verpackt sie zusammen im KEY_VERIFIER.',
      app: ['Token-Key erzeugen (A_21323)', 'Token-Key und CODE_VERIFIER als JSON-Objekt verpacken (A_21324; so beschreibt es die iOS-App der gematik)'],
      afo: ['A_21323', 'A_21324'], src: ['eb-spec-idp-frontend-2-0-0', 'fl-erp-ios-notes'] },
    { f: 'af', t: 'idp', m: 'Code einlösen', pk: 'Code und KEY_VERIFIER',
      d: 'Die App schickt den AUTHORIZATION_CODE und den KEY_VERIFIER an den Token-Endpunkt des IDP-Dienstes.',
      msg: `POST /token  (vereinfacht)
  grant_type:         authorization_code
  AUTHORIZATION_CODE: c0d3…
  KEY_VERIFIER:       eyJ…`,
      afo: ['A_20529-01'], src: ['eb-spec-idp-frontend-2-0-0'] },
    { f: 'idp', t: 'af', m: 'ID_TOKEN und ACCESS_TOKEN', pk: 'ACCESS_TOKEN', ans: true,
      d: 'Der IDP-Dienst gibt ein ID_TOKEN und ein ACCESS_TOKEN aus. Das ACCESS_TOKEN entschlüsselt die App mit dem Token-Key, den sie dem Token-Endpunkt mitgeschickt hat.',
      afo: ['A_19938-01', 'A_20283-01'], src: ['eb-spec-idp-frontend-2-0-0'],
      gut: 'Wo liegen die Tokens auf dem Gerät? Die iOS-App der gematik legt ACCESS_TOKEN, ID_TOKEN, SSO_TOKEN und CAN in der Keychain ab und verschlüsselt sie dort. Lass dir das für das geprüfte Produkt zeigen.' },
    { f: 'af', t: 'erp', m: 'VAU-Kanal aufbauen', pk: 'Schlüssel',
      d: 'Für alle Zugriffe auf Rezepte baut die App einen sicheren Kanal zur VAU des E-Rezept-Fachdienstes auf. Die VAU (vertrauenswürdige Ausführungsumgebung) ist ein besonders geschützter Bereich im Fachdienst.',
      afo: ['A_19740-01'], src: ['eb-spec-erp-fdv-2-6-0'] },
    { f: 'af', t: 'erp', m: 'Rezepte abrufen', pk: 'ACCESS_TOKEN',
      d: 'Im VAU-Kanal reicht die App das ACCESS_TOKEN ein und ruft die Liste ihrer E-Rezepte ab. Ein einzelnes Rezept kann sie danach gezielt herunterladen.',
      msg: `GET /Task
Authorization: Bearer eyJ…  (ACCESS_TOKEN)

(die ganze Anfrage steckt verschlüsselt im VAU-Kanal)`,
      afo: ['A_20602', 'A_19346-01', 'A_19347-01', 'A_19350-01'], src: ['eb-spec-idp-frontend-2-0-0', 'eb-spec-erp-fdv-2-6-0'] },
    { f: 'erp', t: 'af', m: 'Rezepte anzeigen', pk: 'E-Rezepte', ans: true,
      d: 'Der Fachdienst bestimmt die Rolle aus dem ACCESS_TOKEN und antwortet mit den E-Rezepten. Die App zeigt sie an. Die Versicherte kann ein Rezept jetzt einer Apotheke zuweisen.',
      afo: ['A_19390-01', 'A_19200-03', 'A_19197'], src: ['spec-fd-erp', 'eb-spec-erp-fdv-2-6-0'] }
  ],
  faults: [
    { id: 'challenge', n: 'Ein falscher Server schickt die Challenge', at: 3, sev: 'red',
      d: 'Ein falscher Server gibt sich als IDP-Dienst aus und schickt ein CHALLENGE_TOKEN, das er selbst signiert hat.',
      steps: [
        { f: 'idp', t: 'auth', m: 'CHALLENGE_TOKEN vom falschen Server', pk: 'Challenge', ans: true,
          d: 'Die Antwort sieht aus wie gewohnt: ein CHALLENGE_TOKEN mit user_consent. Signiert ist es aber nicht mit dem Schlüssel des IDP-Dienstes.',
          afo: ['A_20600'], src: ['eb-spec-idp-frontend-2-0-0'] },
        { f: 'auth', t: 'auth', m: 'Signaturprüfung schlägt fehl',
          d: 'Die Signatur passt nicht zum Schlüssel PUK_AUTH aus dem geprüften Discovery Document. Das Modul bricht ab, bevor die eGK etwas signiert.',
          afo: ['A_19908-01', 'A_20614'], src: ['eb-spec-idp-frontend-2-0-0'] },
        { f: 'auth', t: 'af', m: 'Abbruch melden', pk: 'Fehler',
          d: 'Die App zeigt einen Fehler. Weil die Karte nicht benutzt wurde, hat der falsche Server nichts in der Hand.',
          afo: ['A_19908-01'], src: ['eb-spec-idp-frontend-2-0-0'] }
      ] },
    { id: 'sso', n: 'Das ACCESS_TOKEN ist abgelaufen', at: 15, sev: 'orange',
      d: 'Die Versicherte öffnet die App später wieder. Das ACCESS_TOKEN ist inzwischen abgelaufen, das SSO_TOKEN aber noch gültig.',
      steps: [
        { f: 'af', t: 'auth', m: 'Erneut anmelden', pk: 'Auftrag',
          d: 'Ohne gültiges ACCESS_TOKEN muss die App zuerst wieder die Anmeldung durchführen.',
          afo: ['A_20117-01'], src: ['eb-spec-erp-fdv-2-6-0'] },
        { f: 'auth', t: 'idp', m: 'SSO_TOKEN mitschicken', pk: 'SSO_TOKEN',
          d: 'Diesmal liegt ein gültiges SSO_TOKEN vor. Das Modul schickt es mit dem Authorization Request mit, eine neue Anmeldung mit Karte und PIN ist nicht nötig.',
          afo: ['A_20917', 'A_21322'], src: ['eb-spec-idp-frontend-2-0-0'] },
        { f: 'idp', t: 'auth', m: 'Neuer Code ohne Karte', pk: 'Code', ans: true,
          d: 'Der IDP-Dienst stellt einen neuen AUTHORIZATION_CODE aus. Danach geht es weiter wie in den Schritten 9 bis 12.',
          afo: [], src: ['eb-spec-idp-frontend-2-0-0'] }
      ] },
    { id: 'logout', n: 'Die Versicherte meldet sich ab', at: 15, sev: 'orange',
      d: 'Die Versicherte beendet ihre Sitzung in der App.',
      steps: [
        { f: 'af', t: 'af', m: 'Sitzung beenden',
          d: 'Die App schließt die TLS-Verbindungen und löscht die VAU-Schlüssel und das ACCESS_TOKEN.',
          afo: ['A_19482-01'], src: ['eb-spec-erp-fdv-2-6-0'] }
      ] }
  ],
  sources: ['eb-spec-idp-frontend-2-0-0', 'eb-spec-erp-fdv-2-6-0', 'eb-prodt-erp-fdv-1-0-0', 'spec-fd-erp', 'fl-erp-ios-notes']
});

TI.flow({
  id: 'gid-diga', group: 'DiGA', order: 1,
  title: 'DiGA-Anmeldung mit der GesundheitsID',
  short: 'Wie sich eine Versicherte in einer DiGA mit ihrer GesundheitsID anmeldet: über die TI-Föderation und den IdP ihrer Krankenkasse.',
  intro: 'DiGA (digitale Gesundheitsanwendungen) müssen eine Anmeldung mit der GesundheitsID ermöglichen (§ 7 Abs. 5 DiGAV). Das Backend der DiGA ist dabei Relying Party der TI-Föderation, also ein Dienst, der sich auf die Anmeldung bei einem Identity Provider (IdP) verlässt. Anmelden muss sich die Versicherte nicht bei der DiGA, sondern beim sektoralen IdP ihrer Krankenkasse.',
  note: 'Bezugsversion ist gemSpec_IDP_FD 2.2.0 vom 16.07.2026. Der Steckbrief gemAnw_DiGA 2.1.0 verweist noch auf die Vorversion 2.1.0; dort tragen einige AFOs ältere Endungen, und einige gibt es in 2.2.0 nicht mehr.',
  module: 'diga', modules: ['diga', 'gesundheitsid'], nodes: ['vers', 'diga', 'fed', 'idp'],
  appLabel: 'In der DiGA (App und Backend)', appOne: 'DiGA',
  lanes: [
    { id: 'fe', n: 'DiGA-App', sub: 'auf dem Gerät', grp: 'app' },
    { id: 'be', n: 'DiGA-Backend', sub: 'Authorization Server', grp: 'app' },
    { id: 'fm', n: 'Federation Master', sub: 'Vertrauensanker', grp: 'sys', inn: 'Beim Federation Master' },
    { id: 'idp', n: 'Sektoraler IdP', sub: 'der Krankenkasse', grp: 'sys', inn: 'Im IdP' },
    { id: 'am', n: 'Authenticator', sub: 'des IdP', grp: 'sys', inn: 'Im Authenticator' }
  ],
  steps: [
    { f: 'fe', t: 'be', m: 'Mit GesundheitsID anmelden', pk: 'Anfrage',
      d: 'Die Versicherte tippt in der DiGA auf „Mit GesundheitsID anmelden“. Die App fragt ihr Backend nach der Liste der Identity Provider.',
      afo: ['AF_10116'], src: ['eb-spec-idp-fd-2-2-0', 'diga-digav-7'],
      gut: 'Die Anmeldung mit der GesundheitsID müssen DiGA nach § 7 Abs. 5 DiGAV ermöglichen.' },
    { f: 'be', t: 'fm', m: 'IdP-Liste holen', pk: 'Liste',
      d: 'Ist die Liste unbekannt oder älter als 24 Stunden, holt das Backend sie beim Federation Master. Die Adresse steht in dessen Entity Statement, der signierten Selbstauskunft eines Teilnehmers der Föderation (idp_list_endpoint). Die Liste ist signiert und nennt Kennung, Name, Logo und Kostenträgertyp jedes IdP.',
      msg: `GET <idp_list_endpoint>

HTTP/1.1 200 OK
(signiertes JWT mit Kennung, Name, Logo und Kostenträgertyp je sektoralem IdP)`,
      afo: ['AF_10116', 'AF_10100-02', 'A_22609-01', 'A_22947'], src: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-fedmaster-1-4-3'] },
    { f: 'be', t: 'fe', m: 'IdP auswählen', pk: 'Liste', ans: true,
      d: 'Das Backend gibt die Liste unverändert an die App weiter. Die App prüft ihre Integrität, etwa über die Signatur, und zeigt sie an. Die Versicherte wählt den IdP ihrer Krankenkasse.',
      afo: ['A_23033', 'AF_10116'], src: ['eb-spec-idp-fd-2-2-0'] },
    { f: 'fe', t: 'be', m: 'Anmeldung beim gewählten IdP', pk: 'Auswahl',
      d: 'Die App schickt eine Anmeldeanfrage an das Backend und nennt den gewählten IdP.',
      afo: ['AF_10117'], src: ['eb-spec-idp-fd-2-2-0'] },
    { f: 'be', t: 'idp', m: 'Entity Statement des IdP', pk: 'Abruf',
      d: 'Das Backend braucht Endpunkte und Schlüssel des IdP. Ist dessen Entity Statement unbekannt oder älter als 24 Stunden, lädt es das Statement neu. Die Schlüssel eines Teilnehmers bestätigt der Federation Master in einem signierten Subordinate Statement.',
      msg: `GET /.well-known/openid-federation

HTTP/1.1 200 OK
(Entity Statement des IdP, signiertes JWT)`,
      afo: ['AF_10117', 'AF_10101-02'], src: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-fedmaster-1-4-3'] },
    { f: 'be', t: 'idp', m: 'Pushed Authorization Request', pk: 'PAR',
      d: 'Das Backend schickt einen Pushed Authorization Request (PAR) an den IdP: mit zufälligen Werten für state und nonce, dem gewünschten Vertrauensniveau und einer PKCE-Challenge, mit der sich der Code später nur mit dem passenden Geheimnis einlösen lässt. Es weist sich mit seinem TLS-Client-Zertifikat aus, das in seinem Entity Statement steht.',
      msg: `POST <PAR-Endpunkt aus dem Entity Statement>

client_id=https://diga.beispiel.test
&response_type=code
&redirect_uri=https://diga.beispiel.test/callback
&scope=openid …
&state=…&nonce=…
&acr_values=…  (Vertrauensniveau)
&code_challenge=…&code_challenge_method=S256`,
      afo: ['A_23048', 'A_23004-01', 'A_23183', 'A_22651', 'A_22991'], src: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-sek-3-3-0'],
      gut: 'Die Client-Authentisierung läuft über self_signed_tls_client_auth: Das TLS-Zertifikat muss zum Entity Statement der DiGA passen und zeitlich gültig sein (A_23183, A_22991).' },
    { f: 'idp', t: 'be', m: 'request_uri zurück', pk: 'request_uri', ans: true,
      d: 'Der IdP prüft die PAR, unter anderem Redirect-URI, Scope und Claims. Er antwortet mit einer request_uri, die höchstens 90 Sekunden gilt. Das Backend gibt sie an die App weiter.',
      msg: `HTTP/1.1 201 Created
{ "request_uri": "urn:…:7f2c…", "expires_in": 90 }`,
      afo: ['A_22966-02', 'A_22993', 'A_23048'], src: ['eb-spec-idp-sek-3-3-0', 'eb-spec-idp-fd-2-2-0'] },
    { f: 'fe', t: 'idp', m: 'Zum IdP wechseln', pk: 'request_uri',
      d: 'Mit der request_uri ruft die App den Authorization Endpoint des IdP auf. Ab hier ist die Anmeldung Sache des IdP; die DiGA prüft selbst keine Zugangsdaten.',
      msg: `GET /auth?client_id=https://diga.beispiel.test
  &request_uri=urn:…:7f2c…`,
      afo: ['AF_10118'], src: ['eb-spec-idp-fd-2-2-0'] },
    { f: 'idp', t: 'am', m: 'Authenticator öffnet sich', pk: 'Weiterleitung',
      d: 'Der IdP leitet an seinen Authenticator weiter, zum Beispiel an die App der Krankenkasse. Dort meldet sich die Versicherte so an, wie es ihr IdP vorsieht.',
      afo: ['AF_10118'], src: ['eb-spec-idp-fd-2-2-0'] },
    { f: 'am', t: 'fe', m: 'AUTHORIZATION_CODE', pk: 'Code', ans: true,
      d: 'Nach der Anmeldung geht ein AUTHORIZATION_CODE an die DiGA, je nach Aufbau an die App oder direkt an das Backend. Der Code gilt höchstens 90 Sekunden.',
      afo: ['AF_10118', 'A_23007'], src: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-sek-3-3-0'] },
    { f: 'fe', t: 'be', m: 'Code an das Backend', pk: 'Code',
      d: 'Die App gibt den Code an ihr Backend. Einlösen kann ihn nur das Backend, denn dafür braucht es sein TLS-Client-Zertifikat.',
      afo: ['AF_10118', 'A_22654'], src: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-sek-3-3-0'] },
    { f: 'be', t: 'idp', m: 'Code einlösen', pk: 'Code und Verifier',
      d: 'Das Backend schickt den Code und den CODE_VERIFIER an den Token-Endpunkt des IdP, wieder mit seinem TLS-Client-Zertifikat. Der IdP prüft das Zertifikat und den CODE_VERIFIER mit dem Verfahren S256.',
      msg: `POST /token

grant_type=authorization_code
&code=…
&code_verifier=…
&client_id=https://diga.beispiel.test
&redirect_uri=https://diga.beispiel.test/callback`,
      afo: ['A_22653', 'A_22654', 'A_22321', 'ML-133236'], src: ['eb-spec-idp-sek-3-3-0', 'eb-spec-idp-fd-2-2-0'] },
    { f: 'idp', t: 'be', m: 'ID_TOKEN', pk: 'ID_TOKEN', ans: true,
      d: 'Der IdP gibt ein ID_TOKEN aus. Es ist mit ES256 signiert und für das Backend verschlüsselt (ECDH-ES mit A256GCM), sodass nur diese DiGA es lesen kann. Die Kennung sub darin ist ein Pseudonym, das für jede DiGA anders ist.',
      afo: ['A_22706-02', 'A_23193-01', 'A_23197-01', 'A_23194', 'A_23035'], src: ['eb-spec-idp-sek-3-3-0', 'eb-spec-idp-fd-2-2-0'] },
    { f: 'be', t: 'be', m: 'ID_TOKEN prüfen',
      d: 'Das Backend entschlüsselt das ID_TOKEN mit seinem privaten Schlüssel und prüft es: Signatur des IdP, Zeitangaben, Empfänger, Aussteller und nonce. Mit acr und amr prüft es außerdem das Vertrauensniveau der Anmeldung.',
      app: ['passenden Schlüssel über kid wählen und entschlüsseln (A_23195)', 'Signatur, iat und exp, aud, iss, sub und nonce prüfen (A_23049)', 'Vertrauensniveau über acr und amr prüfen (A_23005, A_28484)', 'Scope und Claims prüfen (A_22860-02)'],
      afo: ['A_23195', 'A_23049', 'A_23005', 'A_28484', 'A_22860-02', 'ML-133237'], src: ['eb-spec-idp-fd-2-2-0'] },
    { f: 'be', t: 'fe', m: 'Angemeldet', pk: 'Sitzung', ans: true,
      d: 'Ist alles gültig, legt das Backend eine eigene Sitzung für die App an. Das ID_TOKEN verwirft es nach der Verarbeitung. Eigene Zugriffstoken enthalten keine personenbezogenen Daten, außer sie sind Ende-zu-Ende verschlüsselt.',
      afo: ['A_23050', 'A_23078'], src: ['eb-spec-idp-fd-2-2-0'],
      gut: 'Prüfe, dass keine Kopie des ID_TOKEN in Logs oder Datenbanken bleibt (A_23050) und dass die Tokens nach spätestens zehn Minuten Inaktivität verworfen werden (A_23204).' }
  ],
  faults: [
    { id: 'neu', n: 'Der IdP kennt die DiGA noch nicht', at: 6, sev: 'orange',
      d: 'Die DiGA ist neu in der Föderation, der IdP hat sie noch nicht registriert.',
      steps: [
        { f: 'idp', t: 'be', m: 'HTTP 401 auf die erste PAR', pk: 'Fehler', ans: true,
          d: 'Anfragen unbekannter Clients lehnt der IdP mit HTTP 401 ab. Bei einem unbekannten Fachdienst stößt er dabei die automatische Registrierung an.',
          msg: `HTTP/1.1 401 Unauthorized`,
          afo: ['A_22649', 'A_23500'], src: ['eb-spec-idp-sek-3-3-0', 'eb-spec-idp-fd-2-2-0'] },
        { f: 'be', t: 'idp', m: 'PAR wiederholen', pk: 'PAR',
          d: 'Das Backend muss die PAR in diesem Fall wiederholen. Jetzt kennt der IdP die DiGA, und es geht normal weiter.',
          afo: ['A_23500'], src: ['eb-spec-idp-fd-2-2-0'] }
      ] },
    { id: 'acr', n: 'Das Vertrauensniveau reicht nicht', at: 13, sev: 'red',
      d: 'Die Anmeldung beim IdP lief mit einem niedrigeren Vertrauensniveau, als die DiGA angefordert hat.',
      steps: [
        { f: 'be', t: 'be', m: 'acr passt nicht',
          d: 'Das Backend prüft die Claims acr und amr im ID_TOKEN. Das Vertrauensniveau reicht nicht, also lehnt es die Anmeldung ab.',
          afo: ['A_23005', 'A_28484', 'A_23004-01'], src: ['eb-spec-idp-fd-2-2-0'] },
        { f: 'be', t: 'fe', m: 'Anmeldung abgelehnt', pk: 'Fehler', ans: true,
          d: 'Die App zeigt, dass die Anmeldung nicht geklappt hat. Die Versicherte bleibt abgemeldet.',
          afo: ['A_23005'], src: ['eb-spec-idp-fd-2-2-0'] }
      ] },
    { id: 'inaktiv', n: 'Zehn Minuten passiert nichts', at: 15, sev: 'orange',
      d: 'Die Versicherte legt das Telefon weg und nutzt die DiGA eine Weile nicht.',
      steps: [
        { f: 'be', t: 'be', m: 'Tokens verwerfen',
          d: 'Spätestens nach zehn Minuten Inaktivität verwirft das Backend ACCESS_TOKEN und REFRESH_TOKEN.',
          afo: ['A_23204'], src: ['eb-spec-idp-fd-2-2-0'] },
        { f: 'be', t: 'fe', m: 'Neu anmelden', pk: 'Hinweis', ans: true,
          d: 'Die App muss die Anmeldung neu starten, also wieder ab Schritt 1.',
          afo: ['A_23204'], src: ['eb-spec-idp-fd-2-2-0'] }
      ] }
  ],
  sources: ['eb-spec-idp-fd-2-2-0', 'eb-spec-idp-sek-3-3-0', 'eb-spec-idp-fedmaster-1-4-3', 'diga-anw', 'diga-idp-fd-210', 'diga-digav-7', 'gid-blick']
});

TI.flow({
  id: 'erp-diga', group: 'DiGA', order: 2,
  title: 'E-Rezept für eine DiGA (Flowtype 162)',
  short: 'Wie eine DiGA-Verordnung von der Praxis über den E-Rezept-Fachdienst zur Krankenkasse kommt und als Freischaltcode bei der Versicherten landet.',
  intro: 'Eine Ärztin verordnet eine DiGA. Für Ärztinnen und Ärzte ist die elektronische Verordnung bisher freiwillig, das Papiermuster 16 bleibt möglich. Elektronisch läuft sie als Flowtype 162 über den E-Rezept-Fachdienst und nutzt das Statusmodell des Flowtype 160. Statt einer Apotheke beliefert hier die Krankenkasse, und zwar mit einem Freischaltcode.',
  module: 'diga', modules: ['diga', 'erezept'], nodes: ['praxis', 'erp', 'vers', 'kk', 'bc', 'idpd', 'diga'],
  appLabel: 'Bei der Krankenkasse', appOne: 'Krankenkasse',
  lanes: [
    { id: 'ktr', n: 'Client\u00ADsystem', sub: 'der Krankenkasse', grp: 'app' },
    { id: 'bc', n: 'Basis-Consumer', sub: 'Netzzugang, SM-B der Kasse', grp: 'app' },
    { id: 'idp', n: 'IDP-Dienst', sub: 'Anmeldung der Kasse', grp: 'sys', inn: 'Im IDP-Dienst' },
    { id: 'erp', n: 'E-Rezept-Fachdienst', sub: 'mit VAU', grp: 'sys', inn: 'Im Fachdienst' },
    { id: 'pvs', n: 'Praxis', sub: 'Primärsystem', grp: 'sys', inn: 'Im Primärsystem der Praxis' },
    { id: 'fdv', n: 'E-Rezept-App', sub: 'der Versicherten', grp: 'sys', inn: 'In der E-Rezept-App' },
    { id: 'diga', n: 'DiGA', sub: 'App des Herstellers', grp: 'sys', inn: 'In der DiGA' }
  ],
  steps: [
    { f: 'pvs', t: 'erp', m: 'Task anlegen', pk: 'Flowtype 162',
      d: 'Die Praxis verordnet die DiGA elektronisch. Das Primärsystem legt dafür beim E-Rezept-Fachdienst einen Task an, den Vorgang zum Rezept, mit dem Flowtype 162. Der Fachdienst vergibt die Rezept-ID und einen AccessCode. Die letzten beiden Ziffern der Rezept-ID sind eine Prüfziffer nach dem Modulo-97-Verfahren aus ISO 7064.',
      msg: `POST /Task/$create
flowType = 162

HTTP/1.1 201 Created
(Task mit Rezept-ID 162.000.000.000.001.45 und AccessCode)`,
      afo: ['A_19019-01', 'A_26373'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp', 'eb-ilf-ps-erp-1-14-0', 'eb-spec-dm-erp-1-14-0'],
      gut: 'Zu Lasten einer Berufsgenossenschaft oder Unfallkasse wird eine DiGA nicht elektronisch verordnet (A_26373).' },
    { f: 'pvs', t: 'pvs', m: 'Verordnung signieren',
      d: 'Das Primärsystem erstellt die Verordnung als FHIR-Datensatz (FHIR ist ein Standard für Gesundheitsdaten) und lässt sie mit dem Heilberufsausweis der Ärztin qualifiziert elektronisch signieren (QES).',
      app: ['Verordnung nach dem Profil KBV_PR_EVDGA_HealthAppRequest erstellen', 'QES mit dem Heilberufsausweis (HBA)', 'Ohne E-Rezept-App bekommt die Versicherte einen Patientenausdruck (A_28862).'],
      afo: ['A_28862'], src: ['eb-ilf-ps-erp-1-14-0', 'eb-f-erp-diga-1-0-0'] },
    { f: 'pvs', t: 'erp', m: 'Task aktivieren', pk: 'Verordnung',
      d: 'Das Primärsystem schickt die signierte Verordnung an den Fachdienst. Der prüft sie gründlich, signiert das Rezept dann selbst und aktiviert es.',
      msg: `POST /Task/162.000.000.000.001.45/$activate
(mit AccessCode und der QES-signierten Verordnung)

HTTP/1.1 200 OK`,
      app: ['QES prüfen (A_19025-03)', 'QES von einer berechtigten Berufsgruppe (A_25990)', 'wirklich eine Verordnung einer DiGA (A_25991)', 'Kostenträger: Coverage Type und alternatives Institutionskennzeichen (IK) prüfen (A_23443-01, A_26372)', 'Pharmazentralnummer (PZN) im Profil KBV_PR_EVDGA_HealthAppRequest prüfen (A_25992)', 'mit der Serversignatur aktivieren (A_19029-06)'],
      afo: ['A_19025-03', 'A_25990', 'A_25991', 'A_23443-01', 'A_26372', 'A_25992', 'A_19029-06', 'A_20704'], src: ['spec-fd-erp', 'eb-prodt-erp-fd-1-10-0-0'],
      gut: 'Ist die QES ungültig, verzögert der Fachdienst seine Antwort, um Rezeptfälschungen zu bremsen (A_20704).' },
    { f: 'fdv', t: 'erp', m: 'Der Kasse zuweisen', pk: 'DispReq', inn: 'In der E-Rezept-App',
      d: 'Die Versicherte sieht die Verordnung in ihrer E-Rezept-App, das kann auch die App ihrer Krankenkasse sein. Sie wählt die Kasse als Empfänger. Die App stellt dazu eine Nachricht (Communication DispReq) mit Task-ID und AccessCode auf dem Fachdienst ein. Ohne App kann sie den Ausdruck bei der Kasse einreichen.',
      msg: `POST /Communication  (vereinfacht)
  Profil:           GEM_ERP_PR_Communication_DispReq
  bezieht sich auf: Task 162.000.000.000.001.45 mit AccessCode
  Empfänger:        IK der Krankenkasse 109999999`,
      app: ['Kostenträger auswählen (A_26007)', 'Für die Zuweisung braucht die App das IK der Kasse; gemF_eRp_DiGA ergänzt dafür den Claim organizationIK.'],
      afo: ['A_26007', 'A_19200-03', 'A_19203'], src: ['eb-spec-erp-fdv-2-6-0', 'eb-f-erp-diga-1-0-0'] },
    { f: 'ktr', t: 'idp', m: 'Anmeldung der Kasse starten', pk: 'Anfrage', via: 'bc',
      d: 'Die Kasse will die Zuweisungen ihrer Versicherten abholen und braucht dafür ein ACCESS_TOKEN. Ihr Clientsystem fragt beim IDP-Dienst einen AUTHORIZATION_CODE an und bekommt eine Challenge zum Signieren. Die Verbindung läuft über den Basis-Consumer der Kasse ins zentrale Netz der TI.',
      afo: ['A_20661-01'], src: ['eb-ilf-ps-erp-1-14-0', 'eb-sst-cs-erp-ktr-1-3-0-0', 'eb-f-erp-diga-1-0-0'],
      gut: 'Genau dieser Weg ist umstritten: Die Spezifikation des Basis-Consumers schließt Fachanwendungen für die Kassen aus, gemF_eRp_DiGA nutzt ihn dagegen als Netzzugang zum IDP-Dienst und zum E-Rezept-Fachdienst. Kläre für das geprüfte Produkt, auf welche Fassung sich die Zulassung stützt.',
      link: { h: '#m/diga', t: 'Mehr dazu im Modul DiGA' } },
    { f: 'ktr', t: 'bc', m: 'Challenge signieren', pk: 'Challenge',
      d: 'Der Basis-Consumer bietet Kassen kryptographische Basisdienste der TI an. Das Clientsystem lässt die Challenge von ihm signieren, mit der Operation ExternalAuthenticate und dem Authentisierungsschlüssel der SM-B der Kasse (PrK.HCI.AUT).',
      afo: ['A_17578-04', 'A_20665-02'], src: ['spec-bc', 'eb-ilf-ps-erp-1-14-0'],
      gut: 'Die Kasse meldet sich in der Rolle Kostenträger an (oid_kostentraeger). Der Fachdienst erkennt diese Rolle später am ACCESS_TOKEN (A_19390-01).' },
    { f: 'ktr', t: 'idp', m: 'ACCESS_TOKEN holen', pk: 'Signatur', via: 'bc',
      d: 'Mit der signierten Challenge bekommt die Kasse einen AUTHORIZATION_CODE. Den tauscht sie gegen ein ACCESS_TOKEN.',
      afo: ['A_20668-01', 'A_20673-02'], src: ['eb-ilf-ps-erp-1-14-0'] },
    { f: 'ktr', t: 'erp', m: 'Zuweisung abholen', pk: 'ACCESS_TOKEN', via: 'bc',
      d: 'Über TLS und einen VAU-Kanal ruft die Kasse ihre Nachrichten beim Fachdienst ab. Die Verbindung läuft über den Basis-Consumer der Kasse ins zentrale Netz der TI. Der Fachdienst prüft ihre Rolle. Die Kasse findet die Zuweisung mit Task-ID und AccessCode.',
      msg: `GET /Communication
Authorization: Bearer eyJ…  (ACCESS_TOKEN)

(im VAU-Kanal verschlüsselt)`,
      afo: ['A_18617-01', 'A_19446-02', 'A_19741-01'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp', 'eb-ilf-ps-erp-1-14-0'] },
    { f: 'ktr', t: 'erp', m: 'Verordnung abrufen', pk: 'AccessCode', via: 'bc',
      d: 'Mit Task-ID und AccessCode ruft die Kasse die Verordnung ab ($accept). Der Fachdienst prüft Rolle und AccessCode. Der Task steht danach auf „in Abgabe“, und die Kasse erhält ein Secret für die weiteren Schritte.',
      msg: `POST /Task/162.000.000.000.001.45/$accept?ac=777bea0e…

HTTP/1.1 200 OK
(Task mit Secret und die signierte Verordnung)`,
      afo: ['A_18511-01', 'A_25993', 'A_19167-04'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp'] },
    { f: 'ktr', t: 'ktr', m: 'Anspruch prüfen, Freischaltcode eintragen',
      d: 'Die Kasse prüft den Leistungsanspruch. Besteht er, schreibt sie den Freischaltcode für die DiGA in die Abgabeinformation. Das ist eine MedicationDispense nach dem Profil GEM_ERP_PR_MedicationDispense_DiGA.',
      app: ['Leistungsanspruch prüfen', 'MedicationDispense mit dem Freischaltcode erstellen (A_26004-01)'],
      afo: ['A_26004-01'], src: ['eb-ilf-ps-erp-1-14-0', 'eb-f-erp-diga-1-0-0'] },
    { f: 'ktr', t: 'erp', m: 'Abgabe abschließen', pk: 'MedicationDispense', via: 'bc',
      d: 'Die Kasse schließt den Task mit der MedicationDispense ab ($close). Der Fachdienst prüft Rolle, Secret und Profil, erstellt eine signierte Quittung und setzt den Status auf „quittiert“.',
      msg: `POST /Task/162.000.000.000.001.45/$close?secret=c36c…
(MedicationDispense, darin der Freischaltcode DEMO-ABCD-1234)

HTTP/1.1 200 OK
(Quittung, vom Fachdienst signiert)`,
      afo: ['A_19230-01', 'A_19231-02', 'A_26003-01', 'A_19233-06', 'A_18514-01'], src: ['spec-fd-erp', 'eb-prodt-erp-fd-1-10-0-0', 'eb-f-erp-diga-1-0-0'] },
    { f: 'fdv', t: 'erp', m: 'Code in der App anzeigen', pk: 'Abfrage',
      d: 'Die E-Rezept-App fragt die Abgabeinformationen ab und zeigt den Freischaltcode an. Laut KBV übermittelt die Kasse den Code digital, per Post oder auf beiden Wegen.',
      msg: `GET /MedicationDispense?identifier=…|162.000.000.000.001.45

HTTP/1.1 200 OK
(MedicationDispense mit Freischaltcode)`,
      afo: ['A_26013'], src: ['eb-spec-erp-fdv-2-6-0', 'diga-kbv-pn'] },
    { f: 'diga', t: 'diga', m: 'Code in der DiGA eingeben',
      d: 'Die Versicherte tippt den Freischaltcode selbst in der DiGA ein und kann sie dann nutzen. Eine technische Verbindung zwischen E-Rezept-App und DiGA gibt es dafür nicht. Der DiGA-Hersteller hat keinen Zugang zum E-Rezept-Fachdienst; er sieht nur den Code, den die Versicherte eingibt.',
      afo: [], src: ['eb-f-erp-diga-1-0-0'],
      gut: 'Für die Prüfung einer DiGA heißt das: Für das E-Rezept braucht sie keine eigene Schnittstelle zum Fachdienst.' }
  ],
  faults: [
    { id: 'qes', n: 'Eine nicht berechtigte Berufsgruppe hat signiert', at: 2, sev: 'red',
      d: 'Die Verordnung trägt die QES einer Person, deren Berufsgruppe keine DiGA verordnen darf.',
      steps: [
        { f: 'pvs', t: 'erp', m: 'Task aktivieren', pk: 'Verordnung',
          d: 'Das Primärsystem schickt die signierte Verordnung wie gewohnt an den Fachdienst.',
          afo: ['A_19025-03'], src: ['spec-fd-erp'] },
        { f: 'erp', t: 'erp', m: 'Prüfung schlägt fehl',
          d: 'Für Flowtype 162 prüft der Fachdienst, ob die QES von einer berechtigten Berufsgruppe stammt. Das ist hier nicht der Fall, also aktiviert er den Task nicht.',
          afo: ['A_25990'], src: ['spec-fd-erp'] },
        { f: 'erp', t: 'pvs', m: 'Fehlermeldung an die Praxis', pk: 'Fehler', ans: true,
          d: 'Die Praxis bekommt eine Fehlermeldung. Ein gültiges E-Rezept entsteht nicht.',
          afo: ['A_25990'], src: ['spec-fd-erp'] }
      ] },
    { id: 'kein-anspruch', n: 'Es besteht kein Leistungsanspruch', at: 9, sev: 'orange',
      d: 'Die Kasse prüft den Anspruch und stellt fest, dass er nicht besteht.',
      steps: [
        { f: 'ktr', t: 'ktr', m: 'Hinweis statt Code',
          d: 'Statt eines Freischaltcodes schreibt die Kasse einen Hinweis auf den Grund in die Abgabeinformation.',
          afo: ['A_26004-01'], src: ['eb-f-erp-diga-1-0-0', 'eb-ilf-ps-erp-1-14-0'] },
        { f: 'ktr', t: 'erp', m: 'Mit Hinweis abschließen', pk: 'MedicationDispense',
          d: 'Die Kasse schließt den Task mit dieser Abgabeinformation ab. Über die Abgabeinformation erfährt die Versicherte den Grund.',
          afo: ['A_19230-01', 'A_26003-01'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp'] }
      ] },
    { id: 'zurueck', n: 'Die Kasse kann das Rezept nicht beliefern', at: 9, sev: 'orange',
      d: 'Das Rezept wurde der Kasse zugewiesen, sie kann es aber nicht beliefern, zum Beispiel weil es falsch zugewiesen wurde.',
      steps: [
        { f: 'ktr', t: 'erp', m: 'Rezept zurückgeben', pk: 'Secret',
          d: 'Die Kasse gibt das Rezept über den Fachdienst zurück ($reject). Der Fachdienst prüft dabei ihre Rolle.',
          msg: `POST /Task/162.000.000.000.001.45/$reject?secret=c36c…`,
          afo: ['A_18512-01', 'A_19170-02'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp'] },
        { f: 'ktr', t: 'erp', m: 'Nachricht an die Versicherte', pk: 'Nachricht',
          d: 'Zusätzlich schickt sie der Versicherten über den Fachdienst eine Nachricht, damit sie weiß, was zu tun ist.',
          afo: ['A_19013-01', 'A_19446-02'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp'] }
      ] },
    { id: 'ausdruck', n: 'Die Versicherte hat keine E-Rezept-App', at: 3, sev: 'orange',
      d: 'Die Versicherte nutzt keine E-Rezept-App. Zuweisen kann sie die Verordnung dann nicht.',
      steps: [
        { f: 'pvs', t: 'pvs', m: 'Patientenausdruck mitgeben',
          d: 'Die Praxis gibt der Versicherten einen Patientenausdruck der Verordnung mit.',
          afo: ['A_28862'], src: ['eb-ilf-ps-erp-1-14-0', 'eb-f-erp-diga-1-0-0'] },
        { f: 'ktr', t: 'ktr', m: 'Ausdruck bei der Kasse',
          d: 'Die Versicherte reicht den Ausdruck bei ihrer Krankenkasse ein. Eine Zuweisung über den Fachdienst gibt es in diesem Fall nicht.',
          afo: [], src: ['eb-f-erp-diga-1-0-0'] },
        { f: 'ktr', t: 'erp', m: 'Verordnung abrufen', pk: 'AccessCode', via: 'bc',
          d: 'Die Kasse ruft die Verordnung über die TI beim Fachdienst ab. Anmelden muss sie sich dafür wie in den Schritten 5 bis 7. Danach geht es weiter wie ab Schritt 10.',
          afo: ['A_18511-01', 'A_25993', 'A_19167-04'], src: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp'] }
      ] },
    { id: 'angenommen', n: 'Das Rezept ist schon in Abgabe', at: 9, sev: 'red',
      d: 'Angenommen, die Kasse ruft dieselbe Verordnung ein zweites Mal ab. Der Task steht seit Schritt 9 schon auf „in Abgabe“.',
      steps: [
        { f: 'ktr', t: 'erp', m: 'Verordnung abrufen', pk: 'AccessCode', via: 'bc',
          d: 'Die Kasse ruft dieselbe Verordnung noch einmal mit Task-ID und AccessCode ab ($accept).',
          msg: `POST /Task/162.000.000.000.001.45/$accept?ac=777bea0e…`,
          afo: ['A_18511-01'], src: ['eb-f-erp-diga-1-0-0'] },
        { f: 'erp', t: 'ktr', m: 'Abgelehnt: 409 Conflict', pk: 'Fehler', ans: true,
          d: 'Einen Task, der schon in Abgabe oder Bearbeitung ist, nimmt der Fachdienst nicht noch einmal an. Er antwortet mit Status 409 Conflict. Die Schnittstellenbeschreibung der gematik zeigt das am Abruf durch eine Apotheke; die Kasse nutzt dieselbe Operation $accept.',
          msg: `HTTP/1.1 409 Conflict
(OperationOutcome: Task has invalid status in-progress)`,
          afo: ['A_19168-01'], src: ['eb-api-erp-docs-erp-abrufen-adoc', 'eb-prodt-erp-fd-1-10-0-0'] }
      ] }
  ],
  sources: ['eb-f-erp-diga-1-0-0', 'spec-fd-erp', 'eb-prodt-erp-fd-1-10-0-0', 'eb-ilf-ps-erp-1-14-0', 'eb-sst-cs-erp-ktr-1-3-0-0', 'eb-spec-erp-fdv-2-6-0', 'eb-api-erp-docs-erp-diga-adoc', 'spec-bc', 'diga-kbv-pn', 'diga-kbv-pi']
});

TI.flow({
  id: 'diga-epa', group: 'DiGA', order: 3,
  title: 'DiGA schreibt in die ePA',
  short: 'Wie das Backend einer DiGA die Akte findet, einen verschlüsselten Kanal in das Aktensystem aufbaut und ein Dokument einstellt.',
  intro: 'Mit Einwilligung der Versicherten müssen DiGA ihre Daten in die elektronische Patientenakte (ePA) übermitteln können, lesbar für Menschen und nach den Festlegungen zur Interoperabilität (§ 6a DiGAV). Das DiGA-Backend arbeitet dabei als ePA-Clientsystem. Seinen Zugang zur TI hat es über einen Konnektor mit SMC-B und einen VPN-Zugangsdienst.',
  note: 'Die Anforderungen stammen aus dem Steckbrief gemSST_CS_ePA_DiGA 1.2.0-0 vom 08.12.2026 (ePA für alle 27). Fast alle weist der Hersteller per Konformitätsbestätigung nach, A_16187 und A_25392-01 per Herstellererklärung.',
  module: 'diga', modules: ['diga', 'epa'], nodes: ['vers', 'diga', 'aks', 'kon'],
  appLabel: 'In der DiGA (App und Backend)', appOne: 'DiGA',
  lanes: [
    { id: 'fe', n: 'DiGA-App', sub: 'auf dem Gerät', grp: 'app' },
    { id: 'cs', n: 'DiGA-Backend', sub: 'ePA-Clientsystem', grp: 'app' },
    { id: 'kon', n: 'Konnektor', sub: 'mit SMC-B', grp: 'sys', inn: 'Im Konnektor' },
    { id: 'idp', n: 'IDP-Dienst', sub: 'Anmeldung der DiGA', grp: 'sys', inn: 'Im IDP-Dienst' },
    { id: 'ims', n: 'Information Service', sub: 'Aktenlokalisierung', grp: 'sys', box: 'Aktensystem', inn: 'Im Information Service' },
    { id: 'vau', n: 'VAU', sub: 'Akte und Dokumente', grp: 'sys', box: 'Aktensystem', inn: 'Im Aktensystem' },
    { id: 'epa', n: 'ePA-App', sub: 'der Versicherten', grp: 'sys', inn: 'In der ePA-App' }
  ],
  steps: [
    { f: 'epa', t: 'vau', m: 'Befugnis für die DiGA', pk: 'Befugnis',
      d: 'Bevor eine DiGA schreiben darf, erteilt die Versicherte in ihrer ePA-App eine Befugnis für die DiGA. Ohne diese Befugnis kommt die DiGA nicht an die Akte. Befugnisse, die über die ePA-App entstehen, prüft das Aktensystem in seinem Befugnisverifikations-Modul.',
      afo: ['A_24691'], src: ['fl-epa-diga-folien', 'eb-spec-aktensystem-epafueralle-2-0-0'] },
    { f: 'fe', t: 'cs', m: 'Einwilligung in der DiGA', pk: 'Einwilligung',
      d: 'In der DiGA willigt die Versicherte ein, dass Daten in ihre ePA übertragen werden. Das ist ein Opt-in: Ohne Einwilligung überträgt die DiGA nichts.',
      afo: [], src: ['diga-digav-6a', 'fl-epa-diga-folien'] },
    { f: 'cs', t: 'ims', m: 'Akte finden', pk: 'KVNR',
      d: 'Das Backend fragt die Information Services der Aktensysteme, wo die Akte der Versicherten liegt. Die Adressen (FQDN) der Aktensysteme sind als Wert konfigurierbar. Den zuständigen Service-Endpunkt merkt sich das Backend für später.',
      msg: `GET <Information Service>/…  (vereinfacht)
x-insurantId: X123456789
x-useragent: DiGA-Beispiel/1.0

Antwort: Akte vorhanden`,
      app: ['Die Lokalisierung läuft als Hintergrundprozess (A_25146); wie oft, regelt A_26260.', 'Ist der Service-Endpunkt schon bekannt, nutzt das Backend ihn (A_26259-01).'],
      afo: ['A_24380-01', 'A_24447', 'A_24435-02', 'A_24439-02', 'A_25146', 'A_26259-01', 'A_26260', 'A_24344'], src: ['diga-sst-epa', 'fl-epa-diga-folien', 'eb-ilf-ps-epa-4-0-0'] },
    { f: 'cs', t: 'vau', m: 'VAU-Kanal: Nachricht 1', pk: 'Nachricht 1',
      d: 'Jetzt baut das Backend einen verschlüsselten Kanal direkt in die vertrauenswürdige Ausführungsumgebung (VAU) des Aktensystems auf. Dafür tauschen beide vier Nachrichten aus. Nachricht 1 eröffnet den Schlüsselaustausch.',
      app: ['TLS-Verbindung nach den Vorgaben der TI aufbauen, mit OCSP-Stapling: Der Server liefert den Sperrstatus seines Zertifikats gleich mit (A_24500, A_24502, A_24913).'],
      afo: ['A_24494', 'A_15549-01', 'A_24428', 'A_24500', 'A_24502', 'A_24913'], src: ['diga-sst-epa', 'eb-spec-krypt-2-52-0'] },
    { f: 'vau', t: 'cs', m: 'Nachricht 2: VAU-Schlüssel', pk: 'Nachricht 2', ans: true,
      d: 'Die VAU antwortet mit Nachricht 2. Darin stecken ihre signierten öffentlichen VAU-Schlüssel. Der VAU-Client prüft die Signatur und das Zertifikat dahinter.',
      afo: ['A_24608', 'A_24622', 'A_24624-01', 'A_24958'], src: ['diga-sst-epa', 'eb-spec-krypt-2-52-0'] },
    { f: 'cs', t: 'vau', m: 'Nachricht 3 und 4', pk: 'Nachricht 3',
      d: 'Mit Nachricht 3 schließt der Client den Schlüsselaustausch ab, Nachricht 4 bestätigt ihn. Ab jetzt ist jede Anfrage bis in die VAU verschlüsselt. Ein Zähler bei der Verschlüsselung schützt davor, dass alte Nachrichten noch einmal eingespielt werden.',
      afo: ['A_24623', 'A_24627', 'A_24629', 'A_24628-01', 'A_24633'], src: ['diga-sst-epa', 'eb-spec-krypt-2-52-0'] },
    { f: 'cs', t: 'vau', m: 'Anmeldung starten', pk: 'Anfrage',
      d: 'Im VAU-Kanal startet das Backend die Anmeldung der DiGA am Aktensystem. Dafür braucht es einen AUTHORIZATION_CODE vom IDP-Dienst.',
      afo: ['A_24760'], src: ['diga-sst-epa'] },
    { f: 'cs', t: 'idp', m: 'Challenge holen', pk: 'Anfrage',
      d: 'Das Backend fragt beim IDP-Dienst einen AUTHORIZATION_CODE für ein ID_TOKEN an. Der IDP-Dienst antwortet mit einem CHALLENGE_TOKEN und dem user_consent. Das Backend prüft die Signatur des CHALLENGE_TOKEN.',
      afo: ['A_24944-01', 'A_20662-01', 'A_20663-02'], src: ['diga-sst-epa'] },
    { f: 'cs', t: 'kon', m: 'Mit der SMC-B signieren', pk: 'Challenge',
      d: 'Die Challenge lässt das Backend über den Konnektor mit der SMC-B signieren, als ECDSA-Signatur. Das Zertifikat C.HCI.AUT liest es dafür aus der Karte aus.',
      afo: ['A_20665-02', 'A_24751', 'A_20666-02'], src: ['diga-sst-epa', 'eb-f-epa-diga-anbindung-1-1-0', 'eb-ilf-ps-erp-1-14-0'] },
    { f: 'cs', t: 'idp', m: 'Signierte Challenge senden', pk: 'Signatur',
      d: 'Das Backend schickt die signierte Challenge an den IDP-Dienst und bekommt einen AUTHORIZATION_CODE.',
      afo: ['A_20667-02', 'A_20668-01'], src: ['diga-sst-epa'] },
    { f: 'cs', t: 'vau', m: 'Anmeldung abschließen', pk: 'Code',
      d: 'Den AUTHORIZATION_CODE reicht das Backend im VAU-Kanal beim Aktensystem ein. Damit steht die Nutzersitzung der DiGA.',
      afo: ['A_24766'], src: ['diga-sst-epa', 'fl-epa-diga-folien'] },
    { f: 'cs', t: 'cs', m: 'Dokument vorbereiten',
      d: 'Das Backend bereitet das Dokument vor: eine eindeutige uniqueId, Pflicht-Metadaten wie den Titel und bei strukturierten Dokumenten den passenden Implementation Guide.',
      app: ['uniqueId bilden (A_14932-02)', 'Metadaten und Dokumententitel setzen (A_14253-01, A_22515-02, A_24505-01)', 'strukturierte Dokumente nach dem Implementation Guide erstellen (A_26443) und nicht qualifiziert signieren (A_19957)', 'Maximalgröße beachten (A_16187)'],
      afo: ['A_14932-02', 'A_14253-01', 'A_22515-02', 'A_24505-01', 'A_26443', 'A_19957', 'A_16187'], src: ['diga-sst-epa'],
      gut: 'Welche Formate zulässig sind, prüft das Aktensystem beim Einstellen (A_24864-06, A_25233). Die DiGAV verlangt ein menschenlesbares Format und die Festlegungen zur Interoperabilität, nennt aber keine konkreten Formate.' },
    { f: 'cs', t: 'vau', m: 'Dokument einstellen', pk: 'Dokument',
      d: 'Im VAU-Kanal stellt das Backend das Dokument direkt in die Akte ein, mit der Operation Provide and Register Document Set-b [ITI-41]. Die Datei reist per MTOM als Anhang der Nachricht. Im Nachrichtenheader steht die Kennung der Versicherten.',
      msg: `POST <Dokumentenschnittstelle>  (vereinfacht)
x-insurantId: X123456789
x-useragent: DiGA-Beispiel/1.0
Content-Type: multipart/related; type="application/xop+xml"

ProvideAndRegisterDocumentSetRequest  [ITI-41]
  Metadaten: Titel "Tagebuch Juni", uniqueId …
  Dokument:  als MTOM-Anhang`,
      afo: ['A_24661-04', 'A_14418-01', 'A_24998-01', 'A_22470-06'], src: ['diga-sst-epa', 'fl-epa-diga-folien', 'eb-ilf-ps-epa-4-0-0'] },
    { f: 'vau', t: 'vau', m: 'Aktensystem prüft',
      d: 'Das Aktensystem prüft die Eingaben, den Dokumententitel und ob das Format zulässig ist. Dokumente einer DiGA ordnet es automatisch dem passenden Ordner zu.',
      app: ['Eingaben bereinigen und prüfen (A_25188-02)', 'Pflichttitel in DocumentEntry.title (A_23369-04)', 'zulässiges Format, bei PDF nur erlaubte Formate (A_24864-06, A_25233)', 'automatische Ordner-Zuordnung für DiGA (A_22994-01)'],
      afo: ['A_25188-02', 'A_23369-04', 'A_24864-06', 'A_25233', 'A_22994-01'], src: ['diga-sst-epa', 'eb-spec-aktensystem-epafueralle-2-0-0'] },
    { f: 'vau', t: 'cs', m: 'Ergebnis', pk: 'Antwort', ans: true,
      d: 'Das Backend bekommt die Antwort und wertet auch Teilerfolge aus. Die entryUUID des Dokuments speichert es, damit es das Dokument später aktualisieren kann.',
      afo: ['A_14691', 'A_23131-01'], src: ['diga-sst-epa'] },
    { f: 'cs', t: 'fe', m: 'Erledigt anzeigen', pk: 'Status', ans: true,
      d: 'Die DiGA zeigt der Versicherten, dass die Daten in der ePA sind. Bei Fehlern zeigt sie eine verständliche Meldung.',
      afo: ['A_14179'], src: ['diga-sst-epa'] }
  ],
  faults: [
    { id: 'keine-akte', n: 'Es gibt keine Akte', at: 2, sev: 'orange',
      d: 'Die Versicherte hat keine ePA, zum Beispiel weil sie widersprochen hat.',
      steps: [
        { f: 'cs', t: 'ims', m: 'Akte suchen', pk: 'KVNR',
          d: 'Das Backend fragt die Information Services wie gewohnt.',
          afo: ['A_24380-01'], src: ['diga-sst-epa'] },
        { f: 'ims', t: 'cs', m: 'Akte existiert nicht', pk: 'Fehler', ans: true,
          d: 'Kein Aktensystem kennt eine Akte zu dieser Versicherten. Das Backend bekommt eine entsprechende Fehlermeldung und baut keinen VAU-Kanal auf.',
          afo: ['A_24445'], src: ['diga-sst-epa'] },
        { f: 'cs', t: 'fe', m: 'Verständlich melden', pk: 'Hinweis', ans: true,
          d: 'Die DiGA erklärt der Versicherten, dass für sie keine ePA gefunden wurde.',
          afo: ['A_14179'], src: ['diga-sst-epa'] }
      ] },
    { id: 'vau', n: 'Die VAU-Schlüssel sind nicht echt', at: 4, sev: 'red',
      d: 'Jemand gibt sich als Aktensystem aus und schickt eigene Schlüssel.',
      steps: [
        { f: 'vau', t: 'cs', m: 'Nachricht 2 mit fremden Schlüsseln', pk: 'Nachricht 2', ans: true,
          d: 'Die Antwort enthält öffentliche VAU-Schlüssel, deren Signatur nicht zu einem gültigen Zertifikat eines Aktensystems passt.',
          afo: ['A_24622'], src: ['diga-sst-epa'] },
        { f: 'cs', t: 'cs', m: 'Prüfung schlägt fehl',
          d: 'Der VAU-Client prüft die signierten Schlüssel und erkennt den Fehler. Er baut den Kanal nicht weiter auf und behandelt den Fehler nach Vorgabe.',
          afo: ['A_24624-01', 'A_24767', 'A_24958'], src: ['diga-sst-epa', 'eb-spec-krypt-2-52-0'] },
        { f: 'cs', t: 'cs', m: 'Später neu verbinden',
          d: 'Den Verbindungsaufbau startet der Client nach den Regeln für Neustart und Wiederholung neu.',
          afo: ['A_24773'], src: ['diga-sst-epa'] }
      ] },
    { id: 'format', n: 'Das Format ist nicht zulässig', at: 13, sev: 'red',
      d: 'Die DiGA will eine Datei in einem Format einstellen, das dafür nicht zulässig ist.',
      steps: [
        { f: 'vau', t: 'vau', m: 'Format abgelehnt',
          d: 'Das Aktensystem prüft beim Einstellen das Format und weist das Dokument ab.',
          afo: ['A_24864-06', 'A_25233'], src: ['diga-sst-epa', 'eb-spec-aktensystem-epafueralle-2-0-0'] },
        { f: 'vau', t: 'cs', m: 'Fehler zurück', pk: 'Fehler', ans: true,
          d: 'Das Backend bekommt eine Fehlermeldung und darf sie nicht stillschweigend übergehen.',
          afo: ['A_14179', 'A_14691'], src: ['diga-sst-epa'] },
        { f: 'cs', t: 'fe', m: 'Verständlich melden', pk: 'Hinweis', ans: true,
          d: 'Die DiGA zeigt eine verständliche Fehlermeldung, damit die Versicherte weiß, dass nichts in der Akte gelandet ist.',
          afo: ['A_14179'], src: ['diga-sst-epa'] }
      ] },
    { id: 'befugnis', n: 'Die DiGA hat keine Befugnis', at: 12, sev: 'red',
      d: 'Die Versicherte hat in ihrer ePA-App keine Befugnis für die DiGA erteilt, Schritt 1 hat also nie stattgefunden.',
      steps: [
        { f: 'cs', t: 'vau', m: 'Dokument einstellen', pk: 'Dokument',
          d: 'Das Backend will das Dokument wie gewohnt im VAU-Kanal einstellen.',
          afo: ['A_24661-04'], src: ['diga-sst-epa'] },
        { f: 'vau', t: 'vau', m: 'Keine Befugnis gefunden',
          d: 'Das Befugnisverifikations-Modul des Aktensystems prüft nach seinen Regeln, ob die DiGA auf diese Akte zugreifen darf. Ohne Befugnis der Versicherten verweigert es den Zugriff, und nichts landet in der Akte.',
          afo: ['A_24573-07', 'A_24691'], src: ['eb-spec-aktensystem-epafueralle-2-0-0', 'eb-prodt-aktensystem-epa-4-0-0-0'] },
        { f: 'vau', t: 'cs', m: 'Zugriff verweigert', pk: 'Fehler', ans: true,
          d: 'Das Backend bekommt eine Fehlermeldung statt einer Bestätigung.',
          afo: [], src: ['eb-spec-aktensystem-epafueralle-2-0-0'] },
        { f: 'cs', t: 'fe', m: 'Verständlich melden', pk: 'Hinweis', ans: true,
          d: 'Die DiGA zeigt eine verständliche Meldung. So weiß die Versicherte, dass sie zuerst in ihrer ePA-App eine Befugnis für die DiGA erteilen muss.',
          afo: ['A_14179'], src: ['diga-sst-epa'] }
      ] }
  ],
  sources: ['diga-sst-epa', 'fl-epa-diga-folien', 'diga-digav-6a', 'eb-ilf-ps-epa-4-0-0', 'eb-spec-krypt-2-52-0', 'eb-spec-aktensystem-epafueralle-2-0-0', 'eb-prodt-aktensystem-epa-4-0-0-0']
});
