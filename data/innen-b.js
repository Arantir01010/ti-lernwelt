/* Komponenten-Simulationen Teil B (Plattform und Fachdienste). Format siehe js/core.js TI.innen und /home/user/work/research/_innen_format.md
   Belege: TI.ebenen (Teiltexte), TI.afos (what), data/flows.js (zeta, popp, erp-app, erp-diga), research/_flows_facts.md und research/*.json.
   Endpunkte und Zeiten aus gemILF_ZETA_API 2.0.0-draft-1 sind im Text als Entwurf gekennzeichnet. */

/* ---------- ZETA-Guard ---------- */
TI.innen({
  node: 'zeta',
  kurz: 'Der ZETA-Guard steht vor einem Dienst der TI 2.0 und lässt nur Anfragen durch, die er einzeln geprüft hat.',
  szenen: [
    {
      id: 'ablauf',
      n: 'So arbeitet der ZETA-Guard',
      kurz: 'Ein Primärsystem registriert sich, holt ein Token und ruft damit den Fachdienst VSDM 2.0 auf.',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'client', m: 'Fachdienst aufrufen', pk: 'Auftrag', d: 'Das Primärsystem einer Praxis will die Versichertenstammdaten einer Patientin beim Fachdienst VSDM 2.0 abrufen. Vor dem Dienst steht ein ZETA-Guard. Deshalb muss die gesamte Kommunikation über den ZETA-Client laufen, einen Baustein im Primärsystem.', afos: ['A_27357', 'A_26724'] },
        { von: 'client', nach: 'pep', m: 'Schutz der Ressource erfragen', pk: 'Discovery', d: 'Der Client fragt beim PEP (Policy Enforcement Point) unter /.well-known/oauth-protected-resource nach, wie der Dienst geschützt ist. Das Metadaten-Dokument nennt den zuständigen Autorisierungsserver. Solche Dokumente lädt der Client mindestens alle 24 Stunden neu.', afos: ['A_27266', 'A_28426'] },
        { von: 'client', nach: 'pdp', m: 'Client registrieren', pk: 'Registrierung', d: 'Ist der Client noch nicht registriert, erzeugt er lokal seine Schlüssel und registriert sich am Autorisierungsserver des PDP (Policy Decision Point). Dabei lässt er Schlüssel und Integrität bestätigen (Attestierung). Der PDP bindet ihn an eine TI-Identität, bei einer Praxis die Telematik-ID.', afos: ['A_25432-01', 'A_25644-01', 'A_25650'] },
        { von: 'client', nach: 'pdp', m: 'Mit der SM(C)-B anmelden', pk: 'Token Exchange', d: 'Der Client holt eine Nonce, eine Zufallszahl für genau einen Versuch, und baut damit ein Subject Token. Die SM(C)-B der Praxis signiert es über Konnektor oder TI-Gateway. Per OAuth 2.0 Token Exchange tauscht der Client es gegen ein Access Token. Laut Entwurf des Implementierungsleitfadens gilt die Nonce 300 Sekunden.', afos: ['A_25645-01', 'A_26984', 'A_25338-01', 'A_28144'] },
        { von: 'pdp', nach: 'policy', m: 'Entscheidung einholen', pk: 'Anfrage', d: 'Der Autorisierungsserver übernimmt die Daten der Praxis aus der SM(C)-B und fragt die Policy Engine, eine Instanz von Open Policy Agent (OPA). Sie wertet die Zugriffsregeln aus und antwortet mit einem JSON-Objekt in festem Format. Für VSDM 2.0 bekommen nur Berufsgruppen auf einer Positivliste ein Token.', afos: ['A_26972-02', 'A_27401', 'A_26743'] },
        { von: 'pdp', nach: 'client', m: 'Access Token und Refresh Token', pk: 'Token', d: 'Der Client bekommt ein Access Token und ein Refresh Token. Das Access Token ist an seinen DPoP-Schlüssel gebunden: Jede Anfrage braucht einen frischen Nachweis, dass der Absender den privaten Schlüssel besitzt. In Stufe 1 steht auch seine IP-Adresse im Token. Für VSDM 2.0 gilt es standardmäßig 5 Minuten.', afos: ['A_26944', 'A_25663', 'A_28827', 'A_26746'] },
        { von: 'client', nach: 'pep', m: 'Anfrage mit Token und Nachweisen', pk: 'HTTPS', d: 'Jetzt ruft der Client den Fachdienst auf, aber nur über den PEP. Er schickt das Access Token, einen DPoP-Nachweis für genau diese Anfrage und im Header PoPP das PoPP-Token der Patientin. Das PoPP-Token belegt, dass sie gerade in der Praxis versorgt wird.', afos: ['A_26711-01'] },
        { bei: 'pep', m: 'Jede Anfrage einzeln prüfen', d: 'Der PEP prüft Access Token, DPoP-Nachweis und PoPP-Token. Er vergleicht auch die IP-Adresse im Token mit der Absenderadresse. Nur wenn alles stimmt, geht die Anfrage weiter. Im Prüfstand „ZETA Guard: Anfragen am PEP-Proxy“ kannst du jede dieser Prüfungen selbst ausprobieren.', afos: ['A_27802-02', 'A_28963', 'A_26477', 'A_28803'] },
        { von: 'pep', nach: 'ext:vsdm', m: 'Geprüfte Anfrage weiterleiten', pk: 'HTTPS', d: 'Nur eine geprüfte Anfrage erreicht den Fachdienst. Geprüfte Angaben, etwa den Inhalt des PoPP-Tokens, gibt der PEP in zusätzlichen HTTP-Headern mit. Die Antwort des Fachdienstes läuft über den PEP zurück zum Client.', afos: ['A_25669-01'] }
      ]
    },
    {
      id: 'erneuern',
      n: 'Das Access Token läuft ab',
      kurz: 'Nach wenigen Minuten ist das Access Token abgelaufen. Der Client erneuert es mit dem Refresh Token.',
      lern: false,
      schritte: [
        { von: 'client', nach: 'pep', m: 'Anfrage mit altem Token', pk: 'HTTPS', d: 'Einige Minuten später fragt das Primärsystem noch einmal an. Der Client schickt das Access Token von vorhin mit. Für VSDM 2.0 gilt ein Access Token standardmäßig nur 5 Minuten.', afos: ['A_26746'] },
        { bei: 'pep', m: 'Token abgelaufen', d: 'Der PEP prüft das Access Token, ein JSON Web Token (JWT), auch auf seine Ablaufzeit. Die ist überschritten. Die Anfrage geht deshalb nicht an den Fachdienst.', afos: ['A_27802-02'] },
        { von: 'pep', nach: 'client', m: 'Abgelehnt: 401', pk: 'Fehler', d: 'Der PEP antwortet mit 401 Unauthorized, dem Code für fehlende oder ungültige Authentifizierung. Welche Statuscodes der Guard wann verwendet, legt eine Tabelle der Spezifikation fest. Der Client muss sie verstehen und passend reagieren.', afos: ['A_26661', 'A_27007'] },
        { von: 'client', nach: 'pdp', m: 'Refresh Token einlösen', pk: 'Refresh Token', d: 'Der Client erneuert das Access Token mit dem Refresh Token. Eine neue Anmeldung mit der SM(C)-B ist dafür nicht nötig. Für VSDM 2.0 verlangt der Guard sie aber einmal am Tag, auch wenn das Refresh Token noch gültig wäre.', afos: ['A_25782', 'A_25660', 'A_26985'] },
        { von: 'pdp', nach: 'client', m: 'Neue Tokens (Rotation)', pk: 'Token', d: 'Der Client bekommt ein neues Access Token und ein neues Refresh Token. Das alte Refresh Token gilt danach nicht mehr, das nennt man Rotation. Laut Entwurf des Implementierungsleitfadens gilt ein Refresh Token höchstens 24 Stunden.', afos: ['A_25662', 'A_28527'] },
        { von: 'client', nach: 'pep', m: 'Anfrage wiederholen', pk: 'HTTPS', d: 'Mit dem neuen Access Token und einem frischen DPoP-Nachweis stellt der Client seine Anfrage noch einmal.', afos: ['A_25782'] },
        { von: 'pep', nach: 'ext:vsdm', m: 'Jetzt weitergeleitet', pk: 'HTTPS', d: 'Diesmal sind Access Token, DPoP-Nachweis und PoPP-Token gültig. Der PEP leitet die Anfrage an den Fachdienst weiter.', afos: ['A_25669-01'] }
      ]
    },
    {
      id: 'angriff',
      n: 'Angriff mit einem gestohlenen Token',
      kurz: 'Jemand nutzt ein abgefangenes Access Token von einem fremden Rechner aus. DPoP und IP-Bindung halten ihn auf.',
      lern: false,
      schritte: [
        { von: 'client', nach: 'pep', m: 'Gestohlenes Token, fremder Schlüssel', pk: 'HTTPS', d: 'Angenommen, jemand hat ein Access Token abgefangen. Er schickt es von seinem eigenen Rechner mit einem DPoP-Nachweis, den er mit seinem eigenen Schlüssel signiert hat. Im Bild steht er an der Stelle des ZETA-Clients.' },
        { bei: 'pep', m: 'DPoP-Nachweis passt nicht', d: 'Das Access Token ist an den DPoP-Schlüssel des echten Clients gebunden. Der Nachweis ist aber mit einem anderen Schlüssel signiert. Der PEP erkennt das bei der DPoP-Prüfung.', afos: ['A_28963', 'A_25663'] },
        { bei: 'pep', m: 'Unmöglicher Ortswechsel', d: 'Die Anfrage kommt außerdem von einer anderen IP-Adresse als der im Token. Der PEP wertet das als unmöglichen Ortswechsel (Impossible Travel) und sperrt Access Token und Refresh Token. Damit der Guard die echte Adresse sieht, muss der Anbieter vorgeschaltete Netzkomponenten wie Load Balancer passend einstellen.', afos: ['A_28803', 'A_28828'] },
        { von: 'pep', nach: 'client', m: 'Abgelehnt', pk: 'Fehler', d: 'Der PEP lehnt die Anfrage mit einem HTTP-Fehler ab, der Fachdienst bekommt sie nie zu sehen. Ohne den privaten DPoP-Schlüssel nützt das Token nichts. Im Prüfstand „ZETA Guard: Anfragen am PEP-Proxy“ kannst du fremde Schlüssel und Adressen selbst einstellen.', afos: ['A_26661'] },
        { von: 'pep', nach: 'betrieb', m: 'Telemetrie', pk: 'Telemetrie', d: 'Alle Teile des Guards außer den Datenbanken erzeugen Traces, Metriken und Logs im Format OpenTelemetry. Der Telemetriedaten-Service sammelt sicherheitsrelevante Ereignisse und gibt die Daten ohne Profilbildung weiter. So lässt sich der Betrieb einheitlich überwachen.', afos: ['A_27264', 'A_27260'] },
        { von: 'client', nach: 'pdp', m: 'Echte Praxis meldet sich neu an', pk: 'Token Exchange', d: 'Jetzt steht im Bild wieder der echte ZETA-Client. Weil auch sein Refresh Token gesperrt ist, hilft kein einfaches Erneuern. Er meldet sich neu an, wieder mit der SM(C)-B. Dasselbe passiert, wenn die Praxis selbst eine neue IP-Adresse bekommt.', afos: ['A_27007', 'A_25645-01'] }
      ]
    }
  ]
});

/* ---------- PoPP-Dienst ---------- */
TI.innen({
  node: 'popp',
  kurz: 'Der PoPP-Dienst bestätigt mit einem signierten Token, dass eine versicherte Person gerade in einer Einrichtung versorgt wird.',
  szenen: [
    {
      id: 'token',
      n: 'So entsteht ein PoPP-Token',
      kurz: 'Die Praxis lässt die eGK der Patientin vom Dienst auslesen und bekommt ein signiertes PoPP-Token.',
      lern: false,
      schritte: [
        { bei: 'ext:praxis', m: 'eGK stecken, Nachweis anfordern', d: 'Die Patientin legt ihre eGK vor. Sie steckt in einem Standard-Kartenleser oder in einem eHealth-Kartenterminal. Das Primärsystem braucht jetzt einen Nachweis, dass sie wirklich da ist. Den Ablauf übernimmt der PoPP-Client im Primärsystem. Eine PIN ist laut Konzept nicht nötig.', afos: ['AF_10387', 'AF_10393'] },
        { von: 'ext:praxis', nach: 'zugang', m: 'Über den ZETA-Guard anmelden', pk: 'Token', d: 'Vor dem PoPP-Dienst steht ein ZETA-Guard. Beim ersten Token-Abruf registriert sich das Primärsystem dort und meldet die Einrichtung mit ihrer SM(C)-B an. Es bekommt ein Access Token, das per DPoP an seinen Schlüssel gebunden ist. Die Einzelheiten zeigt die Simulation des ZETA-Guards.', afos: ['AF_10402', 'A_26361'] },
        { von: 'ext:praxis', nach: 'karte', m: 'WebSocket-Verbindung öffnen', pk: 'WebSocket', d: 'Über den Guard öffnet der PoPP-Client eine WebSocket-Verbindung zum Dienst. Das ist ein Kanal, der offen bleibt und in beide Richtungen funktioniert. Über ihn steuert der Dienst gleich die Karte.', afos: ['A_26345'] },
        { von: 'karte', nach: 'ext:praxis', m: 'Kartenkommandos (APDUs)', pk: 'APDU', d: 'Der Dienst schickt Kartenkommandos, sogenannte APDUs. Der PoPP-Client leitet sie an die eGK weiter: direkt an den Standard-Kartenleser oder über den Konnektor an das eHealth-Kartenterminal.', afos: ['AF_10387', 'AF_10393'] },
        { von: 'ext:egk', nach: 'karte', m: 'Antworten der Karte', pk: 'APDU', d: 'Die eGK beantwortet jedes Kommando. Der PoPP-Client schickt die Antworten über die WebSocket-Verbindung zurück. So liest der Dienst die Karte aus, obwohl sie in der Praxis steckt.', afos: ['AF_10387'] },
        { bei: 'karte', m: 'Karte und Zertifikat prüfen', d: 'Mit den CV-Zertifikaten der Karte prüft der Dienst, dass es eine echte eGK ist. Dann prüft er ihr Authentisierungszertifikat C.CH.AUT: Aussteller laut TSL (Liste vertrauenswürdiger Aussteller), Gültigkeit und Sperrstatus per OCSP, einer Online-Abfrage.', afos: ['A_27130'] },
        { von: 'karte', nach: 'token', m: 'Geprüfte Daten übernehmen', pk: 'Daten', d: 'Erst nach erfolgreicher Prüfung übernimmt der Dienst Daten der Patientin unverändert ins Token, etwa ihre Krankenversichertennummer (KVNR). Die Angaben zur Einrichtung, etwa ihre Telematik-ID, stammen von der Einrichtung, die sich angemeldet hat.', afos: ['A_26962', 'A_26961'] },
        { von: 'token', nach: 'vau', m: 'Mit ES256 im HSM signieren', pk: 'Signatur', d: 'Das PoPP-Token ist ein JWT (JSON Web Token, ein signiertes Datenpaket). Signiert wird es mit dem Verfahren ES256, der Schlüssel liegt in einem HSM (Hardware-Sicherheitsmodul). Nutzen kann ihn nur die abgeschottete Ausführungsumgebung (VAU) des Dienstes.', afos: ['A_26432', 'A_26433', 'A_26471'] },
        { von: 'token', nach: 'ext:praxis', m: 'PoPP-Token zurück', pk: 'Token', d: 'Das signierte Token geht an den PoPP-Client zurück. Das Primärsystem speichert es unverändert als Versorgungskontextnachweis, dazu KVNR und IK-Nummer der Kasse. Bei Anfragen an VSDM 2.0 schickt es das Token im Header PoPP mit.', afos: ['A_26700-01', 'A_26711-01'] }
      ]
    },
    {
      id: 'pruefen',
      n: 'So prüft ein Fachdienst das Token',
      kurz: 'Der Dienst veröffentlicht seine Prüfschlüssel. Ein Prüfer wie der Guard vor VSDM 2.0 lädt sie und prüft damit jedes Token.',
      lern: false,
      schritte: [
        { von: 'token', nach: 'jwks', m: 'Öffentliche Schlüssel bereitstellen', pk: 'JWKS', d: 'Der Anbieter stellt die öffentlichen Schlüssel, mit denen sich PoPP-Token prüfen lassen, als JWK-Set bereit, eine Liste von Schlüsseln im JSON-Format. Jeder Eintrag ist ein EC-Schlüssel für ES256 mit Kennung (kid) und Zertifikatskette.', afos: ['A_26434'] },
        { bei: 'jwks', m: 'JWK-Set signieren', d: 'Das JWK-Set stellt der Anbieter als JWT bereit, signiert mit dem Schlüssel aus seinem Entity Statement. Das ist die signierte Selbstauskunft des Dienstes in der TI-Föderation. Das Set wird mindestens alle 24 Stunden erneuert.', afos: ['A_26533'] },
        { von: 'ext:vsdm', nach: 'jwks', m: 'Stündlich abrufen', pk: 'HTTPS', d: 'Ein Prüfer, etwa der ZETA-Guard vor VSDM 2.0, ruft das JWK-Set stündlich ab. Daten, die älter als 24 Stunden sind, verwirft er.', afos: ['A_26449-01', 'A_26493-01'] },
        { von: 'jwks', nach: 'ext:vsdm', m: 'Signiertes JWK-Set', pk: 'JWKS', d: 'Bei jedem Abruf prüft der Prüfer die Signatur des Sets mit dem Signaturschlüssel aus dem Entity Statement des Dienstes.', afos: ['A_26534'] },
        { bei: 'ext:vsdm', m: 'Jedes Token prüfen', d: 'Kommt eine Anfrage mit PoPP-Token, prüft der Prüfer die Signatur mit dem Schlüssel, auf den die Angabe kid zeigt. Dazu prüft er iss (Aussteller), iat (Ausstellungszeit) und actorId (Einrichtung). Für VSDM 2.0 muss das Token im laufenden Quartal ausgestellt sein.', afos: ['A_26450', 'A_26452', 'A_27330'] },
        { bei: 'jwks', m: 'Neuen Schlüssel ankündigen', d: 'Wechselt der Anbieter seinen Signaturschlüssel, muss das neue Schlüsselpaar mindestens eine Woche vor Ablauf des alten veröffentlicht und zertifiziert sein. Weil die Prüfer stündlich laden, kennen sie den neuen Schlüssel rechtzeitig.', afos: ['A_28529'] }
      ]
    },
    {
      id: 'gesperrt',
      n: 'Störfall: Die eGK ist gesperrt',
      kurz: 'Die Karte wurde gesperrt, etwa nach einer Verlustmeldung. Der Dienst stellt kein Token aus.',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'karte', m: 'Token anfordern', pk: 'WebSocket', d: 'Eine Patientin legt ihre eGK vor, und der PoPP-Client öffnet wie gewohnt die Verbindung zum Dienst. Die Karte wurde aber gesperrt, zum Beispiel nach einer Verlustmeldung.', afos: ['A_26345'] },
        { von: 'ext:egk', nach: 'karte', m: 'Zertifikat C.CH.AUT', pk: 'APDU', d: 'Über Kartenkommandos liest der Dienst das Authentisierungszertifikat C.CH.AUT von der Karte, wie im Normalfall.', afos: ['AF_10387'] },
        { bei: 'karte', m: 'OCSP meldet: gesperrt', d: 'Die Abfrage des Sperrstatus per OCSP ergibt: Das Zertifikat ist gesperrt. Daten der Patientin dürfen nur nach erfolgreicher Prüfung der Karte ins Token. Also stellt der Dienst kein PoPP-Token aus.', afos: ['A_27130', 'A_26962'] },
        { von: 'karte', nach: 'ext:praxis', m: 'Fehler statt Token', pk: 'Fehler', d: 'Der PoPP-Client bekommt eine Fehlermeldung statt eines Tokens. Ohne gültiges PoPP-Token kann die Praxis die Stammdaten nicht über VSDM 2.0 abrufen, denn dort ist es bei jeder Anfrage Pflicht.', afos: ['A_26711-01'] }
      ]
    }
  ]
});

/* ---------- VSDM 2.0 ---------- */
TI.innen({
  node: 'vsdm',
  kurz: 'Mit VSDM 2.0 ruft das Primärsystem die Versichertenstammdaten online beim Fachdienst ab, statt sie von der eGK zu lesen.',
  szenen: [
    {
      id: 'abruf',
      n: 'So arbeitet VSDM 2.0',
      kurz: 'Das Primärsystem ruft die Stammdaten einer Patientin zum ersten Mal ab und bekommt sie mit einer Prüfziffer.',
      lern: false,
      schritte: [
        { von: 'cs', nach: 'zc', m: 'Anfrage mit PoPP-Token', pk: 'Anfrage', d: 'Eine Patientin ist in der Praxis, ihr PoPP-Token liegt vor. Das Primärsystem ruft die VSDService-API auf. Im Header PoPP steht das Token, im Header If-None-Match der zuletzt erhaltene Änderungsindikator, beim ersten Abruf ein Nullwert. Senden darf es nur über den ZETA-Client.', afos: ['A_26711-01', 'A_26712-01', 'A_27357'] },
        { von: 'zc', nach: 'guard', m: 'Mit der SM(C)-B anmelden', pk: 'Token', d: 'Der ZETA-Client meldet die Praxis beim Autorisierungsserver im Guard an, mit einem durch die SM(C)-B signierten JWT und einem DPoP-Nachweis über seinen Schlüssel. Token bekommen nur Berufsgruppen, deren Kennung (ProfessionOID) auf einer Positivliste steht. Ein Access Token gilt standardmäßig 5 Minuten.', afos: ['A_26984', 'A_26743', 'A_26746'] },
        { von: 'zc', nach: 'guard', m: 'GET /vsdservice über ZETA/ASL', pk: 'ZETA/ASL', d: 'Dann schickt der Client die Anfrage an den HTTP-Proxy des Guards. Zusätzlich zu TLS verschlüsselt ein ZETA/ASL-Kanal die Inhalte bis in den Guard. ASL steht für Application Security Layer, eine weitere Verschlüsselungsschicht.', afos: ['A_26726'] },
        { von: 'ext:popp', nach: 'guard', m: 'Prüfschlüssel des PoPP-Dienstes', pk: 'JWKS', d: 'Um PoPP-Token prüfen zu können, lädt der Guard stündlich die öffentlichen Prüfschlüssel des PoPP-Dienstes als JWK-Set. Daten, die älter als 24 Stunden sind, verwirft er.', afos: ['A_26449-01', 'A_26493-01'] },
        { bei: 'guard', m: 'Token und PoPP-Token prüfen', d: 'Der HTTP-Proxy prüft Access Token und DPoP-Nachweis. Dann prüft er, ob der Header PoPP vorhanden und das Token kryptografisch und zeitlich gültig ist, also im laufenden Quartal ausgestellt. Er lässt nur GET-Anfragen durch.', afos: ['A_27329', 'A_27330', 'A_26733'] },
        { von: 'guard', nach: 'rs', m: 'Weiterleiten mit KVNR', pk: 'HTTPS', d: 'Der Guard leitet die Anfrage weiter und gibt den Inhalt des PoPP-Tokens im Header ZETA-PoPP-Token-Content mit. Der Resource Server findet die Stammdaten über die Krankenversichertennummer (KVNR) im Feld patientId. Dann vergleicht er den Änderungsindikator mit dem aktuellen Stand.', afos: ['A_26759', 'A_26761'] },
        { von: 'rs', nach: 'guard', m: '200: Stammdaten als FHIR-Bundle', pk: 'FHIR', d: 'Beim ersten Abruf weicht der Stand ab. Also schickt der Server die Daten mit Status 200 als FHIR-Bundle, einem Datenformat für Gesundheitsdaten, und nur das Bundle zu dieser einen KVNR. Dazu kommt der neue Änderungsindikator als ETag.', afos: ['A_26763', 'A_26757-01'] },
        { von: 'guard', nach: 'zc', m: 'Antwort mit Prüfziffer', pk: 'HTTPS', d: 'Über den Guard kommt die Antwort zum ZETA-Client. Jede fehlerfreie Antwort trägt im Header vsdm-pz eine Prüfziffer. Die Praxis braucht sie für die Abrechnung.', afos: ['A_26764-01'] },
        { von: 'zc', nach: 'cs', m: 'Speichern und abrechnen', pk: 'Daten', d: 'Das Primärsystem speichert Stammdaten und Änderungsindikator unverändert, dazu die Prüfziffer und das PoPP-Token. Die Prüfziffer verwendet es für die Abrechnungsunterlagen. Beim nächsten Abruf schickt es den gespeicherten Änderungsindikator mit.', afos: ['A_26701', 'A_26702', 'A_26900-01', 'A_26700-01'] }
      ]
    },
    {
      id: 'quartal',
      n: 'Neues Quartal: Das PoPP-Token ist zu alt',
      kurz: 'Die Praxis schickt ein gespeichertes Token aus dem letzten Quartal. Der Guard lehnt ab, mit einem neuen Token klappt der Abruf.',
      lern: false,
      schritte: [
        { von: 'cs', nach: 'zc', m: 'Gespeichertes Token mitsenden', pk: 'Anfrage', d: 'Die Patientin war im letzten Quartal in der Praxis. Das Primärsystem hat ihr damaliges PoPP-Token gespeichert und schickt es jetzt mit, dazu den gespeicherten Änderungsindikator.', afos: ['A_26711-01', 'A_26712-01'] },
        { von: 'zc', nach: 'guard', m: 'GET /vsdservice', pk: 'ZETA/ASL', d: 'Der ZETA-Client schickt die Anfrage wie gewohnt an den HTTP-Proxy des Guards.', afos: ['A_26726'] },
        { bei: 'guard', m: 'Token aus dem Vorquartal', d: 'Akzeptiert werden nur PoPP-Token, die im laufenden Quartal ausgestellt wurden. Beim Quartalswechsel gilt eine Kulanz von 5 Minuten. Dieses Token ist älter, also lehnt der HTTP-Proxy die Anfrage ab.', afos: ['A_27330', 'A_27329'] },
        { von: 'guard', nach: 'zc', m: 'Abgelehnt', pk: 'Fehler', d: 'Die Anfrage erreicht den Resource Server nicht. Der Client bekommt eine Fehlermeldung.', afos: ['A_27329'] },
        { von: 'zc', nach: 'cs', m: 'Einmal neuen Nachweis holen', pk: 'Fehler', d: 'Für Fehler zum PoPP-Header gibt es eine feste Reaktion: Das Primärsystem holt einmal einen neuen PoPP-Nachweis. Bleibt der Fehler danach bestehen, bricht es ab.', afos: ['A_27014-03'] },
        { bei: 'cs', m: 'Neues PoPP-Token holen', d: 'Die Patientin legt ihre eGK vor, und der PoPP-Client holt beim PoPP-Dienst ein neues Token. Wie das abläuft, zeigt die Simulation des PoPP-Dienstes.' },
        { von: 'zc', nach: 'guard', m: 'Mit neuem Token erneut anfragen', pk: 'ZETA/ASL', d: 'Der ZETA-Client schickt die Anfrage noch einmal, jetzt mit dem neuen PoPP-Token. Es ist im laufenden Quartal ausgestellt, also lässt der Guard die Anfrage durch.', afos: ['A_26711-01'] },
        { von: 'guard', nach: 'rs', m: 'Weiterleiten', pk: 'HTTPS', d: 'Der Resource Server vergleicht den mitgeschickten Änderungsindikator mit dem aktuellen Stand. Haben sich die Stammdaten seit dem letzten Abruf nicht geändert, schickt er keine Daten.', afos: ['A_26761'] },
        { von: 'rs', nach: 'guard', m: '304: nichts geändert', pk: 'HTTPS', d: 'Die Antwort hat nur den Status 304 ohne Stammdaten. Sie enthält trotzdem das ETag und eine Prüfziffer im Header vsdm-pz. Das Primärsystem behält seine gespeicherten Daten und speichert die Prüfziffer.', afos: ['A_26757-01', 'A_26764-01', 'A_26702'] }
      ]
    },
    {
      id: 'ausfall',
      n: 'Störfall: Der Fachdienst fällt aus',
      kurz: 'Der Dienst meldet Überlast oder einen Serverfehler. Der Client wiederholt mit Pausen, als Ersatz liest die Praxis die eGK.',
      lern: false,
      schritte: [
        { von: 'zc', nach: 'guard', m: 'Anfrage senden', pk: 'ZETA/ASL', d: 'Der ZETA-Client schickt eine Anfrage an den Fachdienst. Der Dienst ist aber gerade überlastet oder gestört.' },
        { von: 'guard', nach: 'zc', m: 'Überlast oder Serverfehler', pk: 'Fehler', d: 'Die Antwort meldet Überlast, etwa mit HTTP-Status 429, oder einen Serverfehler mit einem Status ab 500. Bei 429 wartet der Client die Zeit ab, die im Header Retry-After steht.', afos: ['A_27007', 'A_25339'] },
        { bei: 'zc', m: 'Mit Pausen wiederholen', d: 'Der Client wiederholt die Anfrage mit immer längeren Pausen (Exponential Backoff). Die genauen Werte legt der Hersteller fest. So verschärfen viele Clients eine Störung nicht durch sofortige Wiederholungen.', afos: ['A_25339', 'A_27014-03'] },
        { von: 'zc', nach: 'cs', m: 'Dienst bleibt unerreichbar', pk: 'Fehler', d: 'Bleibt der Fachdienst unerreichbar, meldet der Client den Fehler an das Primärsystem.' },
        { von: 'ext:egk', nach: 'cs', m: 'Stammdaten von der eGK lesen', pk: 'Karte', d: 'Als Ersatz liest das Primärsystem die Stammdaten aus dem ungeschützten Bereich der eGK. So bleibt die Abrechnung über ein Ersatzverfahren möglich. Aktualisiert wird die eGK bei VSDM 2.0 allerdings nicht mehr.', afos: ['A_28038'] },
        { bei: 'cs', m: 'Prüfziffer später nachholen', d: 'Weil das Primärsystem PoPP-Token, KVNR und IK-Nummer gespeichert hat, kann die Praxis später im Quartal noch eine Prüfziffer bekommen, sobald der Fachdienst wieder erreichbar ist.', afos: ['A_26700-01'] }
      ]
    }
  ]
});

/* ---------- E-Rezept-Fachdienst ---------- */
TI.innen({
  node: 'erp',
  kurz: 'Der E-Rezept-Fachdienst führt jedes E-Rezept als Vorgang mit Status, prüft die Signatur der Verordnung und quittiert die Abgabe.',
  szenen: [
    {
      id: 'rezept',
      n: 'So arbeitet der E-Rezept-Fachdienst',
      kurz: 'Eine Praxis stellt ein E-Rezept ein, eine Apotheke nimmt es an, gibt ab und bekommt eine signierte Quittung.',
      lern: false,
      schritte: [
        { von: 'ext:pvs', nach: 'vau', m: 'Gesicherter Kanal zur VAU', pk: 'VAU', d: 'Alle fachlichen Operationen laufen in der VAU, einer vertrauenswürdigen Ausführungsumgebung. Das Primärsystem der Praxis baut dafür einen gesicherten Kanal zur VAU auf. Der Eingangspunkt nimmt nur TLS an und reicht Anfragen an einen Verarbeitungskontext der VAU weiter.', afos: ['A_19741-01', 'A_19720', 'A_19683'] },
        { von: 'ext:pvs', nach: 'task', m: 'Task anlegen', pk: 'FHIR', d: 'Das Primärsystem legt einen Task an, den Vorgang zum Rezept. Der Fachdienst vergibt eine Rezept-ID und einen AccessCode. Bei jedem Aufruf bestimmt er die Rolle aus dem Attribut professionOID im ACCESS_TOKEN, das sich die Praxis beim IDP-Dienst geholt hat.', afos: ['A_19019-01', 'A_19390-01'] },
        { von: 'ext:pvs', nach: 'task', m: 'Signierte Verordnung einstellen', pk: 'Verordnung', d: 'Die Ärztin signiert die Verordnung qualifiziert elektronisch (QES) mit ihrem Heilberufsausweis, über den Konnektor. Das Primärsystem schickt die signierte Verordnung an den Fachdienst und aktiviert damit den Task.' },
        { von: 'task', nach: 'sig', m: 'QES prüfen, Serversignatur', pk: 'Verordnung', d: 'Der Fachdienst prüft die QES und ob sie von einer berechtigten Berufsgruppe stammt. Ist alles gültig, signiert er das Rezept zusätzlich selbst. Sein eigenes Signaturzertifikat C.FD.OSIG prüft er mindestens einmal pro Stunde.', afos: ['A_19025-03', 'A_19225-02', 'A_19029-06', 'A_20974-01'] },
        { von: 'epa', nach: 'ext:aks', m: 'Verordnungsdaten in die ePA', pk: 'TLS', d: 'Nach dem Aktivieren stellt der Fachdienst die Verordnungsdaten für die ePA bereit, außer die Person hat widersprochen. Das Aktensystem findet er über dessen Information Service. Er prüft dessen TLS-Zertifikat samt Rolle oid_epa_dvw und meldet sich mit einem Token an, signiert mit dem Schlüssel zu C.FD.AUT.', afos: ['A_25925', 'A_25951-01', 'A_25971', 'A_25972', 'A_25935'] },
        { von: 'ext:avs', nach: 'task', m: 'Rezept annehmen', pk: 'AccessCode', d: 'Die Versicherte löst das Rezept in der Apotheke ein, zum Beispiel mit dem Code aus App oder Ausdruck. Mit Task-ID und AccessCode nimmt die Apotheke den Task an. Der Fachdienst prüft den AccessCode, setzt den Task auf „in Abgabe“ und gibt ein zusätzliches Geheimnis zurück, das Secret.', afos: ['A_19167-04'] },
        { von: 'ext:avs', nach: 'task', m: 'Abgabe abschließen', pk: 'Secret', d: 'Nach der Abgabe schließt die Apotheke den Task mit dem Secret ab und schickt die Abgabedaten als MedicationDispense. Der Fachdienst prüft das Secret und das Schema der Abgabedaten.', afos: ['A_19231-02', 'A_19248-05'] },
        { von: 'sig', nach: 'ext:avs', m: 'Signierte Quittung', pk: 'Quittung', d: 'Der Fachdienst erstellt eine signierte Quittung und setzt den Task auf „quittiert“. Die Apotheke nutzt die Quittung zum Beispiel für die Abrechnung.', afos: ['A_19233-06'] },
        { von: 'task', nach: 'epa', m: 'Abgabedaten für die ePA', pk: 'FHIR', d: 'Nach dem Abschließen stellt der Fachdienst auch die Dispensierdaten, also die Angaben zur Abgabe, für die ePA bereit. Wie die Verordnungsdaten gehen sie an den Medication Service des Aktensystems, der die Medikationsliste führt. Die Übermittlung vermerkt er im Protokoll für die Versicherte.', afos: ['A_25928-01', 'A_25951-01', 'A_25962'] }
      ]
    },
    {
      id: 'app',
      n: 'Die Versicherte weist ein Rezept zu',
      kurz: 'Die E-Rezept-App ruft Rezepte ab, weist eines einer Apotheke zu und zeigt das Zugriffsprotokoll.',
      lern: false,
      schritte: [
        { von: 'ext:app', nach: 'vau', m: 'Rezepte im VAU-Kanal abrufen', pk: 'VAU', d: 'Die App nutzt für alle Zugriffe einen sicheren Kanal zur VAU. Die VAU weist sich mit der Identität oid_erp-vau und einem Zertifikat C.FD.ENC aus. Im Kanal reicht die App ihr ACCESS_TOKEN ein und holt mit GET /Task die Liste ihrer E-Rezepte, jeweils mit Task-ID und AccessCode.', afos: ['A_19740-01', 'A_19724', 'A_19347-01', 'A_20602'] },
        { von: 'ext:app', nach: 'com', m: 'Einer Apotheke zuweisen', pk: 'Communication', d: 'Die Versicherte wählt eine Apotheke, etwa über die Apothekensuche. Die App bildet aus Task-ID und AccessCode einen E-Rezept-Token und stellt ihn als Nachricht (Communication) an die Telematik-ID der Apotheke ein. Bei DiGA-Verordnungen weist sie das Rezept so ihrer Krankenkasse zu.', afos: ['A_19197', 'A_19200-03', 'A_19203'] },
        { bei: 'com', m: 'Nachricht prüfen', d: 'Der Fachdienst prüft die Nachricht gegen ihr Schema. Eine Nachricht, deren Empfänger der Absender selbst ist, lässt er nicht zu.', afos: ['A_19447-06', 'A_20231-01'] },
        { von: 'com', nach: 'ext:avs', m: 'Zuweisung an die Apotheke', pk: 'Communication', d: 'Die Apotheke fragt ihre neuen Nachrichten ab und erhält die Zuweisung mit dem E-Rezept-Token. Der Fachdienst prüft dabei ihre Rolle. Mit Task-ID und AccessCode kann sie das Rezept jetzt annehmen.', afos: ['A_19446-02'] },
        { von: 'vau', nach: 'prot', m: 'Zugriffe protokollieren', pk: 'AuditEvent', d: 'Jeden Zugriff auf die Daten der Versicherten hält der Fachdienst als AuditEvent fest: wer zugegriffen hat, welche Aktion, wann und mit welchem Ergebnis. Dazu kommt ein kurzer Text in einfacher Sprache, auf Deutsch und Englisch.', afos: ['A_19284-14', 'A_19296-04', 'A_19302'] },
        { von: 'prot', nach: 'ext:app', m: 'Protokoll in der App', pk: 'AuditEvent', d: 'Die Versicherte ruft die Einträge in der App ab, der Fachdienst gibt sie gesammelt in einem Bundle zurück. Auch Übermittlungen an die ePA stehen im Protokoll.', afos: ['A_19397', 'A_25962'] },
        { bei: 'ext:app', m: 'Sitzung beenden', d: 'Beim Beenden der Sitzung schließt die App die TLS-Verbindungen und löscht die VAU-Schlüssel und das ACCESS_TOKEN.', afos: ['A_19482-01'] }
      ]
    },
    {
      id: 'faelschung',
      n: 'Angriff: Eine gefälschte Verordnung',
      kurz: 'Eine Verordnung mit ungültiger Signatur soll ein E-Rezept werden. Der Fachdienst lehnt ab und bremst weitere Versuche.',
      lern: false,
      schritte: [
        { von: 'ext:pvs', nach: 'task', m: 'Verordnung mit falscher QES', pk: 'Verordnung', d: 'Angenommen, jemand schickt eine Verordnung, deren QES ungültig ist, und will damit einen Task aktivieren. Mit einem echten Rezept könnte er in einer Apotheke ein Arzneimittel bekommen.' },
        { von: 'task', nach: 'sig', m: 'QES prüfen', pk: 'Verordnung', d: 'Wie bei jeder Aktivierung prüft der Fachdienst die QES und ob sie von einer berechtigten Berufsgruppe stammt. Hier schlägt die Prüfung fehl, und er erzeugt keine Serversignatur.', afos: ['A_19025-03', 'A_19225-02'] },
        { bei: 'sig', m: 'Antwort absichtlich verzögern', d: 'Ist die QES ungültig, verzögert der Fachdienst absichtlich seine Antwort. Das bremst Fälschungsversuche, denn jeder Versuch kostet Zeit.', afos: ['A_20704'] },
        { von: 'sig', nach: 'ext:pvs', m: 'Fehler, kein E-Rezept', pk: 'Fehler', d: 'Der Task wird nicht aktiviert, ein gültiges E-Rezept entsteht nicht. Weil Verordnungsdaten erst nach einem erfolgreichen Aktivieren für die ePA bereitgestellt werden, landet auch dort nichts.', afos: ['A_25925'] }
      ]
    }
  ]
});

/* ---------- IDP-Dienst ---------- */
TI.innen({
  node: 'idpd',
  kurz: 'Der IDP-Dienst prüft, wer sich anmeldet, und stellt dafür ein ACCESS_TOKEN aus, etwa für den E-Rezept-Fachdienst.',
  szenen: [
    {
      id: 'egk',
      n: 'So meldet sich die E-Rezept-App an',
      kurz: 'Die E-Rezept-App meldet ihre Nutzerin mit eGK und PIN an und bekommt ein ACCESS_TOKEN.',
      lern: false,
      schritte: [
        { von: 'ext:vers', nach: 'discovery', m: 'Discovery Document laden', pk: 'HTTPS', d: 'Die App braucht für den E-Rezept-Fachdienst ein ACCESS_TOKEN und startet die Anmeldung. Ihr Authenticator-Modul lädt das Discovery Document mit Endpunkten und Schlüsseln des Dienstes, spätestens alle 24 Stunden neu. Es prüft die Signatur mit dem Zertifikat C.FD.SIG, das die Rolle oid_idpd tragen muss.', afos: ['A_20117-01', 'A_20613', 'A_20614'] },
        { von: 'ext:vers', nach: 'challenge', m: 'Authorization Request', pk: 'HTTPS', d: 'Ohne gültiges SSO_TOKEN beginnt eine neue Anmeldung. Die App erzeugt einen geheimen CODE_VERIFIER und daraus per Hash die code_challenge (PKCE). Den Authorization Request schickt sie mit der code_challenge und dem Verfahren S256.', afos: ['A_20917', 'A_20309', 'A_20601-02'] },
        { von: 'challenge', nach: 'ext:vers', m: 'CHALLENGE_TOKEN und user_consent', pk: 'Challenge', d: 'Der Dienst antwortet mit einem CHALLENGE_TOKEN, einer signierten Aufgabe, und dem user_consent, der Liste der Daten, die weitergegeben werden. Das Modul prüft die Signatur mit dem Schlüssel PUK_AUTH, auf den das Discovery Document verweist.', afos: ['A_20600', 'A_19908-01'] },
        { bei: 'ext:vers', m: 'PIN eingeben, eGK signiert', d: 'Die App zeigt den user_consent und fragt die PIN der eGK ab. Dann signiert die Karte den Hashwert des CHALLENGE_TOKEN mit dem Schlüssel zu ihrem Zertifikat C.CH.AUT. Wählt die Nutzerin stattdessen die GesundheitsID, leitet der Dienst die Anmeldung über die App an den IdP ihrer Kasse weiter.', afos: ['A_20525', 'A_20700-07'] },
        { von: 'ext:vers', nach: 'challenge', m: 'Signierte Challenge, verschlüsselt', pk: 'JWE', d: 'Das Modul packt die Signatur mit dem Zertifikat der Karte in ein JWS, ein signiertes JSON-Objekt. Das verschlüsselt es für den Dienst mit dessen Schlüssel PuK_IDP_ENC und schickt es per POST.', afos: ['A_20526-01'] },
        { von: 'token', nach: 'ext:vers', m: 'AUTHORIZATION_CODE und SSO_TOKEN', pk: 'Code', d: 'Nach der geprüften Antwort gibt der Dienst einen Autorisierungscode aus, den AUTHORIZATION_CODE, mit einer Weiterleitung (HTTP 302). Dazu kommt ein SSO_TOKEN, das das Modul nur über TLS annimmt und sicher speichert. Den Code gibt das Modul über die Redirect-URI an die App weiter.', afos: ['A_20284-01', 'A_21322', 'A_20527', 'A_20740'] },
        { von: 'ext:vers', nach: 'token', m: 'Code und KEY_VERIFIER', pk: 'JWE', d: 'Die App erzeugt einen zufälligen Token-Key und fasst ihn mit dem CODE_VERIFIER zum KEY_VERIFIER zusammen. Verschlüsselt mit PuK_IDP_ENC schickt sie ihn mit dem Code an den Token-Endpunkt. Nur wer den CODE_VERIFIER kennt, kann den Code einlösen.', afos: ['A_21323', 'A_21324', 'A_20529-01'] },
        { von: 'token', nach: 'ext:vers', m: 'ID_TOKEN und ACCESS_TOKEN', pk: 'Token', d: 'Zurück kommen ein ID_TOKEN und ein ACCESS_TOKEN. Die App entschlüsselt beide mit ihrem Token-Key. Kommen sie nicht über die aufgebaute TLS-Verbindung oder passen nicht zum Token-Key, verwirft sie sie.', afos: ['A_19938-01', 'A_20283-01'] },
        { von: 'token', nach: 'ext:erp', m: 'ACCESS_TOKEN vorlegen', pk: 'Token', d: 'Bei jedem fachlichen Aufruf reicht die App das ACCESS_TOKEN beim E-Rezept-Fachdienst ein. Nur damit bekommt sie Zugang zu ihren Rezepten. Der Fachdienst liest daraus bei jedem Aufruf die Rolle.', afos: ['A_20602', 'A_19390-01'] }
      ]
    },
    {
      id: 'einrichtung',
      n: 'Praxis, Kasse und DiGA melden sich an',
      kurz: 'Einrichtungen weisen sich mit dem Schlüssel ihrer Institution aus: SMC-B über den Konnektor oder SM-B über den Basis-Consumer.',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'challenge', m: 'AUTHORIZATION_CODE anfragen', pk: 'HTTPS', d: 'Auch eine Praxis braucht für den E-Rezept-Fachdienst ein ACCESS_TOKEN. Ihr Primärsystem fragt dafür beim IDP-Dienst einen Autorisierungscode an. Eine Apotheke macht es mit ihrer SMC-B genauso.', afos: ['A_20661-01'] },
        { von: 'challenge', nach: 'ext:praxis', m: 'CHALLENGE_TOKEN', pk: 'Challenge', d: 'Der Dienst antwortet mit user_consent und CHALLENGE_TOKEN. Das Clientsystem prüft dessen Signatur mit dem öffentlichen Schlüssel PUK_IDP_SIG aus dem Discovery Document. So signiert es nur Challenges, die wirklich vom IDP-Dienst stammen.', afos: ['A_20662-01', 'A_20663-02'] },
        { bei: 'ext:praxis', m: 'Mit der SMC-B signieren', d: 'Das Primärsystem liest das Authentisierungszertifikat C.HCI.AUT der SMC-B über den Konnektor aus. Die Challenge lässt es mit der SMC-B signieren.', afos: ['A_20666-02', 'A_20665-02'] },
        { von: 'ext:praxis', nach: 'challenge', m: 'Signierte Antwort', pk: 'JWE', d: 'Das Clientsystem schickt das CHALLENGE_TOKEN mit der signierten Challenge und seinem Zertifikat zurück. Es verschlüsselt alles mit dem Schlüssel PUK_IDP_ENC des Dienstes, als verschachteltes JWT: erst signiert, dann verschlüsselt.', afos: ['A_20667-02'] },
        { von: 'challenge', nach: 'ext:praxis', m: 'AUTHORIZATION_CODE', pk: 'Code', d: 'Als Antwort auf die signierte Challenge kommt ein AUTHORIZATION_CODE. Das Clientsystem verarbeitet ihn nur, wenn er über die TLS-Verbindung kam, die es selbst aufgebaut hat.', afos: ['A_20668-01'] },
        { von: 'token', nach: 'ext:erp', m: 'ACCESS_TOKEN für den Fachdienst', pk: 'Token', d: 'Am Token-Endpunkt tauscht das Clientsystem den Code gegen ein ACCESS_TOKEN und entschlüsselt es mit seinem Token Key. Beim E-Rezept-Fachdienst legt es das Token vor, der Fachdienst liest daraus die Rolle der Praxis.', afos: ['A_20673-02', 'A_19390-01'] },
        { von: 'ext:kk', nach: 'challenge', m: 'Kasse mit SM-B', pk: 'JWE', d: 'Eine Krankenkasse meldet sich genauso an, etwa um DiGA-Verordnungen abzuholen. Ihre Challenge signiert der Basis-Consumer, der Kassen kryptographische Basisdienste der TI anbietet. Er nutzt die Operation ExternalAuthenticate und den Authentisierungsschlüssel der SM-B.', afos: ['A_17578-04'] },
        { von: 'ext:diga', nach: 'challenge', m: 'DiGA-Backend für die ePA', pk: 'HTTPS', d: 'Für die ePA holt sich ein Clientsystem, etwa das Backend einer DiGA, den Code per HTTP-GET. Die Parameter übernimmt es aus der Antwort des Aktensystems, darunter die code_challenge. Die Challenge signiert es mit seiner SMC-B als ECDSA-Signatur über ExternalAuthenticate.', afos: ['A_24944-01', 'A_24751'] },
        { von: 'token', nach: 'ext:aks', m: 'Code beim Aktensystem einreichen', pk: 'VAU', d: 'Anders als beim E-Rezept löst das ePA-Clientsystem den Code nicht selbst ein. Es reicht ihn im verschlüsselten Kanal beim Aktensystem ein.' }
      ]
    },
    {
      id: 'sso',
      n: 'Wieder anmelden ohne Karte',
      kurz: 'Das ACCESS_TOKEN ist abgelaufen, das SSO_TOKEN aber noch gültig. Die App meldet sich ohne eGK und PIN neu an.',
      lern: false,
      schritte: [
        { bei: 'ext:vers', m: 'ACCESS_TOKEN abgelaufen', d: 'Die Versicherte öffnet die App später wieder. Ihr ACCESS_TOKEN ist inzwischen abgelaufen, also muss die App zuerst wieder die Anmeldung durchführen.', afos: ['A_20117-01'] },
        { von: 'ext:vers', nach: 'challenge', m: 'Mit SSO_TOKEN anfragen', pk: 'SSO_TOKEN', d: 'Diesmal liegt ein gültiges SSO_TOKEN vor. Das Modul schickt es mit dem Authorization Request mit, wie bei jeder Anmeldung mit einer neuen code_challenge. Eine Anmeldung mit Karte und PIN ist nicht nötig.', afos: ['A_20917', 'A_20309'] },
        { von: 'token', nach: 'ext:vers', m: 'Neuer Code ohne Karte', pk: 'Code', d: 'Der Dienst stellt einen neuen AUTHORIZATION_CODE aus. Das Modul gibt ihn wie beim ersten Mal über die Redirect-URI an die App.', afos: ['A_20527'] },
        { von: 'ext:vers', nach: 'token', m: 'Code und KEY_VERIFIER', pk: 'JWE', d: 'Die App löst den Code wie gewohnt mit einem neuen KEY_VERIFIER am Token-Endpunkt ein.', afos: ['A_20529-01'] },
        { von: 'token', nach: 'ext:vers', m: 'Neues ACCESS_TOKEN', pk: 'Token', d: 'Die App bekommt ein neues ACCESS_TOKEN und kann wieder auf ihre Rezepte zugreifen.', afos: ['A_20283-01'] },
        { bei: 'ext:vers', m: 'SSO_TOKEN schützen', d: 'Mit einem SSO_TOKEN ist eine Anmeldung ohne Karte möglich. Deshalb muss das Authenticator-Modul es vor unberechtigtem Zugriff schützen. Wer es stiehlt, könnte sich sonst ohne eGK und PIN als die Versicherte anmelden.', afos: ['A_21322'] }
      ]
    }
  ]
});

/* ---------- KIM-Fachdienst ---------- */
TI.innen({
  node: 'kim',
  kurz: 'KIM ist die sichere E-Mail der TI: Das Clientmodul signiert und verschlüsselt jede Nachricht, erst beim Empfänger wird sie wieder lesbar.',
  szenen: [
    {
      id: 'senden',
      n: 'So arbeitet KIM',
      kurz: 'Eine Praxis schickt eine Nachricht an eine Krankenkasse, deren KIM-Konto bei einem anderen Anbieter liegt.',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'cm', m: 'Nachricht per SMTP', pk: 'SMTP', d: 'Die Praxis schreibt im Mailprogramm ihres Primärsystems eine Nachricht an eine Krankenkasse. Das Mailprogramm übergibt sie per SMTP an das KIM-Clientmodul. Für das Mailprogramm ist das Clientmodul ein Zwischenstück (Proxy) vor dem KIM-Fachdienst.' },
        { von: 'cm', nach: 'ext:vzd', m: 'Zertifikat des Empfängers suchen', pk: 'LDAP', d: 'Das Clientmodul sucht das Verschlüsselungszertifikat des Empfängers anhand seiner E-Mail-Adresse im Verzeichnisdienst der TI. Findet es für keinen Empfänger ein Zertifikat, bricht es den Versand ab und meldet den Code 451. So geht keine Nachricht unverschlüsselt hinaus.', afos: ['KOM-LE-A_2023', 'KOM-LE-A_2025-02'] },
        { von: 'cm', nach: 'ext:kon', m: 'Signieren und verschlüsseln', pk: 'S/MIME', d: 'Über den Konnektor signiert das Clientmodul die Nachricht mit dem Signaturschlüssel der SMC-B der Praxis. Dann verschlüsselt es sie für alle Empfänger und zusätzlich für den Absender. Das Format ist S/MIME, ein Standard für sichere E-Mails.', afos: ['KOM-LE-A_2020-01', 'KOM-LE-A_2022-02'] },
        { von: 'cm', nach: 'mail', m: 'An den Mail Server senden', pk: 'SMTP über TLS', d: 'Das Clientmodul übergibt die verschlüsselte Nachricht per SMTP an den Mail Server seines KIM-Fachdienstes. Die Verbindung ist von Anfang an mit TLS geschützt, ein nachträgliches Einschalten mit STARTTLS ist nicht erlaubt.', afos: ['KOM-LE-A_2143'] },
        { bei: 'mail', m: 'Absender und Größe prüfen', d: 'Der Mail Server vergleicht den Anmeldenamen mit der Absenderadresse und lehnt die Nachricht bei Abweichung ab. Auch die Absenderangaben im Nachrichtenkopf prüft er nach festen Regeln. Nachrichten über 21 MiB nimmt er nicht an.', afos: ['A_23421', 'A_23422-02', 'A_24022-02'] },
        { von: 'mail', nach: 'ext:fd2', m: 'An den Fachdienst des Empfängers', pk: 'SMTP', d: 'Das Konto der Kasse liegt bei einem anderen Anbieter, also leitet der Mail Server die Nachricht an dessen KIM-Fachdienst weiter. Er arbeitet nur innerhalb der TI und leitet nur Nachrichten weiter, für deren Absender oder Empfänger er selbst zuständig ist.', afos: ['A_21816', 'KOM-LE-A_2185-01'] },
        { bei: 'ext:empf', m: 'Erst hier wieder lesbar', d: 'Das Clientmodul der Kasse holt die Nachricht per POP3 bei ihrem Fachdienst ab, entschlüsselt sie und prüft die Signatur. Unterwegs sieht niemand den Inhalt, auch die Fachdienste nicht. Wie das Abholen abläuft, zeigt die Szene „Eine Nachricht kommt an“.' }
      ]
    },
    {
      id: 'abholen',
      n: 'Eine Nachricht kommt an',
      kurz: 'Die Praxis holt eine Nachricht ab. Entschlüsselt und geprüft wird sie erst im eigenen Clientmodul.',
      lern: false,
      schritte: [
        { von: 'ext:fd2', nach: 'mail', m: 'Nachricht eines anderen Anbieters', pk: 'SMTP', d: 'Ein KIM-Fachdienst eines anderen Anbieters liefert eine Nachricht für die Praxis an. Der Mail Server prüft beim Empfang die tatsächliche Größe und hält die Nachricht zur Abholung per POP3 bereit.', afos: ['A_24022-02'] },
        { von: 'ext:praxis', nach: 'cm', m: 'Postfach abrufen', pk: 'POP3', d: 'Das Mailprogramm fragt per POP3 beim Clientmodul nach neuen Nachrichten. Das Clientmodul holt sie seinerseits beim Mail Server ab, über eine Verbindung, die von Anfang an mit TLS geschützt ist.', afos: ['KOM-LE-A_2143'] },
        { von: 'mail', nach: 'cm', m: 'Verschlüsselte Nachricht', pk: 'POP3', d: 'Der Mail Server liefert die Nachricht so aus, wie sie angekommen ist: signiert und verschlüsselt. Der Fachdienst transportiert und speichert nur verschlüsselte Nachrichten.' },
        { von: 'cm', nach: 'ext:kon', m: 'Mit der SMC-B entschlüsseln', pk: 'S/MIME', d: 'Das Clientmodul lässt die Nachricht über den Konnektor entschlüsseln. Dafür nutzt es nur Schlüssel des abholenden Nutzers, hier die SMC-B der Praxis.', afos: ['KOM-LE-A_2042', 'KOM-LE-A_2045'] },
        { bei: 'cm', m: 'Signatur und Integrität prüfen', d: 'Dann prüft das Clientmodul die Signatur des Absenders und ob die Nachricht unterwegs verändert wurde.', afos: ['KOM-LE-A_2048-03'] },
        { von: 'cm', nach: 'ext:praxis', m: 'Lesbare Nachricht', pk: 'POP3', d: 'Erst jetzt liefert das Clientmodul die Nachricht entschlüsselt an das Mailprogramm aus. Inhalte hält es nur so lange vor, wie es für die Verarbeitung und Weitergabe nötig ist.', afos: ['KOM-LE-A_2005'] }
      ]
    },
    {
      id: 'kas',
      n: 'Große Anhänge über den KAS',
      kurz: 'Eine Nachricht ist größer als 15 MiB. Ihr Inhalt geht verschlüsselt über den KOM-LE Attachment Service (KAS).',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'cm', m: 'Nachricht über 15 MiB', pk: 'SMTP', d: 'Die Praxis verschickt eine Nachricht, die größer als 15 MiB ist. Der Mail Server nimmt höchstens 21 MiB an. Für große Inhalte gibt es deshalb den KAS, den KOM-LE Attachment Service.', afos: ['A_24022-02'] },
        { von: 'cm', nach: 'kas', m: 'Inhalt verschlüsselt ablegen', pk: 'HTTPS', d: 'Das Clientmodul verschlüsselt den Inhalt als Ganzes und lädt ihn auf den KAS. Dort meldet es sich mit denselben Zugangsdaten an wie beim Mail Server. Erreichbar ist der KAS nur über TLS mit gegenseitiger Authentisierung über Zertifikate der TI.', afos: ['A_19359-11', 'A_21386-02', 'A_19377'] },
        { von: 'kas', nach: 'cm', m: 'Link zum Abruf', pk: 'HTTPS', d: 'Der KAS erzeugt für die abgelegten Daten einen https-Link mit einer zufälligen, eindeutigen Kennung.', afos: ['A_19380-04'] },
        { von: 'cm', nach: 'mail', m: 'Kleine Nachricht mit Abrufdaten', pk: 'SMTP über TLS', d: 'In der Nachricht ersetzt das Clientmodul den Inhalt durch eine Struktur mit den Angaben zum Abruf. Diese kleine Nachricht signiert und verschlüsselt es wie jede KIM-Nachricht und schickt sie ab.', afos: ['A_19359-11'] },
        { von: 'ext:empf', nach: 'kas', m: 'Inhalt herunterladen', pk: 'HTTPS', d: 'Das Clientmodul des Empfängers lädt den Inhalt über den Link herunter und entschlüsselt ihn. Ruft jemand ab, der nicht als Empfänger hinterlegt ist, verweigert der KAS den Zugriff. So sind Nachrichten von mehreren hundert Megabyte möglich.', afos: ['A_22410-01'] },
        { bei: 'kas', m: 'Nach Ablauf löschen', d: 'Der Anbieter löscht die abgelegten Daten nach Ablauf ihrer Gültigkeit und einer zusätzlichen Karenzzeit.', afos: ['A_19385-03'] }
      ]
    }
  ]
});

/* ---------- Verzeichnisdienst ---------- */
TI.innen({
  node: 'vzd',
  kurz: 'Der Verzeichnisdienst ist das Adressbuch der TI: Er hält Einträge mit Telematik-ID, Zertifikaten und Fachdaten wie KIM-Adressen.',
  szenen: [
    {
      id: 'suche',
      n: 'So arbeitet der Verzeichnisdienst',
      kurz: 'Ein Eintrag entsteht, der KIM-Fachdienst ergänzt die KIM-Adresse, und ein Clientmodul findet darüber das Zertifikat.',
      lern: false,
      schritte: [
        { von: 'ext:kh', nach: 'admin', m: 'Eintrag anlegen', pk: 'Eintrag', d: 'Ein Kartenherausgeber oder eine beauftragte Organisation legt über die Schnittstelle I_Directory_Administration einen Eintrag an. Er enthält die Telematik-ID der Einrichtung, ihre eindeutige Kennung in der TI, und ihre Zertifikate. Die Zugangsgeheimnisse dafür erzeugt der Anbieter aus 128 Bit Zufall.', afos: ['A_18470'] },
        { von: 'admin', nach: 'ldap', m: 'Eintrag speichern', pk: 'Eintrag', d: 'Der Eintrag landet im LDAP-Verzeichnis. Jede Änderung an Einträgen wird protokolliert, die Protokolle bleiben 24 Monate verfügbar. Der Anbieter schützt die gespeicherten Daten gegen Verfälschung.', afos: ['TIP1-A_5548-01', 'TIP1-A_5546-01'] },
        { von: 'ext:kim', nach: 'fa', m: 'KIM-Adresse ergänzen', pk: 'REST', d: 'Registriert die Einrichtung ein KIM-Konto, ergänzt ihr KIM-Fachdienst die KIM-Adresse als Fachdaten am Eintrag. Er nutzt dafür die REST-Schnittstelle I_Directory_Application_Maintenance, gesichert mit TLS und beidseitiger Authentisierung.', afos: ['TIP1-A_5585', 'A_21376-01'] },
        { bei: 'fa', m: 'Nur der eigene Dienst', d: 'Der VZD prüft bei jedem Aufruf, ob das Zertifikat zu einem registrierten Fachdienst gehört und ob der Dienst nur seine eigenen Fachdaten ändert. Jede KIM-Adresse darf nur zu einem einzigen Eintrag gehören, sonst lehnt der VZD die Änderung ab.', afos: ['TIP1-A_5584', 'A_21826-01'] },
        { von: 'fa', nach: 'ldap', m: 'Fachdaten am Eintrag', pk: 'Eintrag', d: 'Jetzt steht die KIM-Adresse mit der KIM-Version am Eintrag der Einrichtung im LDAP-Verzeichnis.', afos: ['A_19591-02'] },
        { von: 'ext:clients', nach: 'ldap', m: 'Suche per LDAPS', pk: 'LDAPS', d: 'Ein KIM-Clientmodul sucht über die Schnittstelle I_Directory_Query das Zertifikat zu einer KIM-Adresse. LDAP ist ein Standardprotokoll für Verzeichnisse. Suchanfragen sind nur über LDAPS erlaubt, also LDAP mit TLS-Verschlüsselung.', afos: ['TIP1-A_5565', 'TIP1-A_5567'] },
        { bei: 'ldap', m: 'Suche absichern', d: 'Eine Suchanfrage liefert höchstens 100 Treffer. Eingeschleuste LDAP-Befehle (LDAP Injection) wehrt der VZD durch Prüfungen ab. Suchanfragen speichert und protokolliert er nicht, damit keine Profile entstehen, wer wen sucht.', afos: ['TIP1-A_5552', 'A_20331', 'TIP1-A_5549'] },
        { von: 'ldap', nach: 'ext:clients', m: 'Treffer mit Zertifikat', pk: 'LDAPS', d: 'Das Clientmodul bekommt den Eintrag mit dem Verschlüsselungszertifikat. Damit kann es die Nachricht für den Empfänger verschlüsseln.', afos: ['KOM-LE-A_2023'] }
      ]
    },
    {
      id: 'fhir',
      n: 'FHIR-Directory und Föderationsliste',
      kurz: 'Das FHIR-Directory übernimmt die Einträge, Einrichtungen ergänzen ihre Messenger-Adresse, und die Föderationsliste hält den TI-Messenger zusammen.',
      lern: false,
      schritte: [
        { von: 'ldap', nach: 'fhir', m: 'Einträge abgleichen', pk: 'Abgleich', d: 'Das FHIR-Directory ist ein zweites Verzeichnis im Format FHIR, einem Standard für Gesundheitsdaten. Es gleicht seine Einträge regelmäßig mit dem LDAP-Verzeichnis ab und erkennt dabei auch Einträge, die dort gelöscht wurden.', afos: ['AF_10047-01'] },
        { von: 'ext:tim', nach: 'fhir', m: 'Eigenen Eintrag ergänzen', pk: 'FHIR', d: 'Eine Einrichtung ergänzt ihren Eintrag, etwa um ihre TI-Messenger-Adresse. Sie meldet sich mit HBA oder SM(C)-B über einen Identity Provider an und erhält ein owner-access_token mit ihrer Telematik-ID. Ändern darf sie nur den eigenen Eintrag und dort nur Angaben, die nicht aus dem LDAP-Verzeichnis stammen.', afos: ['AF_10037-04', 'ML-123874'] },
        { von: 'ext:tim', nach: 'foed', m: 'Domain in die Föderationsliste', pk: 'FHIR', d: 'TI-Messenger-Anbieter tragen die Domains ihrer Messenger-Services über die Schnittstelle /tim-provider-services ein. Dafür brauchen sie ein gültiges provider-accesstoken vom OAuth-Server des VZD-Anbieters. Das FHIR-Directory prüft unter anderem Signatur, Gültigkeitszeit und Empfänger des Tokens.', afos: ['AF_10048-02', 'ML-123881', 'ML-136887'] },
        { von: 'foed', nach: 'ext:tim', m: 'Signierte Föderationsliste', pk: 'FHIR', d: 'Die Messenger-Proxys erhalten die signierte Liste und prüfen ihre Signatur. Damit erkennen sie, ob ein anderer Server zum TI-Messenger gehört.', afos: ['A_25632'] },
        { von: 'ext:vers', nach: 'fhir', m: 'Versicherte suchen', pk: 'FHIR', d: 'Auch Versicherte suchen im FHIR-Directory, mit dem TI-M Client ePA in der ePA-App. Der Client tauscht dafür ein Matrix-OpenID-Token seines Homeservers beim Auth-Service gegen ein search-access_token. Versicherte bekommen Zugriff auf den Endpunkt /fdv/search, alle anderen auf /search.', afos: ['AF_10036-04', 'AF_10219-02'] },
        { von: 'fhir', nach: 'ext:tim', m: 'Treffer für Mitarbeitende', pk: 'FHIR', d: 'Auch Mitarbeitende im Gesundheitswesen suchen, mit ihrem TI-M Client über den Endpunkt /search. Durchsucht werden HealthcareServiceDirectory, PractitionerRoleDirectory und EndpointDirectory. Ihr Zugriffstoken muss als Empfänger den Server des FHIR-Directory und den Endpunkt /search nennen.', afos: ['AF_10036-04', 'ML-123485'] }
      ]
    },
    {
      id: 'sperre',
      n: 'Ein Zertifikat wird ungültig',
      kurz: 'Der VZD prüft täglich die gespeicherten Zertifikate. Ein gesperrtes Zertifikat verschwindet, ein Clientmodul findet es nicht mehr.',
      lern: false,
      schritte: [
        { bei: 'admin', m: 'Täglich prüfen', d: 'Der VZD prüft täglich Ablaufdatum und Sperrstatus der gespeicherten Zertifikate über OCSP, einen Online-Prüfdienst für Zertifikate. Auch den Gültigkeitszeitraum prüft er regelmäßig und passt die Einträge daran an.', afos: ['TIP1-A_5547-01', 'A_23179'] },
        { bei: 'admin', m: 'Gesperrt: sofort löschen', d: 'Angenommen, das Zertifikat einer Einrichtung wurde gesperrt. Die Prüfung meldet es als ungültig, und der VZD löscht es sofort.', afos: ['TIP1-A_5547-01'] },
        { von: 'admin', nach: 'ldap', m: 'Eintrag ohne das Zertifikat', pk: 'Eintrag', d: 'Im LDAP-Verzeichnis steht das gesperrte Zertifikat danach nicht mehr. Die Änderung wird protokolliert.', afos: ['TIP1-A_5548-01'] },
        { von: 'ext:clients', nach: 'ldap', m: 'Suche nach dem Empfänger', pk: 'LDAPS', d: 'Ein KIM-Clientmodul will der Einrichtung eine Nachricht schicken und sucht ihr Verschlüsselungszertifikat.', afos: ['KOM-LE-A_2023'] },
        { von: 'ldap', nach: 'ext:clients', m: 'Kein gültiges Zertifikat', pk: 'LDAPS', d: 'Die Suche liefert kein Verschlüsselungszertifikat mehr. Gibt es für keinen Empfänger eines, bricht das Clientmodul den Versand mit dem Code 451 ab. Das gesperrte Zertifikat wird so nicht mehr für neue Nachrichten genutzt.', afos: ['KOM-LE-A_2025-02'] }
      ]
    }
  ]
});

/* ---------- TI-Messenger ---------- */
TI.innen({
  node: 'tim',
  kurz: 'Der TI-Messenger ist der Sofortnachrichtendienst der TI auf Basis von Matrix. Viele Messenger-Services bilden über eine Föderationsliste einen geschlossenen Verbund.',
  szenen: [
    {
      id: 'nachricht',
      n: 'So arbeitet der TI-Messenger',
      kurz: 'Eine Ärztin schreibt einer Klinik, deren Messenger-Service bei einem anderen Anbieter läuft.',
      lern: false,
      schritte: [
        { von: 'ext:praxis', nach: 'client', m: 'App entsperren', pk: 'Anmeldung', d: 'Eine Ärztin öffnet den TI-M Client Pro auf ihrem Gerät. Zum Entsperren bietet die App mindestens ein Verfahren mit mehreren Faktoren an. Schlüssel und Token liegen so, dass sie nicht in andere Speicher ausgelagert werden können.', afos: ['A_26023-01', 'A_25570'] },
        { von: 'client', nach: 'ext:vzd', m: 'Klinik suchen', pk: 'FHIR', d: 'Sie sucht die Klinik im FHIR-Directory des Verzeichnisdienstes. Mit dem FHIR-Directory und dem Fachdienst spricht der Client nur über TLS.', afos: ['A_25573', 'AF_10036-04'] },
        { bei: 'client', m: 'Ende-zu-Ende verschlüsseln', d: 'Die App verschlüsselt die Nachricht lokal auf dem Gerät. Dafür nutzt sie die Matrix-Verfahren Olm für einzelne Geräte und Megolm für Räume mit mehreren Teilnehmenden.', afos: ['A_25559'] },
        { von: 'client', nach: 'proxy', m: 'Senden über den Proxy', pk: 'Matrix', d: 'Die App schickt die verschlüsselte Nachricht an ihren Messenger-Service. Der gesamte Verkehr des Homeservers läuft über den Messenger-Proxy, und der lässt nur zugelassene Clients zu.', afos: ['A_25378-01'] },
        { von: 'proxy', nach: 'hs', m: 'An den Homeserver', pk: 'Matrix', d: 'Der Matrix-Homeserver verwaltet Konten und Räume. Er setzt die Matrix-Spezifikation in Version 1.17 um, mit der Schnittstelle zwischen Client und Server. Seine Zugriffstoken gelten höchstens 24 Stunden.', afos: ['A_25641-02', 'A_25530', 'A_25352'] },
        { von: 'hs', nach: 'proxy', m: 'Weiter zum anderen Server', pk: 'Matrix', d: 'Die Klinik nutzt einen anderen Anbieter. Der Homeserver schickt die Nachricht über die Schnittstelle zwischen Servern weiter, diesen Austausch nennt man Föderation. Auch dieser Weg läuft über den Messenger-Proxy.', afos: ['A_25344', 'A_25378-01'] },
        { von: 'ext:vzd', nach: 'proxy', m: 'Signierte Föderationsliste', pk: 'FHIR', d: 'Der Proxy hält die Föderationsliste aus dem FHIR-Directory bereit, sie darf ein Höchstalter nicht überschreiten. Ihre Signatur prüft er mit dem Signaturzertifikat aus dem Kopf der Liste, dessen Gültigkeit über einen OCSP-Responder.', afos: ['A_25632', 'A_25635', 'A_25636'] },
        { bei: 'proxy', m: 'Gehört der Server zum Verbund?', d: 'Anhand der Liste prüft der Proxy, ob der Zielserver zum TI-Messenger gehört. Nur dann geht die Nachricht hinaus. Brücken zu anderen Messenger-Protokollen bietet der Fachdienst nicht an.', afos: ['AF_10064-02', 'A_25528'] },
        { von: 'proxy', nach: 'ext:foed', m: 'Zum Messenger-Service der Klinik', pk: 'Matrix', d: 'Die Nachricht erreicht den Messenger-Service der Klinik. Erst die App der Empfängerin oder des Empfängers entschlüsselt sie wieder, lokal auf dem Gerät.' }
      ]
    },
    {
      id: 'organisation',
      n: 'Eine Organisation kommt dazu',
      kurz: 'Eine Praxis registriert sich bei einem Anbieter, bekommt ein Org-Admin-Konto und einen eigenen Messenger-Service.',
      lern: false,
      schritte: [
        { bei: 'ext:praxis', m: 'Praxis will TI-M nutzen', d: 'Eine Praxis möchte den TI-Messenger nutzen und wendet sich an einen TI-Messenger-Anbieter. Dessen Registrierungs-Dienst ist die zentrale Verwaltung beim Anbieter.' },
        { von: 'ext:idpd', nach: 'reg', m: 'Identität mit der SMC-B', pk: 'Token', d: 'Registriert sich eine Organisation zum ersten Mal, muss der Anbieter ihre Identität mit ihrer SM(C)-B feststellen. Der Registrierungs-Dienst unterstützt dafür mindestens die Anmeldung mit der SMC-B, etwa über den zentralen IDP-Dienst.', afos: ['A_25354', 'A_25309', 'A_25357-01'] },
        { von: 'ext:vzd', nach: 'reg', m: 'Oder: KIM-Adresse prüfen', pk: 'LDAP', d: 'Weist sich die Organisation stattdessen über ihre KIM-Adresse aus, ermittelt der Registrierungs-Dienst dazu Telematik-ID und Art der Einrichtung (ProfessionOID) aus dem LDAP-Verzeichnisdienst. Die ProfessionOID prüft er. Das LDAP-Verzeichnis gehört wie das FHIR-Directory zum Verzeichnisdienst (VZD).', afos: ['A_25369'] },
        { von: 'reg', nach: 'orgadmin', m: 'Org-Admin-Konto anlegen', pk: 'Konto', d: 'Nach bestätigter Identität legt der Registrierungs-Dienst ein Org-Admin-Konto an. Telematik-ID und ProfessionOID sind darin unveränderlich gespeichert.', afos: ['A_25370'] },
        { von: 'orgadmin', nach: 'reg', m: 'Messenger-Service registrieren', pk: 'Auftrag', d: 'Für die Rolle Org-Admin meldet sich die zuständige Person eigens an. Dann registriert sie einen Messenger-Service, und zwar nur für die eigene Organisation.', afos: ['A_26396', 'A_25356'] },
        { von: 'reg', nach: 'ext:vzd', m: 'Domain in die Föderationsliste', pk: 'FHIR', d: 'Der Registrierungs-Dienst stellt den Messenger-Service bereit und pflegt seine Domain in der Föderationsliste im FHIR-Directory. Erst damit erkennen die Messenger-Proxys den neuen Server als Teil des Verbunds.', afos: ['AF_10048-02'] },
        { von: 'orgadmin', nach: 'hs', m: 'Nutzer und Geräte verwalten', pk: 'Matrix', d: 'Im Org-Admin-Client verwaltet die Administration Nutzerkonten und Geräte: Nutzer auflisten, löschen oder dauerhaft deaktivieren, Geräte anzeigen und entfernen. Verwaltung und Kommunikation haben getrennte Oberflächen.', afos: ['A_26394-01', 'A_26395', 'A_25601'] },
        { von: 'orgadmin', nach: 'ext:vzd', m: 'Eintrag im FHIR-Directory', pk: 'FHIR', d: 'In TI-M Pro pflegt die Administration mit dem Org-Admin-Client auch die Einträge der Organisation im FHIR-Directory. Nutzer in der Rolle User oder User-HBA haben keine Verwaltungsfunktionen.', afos: ['AF_10037-04', 'A_30239'] }
      ]
    },
    {
      id: 'epa',
      n: 'TI-M ePA: Versicherte schreiben ihrer Praxis',
      kurz: 'Versicherte nutzen den Messenger in der ePA-App ihrer Kasse, mit eigenen Schutzregeln.',
      lern: false,
      schritte: [
        { von: 'ext:vers', nach: 'epa', m: 'Messenger in der ePA-App', pk: 'Matrix', d: 'Den Messenger-Service für Versicherte stellt immer die Krankenkasse bereit, nur Kostenträger dürfen das. Versicherte nutzen den TI-M Client ePA in der ePA-App ihrer Kasse.', afos: ['A_25690'] },
        { von: 'epa', nach: 'ext:idp', m: 'Anmelden über den IdP der Kasse', pk: 'OIDC', d: 'Angemeldet wird über den sektoralen Identity Provider der Kasse, der die GesundheitsID ausgibt. Unterstützt werden muss OpenID Connect, ein Standard für Anmeldungen, mit Pushed Authorization Requests.', afos: ['A_25696'] },
        { von: 'epa', nach: 'ext:vzd', m: 'Praxis suchen', pk: 'FHIR', d: 'Die Versicherte sucht ihre Praxis im FHIR-Directory. Der TI-M Client ePA nutzt dafür den eigenen Endpunkt /fdv/search.', afos: ['A_25681-01'] },
        { bei: 'epa', m: 'Schutzregeln für Versicherte', d: 'Räume, die öffentlich oder unverschlüsselt wären, lehnt der Fachdienst mit HTTP 400 und dem Fehler M_INVALID_ROOM_STATE ab. Einladungen, bei denen Absender und Empfänger Versicherte sind, unterbindet er. Nutzerprofile gibt er über die Matrix-Nutzersuche nicht heraus.', afos: ['A_25996-02', 'A_25705', 'A_26375'] },
        { von: 'epa', nach: 'proxy', m: 'Einladung an die Praxis', pk: 'Matrix', d: 'Die Versicherte lädt die Praxis in einen Chat ein. Die Einladung läuft über den Messenger-Proxy, der auch bei Einladungen prüft, ob der andere Server zum Verbund gehört.', afos: ['A_25532-01'] },
        { von: 'proxy', nach: 'ext:foed', m: 'Zum Messenger-Service der Praxis', pk: 'Matrix', d: 'Die Einladung erreicht den Messenger-Service der Praxis. Die Nachrichten im gemeinsamen Raum sind Ende-zu-Ende-verschlüsselt, denn unverschlüsselte Räume gibt es in TI-M ePA nicht.' }
      ]
    }
  ]
});
