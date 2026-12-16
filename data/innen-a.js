/* Komponenten-Simulationen Teil A (Versicherte, Leistungserbringer, TI-Zugang, Kasse, Identität). */

/* ---------- Versicherten-App ---------- */
TI.innen({
  node: 'vers',
  kurz: 'Die Apps der Versicherten melden sich an und sprechen die Fachdienste über einen eigenen verschlüsselten Kanal bis in deren VAU an.',
  szenen: [
    {
      id: 'epa-app', n: 'So arbeitet die ePA-App', lern: false,
      kurz: 'Die ePA-App prüft die Nutzerin, baut den Kanal zum Aktensystem auf und meldet sie über die GesundheitsID an.',
      schritte: [
        { bei: 'geraet', m: 'Nutzerin am Gerät prüfen', d: 'Beim Start authentisiert die App die Nutzerin am Gerät, zum Beispiel über die Anmeldung am Betriebssystem oder per Biometrie. Schlüssel und Sitzungsdaten speichert sie nicht dauerhaft.', afos: ['A_20746', 'A_15252-02', 'A_15254-01'] },
        { von: 'epa-app', nach: 'kanal', m: 'Kanal zur VAU aufbauen', d: 'Für das Aktensystem baut die App einen zweiten verschlüsselten Kanal innerhalb von TLS auf. Er reicht bis in die VAU, die vertrauenswürdige Ausführungsumgebung des Aktensystems. Die Regeln dafür stehen im VAU-Protokoll aus gemSpec_Krypt.', afos: ['A_24557'], pk: 'VAU' },
        { von: 'kanal', nach: 'ext:aks', m: 'Anmeldung beim Aktensystem anfragen', d: 'Es gibt noch keine gültige Sitzung, also startet die App zuerst die Anmeldung. Sie schickt dem Aktensystem eine Anmeldeanfrage (Authorization Request) und nennt darin die Adresse (issuer) des IdP ihrer Kasse.', afos: ['A_15294-02', 'A_24829', 'A_24830'], pk: 'Anfrage' },
        { von: 'epa-app', nach: 'login', m: 'Authenticator des IdP aufrufen', d: 'Die App ruft über einen geprüften App-Link das Authenticator-Modul des sektoralen IdP auf. Den IdP betreibt die Kasse, er gibt die GesundheitsID aus, die digitale Identität der Versicherten.', afos: [], pk: 'App-Link' },
        { bei: 'ext:idp', m: 'Versicherte meldet sich an', d: 'Beim IdP meldet sich die Versicherte an. Er muss dafür die eGK mit NFC und PIN, die Online-Ausweisfunktion und die EUDI-Wallet unterstützen. Welches Verfahren sie nutzt, darf die Versicherte wählen.', afos: ['A_22712', 'A_22713', 'A_28990', 'A_23623'] },
        { von: 'ext:idp', nach: 'login', m: 'Autorisierungscode per App2App', d: 'Das Authenticator-Modul gibt der App direkt von App zu App (App2App) nur einen Autorisierungscode zurück. Das ID-Token mit den Angaben zur Person läuft nicht über die App.', afos: ['A_23086'], pk: 'Code' },
        { von: 'kanal', nach: 'ext:aks', m: 'Code an den Authorization Server', d: 'Die App leitet den Code an den Authorization Server des Aktensystems weiter. Das ID-Token holt sich der Authorization Server danach selbst beim IdP.', afos: ['A_24831'], pk: 'Code' },
        { von: 'epa-app', nach: 'kanal', m: 'Neues Gerät registrieren', d: 'Nutzt die Versicherte ein neues Gerät, registriert die App es beim Aktensystem. Die Versicherte bestätigt das Gerät mit einem Code, den sie per E-Mail erhält.', afos: ['A_25293', 'A_25237'], pk: 'Gerät' },
        { von: 'kanal', nach: 'ext:aks', m: 'Akte nutzen, alles verschlüsselt', d: 'Jetzt kann die Versicherte ihre Akte nutzen. Alle Anfragen an die Aktenkontoverwaltung verschlüsselt die App mit den ausgehandelten Sitzungsschlüsseln, die Antworten entschlüsselt sie.', afos: ['A_15304-02'], pk: 'verschlüsselt' }
      ]
    },
    {
      id: 'erp-egk', n: 'E-Rezept-App: Anmeldung mit der eGK', lern: false,
      kurz: 'Die E-Rezept-App meldet sich mit eGK und PIN am IDP-Dienst an und ruft dann die Rezepte ab.',
      schritte: [
        { von: 'erp-app', nach: 'egk-login', m: 'Anmeldung anstoßen', d: 'Die Versicherte öffnet ihre Rezepte. Ohne gültiges ACCESS_TOKEN startet die App die Anmeldung. Vorher bildet sie einen geheimen CODE_VERIFIER und daraus die CODE_CHALLENGE (PKCE). So kann nur diese App den Code später einlösen.', afos: ['A_20117-01', 'A_20167-02', 'A_20309'], pk: 'Auftrag' },
        { von: 'egk-login', nach: 'ext:idpd', m: 'Discovery Document laden', d: 'Das Authenticator-Modul braucht das Discovery Document des IDP-Dienstes mit dessen Endpunkten und Schlüsseln. Es liest es spätestens alle 24 Stunden neu ein und prüft die Signatur mit dem Zertifikat C.FD.SIG.', afos: ['A_20613', 'A_20614'], pk: 'Discovery' },
        { von: 'egk-login', nach: 'ext:idpd', m: 'Authorization Request', d: 'Zuerst prüft das Modul, ob ein gültiges SSO_TOKEN vorliegt, damit ginge es ohne Karte. Hier gibt es keines. Also schickt es den Authorization Request mit der CODE_CHALLENGE und dem Verfahren S256.', afos: ['A_20917', 'A_20601-02'], pk: 'Anfrage' },
        { von: 'ext:idpd', nach: 'egk-login', m: 'CHALLENGE_TOKEN und Einwilligung', d: 'Der IDP-Dienst antwortet mit einem CHALLENGE_TOKEN und dem user_consent, der Liste der Daten, die weitergegeben werden. Das Modul prüft die Signatur des CHALLENGE_TOKEN mit dem Schlüssel PUK_AUTH aus dem Discovery Document.', afos: ['A_20600', 'A_19908-01'], pk: 'Challenge' },
        { von: 'egk-login', nach: 'ext:egk', m: 'PIN abfragen, Challenge signieren', d: 'Die App zeigt den user_consent und fragt die PIN der eGK ab. Dann signiert die eGK den Hashwert des CHALLENGE_TOKEN mit dem Schlüssel zu ihrem Zertifikat C.CH.AUT. Ohne richtige PIN gibt die Karte den Schlüssel nicht frei.', afos: ['A_20525', 'A_20700-07'], pk: 'Hashwert' },
        { von: 'egk-login', nach: 'ext:idpd', m: 'Signierte Challenge senden', d: 'Das Modul packt die Signatur mit dem Zertifikat der Karte in ein signiertes JSON-Objekt (JWS). Dieses verschlüsselt es für den IDP-Dienst (JWE an PuK_IDP_ENC) und schickt es per POST.', afos: ['A_20526-01'], pk: 'JWE' },
        { von: 'ext:idpd', nach: 'egk-login', m: 'Code und SSO_TOKEN', d: 'Der IDP-Dienst antwortet mit einer Weiterleitung, die den AUTHORIZATION_CODE enthält, dazu kommt ein SSO_TOKEN. Das Modul nimmt das SSO_TOKEN nur innerhalb der TLS-Verbindung an und speichert es geschützt.', afos: ['A_20284-01', 'A_21322'], pk: 'Code' },
        { von: 'egk-login', nach: 'erp-app', m: 'Code einlösen, Token erhalten', d: 'Das Modul gibt den Code an die App. Sie erzeugt einen zufälligen Token-Key und schickt Code und KEY_VERIFIER an den Token-Endpunkt. Das ACCESS_TOKEN, das zurückkommt, entschlüsselt sie mit dem Token-Key.', afos: ['A_20527', 'A_21323', 'A_20529-01', 'A_20283-01'], pk: 'ACCESS_TOKEN' },
        { von: 'kanal', nach: 'ext:erp', m: 'Rezepte abrufen im VAU-Kanal', d: 'Für alle Zugriffe auf Rezepte nutzt die App den sicheren Kanal zur VAU des E-Rezept-Fachdienstes. Darin reicht sie das ACCESS_TOKEN ein und ruft die Liste ihrer E-Rezepte ab.', afos: ['A_19740-01', 'A_20602'], pk: 'ACCESS_TOKEN' }
      ]
    },
    {
      id: 'falsche-challenge', n: 'Angriff: Ein falscher Server schickt die Challenge', lern: false,
      kurz: 'Ein falscher Server gibt sich als IDP-Dienst aus. Die Signaturprüfung stoppt die Anmeldung, bevor die eGK etwas signiert.',
      schritte: [
        { von: 'erp-app', nach: 'egk-login', m: 'Anmeldung anstoßen', d: 'Die App braucht ein ACCESS_TOKEN und startet die Anmeldung wie gewohnt.', afos: ['A_20117-01'], pk: 'Auftrag' },
        { von: 'ext:idpd', nach: 'egk-login', m: 'Challenge vom falschen Server', d: 'Ein falscher Server gibt sich als IDP-Dienst aus. Seine Antwort sieht aus wie gewohnt: ein CHALLENGE_TOKEN mit user_consent. Signiert ist es aber nicht mit dem Schlüssel des IDP-Dienstes.', afos: ['A_20600'], pk: 'Challenge' },
        { bei: 'egk-login', m: 'Signaturprüfung schlägt fehl', d: 'Die Signatur passt nicht zum Schlüssel PUK_AUTH aus dem geprüften Discovery Document. Das Modul bricht ab, bevor es die PIN abfragt und die eGK etwas signiert.', afos: ['A_19908-01', 'A_20614'] },
        { von: 'egk-login', nach: 'erp-app', m: 'Abbruch melden', d: 'Die App zeigt einen Fehler. Weil die Karte nicht benutzt wurde, hat der falsche Server keine Signatur der Versicherten in der Hand.', afos: ['A_19908-01'], pk: 'Fehler' }
      ]
    }
  ]
});

/* ---------- eGK ---------- */
TI.innen({
  node: 'egk',
  kurz: 'Die eGK ist eine Chipkarte mit eigenem Betriebssystem. Sie hält die Stammdaten offen lesbar und schützt Schlüssel mit PIN oder PACE.',
  szenen: [
    {
      id: 'einlesen', n: 'So arbeitet die eGK beim Einlesen', lern: false,
      kurz: 'In der Praxis liest das Kartenterminal die Stammdaten. Geschützte Daten gibt die Karte erst nach einer Prüfung von Karte zu Karte frei.',
      schritte: [
        { von: 'ext:praxis', nach: 'chip', m: 'Karte steckt im Kartenterminal', d: 'Die Patientin legt ihre eGK vor, die Karte steckt im Kartenterminal der Praxis. Auf dem Chip läuft ein Kartenbetriebssystem (COS) nach Vorgabe der gematik. Darauf liegen Ordner (DF), Dateien (EF), Schlüssel und PINs.', afos: [], pk: 'Kontakt' },
        { von: 'chip', nach: 'vsd', m: 'Ordner DF.HCA mit den Stammdaten', d: 'Die Versichertenstammdaten liegen im Ordner DF.HCA. Die persönlichen Daten stehen in EF.PD mit mindestens 850 Byte, die Versicherungsdaten in EF.VD mit mindestens 1250 Byte.', afos: ['VSDM-A_2965', 'VSDM-A_2966'] },
        { von: 'vsd', nach: 'ext:praxis', m: 'EF.PD und EF.VD lesen', d: 'Diese Bereiche sind jederzeit ohne Authentisierung lesbar, ebenso der Prüfungsnachweis und das Statusfeld. Die Daten sind gepackt, aber nicht verschlüsselt.', afos: ['VSDM-A_2971'], pk: 'Stammdaten' },
        { von: 'ext:praxis', nach: 'chip', m: 'Karte prüft Karte', d: 'Die geschützten Versichertendaten in EF.GVD gibt die eGK erst nach einer Card-to-Card-Authentisierung frei. Dabei prüfen sich die eGK und ein HBA oder eine SMC-B gegenseitig. Lesen dürfen nur berechtigte Rollen.', afos: ['VSDM-A_2972'], pk: 'Card-to-Card' },
        { von: 'vsd', nach: 'ext:praxis', m: 'EF.GVD freigegeben', d: 'Erst jetzt liefert die Karte die geschützten Versichertendaten an die Praxis.', afos: ['VSDM-A_2972'], pk: 'EF.GVD' },
        { von: 'ext:praxis', nach: 'vsd', m: 'VSDM 1: Karte online aktualisieren', d: 'Beim Online-Abgleich nach VSDM 1 können neue Stammdaten der Kasse auf die Karte kommen, etwa nach einem Umzug. Der Stammdatendienst überträgt sie integritätsgeschützt und Ende-zu-Ende-verschlüsselt bis auf die Karte. Für den Nachweis der Prüfung hat die Karte einen eigenen Bereich mit mindestens 300 Byte.', afos: ['VSDM-A_2994', 'VSDM-A_2968'], pk: 'Update' },
        { bei: 'vsd', m: 'VSDM 2.0: nur noch lesen', d: 'Mit VSDM 2.0 werden die Daten auf der Karte nicht mehr aktualisiert. Das Primärsystem liest sie nur noch, wenn der Fachdienst nicht erreichbar ist, damit die Abrechnung über ein Ersatzverfahren möglich bleibt.', afos: ['A_28038'] }
      ]
    },
    {
      id: 'popp', n: 'Echtheit zeigen ohne PIN (PoPP)', lern: false,
      kurz: 'Für einen Nachweis des Versorgungskontexts prüft der PoPP-Dienst die Karte über ihr CV-Zertifikat. Eine PIN braucht es dafür nicht.',
      schritte: [
        { von: 'ext:praxis', nach: 'chip', m: 'Kommandos des PoPP-Dienstes', d: 'Die Praxis braucht ein PoPP-Token (Proof of Patient Presence) als Nachweis, dass die Patientin da ist. Die eGK steckt im eHealth-Kartenterminal. Der PoPP-Client leitet die Kommandos des PoPP-Dienstes über den Konnektor an die Karte.', afos: ['AF_10393'], pk: 'APDUs' },
        { von: 'chip', nach: 'keys', m: 'CV-Zertifikat lesen', d: 'Auf oberster Ebene liegt das CV-Zertifikat der Karte, ein Zertifikat, das Chipkarten selbst prüfen können. Über die Kontakte darf es jeder lesen. Schreiben darf es nur das Kartenmanagementsystem des Herausgebers.', afos: ['Card-G2-A_2364-01'], pk: 'CV-Zertifikat' },
        { bei: 'keys', m: 'Kartenschlüssel ohne PIN nutzen', d: 'Zum CV-Zertifikat gehört ein privater Schlüssel auf elliptischen Kurven (brainpoolP256r1). Über die Kontakte darf die Karte ihn ohne Bedingung nutzen, also ohne PIN. So zeigt sie, dass sie eine echte eGK ist.', afos: ['Card-G2-A_2377-01'] },
        { von: 'chip', nach: 'ext:praxis', m: 'Antworten an den PoPP-Dienst', d: 'Die Antworten der Karte gehen über den Konnektor zurück an den PoPP-Dienst. Er prüft mit dem CV-Zertifikat, dass es eine echte eGK ist.', afos: ['AF_10393'], pk: 'Antwort' },
        { von: 'chip', nach: 'keys', m: 'Zertifikat C.CH.AUT lesen', d: 'Danach liest der Dienst das Authentisierungszertifikat C.CH.AUT aus dem Ordner DF.ESIGN. Er prüft den Aussteller laut TSL, die Gültigkeit und den Sperrstatus per OCSP. Erst dann stellt er das Token aus.', afos: ['Card-G2-A_3603', 'A_27130'], pk: 'C.CH.AUT' },
        { bei: 'chip', m: 'Kontaktlos nur nach PACE', d: 'Liegt die Karte kontaktlos an einem Lesegerät, gilt dasselbe nur nach PACE. Dieses Protokoll baut mit der Kartenzugangsnummer (CAN) zuerst einen geschützten Kanal auf. Die Angaben dafür stehen in EF.CardAccess, die immer lesbar ist.', afos: ['Card-G2-A_2364-01', 'Card-G2-A_2377-01', 'Card-G2-A_3200'] }
      ]
    },
    {
      id: 'nfc-pin', n: 'NFC mit PIN für die E-Rezept-App', lern: false,
      kurz: 'Die App spricht die Karte kontaktlos an. Erst PACE, dann die PIN, dann signiert die Karte. Nach drei falschen PINs ist Schluss.',
      schritte: [
        { von: 'ext:vers', nach: 'chip', m: 'Kontaktlos ansprechen', d: 'Die Versicherte hält die eGK an ihr Smartphone. Das Betriebssystem der Karte muss die kontaktlose Schnittstelle (NFC) unterstützen.', afos: ['Card-G2-A_2975'], pk: 'NFC' },
        { von: 'chip', nach: 'ext:vers', m: 'EF.CardAccess lesen', d: 'Die Datei EF.CardAccess ist immer lesbar. Sie enthält die Angaben, die ein Lesegerät für das Protokoll PACE braucht.', afos: ['Card-G2-A_3200'], pk: 'CardAccess' },
        { von: 'ext:vers', nach: 'chip', m: 'PACE mit der CAN', d: 'Mit der Kartenzugangsnummer (CAN) baut die App per PACE einen geschützten Kanal auf. Auf der Karte gehört dazu das Objekt SK.CAN, dessen Wert bei der Personalisierung eingetragen wird. Erlaubt ist dafür nur das Kommando General Authenticate.', afos: ['Card-G2-A_2862'], pk: 'PACE' },
        { von: 'chip', nach: 'pin', m: 'PIN prüfen', d: 'Die Versicherte gibt ihre PIN ein. Die PIN.CH hat 6 bis 8 Ziffern. Kontaktlos nimmt die Karte PIN-Kommandos nur nach PACE an.', afos: ['Card-G2-A_2372-01', 'Card-G2-A_3210'], pk: 'PIN' },
        { von: 'pin', nach: 'keys', m: 'Schlüssel freigeben', d: 'Mit der richtigen PIN gibt die Karte den privaten Schlüssel zum Zertifikat C.CH.AUT im Ordner DF.ESIGN frei.', afos: ['Card-G2-A_3611-01'] },
        { von: 'chip', nach: 'ext:vers', m: 'Signierte Challenge zurück', d: 'Die Karte signiert den Hashwert der Challenge des IDP-Dienstes und gibt die Signatur an die App zurück. Die App schickt sie mit dem Zertifikat C.CH.AUT an den IDP-Dienst.', afos: ['A_20700-07'], pk: 'Signatur' },
        { bei: 'pin', m: 'Störfall: dreimal falsch', d: 'Der Fehlbedienungszähler der PIN startet bei 3. Nach drei falschen Eingaben ist die PIN gesperrt. Mit der PUK (8 Ziffern) lässt sie sich wieder entsperren, das geht zehnmal.', afos: ['Card-G2-A_2372-01', 'Card-G2-A_3210'] }
      ]
    }
  ]
});

/* ---------- Apotheke ---------- */
TI.innen({
  node: 'apo',
  kurz: 'Das Apothekenverwaltungssystem ruft E-Rezepte per Token oder per eGK ab, meldet die Abgabe und erhält eine signierte Quittung.',
  szenen: [
    {
      id: 'token', n: 'So arbeitet die Apotheke: Rezept per Token', lern: false,
      kurz: 'Die Apotheke meldet sich mit der SMC-B an, ruft das Rezept mit dem AccessCode ab und schließt es nach der Abgabe.',
      schritte: [
        { von: 'ext:vers', nach: 'abruf', m: 'Token aus App oder Ausdruck', d: 'Die Versicherte zeigt den E-Rezept-Token in der App oder auf dem Ausdruck. Er enthält die Kennung des Rezepts und einen Zugriffscode (AccessCode). Das Apothekenverwaltungssystem (AVS) lässt den Token auswählen.', afos: ['A_19293'], pk: 'Token' },
        { von: 'smcb', nach: 'ext:kon', m: 'Zertifikat der SMC-B lesen', d: 'Am Fachdienst meldet sich die Apotheke mit ihrer SMC-B an, der Karte der Einrichtung. Das AVS liest dafür das Authentisierungszertifikat C.HCI.AUT mit der Konnektor-Operation ReadCardCertificate.', afos: ['A_20666-02'], pk: 'C.HCI.AUT' },
        { von: 'smcb', nach: 'ext:idpd', m: 'Anmeldung am IDP-Dienst', d: 'Das AVS fragt beim zentralen IDP-Dienst eine Anmeldung an. Der IDP-Dienst stellt eine Aufgabe (Challenge), die nur die echte Karte lösen kann.', afos: [], pk: 'Anfrage' },
        { von: 'smcb', nach: 'ext:kon', m: 'Challenge mit der SMC-B signieren', d: 'Das AVS lässt die Challenge über den Konnektor mit der SMC-B signieren und schickt die Signatur an den IDP-Dienst.', afos: ['A_20665-02'], pk: 'Challenge' },
        { von: 'ext:idpd', nach: 'smcb', m: 'Code und ACCESS_TOKEN', d: 'Den AUTHORIZATION_CODE nimmt das AVS nur über die TLS-Verbindung an, die es selbst aufgebaut hat. Das ACCESS_TOKEN vom Token-Endpunkt entschlüsselt es mit seinem Token Key. Es geht bei jedem Aufruf des Fachdienstes mit.', afos: ['A_20668-01', 'A_20673-02'], pk: 'ACCESS_TOKEN' },
        { von: 'abruf', nach: 'ext:kon', m: 'Rezept abrufen ($accept)', d: 'Mit POST /Task/<id>/$accept und dem AccessCode ruft das AVS das Rezept ab. Die Antwort enthält das signierte Rezept und ein Geheimnis (Secret) für die weiteren Schritte. Die qualifizierte Signatur kann das AVS prüfen.', afos: ['A_19558-01', 'A_19745-01'], pk: '$accept' },
        { von: 'abgabe', nach: 'ext:kon', m: 'Abgabe melden ($dispense)', d: 'Nach der Abgabe übermittelt das AVS mit POST /Task/<id>/$dispense und dem Secret die Abgabedaten (Dispensierinformationen).', afos: ['A_26346-01'], pk: '$dispense' },
        { von: 'abgabe', nach: 'ext:kon', m: 'Abschließen ($close)', d: 'Mit POST /Task/<id>/$close und dem Secret schließt das AVS den Vorgang ab. Für jede abschließend bearbeitete Verordnung muss es die Quittung abrufen.', afos: ['A_19289-03', 'A_27840'], pk: '$close' },
        { von: 'ext:kon', nach: 'abgabe', m: 'Quittung prüfen lassen', d: 'Der Fachdienst stellt eine signierte Quittung aus. Ihre Signatur kann das AVS mit der Konnektor-Operation VerifyDocument prüfen lassen.', afos: ['A_20766'], pk: 'Quittung' }
      ]
    },
    {
      id: 'egk', n: 'Rezepte per eGK abrufen', lern: false,
      kurz: 'Ohne Token liest die Apotheke die eGK und fragt mit dem Prüfungsnachweis oder einem PoPP-Token alle Rezepte der Person ab.',
      schritte: [
        { von: 'ext:egk', nach: 'kt', m: 'eGK ins Kartenterminal', d: 'Die Versicherte steckt ihre eGK in das eHealth-Kartenterminal der Apotheke. Der Konnektor spricht das Terminal über TLS im lokalen Netz an.', afos: [], pk: 'eGK' },
        { von: 'abruf', nach: 'ext:kon', m: 'ReadVSD mit Onlineprüfung', d: 'Das AVS ruft die Konnektor-Operation ReadVSD auf, mit Onlineprüfung und Rückgabe des Prüfungsnachweises (PNW).', afos: ['A_22435'], pk: 'ReadVSD' },
        { von: 'kt', nach: 'ext:kon', m: 'Karte lesen', d: 'Der Konnektor liest die Stammdaten über das Kartenterminal von der Karte.', afos: [], pk: 'Stammdaten' },
        { von: 'ext:kon', nach: 'abruf', m: 'Stammdaten und Prüfungsnachweis', d: 'Das AVS erhält die Versichertenstammdaten und den Prüfungsnachweis der Onlineprüfung.', afos: ['A_22435'], pk: 'PNW' },
        { von: 'abruf', nach: 'ext:kon', m: 'Rezepte der Person abrufen', d: 'Das AVS ruft GET /Task auf und gibt dabei Prüfungsnachweis, Krankenversichertennummer (KVNR) und einen Hashwert (hcv) mit. Danach geht es weiter wie beim Abruf per Token.', afos: ['A_23449-02'], pk: 'GET /Task' },
        { von: 'abruf', nach: 'ext:kon', m: 'Alternative: PoPP-Token', d: 'Auf dem PoPP-Weg holt das AVS statt des Prüfungsnachweises ein PoPP-Token beim PoPP-Dienst. Es gibt das Token unverändert im Header X-PoPP-Token mit und erhält die Rezepte mit Task-ID und AccessCode.', afos: ['A_22435-02', 'A_22437-02'], pk: 'X-PoPP-Token' }
      ]
    },
    {
      id: 'in-abgabe', n: 'Störfall: Das Rezept ist schon in Abgabe', lern: false,
      kurz: 'Ein Rezept, das schon abgerufen wurde, nimmt der Fachdienst nicht ein zweites Mal an. Nicht belieferte Rezepte gibt die Apotheke zurück.',
      schritte: [
        { von: 'ext:vers', nach: 'abruf', m: 'Token noch einmal vorgelegt', d: 'Angenommen, das Rezept wurde schon abgerufen und steht im Fachdienst auf „in Abgabe“. Jetzt wird derselbe Token noch einmal eingelesen.', afos: ['A_19293'], pk: 'Token' },
        { von: 'abruf', nach: 'ext:kon', m: 'Rezept abrufen ($accept)', d: 'Das AVS ruft das Rezept wie gewohnt mit $accept und dem AccessCode ab.', afos: ['A_19558-01'], pk: '$accept' },
        { von: 'ext:kon', nach: 'abruf', m: 'Abgelehnt: 409 Conflict', d: 'Einen Task, der schon in Abgabe oder Bearbeitung ist, nimmt der Fachdienst nicht noch einmal an. Er antwortet mit Status 409 Conflict.', afos: ['A_19168-01'], pk: 'Fehler' },
        { von: 'abgabe', nach: 'ext:kon', m: 'Nicht beliefert: zurückgeben', d: 'Umgekehrt gilt: Hat eine Apotheke ein Rezept reserviert, aber nicht beliefert, muss ihr AVS die Rückgabe unterstützen. Sonst stünde das Rezept weiter auf „in Abgabe“, und keine andere Apotheke könnte es abrufen.', afos: ['A_23152'], pk: 'Rückgabe' }
      ]
    }
  ]
});

/* ---------- Praxis ---------- */
TI.innen({
  node: 'praxis',
  kurz: 'Das Primärsystem der Praxis verordnet E-Rezepte, arbeitet mit der ePA und ruft Stammdaten ab. Karten und Konnektor liefern Signatur und Zugang.',
  szenen: [
    {
      id: 'verordnen', n: 'So arbeitet die Praxis: E-Rezept verordnen', lern: false,
      kurz: 'Das Primärsystem meldet sich an, legt den Vorgang an, lässt das Rezept qualifiziert signieren und aktiviert es.',
      schritte: [
        { von: 'pvs', nach: 'ext:kon', m: 'Zertifikat der SMC-B lesen', d: 'Für den E-Rezept-Fachdienst meldet sich die Praxis mit ihrer SMC-B an. Das Primärsystem liest dafür das Authentisierungszertifikat C.HCI.AUT mit der Konnektor-Operation ReadCardCertificate.', afos: ['A_20666-02'], pk: 'C.HCI.AUT' },
        { von: 'pvs', nach: 'ext:idpd', m: 'Am IDP-Dienst anmelden', d: 'Die Challenge des zentralen IDP-Dienstes lässt das Primärsystem über den Konnektor mit der SMC-B signieren. Dafür bekommt es ein ACCESS_TOKEN für den Fachdienst.', afos: ['A_20665-02'], pk: 'Challenge' },
        { von: 'erp', nach: 'ext:kon', m: 'Vorgang anlegen', d: 'Das Primärsystem legt im E-Rezept-Fachdienst einen Vorgang (Task) an. Der Fachdienst erzeugt dabei die Rezept-ID.', afos: ['A_19019-01'], pk: 'Task' },
        { bei: 'erp', m: 'FHIR-Bundle erstellen', d: 'Das Rezept entsteht als strukturierter Datensatz (Bundle) im Format FHIR, einem Standard für Gesundheitsdaten. Es folgt dem KBV-Profil KBV_PR_ERP_Bundle und trägt die Rezept-ID aus dem Task.', afos: ['A_19275'] },
        { von: 'erp', nach: 'ext:kon', m: 'Qualifiziert signieren', d: 'Das Primärsystem lässt das Bundle über die Signaturoperation des Konnektors qualifiziert signieren, mit dem HBA der Ärztin. Heraus kommt eine CAdES-Signatur, in die die OCSP-Antwort eingebettet ist.', afos: ['A_19281-03'], pk: 'QES' },
        { bei: 'kt', m: 'PIN im sicheren PIN-Modus', d: 'Die Ärztin gibt die PIN ihres HBA am Kartenterminal ein. Das Terminal schaltet dafür den sicheren PIN-Modus ein und zeigt ihn erkennbar an. So gelangt die PIN nicht in die PC-Umgebung.', afos: ['TIP1-A_2979'] },
        { von: 'erp', nach: 'ext:kon', m: 'Vorgang aktivieren', d: 'Mit POST /Task/<id>/$activate übergibt das Primärsystem Zugriffstoken, AccessCode und das signierte Bundle. Damit ist das Rezept im Fachdienst gültig.', afos: ['A_19273-01'], pk: '$activate' },
        { bei: 'erp', m: 'Token und Ausdruck', d: 'Für die Versicherte erzeugt das Primärsystem einen E-Rezept-Token, auf Wunsch als Ausdruck mit Data-Matrix-Code. Meldet der Fachdienst beim Aktivieren einen Fehler, darf es keinen Ausdruck geben.', afos: ['A_19279', 'A_19280', 'A_22503'] }
      ]
    },
    {
      id: 'epa', n: 'ePA: Akte finden und Befugnis einstellen', lern: false,
      kurz: 'Das Primärsystem findet das Aktensystem, öffnet den VAU-Kanal und weist mit der signierten Prüfziffer nach, dass die Patientin da ist.',
      schritte: [
        { von: 'epa', nach: 'ext:kon', m: 'Aktensystem finden', d: 'Das Primärsystem fragt zuerst das wahrscheinlichste Aktensystem, laut einer Liste von IK-Nummern. Danach fragt es die übrigen, bis eines ein aktives Konto meldet (HTTP 204). Antworten alle mit 404, gibt es kein Aktenkonto.', afos: ['A_24435-02'], pk: 'Akte?' },
        { von: 'epa', nach: 'ext:kon', m: 'VAU-Kanal aufbauen', d: 'Zum Aktensystem baut das Primärsystem einen verschlüsselten Kanal bis in die VAU auf. Die Regeln dafür stehen im VAU-Protokoll aus gemSpec_Krypt.', afos: ['A_24494'], pk: 'VAU' },
        { von: 'pvs', nach: 'ext:idpd', m: 'Mit der SMC-B anmelden', d: 'Die Praxis meldet sich mit ihrer SMC-B am IDP-Dienst an. Arbeiten mehrere Einrichtungen mit einem System, nutzt es für jede Telematik-ID nur deren eigene SMC-B.', afos: ['A_20665-02', 'A_24401-01'], pk: 'Challenge' },
        { von: 'ext:egk', nach: 'kt', m: 'eGK stecken', d: 'Die Patientin legt ihre eGK vor. Beim Online-Abgleich der Stammdaten (VSDM) entsteht ein Prüfungsnachweis mit einer Prüfziffer. Sie belegt, dass die Karte gerade online geprüft wurde.', afos: [], pk: 'eGK' },
        { von: 'pvs', nach: 'ext:kon', m: 'Prüfziffer signieren', d: 'Das Primärsystem signiert die Prüfziffer mit der SMC-B als JWS. Dafür nutzt es die Konnektor-Operation ExternalAuthenticate.', afos: ['A_24400'], pk: 'JWS' },
        { von: 'epa', nach: 'ext:kon', m: 'Befugnis hochladen', d: 'Innerhalb von 20 Minuten lädt das Primärsystem die signierte Prüfziffer als Befugnis hoch, ohne dass jemand eigens etwas tun muss. Statt der Prüfziffer kann es auch ein PoPP-Token sein. Standard für Praxen sind 90 Tage Befugnis.', afos: ['A_24391', 'A_24528', 'A_27631'], pk: 'Befugnis' },
        { von: 'epa', nach: 'ext:kon', m: 'Dokumente lesen und einstellen', d: 'Mit der Befugnis nutzt das Primärsystem die Dokumentenschnittstelle I_Document_Management des Aktensystems.', afos: ['A_24661-04'], pk: 'Dokument' }
      ]
    },
    {
      id: 'vsdm2', n: 'Stammdaten mit VSDM 2.0', lern: false,
      kurz: 'Mit VSDM 2.0 fragt das Primärsystem den Fachdienst über ZETA und weist mit einem PoPP-Token den Versorgungskontext nach.',
      schritte: [
        { von: 'ext:egk', nach: 'kt', m: 'eGK stecken', d: 'Die Patientin legt ihre eGK vor. Sie steckt im eHealth-Kartenterminal.', afos: [], pk: 'eGK' },
        { von: 'pvs', nach: 'ext:zeta', m: 'PoPP-Token holen', d: 'Der PoPP-Client holt beim PoPP-Dienst ein PoPP-Token, den Nachweis, dass die Patientin da ist. Auch dieser Dienst steht hinter einem ZETA Guard. Die Kommandos des Dienstes erreichen die eGK über Konnektor und Kartenterminal.', afos: ['AF_10393'], pk: 'PoPP' },
        { bei: 'pvs', m: 'Token speichern', d: 'Das Primärsystem speichert das PoPP-Token als Versorgungskontextnachweis.', afos: ['A_26700-01'] },
        { von: 'pvs', nach: 'ext:zeta', m: 'Als ZETA-Client anmelden', d: 'Für VSDM 2.0 muss das Primärsystem die Funktionen eines ZETA-Clients haben. ZETA (Zero Trust Access) prüft jede einzelne Anfrage. Der Client erhält ein Access Token, das per DPoP an seinen Schlüssel gebunden ist.', afos: ['A_26724'], pk: 'DPoP' },
        { von: 'pvs', nach: 'ext:zeta', m: 'Stammdaten anfragen', d: 'Bei jeder Anfrage an VSDM 2.0 schickt das Primärsystem ein gültiges PoPP-Token im Header PoPP mit. Prüfen muss es der Guard des Fachdienstes.', afos: ['A_26711-01'], pk: 'PoPP-Token' },
        { von: 'ext:zeta', nach: 'pvs', m: 'Stammdaten und Prüfziffer', d: 'Haben sich die Stammdaten geändert, kommen sie mit Status 200, sonst nur Status 304. Für die Abrechnung muss das Primärsystem die Prüfziffer aus dem Header vsdm-pz verwenden. Die Karte bleibt unverändert.', afos: ['A_26900-01'], pk: 'vsdm-pz' },
        { von: 'pvs', nach: 'kt', m: 'Störfall: Ersatzverfahren', d: 'Ist der Fachdienst nicht erreichbar, liest das Primärsystem die Stammdaten aus dem ungeschützten Bereich der eGK. So bleibt die Abrechnung über ein Ersatzverfahren möglich.', afos: ['A_28038'], pk: 'Stammdaten' }
      ]
    }
  ]
});

/* ---------- HBA / SMC-B ---------- */
TI.innen({
  node: 'hba',
  kurz: 'Der HBA signiert qualifiziert für eine Person, die SMC-B weist eine Einrichtung aus. Beide gehen mit eigener PIN in Betrieb.',
  szenen: [
    {
      id: 'qes', n: 'So arbeitet der HBA: QES für ein E-Rezept', lern: false,
      kurz: 'Der Konnektor lässt den HBA ein E-Rezept qualifiziert signieren. Die Ärztin gibt dafür die PIN.QES ein.',
      schritte: [
        { bei: 'hba', m: 'Signaturanwendung DF.QES', d: 'Der HBA gehört einer Person, etwa einer Ärztin. Im Ordner DF.QES liegen ein privater Schlüssel, das Zertifikat und eine eigene PIN für qualifizierte Signaturen (QES).', afos: ['Card-G2-A_3629-01'] },
        { von: 'ext:kon', nach: 'hba', m: 'Signaturauftrag vom Konnektor', d: 'Das Primärsystem bestellt beim Konnektor die Signatur des E-Rezepts (TUC_KON_150 „Dokument QES signieren“). Zuerst prüft der Konnektor in einem eigenen Ablauf die Voraussetzungen für die QES (TUC_KON_152).', afos: ['TIP1-A_4655-04', 'TIP1-A_4649-03'], pk: 'Auftrag' },
        { von: 'ext:praxis', nach: 'hba', m: 'PIN.QES eingeben', d: 'Die Ärztin gibt die PIN.QES am Kartenterminal im sicheren PIN-Modus ein. Die PIN hat 6 bis 8 Stellen, nach 3 Fehlversuchen ist sie gesperrt.', afos: ['Card-G2-A_2088-01', 'TIP1-A_2979'], pk: 'PIN.QES' },
        { von: 'ext:kon', nach: 'hba', m: 'Signatur erzeugen', d: 'Nach der richtigen PIN erzeugt der HBA die Signatur mit dem privaten Schlüssel aus DF.QES.', afos: ['TIP1-A_4655-04'], pk: 'Daten' },
        { von: 'hba', nach: 'ext:kon', m: 'Signatur zurück', d: 'Die Signatur geht an den Konnektor. Das Primärsystem erhält das Bundle als CAdES-Signatur mit eingebetteter OCSP-Antwort zurück.', afos: ['A_19281-03'], pk: 'Signatur' },
        { bei: 'hba', m: 'Komfortsignatur', d: 'Wie oft eine erfolgreiche PIN-Eingabe genutzt werden darf, liegt zwischen 1 und 250 und richtet sich nach der Datei EF.SSEC. Für mehrere Signaturen nach einer PIN-Eingabe hat der Konnektor einen eigenen Ablauf (TUC_KON_158 „Komfortsignaturen erstellen“).', afos: ['Card-G2-A_2088-01', 'A_19102-05'] }
      ]
    },
    {
      id: 'smcb', n: 'SMC-B: Die Einrichtung meldet sich an', lern: false,
      kurz: 'Die SMC-B trägt die Telematik-ID der Einrichtung. Mit ihr meldet sich das Primärsystem an Fachdiensten an.',
      schritte: [
        { bei: 'smcb', m: 'Identität der Einrichtung', d: 'Die SMC-B weist eine Einrichtung aus, etwa eine Praxis oder Apotheke. Ihre Zertifikate tragen den Typ der Einrichtung als Text und als OID und die Telematik-ID. Deren Präfix hängt vom Sektor ab.', afos: ['GS-A_4585', 'GS-A_4710-02'] },
        { von: 'ext:kon', nach: 'smcb', m: 'Zertifikat C.HCI.AUT lesen', d: 'Das Primärsystem liest das Authentisierungszertifikat C.HCI.AUT der SMC-B mit der Konnektor-Operation ReadCardCertificate.', afos: ['A_20666-02'], pk: 'C.HCI.AUT' },
        { von: 'ext:kon', nach: 'smcb', m: 'Challenge signieren', d: 'Die Challenge des IDP-Dienstes lässt das Primärsystem über den Konnektor mit der SMC-B signieren. Dazu passt der private Schlüssel PrK.HCI.AUT im Ordner DF.ESIGN.', afos: ['A_20665-02', 'Card-G2-A_3661'], pk: 'Challenge' },
        { bei: 'smcb', m: 'Eine Karte je Einrichtung', d: 'Arbeiten mehrere Einrichtungen mit einem System, nutzt das Primärsystem für jede Telematik-ID nur deren eigene SMC-B. Das gilt für Kanalaufbau, Befugnis und Anmeldung.', afos: ['A_24401-01'] },
        { bei: 'smcb', m: 'Signieren und Entschlüsseln', d: 'Zwei weitere Schlüssel liegen in DF.ESIGN. Mit dem einen signiert die Einrichtung in ihrem Namen (Organisationssignatur, OSIG), mit dem anderen entschlüsselt sie Nachrichten.', afos: ['Card-G2-A_3659', 'Card-G2-A_3663'] },
        { von: 'smcb', nach: 'ext:apo', m: 'Dasselbe in der Apotheke', d: 'In der Apotheke meldet sich das Apothekenverwaltungssystem genauso mit der SMC-B der Apotheke an. Für Krankenkassen gibt es eine eigene Variante, die SMC-B KTR.', afos: [], pk: 'SMC-B' }
      ]
    },
    {
      id: 'ausgabe', n: 'Ausgabe, Freischaltung und PIN-Sorgen', lern: false,
      kurz: 'Karte und PIN-Brief kommen getrennt. Nach der Freischaltung ersetzt man die Transport-PIN. Eine bekannt gewordene PIN meldet man sofort.',
      schritte: [
        { von: 'ausgabe', nach: 'hba', m: 'Karte und PIN-Brief getrennt', d: 'Kartenherausgeber geben HBA und SMC-B aus. Karte und PIN/PUK-Brief dürfen beim Herausgeber nie gemeinsam vorliegen und werden getrennt zugestellt, zum Beispiel im Abstand von mindestens drei Tagen.', afos: ['GS-A_2228'], pk: 'Karte' },
        { bei: 'ausgabe', m: 'PIN zuweisen oder wählen', d: 'Die PIN wird entweder vom Herausgeber zugewiesen, also zufällig erzeugt oder abgeleitet, oder von der Karteninhaberin selbst gewählt.', afos: ['GS-A_2232'] },
        { von: 'ausgabe', nach: 'smcb', m: 'SMC-B freischalten', d: 'Ein Merkblatt der gematik beschreibt das für die SMC-B von Gesundheitsämtern so: Zuerst wird die Karte im Portal des Anbieters freigeschaltet. Danach ersetzt man die Transport-PIN aus dem PIN-Brief durch eine eigene PIN.', afos: [], pk: 'Freischaltung' },
        { von: 'ext:praxis', nach: 'hba', m: 'Transport-PIN ersetzen', d: 'Beim HBA startet die PIN.QES als Transport-PIN mit 5 Ziffern, die PUK hat 8 bis 12 Ziffern. Die Transport-PIN ist eine Stelle kürzer als die kürzeste erlaubte PIN. Die Ärztin ersetzt sie durch eine eigene PIN mit 6 bis 8 Ziffern.', afos: ['Card-G2-A_3299', 'Card-G2-A_2088-01'], pk: 'neue PIN' },
        { von: 'hba', nach: 'ausgabe', m: 'Störfall: PIN bekannt geworden', d: 'Meldet die Karteninhaberin, dass ihre PIN bekannt geworden ist, muss der Herausgeber sofort sperren können und die Person informieren.', afos: ['GS-A_5085'], pk: 'Meldung' },
        { bei: 'hba', m: 'Dreimal falsch', d: 'Nach drei falschen Eingaben ist die PIN.QES gesperrt. Mit der PUK lässt sie sich bis zu zehnmal entsperren.', afos: ['Card-G2-A_2088-01'] }
      ]
    }
  ]
});

/* ---------- Konnektor ---------- */
TI.innen({
  node: 'kon',
  kurz: 'Der Konnektor bindet die Praxis an die TI an: Netzkonnektor mit VPN, Anwendungskonnektor mit Diensten für Karten und Signaturen, Geräteidentität auf der gSMC-K.',
  szenen: [
    {
      id: 'start', n: 'So arbeitet der Konnektor: Start und Verbindung', lern: false,
      kurz: 'Der Konnektor holt seine Identität aus der gSMC-K, verbindet sich per VPN mit der TI und nimmt Aufrufe des Primärsystems an.',
      schritte: [
        { bei: 'gsmck', m: 'Identität aus der gSMC-K', d: 'Das geheime Schlüsselmaterial seiner Geräteidentitäten nimmt der Konnektor aus der fest eingebauten Chipkarte gSMC-K. Außer bei der ersten Inbetriebnahme oder nach einem Werksreset wird dafür niemand nach einer PIN gefragt.', afos: ['TIP1-A_4503', 'TIP1-A_5543'] },
        { bei: 'ak', m: 'Start abgeschlossen', d: 'Nach dem Start hat der Konnektor seine Funktionen initialisiert und setzt das Ereignis BOOTUP_COMPLETE ab. Auch bei Fehlern schließt er den Start so weit wie möglich ab.', afos: ['TIP1-A_4508'] },
        { von: 'nk', nach: 'ext:ti', m: 'VPN-Tunnel zur TI', d: 'Der Netzkonnektor baut einen VPN-Tunnel, also eine verschlüsselte Verbindung, zum VPN-Konzentrator der TI auf (TUC_KON_321). Fehlt diese Verbindung im Online-Betrieb, meldet der Konnektor den Fehlerzustand EC_No_VPN_TI_Connection.', afos: ['TIP1-A_4783', 'A_17085'], pk: 'VPN' },
        { von: 'nk', nach: 'ext:sis', m: 'Zweiter Tunnel zum SIS', d: 'Bei Bedarf baut der Netzkonnektor einen zweiten Tunnel zum Sicheren Internet Service (SIS) auf (TUC_KON_322). Darüber erreicht das Praxisnetz das Internet.', afos: ['TIP1-A_4784'], pk: 'VPN' },
        { bei: 'nk', m: 'Firewall, Zeit und Namen', d: 'Für das lokale Netz bietet der Netzkonnektor einen Zeit- und einen Namensdienst (DNS). Seine Firewall verwirft unerwünschte Pakete, statt sie abzulehnen (Drop statt Reject).', afos: ['TIP1-A_4795', 'TIP1-A_4796', 'TIP1-A_4744'] },
        { von: 'ak', nach: 'ext:kt', m: 'Kartenterminal koppeln', d: 'Jedes Kartenterminal wird einmalig mit dem Konnektor gekoppelt (Pairing, TUC_KON_053). Danach spricht der Anwendungskonnektor eGK, HBA und SMC-B in diesem Terminal an.', afos: ['TIP1-A_4548-03'], pk: 'Pairing' },
        { von: 'gsmck', nach: 'ak', m: 'Konnektor weist sich aus', d: 'Gegenüber dem Primärsystem authentisiert sich der Konnektor mit der Identität ID.AK.AUT von der gSMC-K.', afos: ['A_21760-02'], pk: 'ID.AK.AUT' },
        { von: 'ext:ps', nach: 'ak', m: 'Primärsystem ruft Dienste auf', d: 'Das Primärsystem ruft die Basisdienste über Web-Services auf, nur über TLS. Es weist sich per Basic-Auth oder X.509-Zertifikat aus. Bei jedem Aufruf prüft der Konnektor, ob es zugreifen darf (TUC_KON_000).', afos: ['TIP1-A_4515', 'TIP1-A_4516', 'TIP1-A_4524-03'], pk: 'TLS' },
        { bei: 'nk', m: 'Zertifikat läuft bald ab', d: '180 Tage vor Ablauf seines VPN-Zertifikats C.NK.VPN wechselt der Konnektor in den Betriebszustand EC_NK_Certificate_Expiring und warnt so vor dem Ablauf. Jede Änderung eines Fehlerzustands meldet er als Systemereignis.', afos: ['A_22970', 'TIP1-A_4512-06'] }
      ]
    },
    {
      id: 'qes', n: 'Signaturdienst: QES für ein E-Rezept', lern: false,
      kurz: 'Das Primärsystem bestellt eine qualifizierte Signatur. Der Konnektor prüft die Voraussetzungen und lässt den HBA im Kartenterminal signieren.',
      schritte: [
        { von: 'ext:ps', nach: 'ak', m: 'Signatur bestellen', d: 'Das Primärsystem lässt ein E-Rezept über die Signaturoperation des Konnektors qualifiziert signieren. Zuerst prüft der Konnektor die Zugriffsberechtigung.', afos: ['A_19281-03', 'TIP1-A_4524-03'], pk: 'Auftrag' },
        { von: 'ak', nach: 'sig', m: 'An den Signaturdienst', d: 'Der Anwendungskonnektor gibt den Auftrag an den Signaturdienst (TUC_KON_150 „Dokument QES signieren“).', afos: ['TIP1-A_4655-04'], pk: 'Bundle' },
        { bei: 'sig', m: 'Voraussetzungen prüfen', d: 'In einem eigenen Ablauf prüft der Signaturdienst die Voraussetzungen für die QES (TUC_KON_152). Zertifikate prüft der Zertifikatsdienst anhand der Vertrauensliste der TI (TSL), die er aktuell hält.', afos: ['TIP1-A_4649-03', 'TIP1-A_4696-04', 'TIP1-A_4693-02'] },
        { von: 'ak', nach: 'ext:kt', m: 'PIN am Kartenterminal', d: 'Die Ärztin gibt die PIN ihres HBA am Kartenterminal ein. Das Terminal schaltet dafür den sicheren PIN-Modus ein, so gelangt die PIN nicht in die PC-Umgebung.', afos: ['TIP1-A_2979'], pk: 'PIN' },
        { von: 'sig', nach: 'ext:kt', m: 'HBA signiert', d: 'Der Signaturdienst lässt den HBA im Kartenterminal die qualifizierte Signatur erzeugen.', afos: ['TIP1-A_4655-04'], pk: 'Signatur' },
        { von: 'ak', nach: 'ext:ps', m: 'Signiertes Bundle zurück', d: 'Das Primärsystem erhält das Bundle als CAdES-Signatur mit eingebetteter OCSP-Antwort zurück.', afos: ['A_19281-03'], pk: 'CAdES' },
        { bei: 'sig', m: 'Komfortsignatur', d: 'Bei der Komfortsignatur reicht eine PIN-Eingabe für mehrere Signaturen, begrenzt durch Zeit und Anzahl (TUC_KON_158).', afos: ['A_19102-05'] },
        { bei: 'sig', m: 'Missbrauch erkennen', d: 'Der Konnektor zählt überwachte Kryptooperationen in einem gleitenden Fenster von zehn Minuten. Wird ein Grenzwert überschritten, setzt er den Alarm EC_CRYPTOPERATION_ALARM.', afos: ['TIP1-A_4597'] }
      ]
    },
    {
      id: 'egk-gesperrt', n: 'Störfall: Fachmodul VSDM und gesperrte eGK', lern: false,
      kurz: 'Ist die eGK ungültig, meldet das Fachmodul VSDM keine Stammdaten und keinen Prüfungsnachweis.',
      schritte: [
        { von: 'ext:ps', nach: 'ak', m: 'eGK einlesen lassen', d: 'Die Patientin legt ihre eGK vor. Das Primärsystem ruft den Konnektor auf, um die Karte einzulesen.', afos: ['TIP1-A_4524-03'], pk: 'Aufruf' },
        { von: 'ak', nach: 'fm', m: 'An das Fachmodul VSDM', d: 'Fachmodule sind fester Teil des Konnektors und werden über SOAP-Web-Services aufgerufen. Hier übernimmt das Fachmodul VSDM für das Versichertenstammdatenmanagement.', afos: ['A_15607'], pk: 'SOAP' },
        { von: 'fm', nach: 'ext:kt', m: 'eGK lesen', d: 'Das Fachmodul liest die eGK im Kartenterminal.', afos: [], pk: 'Karte' },
        { von: 'fm', nach: 'nk', m: 'Bei der Kasse nachfragen', d: 'Über die TI fragt das Fachmodul bei den Diensten der Krankenkasse nach, ob für diese Karte Änderungen vorliegen. Sonst legt es einen Prüfungsnachweis mit einer Prüfziffer ab.', afos: [], pk: 'Anfrage' },
        { bei: 'fm', m: 'Die eGK ist ungültig', d: 'Diesmal ist die eGK ungültig, zum Beispiel gesperrt. Das hat Vorrang: Das Fachmodul darf weder Versichertenstammdaten noch einen Prüfungsnachweis an das Primärsystem melden.', afos: ['A_23020'] },
        { von: 'fm', nach: 'ak', m: 'Fehler statt Daten', d: 'Statt Daten meldet das Fachmodul einen Fehler.', afos: ['A_23020'], pk: 'Fehler' },
        { von: 'ak', nach: 'ext:ps', m: 'Keine Stammdaten, kein Nachweis', d: 'Das Primärsystem bekommt weder Stammdaten noch Prüfungsnachweis. Ohne Prüfungsnachweis fehlt auch die Prüfziffer, mit der die Praxis eine Befugnis für die ePA einstellen könnte.', afos: ['A_23020'], pk: 'Fehler' }
      ]
    }
  ]
});

/* ---------- Basis-Consumer ---------- */
TI.innen({
  node: 'bc',
  kurz: 'Der Basis-Consumer bindet zum Beispiel Kassen an KIM und an Basisdienste der TI an. Die Schlüssel liegen im HSM, eine Firewall lässt nur Erlaubtes durch.',
  szenen: [
    {
      id: 'kim-abholen', n: 'So arbeitet der Basis-Consumer: KIM-Nachricht abholen', lern: false,
      kurz: 'Das Clientmodul holt eine KIM-Nachricht ab und lässt sie mit dem Schlüssel aus dem HSM entschlüsseln und prüfen.',
      schritte: [
        { von: 'ext:cs', nach: 'km', m: 'Abholen per POP3', d: 'Das Mailsystem der Kasse holt neue Nachrichten über das Clientmodul KOM-LE ab. KOM-LE ist die frühere Bezeichnung von KIM. Dafür führen beide einen POP3-Dialog nach festgelegtem Ablauf.', afos: ['A_17328'], pk: 'POP3' },
        { von: 'km', nach: 'ext:kim', m: 'Beim KIM-Fachdienst abholen', d: 'Das Clientmodul holt die Nachricht beim KIM-Fachdienst ab. Sie ist beim Absender signiert und verschlüsselt worden.', afos: [], pk: 'Nachricht' },
        { von: 'km', nach: 'krypto', m: 'Entschlüsseln und prüfen lassen', d: 'Zum Entschlüsseln und zur Signaturprüfung nutzt das Clientmodul die Systemprozesse PL_TUC_HYBRID_DECIPHER und PL_TUC_VERIFY_DOCUMENT_nonQES des Basis-Consumers.', afos: ['A_17504'], pk: 'verschlüsselt' },
        { von: 'krypto', nach: 'hsm', m: 'Schlüssel aus dem HSM', d: 'Der private Schlüssel liegt in einem HSM, das mindestens nach FIPS 140-2 Level 3 oder CC EAL 4 geprüft ist. Jeder Nutzer darf nur seine eigenen Identitäten verwenden. Als Option darf auch eine SMC-B im Kartenformat dienen.', afos: ['A_17598', 'A_24024', 'A_18195'], pk: 'Schlüssel' },
        { von: 'krypto', nach: 'km', m: 'Klartext und Prüfergebnis', d: 'DecryptDocument entschlüsselt die hybrid verschlüsselte Nachricht. Ist sie doppelt verschlüsselt, nimmt der Dienst bevorzugt den ECC-Schlüssel.', afos: ['A_17515-03'], pk: 'Klartext' },
        { von: 'km', nach: 'ext:cs', m: 'Nachricht ans Mailsystem', d: 'Das Clientmodul übergibt die entschlüsselte Nachricht an das Mailsystem der Kasse. Diese sichere Übergabe an die Fachverfahren gehört zu den Prüfpunkten beim Basis-Consumer.', afos: [], pk: 'Nachricht' },
        { bei: 'km', m: 'Störfall: SM-B fehlt', d: 'Ist die SM-B, die zum Entschlüsseln nötig ist, nicht verfügbar, bricht das Clientmodul die Entschlüsselung ab.', afos: ['A_17337'] }
      ]
    },
    {
      id: 'kim-senden', n: 'KIM-Nachricht senden mit Verzeichnissuche', lern: false,
      kurz: 'Das Clientsystem sucht den Empfänger im Verzeichnisdienst, das Clientmodul signiert und verschlüsselt die Nachricht und sendet sie.',
      schritte: [
        { von: 'ext:cs', nach: 'infra', m: 'Empfänger suchen', d: 'Über den LDAP-Proxy des Basis-Consumers können Clientsysteme im Verzeichnisdienst der TI (VZD) suchen, zum Beispiel nach KIM-Adressen und Zertifikaten.', afos: ['A_17341-01'], pk: 'LDAP' },
        { von: 'infra', nach: 'ext:vzd', m: 'Suche an den VZD', d: 'Der Proxy bietet nur die LDAPv3-Operationen Bind, Unbind, Search und Abandon an. Andere Operationen lehnt er ab.', afos: ['A_17341-01'], pk: 'Search' },
        { von: 'ext:cs', nach: 'km', m: 'Nachricht per SMTP', d: 'Das Mailsystem übergibt die Nachricht per SMTP an das Clientmodul. Beide führen dafür einen SMTP-Dialog nach festgelegtem Ablauf.', afos: ['A_17300'], pk: 'SMTP' },
        { von: 'km', nach: 'krypto', m: 'Signieren', d: 'Eine KIM-Nachricht wird in vier Schritten geschützt. Zuerst wird sie als CMS-Container signiert. SignDocument erstellt dafür eine nicht qualifizierte Signatur (CAdES) mit ECC und einem Schlüssel aus dem HSM.', afos: ['A_17306', 'A_17525-04'], pk: 'SignDocument' },
        { von: 'krypto', nach: 'hsm', m: 'Geschützter Zugriff auf das HSM', d: 'Zugriffe auf das HSM sind authentisiert und geschützt. Unbefugte können so weder Schlüssel nutzen noch die Kommunikation mitlesen oder verändern.', afos: ['A_24025'], pk: 'geschützt' },
        { von: 'km', nach: 'krypto', m: 'Hybrid verschlüsseln', d: 'Dann wird die Nachricht verpackt und hybrid verschlüsselt, für jeden Empfänger mit dessen X.509-Zertifikat. Zum Schluss wird sie erneut verpackt.', afos: ['A_17306', 'A_17510-05'], pk: 'EncryptDocument' },
        { von: 'km', nach: 'ext:kim', m: 'An den KIM-Fachdienst', d: 'Das Clientmodul übergibt die geschützte Nachricht an den KIM-Fachdienst. Erst der Empfänger kann sie wieder entschlüsseln.', afos: [], pk: 'KIM' }
      ]
    },
    {
      id: 'erp-diga', n: 'Netzzugang der Kasse für E-Rezepte zu DiGA', lern: false,
      kurz: 'Für E-Rezepte zu DiGA verbindet sich die Kasse über den Basis-Consumer mit der TI. Die Quellen widersprechen sich dabei.',
      schritte: [
        { von: 'ext:cs', nach: 'fw', m: 'Clientsystem der Kasse verbindet sich', d: 'Für E-Rezepte zu DiGA verbindet sich das Clientsystem der Kasse laut gemF_eRp_DiGA über den Basis-Consumer mit dem zentralen Netz der TI. Ziele sind IDP-Dienst und E-Rezept-Fachdienst.', afos: [], pk: 'IP' },
        { von: 'fw', nach: 'netz', m: 'Nur Erlaubtes passiert', d: 'Die Firewall verbietet alles, was nicht ausdrücklich erlaubt ist, und protokolliert verworfene Pakete. Pakete mit Source Route leitet sie nicht weiter. Im Prüfstand „Basis-Consumer: Pakete an der Firewall“ (#pruefstand:bc-netz) kannst du das ausprobieren.', afos: ['A_17417-01', 'A_17424-01', 'A_17397-01'], pk: 'Paket' },
        { von: 'netz', nach: 'ext:ti', m: 'Über den SZZP ins zentrale Netz', d: 'Verbindungen ins zentrale Netz der TI gehen nur vom Basis-Consumer aus, über einen sicheren zentralen Zugangspunkt (SZZP). Er setzt Adressen per NAT um und nutzt nur IPv4 und feste Routen. Auch das zeigt der Prüfstand #pruefstand:bc-netz.', afos: ['A_17415-01', 'A_17400-02', 'A_17405-01', 'A_17406-01'], pk: 'NAT' },
        { von: 'ext:cs', nach: 'krypto', m: 'Challenge signieren lassen', d: 'Am IDP-Dienst meldet sich die Kasse mit einer signierten Challenge an. Die Operation ExternalAuthenticate signiert einen Wert von höchstens 256 Bit nicht qualifiziert, mit dem Authentisierungsschlüssel der SM-B (PrK.HCI.AUT).', afos: ['A_17578-04', 'A_20665-02'], pk: 'Challenge' },
        { von: 'krypto', nach: 'hsm', m: 'Schlüssel der SMC-B-KTR', d: 'Ein Basis-Consumer für Kostenträger nutzt das Schlüsselmaterial der SMC-B-KTR, der Institutionskarte für Kassen.', afos: ['A_24024'], pk: 'PrK.HCI.AUT' },
        { von: 'krypto', nach: 'ext:idpd', m: 'Anmeldung am IDP-Dienst', d: 'Mit der signierten Challenge bekommt die Kasse einen AUTHORIZATION_CODE und tauscht ihn gegen ein ACCESS_TOKEN. Beides nimmt ihr Clientsystem nur über die eigene TLS-Verbindung an.', afos: ['A_20668-01', 'A_20673-02'], pk: 'Signatur' },
        { bei: 'netz', m: 'Widerspruch in den Quellen', d: 'gemSpec_Basis_Consumer sagt im Systemüberblick: „Der Zugriff auf Fachanwendungen der TI ist dieser Nutzergruppe nicht gestattet.“ Der Satz ist keine AFO. gemF_eRp_DiGA nutzt den Basis-Consumer aber genau dafür. Welche Regel im Einzelfall gilt, ist nicht geklärt.', afos: [] }
      ]
    }
  ]
});

/* ---------- Krankenkasse ---------- */
TI.innen({
  node: 'kk',
  kurz: 'Die Krankenkasse bietet die ePA an, bearbeitet E-Rezepte zu DiGA und stellt Dienste für ihre Versicherten bereit.',
  szenen: [
    {
      id: 'diga-rezept', n: 'So arbeitet die Kasse: E-Rezept für eine DiGA', lern: false,
      kurz: 'Die Kasse meldet sich an, holt die Zuweisung, ruft die Verordnung ab, prüft den Anspruch und hinterlegt einen Freischaltcode.',
      schritte: [
        { von: 'diga', nach: 'ext:idpd', m: 'Anmeldung starten', d: 'Eine Versicherte hat ihr E-Rezept für eine DiGA der Kasse zugewiesen. Um es abzuholen, braucht die Kasse ein ACCESS_TOKEN. Ihr Clientsystem fragt beim IDP-Dienst einen AUTHORIZATION_CODE an. Die Verbindung läuft über den Basis-Consumer der Kasse.', afos: ['A_20661-01'], pk: 'Anfrage' },
        { von: 'diga', nach: 'ext:bc', m: 'Challenge signieren lassen', d: 'Die Challenge des IDP-Dienstes lässt das Clientsystem vom Basis-Consumer signieren, mit ExternalAuthenticate und dem Schlüssel der SM-B der Kasse.', afos: ['A_17578-04', 'A_20665-02'], pk: 'Challenge' },
        { von: 'ext:idpd', nach: 'diga', m: 'Code und ACCESS_TOKEN', d: 'Mit der signierten Challenge bekommt die Kasse einen AUTHORIZATION_CODE. Den tauscht sie gegen ein ACCESS_TOKEN. Beides nimmt ihr Clientsystem nur über die eigene TLS-Verbindung an.', afos: ['A_20668-01', 'A_20673-02'], pk: 'ACCESS_TOKEN' },
        { von: 'diga', nach: 'ext:erp', m: 'Zuweisung abholen', d: 'Über einen VAU-Kanal ruft die Kasse ihre neuen Nachrichten beim E-Rezept-Fachdienst ab. Darin findet sie die Zuweisung mit Task-ID und AccessCode.', afos: ['A_18617-01', 'A_19741-01'], pk: 'Communication' },
        { von: 'diga', nach: 'ext:erp', m: 'Verordnung abrufen ($accept)', d: 'Mit Task-ID und AccessCode ruft die Kasse die Verordnung ab. Der Fachdienst prüft ihre Rolle, setzt den Status auf „in Abgabe“ und gibt ein Secret für die weiteren Schritte mit.', afos: ['A_18511-01', 'A_19558-01', 'A_25993'], pk: '$accept' },
        { bei: 'diga', m: 'Anspruch prüfen, Code eintragen', d: 'Die Kasse prüft den Leistungsanspruch. Besteht er, schreibt sie den Freischaltcode für die DiGA in die Abgabedaten, eine MedicationDispense nach dem Profil GEM_ERP_PR_MedicationDispense_DiGA.', afos: ['A_26004-01'] },
        { von: 'diga', nach: 'ext:erp', m: 'Abschließen ($close)', d: 'Mit Secret und Abgabedaten schließt die Kasse den Vorgang ab. Der Fachdienst prüft Rolle, Secret und Profil und setzt den Status auf „quittiert“.', afos: ['A_18514-01', 'A_19230-01', 'A_19231-02', 'A_26003-01'], pk: '$close' },
        { von: 'ext:erp', nach: 'diga', m: 'Signierte Quittung', d: 'Der Fachdienst erstellt eine Quittung, die er selbst signiert, und gibt sie der Kasse zurück.', afos: ['A_19233-06'], pk: 'Quittung' },
        { von: 'diga', nach: 'ext:diga', m: 'Code kommt zur Versicherten', d: 'Die E-Rezept-App zeigt den Freischaltcode an. Laut KBV übermittelt die Kasse ihn digital, per Post oder auf beiden Wegen. Die Versicherte tippt ihn selbst in der DiGA ein. Eine technische Verbindung zwischen Kasse und DiGA gibt es dafür nicht.', afos: [], pk: 'Code' }
      ]
    },
    {
      id: 'epa-konten', n: 'Die Kasse als Anbieterin der ePA', lern: false,
      kurz: 'Die Kasse legt Aktenkonten an, hinterlegt Widersprüche, stellt Dokumente ein und bietet weitere Dienste für Versicherte.',
      schritte: [
        { von: 'epa', nach: 'ext:aks', m: 'VAU-Kanal aufbauen', d: 'Auch das Clientsystem der Kasse spricht mit der VAU des Aktensystems nach dem VAU-Protokoll aus gemSpec_Krypt.', afos: ['A_24494'], pk: 'VAU' },
        { von: 'epa', nach: 'ext:aks', m: 'Aktenkonto anlegen', d: 'Über die Schnittstelle Account Management legt die Kasse Aktenkonten für ihre Versicherten an. Das Aktensystem tut das nur, wenn die Kasse ein gültiges Token zur Krankenversichertennummer (KVNR-Token) vorlegt.', afos: ['A_30607', 'A_30373'], pk: 'KVNR-Token' },
        { von: 'epa', nach: 'ext:aks', m: 'Widerspruch hinterlegen', d: 'Widerspricht eine Versicherte der ePA, hinterlegt die Kasse den Widerspruch im Aktensystem. Auch dafür braucht sie ein gültiges KVNR-Token.', afos: ['A_30608', 'A_30373'], pk: 'Widerspruch' },
        { von: 'epa', nach: 'ext:aks', m: 'Kostenträgerinformation einstellen', d: 'Die Kasse kann Dokumente in die Akte einstellen. Sie kennzeichnet sie als Kostenträgerinformation.', afos: ['A_19394-08'], pk: 'Dokument' },
        { von: 'epa', nach: 'ext:aks', m: 'Aktenkonto löschen lassen', d: 'Beauftragt die zuständige Kasse die Löschung eines Aktenkontos, muss das Aktensystem sie unverzüglich ausführen und alle Kontoinformationen sicher löschen.', afos: ['A_30403'], pk: 'Löschen' },
        { von: 'dienste', nach: 'ext:tim', m: 'TI-Messenger bereitstellen', d: 'Den TI-Messenger für Versicherte stellt immer die jeweilige Krankenkasse bereit. Einen Messenger-Service für die ePA dürfen nur Kostenträger anbieten.', afos: ['A_25690'], pk: 'Messenger' },
        { von: 'dienste', nach: 'ext:idp', m: 'Angaben für die GesundheitsID', d: 'Beim sektoralen IdP, über den Versicherte ihre GesundheitsID nutzen, ist die Kasse die Stelle, die die Angaben ihrer Versicherten bestätigt.', afos: [], pk: 'Angaben' }
      ]
    },
    {
      id: 'zurueck', n: 'Störfall: falsch zugewiesen oder kein Anspruch', lern: false,
      kurz: 'Kann die Kasse ein Rezept nicht bearbeiten, gibt sie es zurück und schreibt der Versicherten. Ohne Anspruch gibt es keinen Code.',
      schritte: [
        { von: 'diga', nach: 'ext:erp', m: 'Verordnung abgerufen', d: 'Die Kasse hat eine Verordnung abgerufen. Sie kann sie aber nicht bearbeiten, etwa weil die Versicherte die falsche Krankenkasse gewählt hat.', afos: ['A_18511-01'], pk: '$accept' },
        { von: 'diga', nach: 'ext:erp', m: 'Rezept zurückgeben ($reject)', d: 'Mit Rezept-ID und Secret gibt die Kasse das Rezept zurück. Der Fachdienst prüft ihre Rolle. Der Status springt wieder auf „offen“, und das Clientsystem löscht Rezept, Token und Secret.', afos: ['A_18512-01', 'A_19170-02'], pk: 'Secret' },
        { von: 'diga', nach: 'ext:erp', m: 'Nachricht an die Versicherte', d: 'Danach bekommt die Versicherte eine verständliche Nachricht. Die Kasse stellt sie im E-Rezept-Fachdienst ein, die Versicherte ruft sie später ab.', afos: ['A_19013-01', 'A_19446-02'], pk: 'Nachricht' },
        { bei: 'diga', m: 'Kein Leistungsanspruch', d: 'Anders, wenn die Kasse zuständig ist, aber kein Leistungsanspruch besteht: Dann überträgt sie keinen Freischaltcode, und der Ablauf endet trotzdem ordnungsgemäß.', afos: ['A_18514-01'] }
      ]
    }
  ]
});

/* ---------- DiGA ---------- */
TI.innen({
  node: 'diga',
  kurz: 'Eine DiGA nutzt die TI an drei Stellen: Anmeldung mit der GesundheitsID, Daten in die ePA und Freischaltung über das E-Rezept.',
  szenen: [
    {
      id: 'gesundheitsid', n: 'So arbeitet die DiGA: Anmeldung mit der GesundheitsID', lern: false,
      kurz: 'Das Backend der DiGA holt die IdP-Liste, schickt eine Anmeldeanfrage an den IdP der Kasse und prüft das ID_TOKEN.',
      schritte: [
        { von: 'gid', nach: 'ext:fed', m: 'IdP-Liste holen', d: 'Versicherte müssen sich in einer DiGA mit ihrer GesundheitsID anmelden können. Die Versicherte tippt auf die Anmeldung. Ist die Liste der IdPs älter als 24 Stunden, holt das Backend sie neu beim Federation Master.', afos: ['AF_10116', 'AF_10100-02'], pk: 'IdP-Liste' },
        { bei: 'gid', m: 'Kasse auswählen', d: 'Das Backend gibt die signierte Liste unverändert an die App weiter. Die App prüft ihre Integrität, etwa über die Signatur, und zeigt sie an. Die Versicherte wählt den IdP ihrer Krankenkasse.', afos: ['A_23033', 'AF_10116'] },
        { von: 'gid', nach: 'ext:idp', m: 'Pushed Authorization Request', d: 'Das Backend schickt die Anmeldeanfrage direkt an den IdP (PAR), mit dem gewünschten Vertrauensniveau und einer PKCE-Challenge. Es weist sich mit seinem TLS-Client-Zertifikat aus, dessen Schlüssel in seinem Entity Statement steht.', afos: ['AF_10117', 'A_23048', 'A_23004-01', 'A_23183'], pk: 'PAR' },
        { von: 'ext:idp', nach: 'gid', m: 'request_uri zurück', d: 'Der IdP prüft die Anfrage und antwortet mit einer request_uri, die höchstens 90 Sekunden gilt. Das Backend gibt sie an die App weiter.', afos: ['A_23048', 'A_22993'], pk: 'request_uri' },
        { bei: 'ext:idp', m: 'Anmeldung beim IdP', d: 'Mit der request_uri ruft die App den Authorization Endpoint des IdP auf. Ab hier ist die Anmeldung Sache des IdP. Die DiGA prüft selbst keine Zugangsdaten.', afos: ['AF_10118'] },
        { von: 'ext:idp', nach: 'gid', m: 'AUTHORIZATION_CODE', d: 'Nach der Anmeldung geht ein Code an die DiGA, je nach Aufbau an die App oder direkt an das Backend. Er gilt höchstens 90 Sekunden. Einlösen kann ihn nur das Backend, denn dafür braucht es sein TLS-Client-Zertifikat.', afos: ['AF_10118', 'A_23007'], pk: 'Code' },
        { von: 'gid', nach: 'ext:idp', m: 'Code einlösen', d: 'Das Backend schickt den Code und den CODE_VERIFIER an den Token-Endpunkt des IdP, wieder mit seinem TLS-Client-Zertifikat.', afos: ['AF_10118', 'ML-133236'], pk: 'Code, Verifier' },
        { von: 'ext:idp', nach: 'gid', m: 'Verschlüsseltes ID_TOKEN', d: 'Der IdP gibt ein ID_TOKEN aus, verschlüsselt mit dem Schlüssel, den die DiGA in ihrem Entity Statement veröffentlicht. Die Kennung sub darin ist ein Pseudonym. Eindeutig ist sie nur zusammen mit iss, dem ausstellenden IdP.', afos: ['A_23194', 'A_23195', 'A_23035'], pk: 'ID_TOKEN' },
        { bei: 'gid', m: 'ID_TOKEN prüfen und verwerfen', d: 'Das Backend prüft Signatur, Zeitangaben, Empfänger, Aussteller und nonce. Mit acr und amr prüft es das erreichte Vertrauensniveau. Reicht es nicht, lehnt es die Anmeldung ab. Nach der Verarbeitung verwirft es das ID_TOKEN.', afos: ['A_23049', 'A_23005', 'A_28484', 'A_23050'] }
      ]
    },
    {
      id: 'epa', n: 'Daten in die ePA einstellen', lern: false,
      kurz: 'Das Backend der DiGA arbeitet als ePA-Clientsystem: Akte finden, VAU-Kanal, Anmeldung mit SMC-B, Dokument einstellen.',
      schritte: [
        { bei: 'epa', m: 'Einwilligung und Befugnis', d: 'In der DiGA willigt die Versicherte ein, dass Daten in ihre ePA gehen. Ohne Einwilligung überträgt die DiGA nichts. In der ePA-App erteilt sie der DiGA außerdem eine Befugnis, die das Aktensystem prüft.', afos: ['A_24691'] },
        { von: 'epa', nach: 'ext:aks', m: 'Akte finden, VAU-Kanal öffnen', d: 'Das Backend fragt die Aktensysteme, bis eines ein aktives Konto meldet, und merkt sich diesen Endpunkt. Fehlt er, sucht es im Hintergrund. Dann baut es einen verschlüsselten Kanal bis in die VAU auf und prüft die signierten VAU-Schlüssel.', afos: ['A_24435-02', 'A_24439-02', 'A_25146', 'A_24494', 'A_24624-01'], pk: 'VAU' },
        { von: 'epa', nach: 'ext:aks', m: 'Anmeldung starten', d: 'Die Anmeldung am Aktensystem startet das Backend mit sendAuthorizationRequestSC. Die Antwort enthält die Angaben für die Anmeldung beim IDP-Dienst.', afos: ['A_24760'], pk: 'Anfrage' },
        { von: 'epa', nach: 'ext:idpd', m: 'Challenge holen', d: 'Beim IDP-Dienst fragt das Backend einen Code an und erhält eine Challenge. Vor dem Signieren prüft es deren Signatur mit dem Schlüssel PUK_IDP_SIG. So signiert es nur Challenges, die wirklich vom IDP-Dienst stammen.', afos: ['A_24944-01', 'A_20662-01', 'A_20663-02'], pk: 'Challenge' },
        { von: 'epa', nach: 'ext:kon', m: 'Mit der SMC-B signieren', d: 'Die Challenge signiert das Backend mit seiner SMC-B über die Operation ExternalAuthenticate als ECDSA-Signatur. Welche Form des TI-Zugangs ein DiGA-Hersteller dafür nutzt, ist nicht geprüft.', afos: ['A_20665-02', 'A_24751'], pk: 'ECDSA' },
        { von: 'epa', nach: 'ext:idpd', m: 'Signierte Challenge senden', d: 'Das Backend schickt die signierte Challenge mit seinem Zertifikat zurück, verschlüsselt für den IDP-Dienst. Den Code, den es dafür erhält, nimmt es nur über die eigene TLS-Verbindung an.', afos: ['A_20667-02', 'A_20668-01'], pk: 'Nested JWT' },
        { von: 'epa', nach: 'ext:aks', m: 'Anmeldung abschließen', d: 'Mit sendAuthCode gibt das Backend den Code an das Aktensystem und schließt die Anmeldung ab.', afos: ['A_24766'], pk: 'Code' },
        { von: 'epa', nach: 'ext:aks', m: 'Dokument einstellen', d: 'Das Backend stellt das Dokument über die Dokumentenschnittstelle ein. Im Header x-insurantId nennt es die KVNR der Versicherten, damit das Aktensystem weiß, welche Akte gemeint ist.', afos: ['A_24661-04', 'A_24998-01'], pk: 'Dokument' },
        { von: 'ext:aks', nach: 'epa', m: 'Prüfung und Ergebnis', d: 'Das Aktensystem prüft Titel und Format und legt Dokumente einer DiGA automatisch im passenden Ordner ab. Ein unzulässiges Format weist es ab. Das Backend wertet das Ergebnis aus und speichert die Kennung des Eintrags.', afos: ['A_24864-06', 'A_22994-01', 'A_14691', 'A_23131-01'], pk: 'Antwort' }
      ]
    },
    {
      id: 'freischaltcode', n: 'Verordnung und Freischaltcode', lern: false,
      kurz: 'Die Verordnung läuft über die Kasse, nicht über die DiGA. Die Versicherte bekommt einen Code und tippt ihn selbst ein.',
      schritte: [
        { von: 'ext:vers', nach: 'rezept', m: 'Verordnung als E-Rezept', d: 'Eine Ärztin verordnet die DiGA als E-Rezept im eigenen Ablauf Flowtype 162. Das ist für Ärztinnen und Ärzte bisher freiwillig. Die Versicherte bekommt einen Patientenausdruck, außer sie verzichtet bewusst darauf.', afos: ['A_28862'], pk: 'Verordnung' },
        { von: 'rezept', nach: 'ext:kk', m: 'Der Kasse zuweisen', d: 'In ihrer E-Rezept-App weist die Versicherte die Verordnung ihrer Krankenkasse zu. Die App kann dafür eine Suche nach Kostenträgern anbieten. Eine freie Textnachricht ist dabei nicht vorgesehen.', afos: ['A_26007'], pk: 'Zuweisung' },
        { bei: 'ext:kk', m: 'Kasse prüft und trägt Code ein', d: 'Statt einer Apotheke ruft die Kasse die Verordnung ab und prüft den Anspruch. Besteht er, schreibt sie einen Freischaltcode in die Abgabedaten. Wie das genau läuft, zeigt der Baustein Krankenkasse.', afos: ['A_18511-01', 'A_26004-01', 'A_18514-01'] },
        { von: 'ext:kk', nach: 'rezept', m: 'Freischaltcode', d: 'Laut KBV übermittelt die Kasse den Code digital, per Post oder auf beiden Wegen.', afos: [], pk: 'Code' },
        { von: 'rezept', nach: 'ext:vers', m: 'Code in der App', d: 'Die E-Rezept-App fragt die Abgabeinformationen ab und zeigt den Freischaltcode an. Das kann auch die App der Krankenkasse sein.', afos: ['A_26013'], pk: 'Code' },
        { bei: 'rezept', m: 'Code in der DiGA eintippen', d: 'Die Versicherte tippt den Code selbst in der DiGA ein und kann sie dann nutzen. Eine technische Verbindung zwischen E-Rezept-App und DiGA gibt es nicht. Der Hersteller hat keinen Zugang zum E-Rezept-Fachdienst.', afos: [] }
      ]
    }
  ]
});

/* ---------- Sektoraler IdP ---------- */
TI.innen({
  node: 'idp',
  kurz: 'Der sektorale IdP der Kasse stellt die GesundheitsID bereit und bestätigt Fachdiensten, wer sich angemeldet hat, ohne ein Profil zu verraten.',
  szenen: [
    {
      id: 'anmeldung', n: 'So arbeitet der IdP: Anmeldung für einen Fachdienst', lern: false,
      kurz: 'Ein Fachdienst wie das ePA-Aktensystem schickt eine Anmeldeanfrage, die Versicherte meldet sich an, der Fachdienst erhält ein verschlüsseltes ID-Token.',
      schritte: [
        { von: 'ext:fs', nach: 'par', m: 'Pushed Authorization Request', d: 'Der Fachdienst schickt die Daten der Anmeldung direkt an den PAR-Endpunkt des IdP, nicht über die App. Beide Seiten weisen sich mit Zertifikaten aus (mTLS). Das Zertifikat des Fachdienstes muss zu dessen Entity Statement passen.', afos: ['A_22651', 'A_22991'], pk: 'PAR' },
        { von: 'par', nach: 'foed', m: 'Fachdienst und Anfrage prüfen', d: 'Das Entity Statement des Fachdienstes prüft der IdP über die Vertrauenskette bis zum Federation Master. Redirect-URI, Scope und Claims müssen zu den dort hinterlegten Werten passen, sonst lehnt er ab.', afos: ['A_28848', 'A_22966-02'], pk: 'Prüfung' },
        { von: 'par', nach: 'ext:fs', m: 'Request-URI zurück', d: 'Als Antwort gibt der IdP eine Request-URI zurück. Sie gilt höchstens 90 Sekunden.', afos: ['A_22993'], pk: 'request_uri' },
        { von: 'ext:app', nach: 'authn', m: 'Authenticator-Modul aufrufen', d: 'Mit der Request-URI ruft die App den Authorization-Endpunkt auf. Die Versicherte meldet sich im Authenticator-Modul des IdP an, in der ePA-App der Kasse oder in einer eigenen Authenticator-App.', afos: ['A_22312-02'], pk: 'request_uri' },
        { bei: 'authn', m: 'Versicherte meldet sich an', d: 'Der IdP muss die eGK mit PIN, die Online-Ausweisfunktion und die EUDI-Wallet anbieten. Die Versicherte darf festlegen, welche Verfahren für TI-Anwendungen erlaubt sind.', afos: ['A_22712', 'A_22713', 'A_28990', 'A_23623'] },
        { von: 'authn', nach: 'ext:app', m: 'Code an die App', d: 'Der IdP gibt einen kurzlebigen Code zurück, den die App an den Fachdienst weiterreicht. Der Code gilt höchstens 90 Sekunden.', afos: ['A_23007'], pk: 'Code' },
        { von: 'ext:fs', nach: 'token', m: 'Code einlösen', d: 'Am Token-Endpunkt tauscht der Fachdienst den Code gegen das ID-Token. Der IdP prüft erneut das TLS-Clientzertifikat und den CODE_VERIFIER mit dem Verfahren S256. Nur wer die Anfrage gestartet hat, kann den Code so einlösen.', afos: ['A_22653', 'A_22654', 'A_22321'], pk: 'Code, Verifier' },
        { von: 'token', nach: 'ext:fs', m: 'Verschlüsseltes ID-Token', d: 'Das ID-Token ist mit dem Schlüssel des Fachdienstes per ECDH-ES verschlüsselt, nur er kann es lesen. Die Kennung sub ist ein Pseudonym: gleich für dieselbe Versicherte beim selben Fachdienst, aber verschieden zwischen Fachdiensten.', afos: ['A_22706-02', 'A_23193-01', 'A_23197-01'], pk: 'ID-Token' },
        { bei: 'vau', m: 'Kein Profil, Schlüssel im HSM', d: 'Alles das läuft in einer VAU. Weder Dritte noch der Betreiber sehen, welche Versicherte sich bei welchem Fachdienst anmeldet. Private Schlüssel für Token, Entity Statement und TLS werden in einem HSM erzeugt und angewendet.', afos: ['A_22864', 'A_23018', 'A_22868'] }
      ]
    },
    {
      id: 'geraet', n: 'Gerätebindung: Smartphone als Anmeldemittel', lern: false,
      kurz: 'Die Versicherte bindet ihr Smartphone an ihre Identität und meldet sich danach ohne Karte an. Für Biometrie gelten Grenzen.',
      schritte: [
        { von: 'ext:app', nach: 'authn', m: 'Anmeldung auf Niveau hoch', d: 'Eine Gerätebindung entsteht nur nach einer Identifizierung oder Anmeldung auf dem Vertrauensniveau hoch.', afos: ['A_23699'], pk: 'Anmeldung' },
        { von: 'authn', nach: 'geraet', m: 'Gerät binden', d: 'Die Bindung wird auf dem Gerät kryptographisch nachgewiesen und vom IdP geprüft. Wie lange sie gilt, hängt von der Ausstattung des Geräts ab. Diese Regel ist bis 02.01.2027 befristet.', afos: ['A_22750-02'], pk: 'Bindung' },
        { bei: 'geraet', m: 'Biometrie nur mit Einwilligung', d: 'Für biometrische Sensoren gelten Einschränkungen. Sinkt das Vertrauensniveau dadurch auf substantiell, ist eine Einwilligung nötig. Sie wird je Gerät eingeholt, ist freiwillig, kryptographisch abgesichert und widerrufbar.', afos: ['A_23701-02', 'A_26591'] },
        { von: 'ext:app', nach: 'geraet', m: 'Später: ohne Karte anmelden', d: 'Bei späteren Anmeldungen weist das Gerät die Bindung kryptographisch nach. Die Karte braucht die Versicherte dann nicht mehr.', afos: ['A_22750-02'], pk: 'Nachweis' },
        { bei: 'geraet', m: 'Erneuern nur auf Niveau hoch', d: 'Läuft die Bindung ab, muss sich die Versicherte wieder auf Niveau hoch anmelden. Eine bestehende Gerätebindung reicht dafür nicht. So kann sich eine Bindung nicht selbst verlängern.', afos: ['A_23699', 'A_25138-01'] }
      ]
    },
    {
      id: 'unbekannt', n: 'Störfall: Ein unbekannter Fachdienst fragt an', lern: false,
      kurz: 'Ein neuer Fachdienst wird automatisch registriert, wenn er in der Föderation steht. Sonst bleibt es bei der Ablehnung.',
      schritte: [
        { von: 'ext:diga', nach: 'par', m: 'PAR von einem neuen Fachdienst', d: 'Eine DiGA ist neu in der Föderation. Der IdP hat sie noch nicht registriert, als ihre erste Anmeldeanfrage kommt.', afos: ['A_22651'], pk: 'PAR' },
        { von: 'par', nach: 'ext:diga', m: 'HTTP 401', d: 'Anfragen unbekannter Clients lehnt der IdP mit HTTP 401 ab. Bei einem unbekannten Fachdienst stößt er dabei die automatische Registrierung an.', afos: ['A_22649'], pk: 'Fehler' },
        { von: 'foed', nach: 'ext:fed', m: 'Statement des Fachdienstes prüfen', d: 'Der IdP holt das Entity Statement des Fachdienstes und prüft es über die Vertrauenskette bis zum Federation Master.', afos: ['A_22650-01', 'A_28848'], pk: 'Statement' },
        { bei: 'foed', m: 'Registrieren, Schlüssel übernehmen', d: 'Ist alles gültig, registriert der IdP den Fachdienst. Er übernimmt dessen Schlüssel für TLS und für die Verschlüsselung der Token.', afos: ['A_22650-01'] },
        { von: 'ext:diga', nach: 'par', m: 'PAR wiederholen', d: 'Die DiGA muss die Anfrage nach einem HTTP 401 wiederholen. Jetzt kennt der IdP sie, und es geht normal weiter. Steht ein Client nicht in der Föderation, bleibt es bei der Ablehnung.', afos: ['A_23500', 'A_22649'], pk: 'PAR' }
      ]
    }
  ]
});

/* ---------- Federation Master ---------- */
TI.innen({
  node: 'fed',
  kurz: 'Der Federation Master ist der Vertrauensanker der TI-Föderation. Er bestätigt mit Signaturen, wer dazugehört.',
  szenen: [
    {
      id: 'vertrauen', n: 'So arbeitet der Federation Master', lern: false,
      kurz: 'Teilnehmer werden registriert, der Federation Master veröffentlicht sein Statement und gibt signierte Auskünfte über andere Teilnehmer.',
      schritte: [
        { von: 'ext:idp', nach: 'reg', m: 'Teilnehmer registrieren', d: 'Fachdienste und sektorale IdPs kommen nur über einen organisatorischen Prozess hinein, an dem die gematik beteiligt ist. Hinterlegt werden der Signaturschlüssel sowie erlaubte Scopes, Claims und Redirect-URIs. Der Teilnehmer speichert umgekehrt den Schlüssel der übergeordneten Stelle.', afos: ['A_22675-03', 'A_28879'], pk: 'Schlüssel' },
        { bei: 'ec', m: 'Eigenes Statement veröffentlichen', d: 'Unter /.well-known/openid-federation veröffentlicht der Federation Master ein selbst signiertes Entity Statement, die Entity Configuration. Es gilt höchstens 24 Stunden. Sein öffentlicher Schlüssel ist der Anker für alle Prüfungen.', afos: ['A_22607-01', 'A_28857'] },
        { von: 'ext:idp', nach: 'fetch', m: 'Auskunft über einen Fachdienst', d: 'Ein IdP will wissen, ob eine Anfrage wirklich von einem registrierten Fachdienst kommt. Am Fetch-Endpunkt fragt er ein Statement über diesen Fachdienst ab. Übergangsweise geht das per HTTP-GET mit den Parametern iss und sub.', afos: ['AF_10101-02', 'A_29019'], pk: 'iss, sub' },
        { von: 'fetch', nach: 'ext:idp', m: 'Subordinate Statement', d: 'Der Federation Master antwortet mit einem signierten Subordinate Statement. Es enthält die registrierten Schlüssel des Fachdienstes und wird täglich und bei jeder relevanten Änderung aktualisiert.', afos: ['AF_10101-02', 'A_22949-01'], pk: 'Statement' },
        { bei: 'ext:idp', m: 'Kette bis zum Anker prüfen', d: 'Der IdP prüft die Vertrauenskette bis zum Schlüssel des Federation Master. Statements anderer Teilnehmer ruft er spätestens nach 24 Stunden neu ab, möglichst alle 12 Stunden.', afos: ['A_28848'] },
        { bei: 'ec', m: 'Resolver und Schlüsselwechsel', d: 'Ein Resolver hilft Teilnehmern, Vertrauensketten aufzulösen. Seine eigenen Schlüsselpaare für Entity Statements und TLS wechselt der Federation Master spätestens nach 398 Tagen.', afos: ['A_28987', 'A_29667'] },
        { von: 'zeta', nach: 'ext:zeta', m: 'Trust Mark für ZETA', d: 'Für Zero Trust (ZETA) gibt es einen eigenen Intermediate. Dort werden nur Authorization Server von ZETA registriert. Jeder erhält eine Trust Mark zeta_guard, die höchstens 30 Tage gilt und spätestens 14 Tage vor Ablauf erneuert wird.', afos: ['A_28986', 'A_28985'], pk: 'Trust Mark' }
      ]
    },
    {
      id: 'idp-liste', n: 'Die Liste der IdPs', lern: false,
      kurz: 'Fachdienste holen beim Federation Master die signierte Liste aller sektoralen IdPs. Daraus wählt die Versicherte ihre Kasse.',
      schritte: [
        { von: 'reg', nach: 'idpl', m: 'Liste aktuell halten', d: 'Der Federation Master stellt eine signierte Liste aller registrierten sektoralen IdPs bereit. Er aktualisiert sie täglich und bei jeder Neuregistrierung oder Löschung eines IdP.', afos: ['A_22947'], pk: 'Liste' },
        { von: 'ext:diga', nach: 'idpl', m: 'Liste abrufen', d: 'Ein Fachdienst, zum Beispiel eine DiGA, holt die Liste am idp_list_endpoint. Diese Adresse steht im Entity Statement des Federation Master.', afos: ['AF_10100-02', 'A_22609-01'], pk: 'Abruf' },
        { von: 'idpl', nach: 'ext:diga', m: 'Signierte Liste', d: 'Die Liste ist signiert und nennt Kennung, Name, Logo und Art des Kostenträgers jedes sektoralen IdP.', afos: ['AF_10100-02'], pk: 'IdP-Liste' },
        { bei: 'ext:diga', m: 'Speichern und weitergeben', d: 'Der Fachdienst speichert die Liste höchstens 24 Stunden und gibt sie unverändert an die App weiter. Die App prüft die Signatur und zeigt die Liste an, damit die Versicherte ihre Kasse wählen kann.', afos: ['AF_10116'] }
      ]
    },
    {
      id: 'ct', n: 'Angriff: ein fremdes TLS-Zertifikat für einen IdP', lern: false,
      kurz: 'Der Federation Master beobachtet die öffentlichen Protokolle der Zertifizierungsstellen und meldet fremde Zertifikate als Sicherheitsvorfall.',
      schritte: [
        { von: 'ext:idp', nach: 'ct', m: 'TLS-Schlüssel übergeben', d: 'In einem festgelegten organisatorischen Prozess übergeben die IdPs dem Federation Master die Schlüssel ihrer TLS-Zertifikate.', afos: ['A_22945'], pk: 'Schlüssel' },
        { bei: 'ct', m: 'Täglich die CT-Protokolle prüfen', d: 'Jeden Tag prüft der Federation Master über mindestens zwei Anbieter von Certificate Transparency, welche TLS-Zertifikate für die VAU-Domänen der IdPs ausgestellt wurden. Certificate Transparency sind öffentliche Protokolle der Zertifizierungsstellen.', afos: ['AF_10110'] },
        { bei: 'ct', m: 'Ein fremdes Zertifikat taucht auf', d: 'Angenommen, jemand hat sich für die VAU-Domäne eines IdP ein Zertifikat ausstellen lassen, das nicht zu den übergebenen Schlüsseln passt. Diese Abweichung meldet der Federation Master als Sicherheitsvorfall.', afos: ['AF_10110'] },
        { bei: 'ct', m: 'Analyse und Behebung', d: 'Fällt die Prüfung negativ aus, müssen Prozesse zur Analyse und Behebung greifen.', afos: ['A_22968'] }
      ]
    }
  ]
});
