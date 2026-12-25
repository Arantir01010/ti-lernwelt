/* 3D-Landkarte der TI (three.js r128, lokal unter js/vendor/, wird erst beim ersten Einbetten geladen).
   TI3D.mount(element, {scenario, nodes, full}) · TI3D.svg2d({nodes, static, drill}) liefert eine 2D-Skizze (auf dem Handy ein Raster).
   Inhalte: N (Bausteine), EDGES (Verbindungen, teils mit Erklärung), SCEN (Kartenszenen), SHORT (Kurzformen für enge Beschriftungen).
   Farben: Akzent und Flächen zur Laufzeit aus den CSS-Variablen (auch nach dem Umschalten hell/dunkel); Zonenfarben gedämpft.
   Bedienung: Ziehen dreht, Strg oder Cmd + Mausrad zoomt, sonst scrollt die Seite. Touch: ein Finger dreht nur waagerecht,
   senkrechtes Wischen scrollt die Seite, zwei Finger zoomen und kippen. Gezeichnet wird nur, wenn sich etwas ändert.
   Auf der Seite läuft immer nur ein WebGL-Kontext: Öffnet sich die Komponenten-Simulation (js/innen3d.js), gibt die Karte ihren ab (release). */
window.TI3D = (function () {
  // Zonen: x-Mitte, Breite, Farbe (gedämpft, nur zur Orientierung; kräftig ist allein der Akzent), Name
  const ZONES = [
    { x: -12, w: 5, c: 0x7892ad, n: 'Versicherte' },
    { x: -6.5, w: 5, c: 0x7d9b82, n: 'Einrichtungen, Kasse' },
    { x: -0.5, w: 5, c: 0xa0906f, n: 'TI-Zugang' },
    { x: 4.5, w: 4.6, c: 0x868d95, n: 'Plattform, Identitäten' },
    { x: 12.5, w: 5, c: 0xa98581, n: 'Fachdienste' }
  ];
  // Die Lage ist so gewählt, dass keine Verbindung durch einen unbeteiligten Baustein läuft.
  // id: [x, z, Titel, Untertitel, Zone, Form, Modul, Beschreibung]
  const N = {
    vers: [-11.6, 3, 'Versicherten-App', 'ePA-App, E-Rezept-App', 0, 'phone', 'epa', 'Die ePA-App stellt die Krankenkasse bereit. Sie meldet die Versicherten über die GesundheitsID beim IdP der Kasse an, dort zum Beispiel mit eGK und PIN oder dem Online-Ausweis. Die E-Rezept-App meldet sich am IDP-Dienst mit eGK und PIN oder mit der GesundheitsID an.'],
    egk: [-12.8, -1.6, 'eGK', 'Gesundheitskarte', 0, 'card', 'karten', 'Die eGK weist die Versicherung nach. Steckt sie in der Praxis, entsteht beim Online-Abgleich der Stammdaten eine Prüfziffer oder über den PoPP-Dienst ein PoPP-Token. Beides belegt den Behandlungskontext.'],
    diga: [-11.1, -9.2, 'DiGA', 'Digitale Gesundheitsanwendung', 0, 'phone', 'diga', 'Eine digitale Gesundheitsanwendung (DiGA) ist eine App mit einem Backend des Herstellers. Versicherte können sich mit ihrer GesundheitsID anmelden, und mit ihrer Einwilligung stellt das Backend Daten in die ePA ein. Wird eine DiGA als E-Rezept verordnet, läuft das über die Krankenkasse: Den Freischaltcode zeigt die E-Rezept-App, eingegeben wird er in der DiGA. Der Hersteller greift nicht auf den E-Rezept-Fachdienst zu.'],
    apo: [-5.8, 6.6, 'Apotheke', 'AVS', 1, 'house', 'erezept', 'Apothekenverwaltungssystem: ruft E-Rezepte ab, gibt ab und erhält eine signierte Quittung.'],
    praxis: [-5.4, -7.8, 'Praxis', 'Primärsystem (PVS)', 1, 'house', 'ueberblick', 'Praxisverwaltungssystem mit Kartenterminal. Es steht hier auch für Krankenhäuser und andere Einrichtungen. Liest und schreibt ePA-Dokumente, erstellt E-Rezepte, versendet KIM-Nachrichten.'],
    hba: [-7.8, -3.2, 'HBA / SMC-B', 'Ausweise', 1, 'card', 'karten', 'Heilberufsausweis (Person, QES) und Institutionskarte SMC-B. Beide stecken in einem Kartenterminal der Einrichtung, angesprochen werden sie über den Konnektor. Die Identität der Einrichtung kann auch in einem HSM liegen.'],
    kon: [-2, -1.1, 'Konnektor', 'VPN, Karten, Fachmodule', 2, 'box', 'zugang', 'Bindet die Praxis per VPN an die TI an, spricht die Karten an und enthält die Fachmodule VSDM, AMTS und NFDM.'],
    tig: [-1.9, 7.3, 'TI-Gateway', 'Highspeed-Konnektor im RZ', 2, 'rack', 'zugang', 'TI-Zugang über Highspeed-Konnektor und Zugangsmodul im Rechenzentrum eines Anbieters. Er ersetzt den Konnektor in der Praxis und erreicht dieselben Dienste. Nur der Offline- und der Standalone-Betrieb von VSDM entfallen.'],
    bc: [0.4, -8.1, 'Basis-Consumer', 'KIM und Basisdienste', 2, 'rack', 'zugang', 'Zugang im Rechenzentrum für Organisationen wie Krankenkassen: KIM-Clientmodul und Basisdienste (Signatur, Verschlüsselung, Zertifikatsprüfung) mit Schlüsseln im HSM. Fachmodule gibt es nicht. Für E-Rezepte zu DiGA erreicht die Kasse darüber auch den E-Rezept-Fachdienst.'],
    popp: [4.8, -6.2, 'PoPP-Dienst', 'Nachweis Patientenkontakt', 3, 'core', 'popp', 'Stellt ein signiertes Token über den Kontakt zwischen versicherter Person und Einrichtung aus. Erreichbar über einen eigenen ZETA-Guard.'],
    vzd: [5, -9.9, 'Verzeichnisdienst', 'VZD', 3, 'core', 'kim', 'Telefonbuch der TI: Einträge von Einrichtungen und Personen mit Zertifikaten und KIM-Adressen. Für den TI-Messenger gibt es das FHIR-Directory mit Messenger-Adressen und der Föderationsliste.'],
    fed: [4.1, -2.1, 'Federation Master', 'Vertrauensanker', 3, 'core', 'gesundheitsid', 'Vertrauensanker der Identitätsföderation: bestätigt, welche Identity Provider und Fachdienste dazugehören.'],
    idp: [5.2, 2.6, 'Sektoraler IdP', 'GesundheitsID der Kasse', 3, 'core', 'gesundheitsid', 'Identity Provider für die GesundheitsID, betrieben von oder für die Krankenkasse. Er gehört zur Föderation, nicht zu den zentralen Diensten der gematik. Nicht zu verwechseln mit dem zentralen IDP-Dienst.'],
    idpd: [4, 7, 'IDP-Dienst', 'Anmeldung mit SMC-B oder eGK', 3, 'core', 'erezept', 'Der zentrale Identity Provider der TI prüft, wer sich anmeldet, und stellt dafür ein Token aus. Praxis und Apotheke melden sich mit ihrer SMC-B an, die Krankenkasse mit ihrer SM-B und die E-Rezept-App mit eGK und PIN. Wählt jemand in der E-Rezept-App die GesundheitsID, leitet er an den sektoralen IdP der Kasse weiter. Auch das ePA-Aktensystem lässt Praxen hier anmelden. Der E-Rezept-Fachdienst verlangt bei jedem Aufruf ein ACCESS_TOKEN des IDP-Dienstes. Nicht zu verwechseln mit dem sektoralen IdP der Kasse für die GesundheitsID.'],
    zeta: [10.4, -2.5, 'ZETA-Guard', 'vor VSDM 2.0 und PoPP', 4, 'gate', 'zerotrust', 'Prüft jede Anfrage: ein gültiges Access Token, per DPoP an einen Schlüssel des Clients gebunden, und wo verlangt ein PoPP-Token. Nutzer, Gerät und Richtlinie prüft der Guard, bevor er das Token ausstellt. Jeder TI-2.0-Dienst hat einen eigenen Guard, vorgeschrieben schon für VSDM 2.0 und den PoPP-Dienst. Die gepunkteten Umrisse vor ePA und E-Rezept sind Zielbild.'],
    aks: [12.7, 3.9, 'ePA-Aktensystem', 'mit VAU', 4, 'server', 'epa', 'Speichert ePA-Daten verschlüsselt und verarbeitet sie in einer vertrauenswürdigen Ausführungsumgebung. Heute noch ohne ZETA erreichbar.'],
    erp: [12.2, 0.7, 'E-Rezept-Fachdienst', 'mit VAU', 4, 'server', 'erezept', 'Zentraler Dienst für E-Rezepte. Jeder Aufruf braucht ein ACCESS_TOKEN des IDP-Dienstes.'],
    kim: [12.6, -9.4, 'KIM-Fachdienst', 'sichere E-Mail', 4, 'server', 'kim', 'Transportiert Ende-zu-Ende-verschlüsselte Nachrichten, etwa die eAU an die Krankenkasse. Es gibt mehrere Anbieter, deren Fachdienste sich Nachrichten gegenseitig zustellen.'],
    tim: [12.5, 7.3, 'TI-Messenger', 'Matrix', 4, 'server', 'timessenger', 'Föderierter Messenger für Einrichtungen und Versicherte. In Wirklichkeit sind es viele Server verschiedener Anbieter, die untereinander Nachrichten austauschen. Für Versicherte stellt ihn die Krankenkasse bereit.'],
    vsdm: [12.3, -2.5, 'VSDM 2.0', 'Fachdienst der Kasse', 4, 'server', 'vsdm2', 'Fachdienst der Krankenkasse oder ihres Dienstleisters für den Online-Abruf der Versichertenstammdaten über ZETA. Seit Beginn der kontrollierten Inbetriebnahme läuft er parallel zu VSDM 1.'],
    vsdm1: [12.4, -6, 'VSDM 1', 'über den Intermediär', 4, 'server', 'vsdm', 'Der bisherige Online-Abgleich der Stammdaten. Das Fachmodul VSDM im Konnektor fragt über den Intermediär beim Fachdienst der Krankenkasse an, ob es Änderungen gibt, aktualisiert die eGK und legt einen Prüfungsnachweis mit Prüfziffer ab.'],
    kk: [-5.5, 1, 'Krankenkasse', 'Kostenträger', 1, 'house', 'kk-epa-app', 'Bietet ePA, App, TI-Messenger und GesundheitsID an, betreibt ihren VSDM-2-Fachdienst selbst oder über einen Dienstleister und empfängt KIM-Nachrichten.']
  };
  // ZETA-Guard: x-Lage der Tore (vsdm, popp) und der Umrisse für das Zielbild (aks, erp)
  const GATES = { vsdm: N.zeta[0], popp: N.popp[0] - 1.5, aks: N.zeta[0], erp: N.zeta[0] };
  // Kurzformen, wenn für den ganzen Namen kein Platz ist (vor allem auf dem Handy)
  const SHORT = { vers: 'App', egk: 'eGK', diga: 'DiGA', apo: 'Apo.', praxis: 'Praxis', hba: 'HBA', kon: 'Kon.', tig: 'TI-GW', bc: 'BC', popp: 'PoPP', vzd: 'VZD', fed: 'FM', idp: 'IdP', idpd: 'IDP', zeta: 'ZETA', aks: 'ePA', erp: 'E-Rezept', kim: 'KIM', tim: 'TI-M', vsdm: 'VSDM 2', vsdm1: 'VSDM 1', kk: 'Kasse' };
  // Verbindungen: [a, b, Erklärung, Art (optional)]. a baut die Verbindung auf, der Pfeil zeigt auf b.
  // Art: 'dash' nur in einem Sonderfall oder erst geplant · 'dot' kein technischer Pfad ·
  // 'org' Zuständigkeit der Kasse, kein Datenweg (nur sichtbar, wenn einer der beiden Bausteine gewählt ist).
  // Jeder Schritt einer Kartenszene braucht hier eine Verbindung, das prüft tools/check.mjs.
  const EDGES = [
    // Versicherte: Apps über das Internet
    ['vers', 'egk', 'eGK per NFC am Smartphone, mit PIN'],
    ['vers', 'idp', 'Anmeldung mit der GesundheitsID'],
    ['vers', 'idpd', 'E-Rezept-App: Anmeldung mit eGK und PIN oder GesundheitsID'],
    ['vers', 'aks', 'ePA-App, über das Internet'],
    ['vers', 'erp', 'E-Rezept-App, über das Internet'],
    ['vers', 'tim', 'TI-Messenger in der ePA-App'],
    ['vers', 'vzd', 'Suche nach Praxen und Apotheken'],
    ['vers', 'popp', 'Geplant mit PoPP 2.0: Nachweis aus der Ferne', 'dash'],
    // DiGA: Das Backend braucht für die ePA einen eigenen TI-Zugang
    ['diga', 'vers', 'Kein technischer Pfad: Den Freischaltcode aus der E-Rezept-App tippt die Person selbst in der DiGA ein', 'dot'],
    ['diga', 'idp', 'Anmeldung mit der GesundheitsID'],
    ['diga', 'fed', 'Welche IdPs gehören zur Föderation?'],
    ['diga', 'idpd', 'Für die ePA: Anmeldung des DiGA-Backends mit SMC-B'],
    ['diga', 'aks', 'Daten in die ePA, über einen eigenen Konnektor des Herstellers, mit Befugnis und Einwilligung'],
    // Einrichtungen
    ['praxis', 'egk', 'eGK im Kartenterminal'],
    ['apo', 'egk', 'eGK im Kartenterminal'],
    ['praxis', 'hba', 'Karten im Kartenterminal, angesprochen über den Konnektor'],
    ['apo', 'hba', 'Karten im Kartenterminal, angesprochen über den Konnektor'],
    ['praxis', 'kon', 'TI-Zugang mit Konnektor vor Ort'],
    ['apo', 'kon', 'TI-Zugang mit Konnektor vor Ort'],
    ['praxis', 'tig', 'oder TI-Zugang über das Rechenzentrum'],
    ['apo', 'tig', 'oder TI-Zugang über das Rechenzentrum'],
    ['praxis', 'tim', 'TI-Messenger für Einrichtungen'],
    // TI 2.0: Das Primärsystem spricht direkt mit dem Dienst, davor steht jeweils ein eigener ZETA-Guard
    ['praxis', 'popp', 'PoPP-Token holen, durch den ZETA-Guard des PoPP-Dienstes'],
    ['apo', 'popp', 'PoPP-Token holen, durch den ZETA-Guard des PoPP-Dienstes'],
    ['praxis', 'zeta', 'Stammdaten mit VSDM 2.0 abrufen'],
    ['zeta', 'vsdm', 'Nur geprüfte Anfragen kommen durch'],
    // Heutige TI: Konnektor und TI-Gateway führen zu denselben Diensten
    ['kon', 'idpd', 'Anmeldung von Praxis und Apotheke mit SMC-B'],
    ['kon', 'erp', 'E-Rezepte einstellen und abrufen'],
    ['kon', 'aks', 'ePA lesen und schreiben'],
    ['kon', 'kim', 'KIM senden und abholen'],
    ['kon', 'vzd', 'Adressen und Zertifikate suchen'],
    ['kon', 'vsdm1', 'Stammdaten-Abgleich durch das Fachmodul VSDM'],
    ['tig', 'idpd', 'Anmeldung von Praxis und Apotheke mit SM-B'],
    ['tig', 'erp', 'E-Rezepte einstellen und abrufen'],
    ['tig', 'aks', 'ePA lesen und schreiben'],
    ['tig', 'kim', 'KIM senden und abholen'],
    ['tig', 'vzd', 'Adressen und Zertifikate suchen'],
    ['tig', 'vsdm1', 'Stammdaten-Abgleich durch das Fachmodul VSDM'],
    // Krankenkasse: Datenwege über den Basis-Consumer
    ['kk', 'bc', 'TI-Zugang der Kasse'],
    ['bc', 'kim', 'KIM senden und abholen'],
    ['bc', 'vzd', 'Adressen und Zertifikate über den LDAP-Proxy'],
    ['bc', 'idpd', 'Nur beim E-Rezept für DiGA: Anmeldung der Kasse mit ihrer SM-B', 'dash'],
    ['bc', 'erp', 'Nur beim E-Rezept für DiGA: Netzzugang der Kasse', 'dash'],
    ['kk', 'idp', 'Zuständigkeit: stellt die GesundheitsID bereit', 'org'],
    ['kk', 'aks', 'Zuständigkeit: bietet die ePA an', 'org'],
    ['kk', 'tim', 'Zuständigkeit: bietet den TI-Messenger für Versicherte an', 'org'],
    ['kk', 'vsdm', 'Zuständigkeit: selbst oder über Dienstleister', 'org'],
    ['kk', 'vsdm1', 'Zuständigkeit: selbst oder über Dienstleister', 'org'],
    // Dienste untereinander
    ['aks', 'idp', 'Anmeldung der Versicherten (PAR, Code gegen ID-Token)'],
    ['aks', 'idpd', 'ID-Token der Praxis abholen'],
    ['aks', 'fed', 'Welche IdPs gehören zur Föderation?'],
    ['aks', 'vzd', 'Zugang der ePA-App zur Suche im Verzeichnis'],
    ['erp', 'idpd', 'Signaturzertifikat, um Tokens zu prüfen. Das ACCESS_TOKEN selbst bringt der Client mit'],
    ['erp', 'aks', 'Verordnungen und Abgaben für die Medikationsliste'],
    ['idpd', 'idp', 'E-Rezept-App mit GesundheitsID: Weiterleitung an die Kasse'],
    ['idpd', 'fed', 'Welche IdPs gehören zur Föderation?'],
    ['fed', 'idp', 'Bestätigt den IdP als Mitglied der Föderation'],
    ['tim', 'idp', 'Anmeldung der Versicherten'],
    ['tim', 'fed', 'Welche IdPs gehören zur Föderation?'],
    ['tim', 'vzd', 'FHIR-Directory: Messenger-Adressen und Föderationsliste'],
    ['kim', 'vzd', 'Account Manager trägt KIM-Adressen ein']];
  // Kartenszenen: der Überblick mit Datenpaketen. sim: passender Ablauf im Ablauf-Simulator (TI.flows),
  // ein viertes Feld im Schritt gilt nur für diesen Schritt. simNote ergänzt den Link.
  const SCEN = {
    erp: { n: 'E-Rezept', steps: [
      ['praxis', 'kon', 'Das Primärsystem geht über seinen TI-Zugang, hier den Konnektor. Ein TI-Gateway leistet dasselbe.'],
      ['kon', 'idpd', 'Die Praxis meldet sich mit ihrer SMC-B am IDP-Dienst an und bekommt ein ACCESS_TOKEN.'],
      ['kon', 'erp', 'Mit dem Token legt das Primärsystem im E-Rezept-Fachdienst einen Vorgang an und erhält die Rezept-ID.'],
      ['hba', 'praxis', 'Die Ärztin signiert die Verordnung qualifiziert mit ihrem HBA. Er steckt im Kartenterminal, der Konnektor steuert die Signatur.'],
      ['kon', 'erp', 'Das signierte E-Rezept wird in den Fachdienst eingestellt.'],
      ['vers', 'idpd', 'Die E-Rezept-App meldet sich am IDP-Dienst an, etwa mit eGK und PIN. Mit dem ACCESS_TOKEN von dort darf sie den E-Rezept-Fachdienst abfragen.', 'erp-app'],
      ['erp', 'vers', 'Die Versicherte sieht das Rezept in der E-Rezept-App. Wer keine App nutzt, bekommt in der Praxis einen Ausdruck mit dem E-Rezept-Token.', 'erp-app'],
      ['egk', 'apo', 'In der Apotheke wird die eGK eingelesen oder der Token gescannt. Bei der eGK braucht die Apotheke zusätzlich einen Nachweis: den Prüfungsnachweis aus dem Online-Abgleich oder ein PoPP-Token.'],
      ['apo', 'kon', 'Auch die Apotheke geht über ihren TI-Zugang und hat sich mit ihrer SMC-B am IDP-Dienst angemeldet.'],
      ['kon', 'erp', 'Sie ruft das Rezept ab, gibt das Arzneimittel ab und erhält eine signierte Quittung.'],
      ['erp', 'aks', 'Die Daten fließen in die Medikationsliste der ePA, sofern die versicherte Person nicht widersprochen hat.']] },
    epa: { n: 'ePA-Zugriff in der Praxis', steps: [
      ['egk', 'praxis', 'Die eGK wird in der Praxis eingelesen. Für den Nachweis des Behandlungskontexts gibt es jetzt zwei Wege.'],
      ['kon', 'vsdm1', 'Weg 1: Der Konnektor gleicht die Stammdaten online ab. Der Dienst der Kasse liefert dabei eine Prüfziffer.'],
      ['praxis', 'popp', 'Weg 2: Das Primärsystem holt beim PoPP-Dienst ein PoPP-Token.', 'popp'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt das signierte Token aus. Das Aktensystem nimmt beide Nachweise an.', 'popp'],
      ['praxis', 'kon', 'Zum Aktensystem geht die Praxis über ihren TI-Zugang, hier den Konnektor.'],
      ['kon', 'aks', 'Das Primärsystem baut einen verschlüsselten Kanal bis in die VAU des Aktensystems auf. Vor dem Aktensystem steht heute noch kein ZETA-Guard.'],
      ['kon', 'idpd', 'Das Aktensystem leitet zur Anmeldung an den IDP-Dienst weiter. Dort weist sich die Praxis mit ihrer SMC-B aus und bekommt einen Code.'],
      ['aks', 'idpd', 'Mit dem Code holt das Aktensystem das ID-Token der Praxis beim IDP-Dienst ab.'],
      ['kon', 'aks', 'Jetzt legt das Primärsystem die Prüfziffer oder das PoPP-Token vor. Das Aktensystem prüft den Nachweis und legt eine befristete Befugnis an, für Praxen standardmäßig 90 Tage.'],
      ['aks', 'kon', 'Danach kann das Primärsystem auf demselben Weg Dokumente abrufen und einstellen.']] },
    kim: { n: 'KIM an die Kasse', steps: [
      ['praxis', 'kon', 'Das Primärsystem übergibt die Nachricht, etwa eine eAU, an sein KIM-Clientmodul. Auf der Karte steht es beim TI-Zugang, denn dessen Konnektor braucht es für alle weiteren Schritte.'],
      ['kon', 'vzd', 'Das Clientmodul sucht mit der KIM-Adresse der Kasse deren Verschlüsselungszertifikat im Verzeichnisdienst. Dann signiert es die Nachricht mit der SMC-B und verschlüsselt sie für die Kasse (S/MIME).'],
      ['kon', 'kim', 'Das Clientmodul übergibt die Nachricht per SMTP an den KIM-Fachdienst.'],
      ['kim', 'bc', 'Die Kasse holt die Nachricht per POP3 über ihren Basis-Consumer ab.'],
      ['bc', 'kk', 'Das KIM-Clientmodul im Basis-Consumer entschlüsselt die Nachricht mit dem Schlüssel der Kasse und prüft die Signatur. Danach geht sie an das System der Kasse.']] },
    login: { n: 'App-Login mit GesundheitsID', sim: 'gid-diga', simNote: 'dort am Beispiel einer DiGA', steps: [
      ['vers', 'aks', 'Die ePA-App möchte auf die Akte zugreifen. Der Autorisierungsdienst des Aktensystems startet die Anmeldung.'],
      ['aks', 'fed', 'Beim Federation Master erfährt das Aktensystem, dass der IdP der Kasse zur Föderation gehört.'],
      ['aks', 'idp', 'Das Aktensystem schickt per mTLS eine Pushed Authorization Request (PAR) an den IdP der Kasse.'],
      ['vers', 'idp', 'Die Versicherte meldet sich im Authenticator-Modul ihres IdP an, etwa mit eGK und PIN, mit der Online-Ausweisfunktion oder mit einem zuvor gebundenen Gerät.'],
      ['idp', 'vers', 'Der IdP gibt einen Autorisierungscode zurück. Die App reicht nur diesen Code weiter.'],
      ['vers', 'aks', 'Die App übergibt den Code an das Aktensystem.'],
      ['aks', 'idp', 'Das Aktensystem löst den Code per mTLS beim IdP ein und erhält ein nur für sich verschlüsseltes ID-Token. Ist das Gerät registriert, beginnt die Sitzung in der VAU und die Akte öffnet sich.']] },
    vsdm1: { n: 'VSDM 1', steps: [
      ['egk', 'praxis', 'Die eGK steckt im Kartenterminal der Praxis.'],
      ['praxis', 'kon', 'Das Primärsystem ruft im Konnektor das Fachmodul VSDM auf.'],
      ['kon', 'vsdm1', 'Das Fachmodul fragt über den Intermediär beim Fachdienst der Krankenkasse nach, ob es Änderungen gibt.'],
      ['vsdm1', 'kon', 'Neue Stammdaten schreibt das Fachmodul auf die eGK. Dazu legt es einen Prüfungsnachweis mit der Prüfziffer der Kasse ab.'],
      ['kon', 'praxis', 'Das Primärsystem liest Stammdaten und Prüfungsnachweis. Die Prüfziffer kann es danach dem ePA-Aktensystem vorlegen.']] },
    vsdm: { n: 'VSDM 2.0', steps: [
      ['egk', 'praxis', 'Die eGK wird eingelesen.'],
      ['praxis', 'popp', 'Über ZETA holt das Primärsystem beim PoPP-Dienst ein Token. Die Karte authentisiert sich ohne PIN.', 'popp'],
      ['popp', 'praxis', 'Der PoPP-Dienst stellt das signierte Token aus.', 'popp'],
      ['praxis', 'zeta', 'Abruf der Stammdaten über den ZETA-Guard des VSDM-2-Fachdienstes, mit Token.', 'zeta'],
      ['zeta', 'vsdm', 'Der Guard prüft Access Token, DPoP-Nachweis und das PoPP-Token aus dem laufenden Quartal. Erst dann leitet er die Anfrage an den Fachdienst der Kasse oder ihres Dienstleisters weiter, der die Daten über die Versichertennummer im Token findet.', 'zeta'],
      ['vsdm', 'zeta', 'Der Fachdienst schickt die Stammdaten, wenn sie sich seit dem letzten Abruf geändert haben, und immer eine Prüfziffer für die Abrechnung. Die Karte wird nicht mehr beschrieben.', 'zeta'],
      ['zeta', 'praxis', 'Die Antwort kommt durch den Guard direkt im Primärsystem an. Ein Fachmodul im Konnektor ist nicht mehr beteiligt.', 'zeta']] },
    zeta: { n: 'Zero Trust', sim: 'zeta', steps: [
      ['praxis', 'zeta', 'Der ZETA-Client registriert sich beim Guard des Dienstes, mit einem Schlüssel in geschützter Hardware und einer Attestierung, etwa per TPM.'],
      ['zeta', 'vsdm', 'Jede Anfrage wird einzeln geprüft: Access Token, DPoP-Nachweis und, wo verlangt, das PoPP-Token. Die Richtlinie wertet die Policy Engine aus, bevor ein Token ausgestellt wird. Vorgeschrieben ist der Guard schon vor VSDM 2.0 …'],
      ['praxis', 'popp', '… und vor dem PoPP-Dienst. Der hat einen eigenen Guard, bei dem sich der Client gesondert anmeldet.'],
      ['kon', 'aks', 'Zum Vergleich die ePA: Hier führt der Weg heute durch den Konnektor und ohne Guard. Zielbild der TI 2.0: Später sollen auch weitere Dienste wie ePA und E-Rezept hinter einem eigenen Guard stehen.']] }
  };

  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mod = k => (window.TI && TI.byId && TI.byId[N[k][6]]) ? TI.byId[N[k][6]] : null;
  const hasEb = k => !!(window.TI && TI.ebenen && TI.ebenen[k]);
  const flowOf = id => (id && window.TI && TI.flows && TI.flows[id]) || null;
  const stepSim = (s, st) => (st.length > 3 ? st[3] : s.sim) || '';
  // WebGL vorhanden? Einmal prüfen und den Probe-Kontext sofort wieder freigeben (sonst zählt er zu den offenen Kontexten)
  let glOk = null;
  function hasGL() {
    if (glOk !== null) return glOk;
    try {
      const c = document.createElement('canvas'), x = window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'));
      glOk = !!x; const lose = x && x.getExtension && x.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    } catch (e) { glOk = false; }
    return glOk;
  }

  /* three.js bei Bedarf nachladen (funktioniert auch per file://) */
  let threeP = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threeP) return threeP;
    threeP = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.async = true;
      s.onload = () => (window.THREE ? res(window.THREE) : rej(new Error('three.js fehlt')));
      s.onerror = () => { threeP = null; rej(new Error('three.js konnte nicht geladen werden')); };
      document.head.appendChild(s);
    });
    return threeP;
  }

  /* Farben aus den CSS-Variablen: rgb() und color(srgb …) direkt, andere Farbräume über ein 1×1-Canvas */
  let pcv = null;
  function rgbOf(s) {
    let m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [+m[1], +m[2], +m[3]].map(Math.round);
    m = /^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)/i.exec(s);
    if (m) return [m[1], m[2], m[3]].map(v => Math.round(Math.min(1, Math.max(0, +v)) * 255));
    try {
      pcv = pcv || document.createElement('canvas'); pcv.width = pcv.height = 1;
      const x = pcv.getContext('2d'); x.clearRect(0, 0, 1, 1); x.fillStyle = s; x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
    } catch (e) { return null; }
  }
  function palette(el) {
    const p = document.createElement('span'); p.setAttribute('aria-hidden', 'true');
    p.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
    el.appendChild(p);
    const cs = getComputedStyle(p), out = {};
    ['accent', 'bg', 'panel', 'bg3', 'line', 'ink', 'ink2', 'ink3'].forEach(v => {
      p.style.color = 'var(--' + v + ')';
      const c = rgbOf(cs.color) || [128, 128, 128]; out[v] = (c[0] << 16) | (c[1] << 8) | c[2];
    });
    p.remove();
    const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    out.dark = .2126 * lin(out.bg >> 16) + .7152 * lin((out.bg >> 8) & 255) + .0722 * lin(out.bg & 255) < .3;
    return out;
  }
  const mixC = (a, b, t) => [16, 8, 0].reduce((s, sh) => s | (Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh), 0);

  /* Formen der Bausteine, auch für die Komponenten-Simulation (js/innen3d.js). S(rolle) liefert ein beleuchtetes, B(rolle) ein flaches
     Material; rolle ist eine Zonennummer oder 'body', 'dark2', 'chip'. Die Tore des ZETA-Guards ('gate') baut init() selbst. */
  function shape(kind, zi, S, B) {
    const grp = new THREE.Group(); let m;
    switch (kind) {
      case 'phone': m = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.3, .12), S('dark2')); m.position.y = .9; m.rotation.x = -.25; grp.add(m);
        { const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.15), B(zi)); scr.position.set(0, .9, .07); scr.rotation.x = -.25; grp.add(scr); } break;
      case 'card': m = new THREE.Mesh(new THREE.BoxGeometry(1.2, .05, .76), S(zi)); m.position.y = .45; m.rotation.z = .15; grp.add(m);
        { const chip = new THREE.Mesh(new THREE.BoxGeometry(.22, .06, .18), S('chip')); chip.position.set(-.3, .48, 0); grp.add(chip); } break;
      case 'house': m = new THREE.Mesh(new THREE.BoxGeometry(1.3, .9, 1.1), S('body')); m.position.y = .45; grp.add(m);
        { const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, .6, 4), S(zi)); roof.position.y = 1.2; roof.rotation.y = Math.PI / 4; grp.add(roof); } break;
      case 'box': m = new THREE.Mesh(new THREE.BoxGeometry(1.4, .45, .9), S('body')); m.position.y = .25; grp.add(m);
        { const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, .08, .92), S(zi)); top.position.y = .5; grp.add(top); } break;
      case 'rack': m = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.5, .8), S('dark2')); m.position.y = .75; grp.add(m);
        for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.82, .06, .82), B(zi)); st.position.y = .3 + i * .32; grp.add(st); } break;
      case 'core': m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .5, 40), S('body')); m.position.y = .25; grp.add(m);
        { const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .08, 40), S(zi)); cap2.position.y = .52; grp.add(cap2); } break;
      default: m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1), S('body')); m.position.y = .55; grp.add(m);
        for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.42, .05, 1.02), B(zi)); st.position.y = .3 + i * .3; grp.add(st); }
    }
    return grp;
  }
  // feine Kanten wie bei einem Architekturmodell (nicht an flachen Bildschirmen)
  function outlineAll(grp, mat) {
    grp.children.slice().forEach(o => {
      if (!o.isMesh || o.geometry.type === 'PlaneGeometry') return;
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), mat); e.position.copy(o.position); e.rotation.copy(o.rotation); grp.add(e);
    });
  }

  /* 2D-Skizze (Startseite, Rückfall ohne WebGL): eine Spalte je Zone, der ZETA-Guard als Tor vor VSDM 2.0 und PoPP.
     Auf schmalen Bildschirmen zeigt css/karte.css statt der Skizze ein umbrechendes Raster (.m2-grid).
     o.nodes: hervorgehobene Bausteine · o.static: ohne Links · o.drill: Bausteine als Knöpfe für die Innenansicht */
  const SK = { W: 1000, H: 600, cw: 182, gap: 10, zg: 40, x0: 10, top: 80, bot: 44, bh: 44 };
  const skX = zi => SK.x0 + zi * (SK.cw + SK.gap) + (zi === 4 ? SK.zg - SK.gap : 0);
  const skZeta = skX(3) + SK.cw + SK.zg / 2;
  // Textbreite grob nach Arial (für die Breite der Kästen)
  const tw = (s, px, bold) => [...String(s)].reduce((u, ch) => u + (/[ilj.,:;'!|]/.test(ch) ? .26 : /[tfrI() \-/]/.test(ch) ? .34 : /[mwMW]/.test(ch) ? .86 : /[A-ZÄÖÜ]/.test(ch) ? .69 : .55), 0) * px * (bold ? 1.06 : 1);
  function svg2d(o) {
    o = o || {}; const focus = new Set((o.nodes || []).filter(k => N[k]));
    const { W, H } = SK, ks = Object.keys(N).filter(k => k !== 'zeta');
    const zs = ks.map(k => N[k][1]), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const Y = z => SK.top + SK.bh / 2 + (z - z0) / (z1 - z0) * (H - SK.top - SK.bot - SK.bh);
    const box = {};
    ks.forEach(k => {
      const n = N[k], w = Math.min(SK.cw - 14, Math.max(112, 26 + Math.max(tw(n[2], 12.5, true), tw(n[3], 10.5))));
      box[k] = { x: skX(n[4]) + SK.cw / 2, y: Y(n[1]), w };
    });
    const href = k => (hasEb(k) ? '#karte:' + k : '#karte');
    let s = `<svg class="m2" viewBox="0 0 ${W} ${H}" role="${o.drill ? 'group' : 'img'}" aria-label="Skizze der Telematikinfrastruktur mit fünf Zonen: ${ZONES.map(z => z.n).join(', ')}">`;
    ZONES.forEach((z, zi) => { s += `<rect class="m2-zone" x="${skX(zi)}" y="16" width="${SK.cw}" height="${H - 28}" rx="16" fill="${hex(z.c)}" fill-opacity=".16"/><text class="m2-zl" x="${skX(zi) + SK.cw / 2}" y="46" text-anchor="middle">${esc(z.n)}</text>`; });
    // Tore nur vor den Diensten, die heute einen Guard haben (durchgezogen), Umriss vor denen des Zielbilds (gestrichelt)
    const gx = k => (N[k][4] === 4 ? skZeta : box[k].x - box[k].w / 2 - 7), gl = (k, c) => `<line class="m2-gate${c}" x1="${gx(k).toFixed(1)}" y1="${(box[k].y - 27).toFixed(1)}" x2="${gx(k).toFixed(1)}" y2="${(box[k].y + 27).toFixed(1)}"/>`;
    const gate = `${gl('vsdm', '')}${gl('popp', '')}${gl('aks', ' m2-ziel')}${gl('erp', ' m2-ziel')}<text class="m2-gl" x="${skZeta}" y="${H - 8}" text-anchor="middle">ZETA-Guard</text>`;
    const zOn = !focus.size || focus.has('zeta'), gHit = `<rect class="m2-hit" x="${skZeta - 16}" y="${(box.vsdm.y - 30).toFixed(1)}" width="32" height="${(H - box.vsdm.y + 30).toFixed(1)}"/>`;
    if (o.drill && zOn) s += `<g class="m2-k m2-zk" data-k="zeta" tabindex="0" role="button" aria-label="ZETA-Guard: Innenansicht öffnen"><title>ZETA-Guard: ${esc(N.zeta[7])}</title>${gHit}${gate}</g>`;
    else if (!o.static && !o.drill && zOn) s += `<a class="m2-zk" href="${href('zeta')}" aria-label="ZETA-Guard, in der Landkarte öffnen"><title>ZETA-Guard: ${esc(N.zeta[7])}</title>${gHit}${gate}</a>`;
    else s += gate;
    // Verbindungen: gerade Linien; liegt in derselben Spalte ein Kasten dazwischen, als Bogen daneben
    EDGES.forEach(([a, b, txt, sty]) => {
      if (sty === 'org' || (focus.size && !(focus.has(a) && focus.has(b)))) return;
      const cls = 'm2-e' + (sty ? ' m2-' + sty : ''), t = txt ? `<title>${esc(N[a][2])} und ${esc(N[b][2])}: ${esc(txt)}</title>` : '';
      if (a === 'zeta' || b === 'zeta') { const q = box[a === 'zeta' ? b : a]; s += `<line class="${cls}" x1="${skZeta}" y1="${box.vsdm.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}">${t}</line>`; return; }
      const p = box[a], q = box[b];
      const between = N[a][4] === N[b][4] && ks.some(k => k !== a && k !== b && N[k][4] === N[a][4] && (box[k].y - p.y) * (box[k].y - q.y) < 0);
      if (between) {
        const x1 = p.x + p.w / 2, x2 = q.x + q.w / 2, bx = Math.max(x1, x2) + 26;
        s += `<path class="${cls}" d="M${x1.toFixed(1)} ${p.y.toFixed(1)}C${bx.toFixed(1)} ${p.y.toFixed(1)} ${bx.toFixed(1)} ${q.y.toFixed(1)} ${x2.toFixed(1)} ${q.y.toFixed(1)}">${t}</path>`;
      } else s += `<line class="${cls}" x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}">${t}</line>`;
    });
    ks.forEach(k => {
      const n = N[k], { x: cx, y: cy, w } = box[k], h = SK.bh, x = cx - w / 2, y = cy - h / 2;
      const dim = focus.size && !focus.has(k), room = w - 26, sw = tw(n[3], 10.5);
      let sub = esc(n[3]), fit = '';
      if (sw > room * 1.18) { let t = n[3]; while (t.length > 4 && tw(t + '…', 10.5) > room) t = t.slice(0, -1); sub = esc(t.trim()) + '…'; }
      else if (sw > room) fit = ` textLength="${room.toFixed(0)}" lengthAdjust="spacingAndGlyphs"`;
      const inner = `<title>${esc(n[2])}: ${esc(n[7])}</title><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="11"/><rect class="m2-a" x="${(x + 8).toFixed(1)}" y="${(y + 10).toFixed(1)}" width="3" height="${h - 20}" rx="1.5" fill="${hex(ZONES[n[4]].c)}"/><text x="${(x + 18).toFixed(1)}" y="${(y + 19).toFixed(1)}">${esc(n[2])}</text><text class="m2-s" x="${(x + 18).toFixed(1)}" y="${(y + 33).toFixed(1)}"${fit}>${sub}</text>`;
      if (o.drill && !dim) { s += `<g class="m2-n m2-k" data-k="${k}" tabindex="0" role="button" aria-label="${esc(n[2])}: Innenansicht öffnen">${inner}</g>`; return; }
      const body = `<g class="m2-n"${dim ? ' opacity=".35"' : ''}>${inner}</g>`;
      s += !o.static && !o.drill && !dim ? `<a href="${href(k)}" aria-label="${esc(n[2])}, in der Landkarte öffnen">${body}</a>` : body;
    });
    s += '</svg>';
    // Raster für schmale Bildschirme: Zonen untereinander, Bausteine als umbrechende Kacheln (mindestens 44 Pixel hoch)
    const chip = k => {
      const n = N[k], dim = focus.size && !focus.has(k), c = 'm2-gk' + (k === 'zeta' ? ' m2-gz-z' : '') + (dim ? ' dim' : ''), t = `<b>${esc(n[2])}</b><span>${esc(n[3])}</span>`;
      if (o.drill && !dim) return `<button type="button" class="${c} m2-k" data-k="${k}" aria-label="${esc(n[2])}: Innenansicht öffnen">${t}</button>`;
      if (o.static || o.drill || dim) return `<span class="${c}">${t}</span>`;
      return `<a class="${c}" href="${href(k)}" aria-label="${esc(n[2])}, in der Landkarte öffnen">${t}</a>`;
    };
    s += `<div class="m2-grid">${ZONES.map((z, zi) => {
      const zk = Object.keys(N).filter(k => N[k][4] === zi).sort((a, b) => (a === 'zeta' ? -1 : b === 'zeta' ? 1 : N[a][1] - N[b][1]));
      return `<div class="m2-gz"><p class="m2-gh"><i style="background:${hex(z.c)}"></i>${esc(z.n)}</p><div class="m2-gc">${zk.map(chip).join('')}</div></div>`;
    }).join('')}</div>`;
    return s;
  }

  /* Karte in ein Element einbetten.
     opt: { scenario, nodes, full, path, onNav } · Rückgabe: { go(pfad), destroy() }
     Mit js/ebenen.js: Klick wählt einen Baustein, Doppelklick öffnet die Innenansicht (Pfad 'baustein/teil/AFO'). */
  let MID = 0, HINTED = false;
  function mount(host, opt) {
    opt = opt || {};
    const full = !!opt.full, mid = 'm3d' + (++MID);
    // Kartenausschnitt im Modul: die Bausteine der eigenen Kartenszene gehören immer dazu, sonst liefe ein Paket zu einem blassen Baustein
    const scNodes = opt.nodes && opt.nodes.length && SCEN[opt.scenario] ? SCEN[opt.scenario].steps.flatMap(st => [st[0], st[1]]) : [];
    const focus = new Set([...(opt.nodes || []), ...scNodes].filter(k => N[k]));
    const vis = k => !focus.size || focus.has(k);
    const scenKeys = opt.scenario ? [opt.scenario].filter(k => SCEN[k]) : Object.keys(SCEN);
    const ic = n => (window.ICON ? ICON(n) : '');
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;
    const zoomKey = /Mac|iPhone|iPad/.test(navigator.platform || '') ? 'Cmd' : 'Strg';
    // Satz unter den Szenen-Knöpfen: Karte zeigt den Überblick, der Ablauf-Simulator jede Nachricht
    const sim1 = scenKeys.length === 1 ? SCEN[scenKeys[0]].sim : '', f1 = flowOf(sim1);
    const note = window.TI && TI.flows ? `<p class="scen-note">Auf der Karte siehst du den Überblick. ${f1 ? `Jede Nachricht einzeln zeigt der Ablauf-Simulator: <a href="#simulator:${esc(sim1)}">${esc(f1.title)}</a>.` : 'Im <a href="#simulator">Ablauf-Simulator</a> siehst du jede Nachricht einzeln.'}</p>` : '';
    const listOpen = coarse || matchMedia('(max-width: 620px)').matches;
    host.innerHTML = `
      <div class="stagewrap${full ? ' full' : ' mini3d'}">
        <div class="eb-bar"></div>
        <div class="st-body"><div class="st-3d">
          <canvas role="img" aria-label="3D-Landkarte der Telematikinfrastruktur. Ziehen dreht die Karte, ${zoomKey} und Mausrad oder zwei Finger zoomen. Die Bausteine sind über ihre Beschriftungen auch per Tabulator erreichbar."></canvas>
          <div class="labels"></div>
          <div class="loading">3D-Ansicht wird geladen …</div>
          <div class="caption" hidden><b class="ct"></b><div class="cx"></div><a class="csim" hidden></a>
            <div class="ctl"><button class="btn small ghost cprev" type="button">${ic('chevron-left')} Zurück</button><button class="btn small cnext" type="button">Weiter ${ic('chevron')}</button><button class="btn small ghost cplay" type="button">Automatisch</button><small class="cstep"></small></div></div>
          <button class="m3-reset" type="button" hidden>${ic('reset')}<span>Ansicht zurücksetzen</span></button>
          <div class="m3-hint" aria-hidden="true">Zum Zoomen ${zoomKey} + Mausrad</div>
          <span class="sr" id="${mid}-h">Leertaste zeigt Details, Eingabetaste öffnet die Innenansicht.</span>
        </div></div>
      </div>
      <div class="scen" role="group" aria-label="Kartenszenen"><span class="scen-l" aria-hidden="true">Kartenszenen</span>${scenKeys.map(k => `<button type="button" data-k="${k}" aria-pressed="false">${ic('play')} ${esc(SCEN[k].n)}</button>`).join('')}<button type="button" class="scen-all" data-k="">Alles zeigen</button></div>
      ${note}
      <div class="legend">${ZONES.map(z => `<span class="lg-z"><i style="background:${hex(z.c)}"></i>${z.n}</span>`).join('')}<span class="lg-tip">${fine ? `Wähle einen Baustein, ein Doppelklick öffnet seine Innenansicht bis zu den AFOs. Ziehen dreht die Karte, ${zoomKey} + Mausrad zoomt.` : 'Tippen wählt einen Baustein, „Innenansicht öffnen“ zeigt seine Teile und AFOs. Ein Finger dreht die Karte, zwei Finger zoomen und kippen sie.'}</span></div>
      <div class="legend lg-lines"><span><i></i>Datenweg heute</span><span><i class="ld"></i>Sonderfall oder geplant</span><span><i class="lp"></i>kein Datenweg</span><span>Ein gewählter Baustein zeigt seine Verbindungen. Der Pfeil zeigt vom Anfragenden zum Dienst.</span></div>
      ${full ? `<details class="ez"${listOpen ? ' open' : ''}><summary>${ic('list')}<span>Alle Bausteine als Liste</span></summary><nav aria-label="Alle Bausteine nach Zonen"><p class="ez-t">Wähle einen Baustein, um seine Innenansicht zu öffnen.</p>${ZONES.map((z, zi) => { const ks = Object.keys(N).filter(k => N[k][4] === zi && vis(k)); return ks.length ? `<div class="ez-z"><span class="ez-h"><i style="background:${hex(z.c)}"></i>${esc(z.n)}</span><div class="ez-c">${ks.map(k => `<button type="button" data-k="${k}">${esc(N[k][2])}</button>`).join('')}</div></div>` : ''; }).join('')}</nav></details>` : ''}
      <div class="nodeinfo"></div>`;
    const wrap = host.querySelector('.stagewrap'), body = wrap.querySelector('.st-body'), st3 = wrap.querySelector('.st-3d'), info = host.querySelector('.nodeinfo');
    let alive = true, inst = null;
    const gl = hasGL();
    // Ebenen-Ansicht (js/ebenen.js) einhängen; ohne sie bleibt die einfache Detailanzeige unter der Karte
    const ctl = window.EBENEN && EBENEN.attach ? EBENEN.attach({ host, wrap, body, st3, bar: wrap.querySelector('.eb-bar'), opt, full, gl, scenKeys }) : null;
    const showInfo = k => {
      const n = N[k]; if (!n) return; const m = mod(k);
      info.innerHTML = `<div class="panel"><h3>${esc(n[2])}</h3><p class="src">${esc(n[3])} · Zone: ${esc(ZONES[n[4]].n)}</p><p>${esc(n[7])}</p>${m ? `<a class="btn small sec" href="#m/${m.id}">Zum Modul „${esc(m.title)}“ ${ic('chevron')}</a>` : ''}</div>`;
      if (inst) inst.hl(k);
    };
    const pick = (k, ev) => (ctl ? ctl.pick(k, ev) : k && showInfo(k));
    const open = (k, ev) => (ctl ? ctl.open(k, ev) : showInfo(k));
    host.querySelectorAll('.ez button').forEach(b => (b.onclick = () => open(b.dataset.k)));

    // Breite Karte: Bühnenhöhe an die Fensterhöhe koppeln, damit die Szenen-Knöpfe ohne Scrollen sichtbar sind
    let fitRaf = 0;
    function fitHeight() {
      fitRaf = 0;
      if (!alive || !full || !gl) return;
      const sc = host.querySelector('.scen'), b1 = sc && sc.querySelector('button');
      if (innerWidth <= 620 || !b1 || wrap.classList.contains('eb-in')) { if (innerWidth <= 620) wrap.classList.remove('fit-h'); return; }
      const r = wrap.getBoundingClientRect(), top = r.top + scrollY;
      const below = Math.max(0, sc.getBoundingClientRect().top - r.bottom) + b1.offsetHeight + 12;
      const spt = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 64;
      // passt die Bühne samt Szenen-Knöpfen ordentlich in den ersten Bildschirm? Sonst so hoch, dass sie nach dem Scrollen ganz zu sehen ist
      const first = innerHeight - top - below, avail = first >= 420 ? first : innerHeight - spt - below - 8;
      wrap.style.setProperty('--st-fit', Math.round(Math.min(720, Math.max(360, avail))) + 'px');
      wrap.classList.add('fit-h');
    }
    const onWin = () => { if (!fitRaf) fitRaf = requestAnimationFrame(fitHeight); };
    if (full && gl) { addEventListener('resize', onWin); onWin(); }

    function fallback(reason) {
      wrap.classList.add('nogl-on');
      const tip = host.querySelector('.lg-tip'); if (tip) tip.remove(); // Drehen und Zoomen gibt es in der Skizze nicht
      st3.innerHTML = `<div class="nogl"><p><b>3D-Ansicht nicht verfügbar</b> (${esc(reason)}). Stattdessen zeigt die Skizze die Bausteine${ctl ? '. Wähle einen Baustein, um seine Innenansicht zu öffnen' : ''}. Die Kartenszenen erscheinen als Liste.</p>${svg2d({ nodes: [...focus], drill: !!ctl })}</div>`;
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => {
        host.querySelectorAll('.scen button[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        const s = SCEN[b.dataset.k]; if (!s) { info.innerHTML = ''; return; }
        const ids = [...new Set(s.steps.map(st => stepSim(s, st)).filter(flowOf))];
        info.innerHTML = `<div class="panel"><h3>${esc(s.n)}</h3><ol class="steps">${s.steps.map(st => `<li><b>${esc(N[st[0]][2])} → ${esc(N[st[1]][2])}:</b> ${esc(st[2])}</li>`).join('')}</ol>${ids.map(id => `<p><a class="csim" href="#simulator:${esc(id)}">${ic('play')}<span>Schritt für Schritt im Ablauf-Simulator: ${esc(flowOf(id).title)}</span></a></p>`).join('')}</div>`;
      });
      if (!ctl) return;
      const g = k => [...st3.querySelectorAll(`.m2-k[data-k="${k}"]`)].find(el => el.getClientRects().length) || null;
      st3.querySelectorAll('.m2-k').forEach(el => {
        el.addEventListener('click', () => ctl.open(el.dataset.k));
        if (el.tagName !== 'BUTTON') el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ctl.open(el.dataset.k, { kbd: true }); } });
      });
      ctl.set3D({
        flow: true,
        select: k => st3.querySelectorAll('.m2-k').forEach(el => el.classList.toggle('sel', el.dataset.k === k)),
        label: g,
        screen: k => { const el = g(k); if (!el) return null; const r = el.getBoundingClientRect(), b = st3.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; },
        scen: k => { const b = host.querySelector(`.scen button[data-k="${k}"]`); if (b) b.click(); }
      });
    }
    const handle = {
      go(p) { if (ctl) ctl.go(p); },
      destroy() { alive = false; removeEventListener('resize', onWin); cancelAnimationFrame(fitRaf); if (ctl) ctl.destroy(); if (inst) inst.destroy(); }
    };
    if (!gl) { fallback('WebGL fehlt in diesem Browser'); return handle; }
    loadThree().then(() => { if (alive) { try { inst = init(); } catch (e) { console.error(e); fallback('Fehler beim Aufbau der Szene'); } } })
      .catch(() => { if (alive) fallback('three.js konnte nicht geladen werden'); });

    function init() {
      const lab = st3.querySelector('.labels'), cap = st3.querySelector('.caption');
      let cv = st3.querySelector('canvas');
      const resetB = st3.querySelector('.m3-reset'), hint = st3.querySelector('.m3-hint'), csim = cap.querySelector('.csim');
      const ld = st3.querySelector('.loading'); if (ld) ld.remove();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let pal = palette(wrap);
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(40, 1, .1, 400);
      // Renderer: Auf der Seite läuft immer nur ein WebGL-Kontext. Ist beim Aufbau schon eine Innenansicht offen (Direktlink),
      // entsteht er erst beim Zurückkehren zur Übersicht; release() gibt ihn für die Komponenten-Simulation (js/innen3d.js) frei.
      let ren = null;
      const mkRen = () => { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); };
      if (!(ctl && ctl.level && ctl.level() > 0)) mkRen();
      // Kontext freigeben; ein verlorener Kontext lässt sich auf derselben Leinwand nicht neu anlegen, darum eine frische Leinwand
      function dropRen() {
        if (!ren) return;
        ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); ren = null;
        if (!running) return;
        const c2 = cv.cloneNode(false); cv.replaceWith(c2); cv = c2; cv.addEventListener('pointerleave', onLeave);
      }
      const hemi = new THREE.HemisphereLight(new THREE.Color(1, 1, 1), new THREE.Color(pal.bg3), 1); scene.add(hemi);
      const dl = new THREE.DirectionalLight(new THREE.Color(1, 1, 1), .5); dl.position.set(-8, 18, 12); scene.add(dl);
      const isFocus = k => !focus.size || focus.has(k);

      // Materialien einmal je Rolle; Farben setzt applyPalette() (Zahl = Zonenfarbe, sonst aus den CSS-Variablen)
      const mats = {};
      const getM = (key, make) => mats[key] || (mats[key] = make());
      const dimIt = m => { m.transparent = true; m.opacity = .2; return m; };
      const std = (role, dim) => getM('s' + role + (dim ? 'd' : ''), () => { const m = new THREE.MeshStandardMaterial({ roughness: .55, metalness: .05 }); m.userData.role = role; return dim ? dimIt(m) : m; });
      const flat = (role, dim) => getM('b' + role + (dim ? 'd' : ''), () => { const m = new THREE.MeshBasicMaterial(); m.userData.role = role; return dim ? dimIt(m) : m; });
      const outline = dim => getM('o' + (dim ? 'd' : ''), () => { const m = new THREE.LineBasicMaterial({ transparent: true, opacity: dim ? .2 : .9 }); m.userData.role = 'outline'; return m; });

      const zoneLabels = [], nodeLabels = [], picks = [];
      const zonePlanes = ZONES.map(z => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, 21), new THREE.MeshBasicMaterial({ color: z.c, transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(z.x, .01, -1.5); scene.add(m);
        const d = document.createElement('div'); d.className = 'zl'; d.textContent = z.n; lab.appendChild(d);
        zoneLabels.push({ d, v: new THREE.Vector3(z.x, 0, 9.3), tx: -1, ty: -1, cl: false });
        return m;
      });
      const edgeDot = new THREE.LineDashedMaterial({ transparent: true, opacity: .9, dashSize: .12, gapSize: .22 });
      let gateMat = null, gateBase = .3;
      Object.entries(N).forEach(([k, n]) => {
        const zi = n[4], dim = !isFocus(k), S = r => std(r, dim), B = r => flat(r, dim); let grp;
        if (n[5] === 'gate') {
          grp = new THREE.Group(); gateMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: .3, depthWrite: false });
          // ein Tor vor jedem Dienst, der heute schon einen Guard hat, dazu Umrisse vor den Diensten des Zielbilds
          const geo = new THREE.BoxGeometry(.14, 1.7, 2.2), at = q => [GATES[q] - n[0], .85, N[q][1] - n[1]];
          ['vsdm', 'popp'].forEach(q => { const m = new THREE.Mesh(geo, gateMat); m.position.set(...at(q)); grp.add(m); });
          ['aks', 'erp'].forEach(q => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeDot); e.computeLineDistances(); e.position.set(...at(q)); grp.add(e); });
        } else { grp = shape(n[5], zi, S, B); outlineAll(grp, outline(dim)); }
        grp.position.set(n[0], 0, n[1]);
        if (!dim) grp.traverse(o => { if (o.isMesh) { o.userData.k = k; picks.push(o); } }); // Körper für Klick und Doppelklick
        scene.add(grp);
        const d = document.createElement('div'); d.className = 'nl' + (dim ? ' dim' : ''); d.dataset.k = k;
        d.innerHTML = `<span class="nl-t">${esc(n[2])}</span><small>${esc(n[3])}</small><span class="nl-s" aria-hidden="true">${esc(SHORT[k] || n[2])}</span>`;
        if (!dim) { d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${n[2]}, ${n[3]}`); d.setAttribute('aria-describedby', mid + '-h'); }
        lab.appendChild(d);
        const ly = { gate: 1.95, rack: 1.9, house: 1.9, phone: 1.75, server: 1.55, card: .95, box: 1.05, core: 1.15 }[n[5]] || 1.4, lz = n[1];
        nodeLabels.push({ k, d, focus: !dim, v: new THREE.Vector3(n[0], ly, lz), g: new THREE.Vector3(n[0], 0, lz + .95), sz: {}, form: 'f', tx: -1, ty: -1, cl: false, x: 0, y: 0, yb: 0, z: 0, hide: false });
      });
      const labelOf = k => nodeLabels.find(l => l.k === k);

      // Verbindungen: dünne Linien; zum gewählten oder berührten Baustein als Band in der Akzentfarbe, mit Erklärung
      const P = k => new THREE.Vector3(N[k][0], .12, N[k][1]);
      const edgeMat = new THREE.LineBasicMaterial({ transparent: true, opacity: .85 });
      const edgeDash = new THREE.LineDashedMaterial({ transparent: true, opacity: .9, dashSize: .45, gapSize: .3 });
      const ribMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthWrite: false });
      const edges = [];
      EDGES.forEach(([a, b, txt, sty]) => {
        if (!N[a] || !N[b] || (focus.size && !(focus.has(a) && focus.has(b)))) return;
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), sty === 'dash' ? edgeDash : sty === 'dot' || sty === 'org' ? edgeDot : edgeMat);
        if (sty) line.computeLineDistances();
        line.visible = sty !== 'org'; // Zuständigkeiten sind keine Datenwege und erscheinen erst bei der Auswahl
        scene.add(line);
        edges.push({ a, b, txt: txt || '', sty: sty || '', line, rib: null, d: null, on: false, sz: null, cl: false, tx: -1, ty: -1 });
      });
      function ribbon(e) {
        const A = P(e.a), Bv = P(e.b), dx = Bv.x - A.x, dz = Bv.z - A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ang = Math.atan2(dz, dx);
        const g = new THREE.Group(), seg = e.sty === 'dash' ? [.45, .3] : e.sty === 'dot' || e.sty === 'org' ? [.13, .22] : [L, 0];
        for (let s0 = 0; s0 < L - .01; s0 += seg[0] + seg[1]) {
          const len = Math.min(seg[0], L - s0), geo = new THREE.PlaneGeometry(len, .085);
          geo.rotateX(-Math.PI / 2); geo.rotateY(-ang); geo.translate(A.x + ux * (s0 + len / 2), .13, A.z + uz * (s0 + len / 2));
          g.add(new THREE.Mesh(geo, ribMat));
        }
        // Pfeilspitze am Ziel: b nimmt die Verbindung an
        const tip = new THREE.CircleGeometry(.24, 3), ta = Math.max(L * .55, L - 1.05);
        tip.rotateX(-Math.PI / 2); tip.rotateY(-ang); tip.translate(A.x + ux * ta, .14, A.z + uz * ta); g.add(new THREE.Mesh(tip, ribMat));
        g.renderOrder = 2; return g;
      }

      // Markierung der Auswahl (kräftig) und unter dem Mauszeiger (zart): Ring am Boden, beim ZETA-Guard die Tore
      const ringGeo = new THREE.RingGeometry(1.02, 1.2, 56), ringMats = [];
      const mkRing = op => { const mm = new THREE.MeshBasicMaterial({ transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }); ringMats.push(mm); const m = new THREE.Mesh(ringGeo, mm); m.rotation.x = -Math.PI / 2; m.position.y = .03; m.visible = false; scene.add(m); return m; };
      const selRing = mkRing(.95), hovRing = mkRing(.4);
      const ringAt = (m, k) => { m.visible = !!k && k !== 'zeta'; if (m.visible) m.position.set(N[k][0], .03, N[k][1]); };
      let selK = null, hovK = null;
      const gateHL = () => { if (gateMat) gateMat.opacity = gateBase * (isFocus('zeta') ? 1 : .6) * (selK === 'zeta' ? 2.6 : hovK === 'zeta' ? 1.8 : 1); };

      // Datenpakete der Kartenszenen
      const pkMat = new THREE.MeshStandardMaterial({ emissiveIntensity: .7, roughness: .3 });
      const pkGeo = new THREE.SphereGeometry(.26, 20, 14);

      function applyPalette() {
        const D = pal.dark, C = {
          body: D ? mixC(pal.line, pal.ink3, .15) : pal.bg, dark2: D ? mixC(pal.line, pal.ink3, .35) : pal.ink2, chip: pal.ink3,
          outline: D ? mixC(pal.line, pal.ink3, .55) : mixC(pal.line, pal.ink3, .35)
        };
        hemi.groundColor.setHex(pal.bg3); hemi.intensity = D ? .8 : 1.05; dl.intensity = D ? .55 : .5;
        Object.keys(mats).forEach(key => { const m = mats[key], r = m.userData.role; m.color.setHex(typeof r === 'number' ? ZONES[r].c : C[r]); });
        zonePlanes.forEach(m => (m.material.opacity = D ? .16 : .13));
        const edgeC = D ? mixC(pal.line, pal.ink3, .3) : mixC(pal.line, pal.ink3, .22);
        [edgeMat, edgeDash].forEach(m => m.color.setHex(edgeC));
        edgeDot.color.setHex(D ? mixC(pal.line, pal.ink3, .6) : mixC(pal.line, pal.ink3, .55));
        [ribMat, ...ringMats].forEach(m => m.color.setHex(pal.accent));
        pkMat.color.setHex(pal.accent); pkMat.emissive.setHex(pal.accent);
        if (gateMat) gateMat.color.setHex(pal.accent);
        gateBase = D ? .34 : .28; gateHL();
      }
      applyPalette();

      // Kamera: Kugelkoordinaten um den Zielpunkt; Startansicht passt die Bausteine in die Bühne ein
      let th = 0, ph = .8, rad = 30, narrow = false, inited = false;
      const tgt = new THREE.Vector3(), home = { th: 0, ph: .8, rad: 30, tgt: new THREE.Vector3() };
      let saved = null, camA = null;
      const place = () => { const s = Math.sin(ph); cam.position.set(tgt.x + rad * s * Math.sin(th), rad * Math.cos(ph), tgt.z + rad * s * Math.cos(th)); cam.lookAt(tgt); cam.updateMatrixWorld(); };
      const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
      const homeCopy = () => ({ th: home.th, ph: home.ph, rad: home.rad, tgt: home.tgt.clone() });
      const clampPh = p => Math.min(1.3, Math.max(.2, p));
      const clampR = r => Math.min(home.rad * 1.8, Math.max(Math.min(8, home.rad * .5), r));
      const isHome = () => Math.abs(wrapA(th - home.th)) < .02 && Math.abs(ph - home.ph) < .02 && Math.abs(rad / home.rad - 1) < .03 && tgt.distanceTo(home.tgt) < .15;
      function stopCam() { if (camA) { const d = camA.done; camA = null; d(); } }
      // Kamerafahrt; ms = 0 setzt sofort
      function camTo(to, ms) {
        stopCam();
        to = Object.assign({}, to, { th: th + wrapA(to.th - th) });
        return new Promise(res => {
          if (!ms || reduce) { th = to.th; ph = to.ph; rad = to.rad; tgt.copy(to.tgt); res(); kick(); return; }
          camA = { t0: performance.now(), ms, from: { th, ph, rad, tgt: tgt.clone() }, to, done: res };
          kick();
        });
      }
      const nodeView = k => ({ th, ph: Math.min(ph, .74), rad: Math.min(rad, 13 * Math.min(2.8, Math.max(1, 1.6 / cam.aspect))), tgt: new THREE.Vector3(N[k][0], 0, N[k][1]) });

      const tv = new THREE.Vector3();
      function fitPts() { // Grundriss der Bausteine und Anker ihrer Beschriftungen (Zonennamen nur, wenn Platz bleibt)
        const pts = [];
        Object.keys(N).filter(isFocus).forEach(k => {
          const l = labelOf(k); if (l) pts.push(l.v.clone());
          const x = N[k][0], z = N[k][1];
          [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => pts.push(new THREE.Vector3(x + a, 0, z + b)));
        });
        return pts;
      }
      function fitView(th0, ph0) {
        const w = st3.clientWidth || 600, h = st3.clientHeight || 400, pts = fitPts();
        const mx = 1 - 2 * (narrow ? 8 : 22) / w, yHi = 1 - 2 * (narrow ? 24 : 38) / h, yLo = -1 + 2 * (narrow ? 10 : 14) / h;
        const keep = { th, ph, rad, tgt: tgt.clone() }, t = new THREE.Vector3();
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        pts.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); });
        t.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
        cam.clearViewOffset(); cam.updateProjectionMatrix();
        th = th0; ph = ph0;
        const bounds = r => { rad = r; tgt.copy(t); place(); const B = [Infinity, -Infinity, Infinity, -Infinity]; pts.forEach(p => { tv.copy(p).project(cam); B[0] = Math.min(B[0], tv.x); B[1] = Math.max(B[1], tv.x); B[2] = Math.min(B[2], tv.y); B[3] = Math.max(B[3], tv.y); }); return B; };
        let r = 30;
        for (let it = 0; it < 4; it++) {
          let lo = 3, hi = 300;
          for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, B = bounds(m); if (B[0] >= -mx && B[1] <= mx && B[2] >= yLo && B[3] <= yHi) hi = m; else lo = m; }
          r = hi; const B = bounds(r), cx = (B[0] + B[1]) / 2, cy = (B[2] + B[3]) / 2 - (yHi + yLo) / 2;
          if (Math.abs(cx) < .005 && Math.abs(cy) < .005) break;
          const T = Math.tan(cam.fov * Math.PI / 360), hw = r * T * cam.aspect, hh = r * T / Math.max(.2, Math.cos(ph0));
          t.x += Math.cos(th0) * cx * hw - Math.sin(th0) * cy * hh;
          t.z += -Math.sin(th0) * cx * hw - Math.cos(th0) * cy * hh;
        }
        th = keep.th; ph = keep.ph; rad = keep.rad; tgt.copy(keep.tgt); applyShift(); place();
        return { th: th0, ph: ph0, rad: r, tgt: t };
      }
      // Blickwinkel nach Seitenverhältnis: hochkant fast von oben, sehr breit flacher und frontaler, damit die Breite genutzt wird
      function homeView() {
        const a = (st3.clientWidth || 600) / (st3.clientHeight || 400);
        return fitView(a < 1 ? 0 : a < 2 ? -.24 : a < 2.8 ? -.15 : -.08, a < 1 ? .46 : a < 1.6 ? .7 : a < 2.4 ? .84 : a < 3 ? .96 : 1.08);
      }

      // Bühne verschieben, wenn unten die Auswahlkarte (Handy) oder die Erklärung einer Szene Bausteine verdeckt
      let shiftCur = 0, shiftTo = 0, sxCur = 0, sxTo = 0, needShift = false; // Bild nach oben (y) oder links (x) rücken
      function applyShift() {
        const w = st3.clientWidth || 1, h = st3.clientHeight || 1;
        if (Math.abs(shiftCur) < .5 && Math.abs(sxCur) < .5) cam.clearViewOffset(); else cam.setViewOffset(w, h, sxCur, shiftCur, w, h);
        cam.updateProjectionMatrix();
      }
      function calcShift() {
        needShift = false;
        const w = st3.clientWidth, h = st3.clientHeight, card = st3.querySelector('.eb-sel');
        const selOpen = selK && st3.classList.contains('eb-has-sel') && card && !card.hidden && card.offsetWidth;
        let ks = null, bottom = h, side = null;
        if (selOpen && card.offsetWidth > w * .7) { ks = [selK]; bottom = card.offsetTop; } // Auswahlkarte unten (schmale Bühne)
        else if (selOpen) { ks = [selK]; side = card.offsetLeft > w / 2 ? [1, card.offsetLeft] : [-1, card.offsetLeft + card.offsetWidth]; side.push(card.offsetTop + card.offsetHeight); } // Auswahlkarte seitlich
        else if (cur && !cap.hidden && cap.offsetHeight) { const st = SCEN[cur].steps[stepI]; ks = [st[0], st[1]]; bottom = cap.offsetTop; }
        if (!ks) { shiftTo = 0; sxTo = 0; return; }
        applyShift(); place();
        let need = 0, room = Infinity, needX = 0, roomX = Infinity;
        ks.forEach(k => {
          const l = labelOf(k); if (!l) return;
          tv.copy(l.v).project(cam); const yTop = (1 - tv.y) / 2 * h + shiftCur - (l.sz.f ? l.sz.f.h : 24), x = (tv.x + 1) / 2 * w + sxCur, hw = (l.sz.f ? l.sz.f.w : 120) / 2;
          tv.copy(l.g).project(cam); const yBot = (1 - tv.y) / 2 * h + shiftCur;
          need = Math.max(need, yBot - bottom + 14); room = Math.min(room, yTop - 6);
          if (side && yTop < side[2] + 6) {
            if (side[0] > 0) { needX = Math.max(needX, x + hw - side[1] + 14); roomX = Math.min(roomX, x - hw - 6); }
            else { needX = Math.max(needX, side[1] - (x - hw) + 14); roomX = Math.min(roomX, w - (x + hw) - 6); }
          }
        });
        const keep = (c, n, r) => (c >= n && c <= r && c > 0 ? c : Math.max(0, Math.min(n, r)));
        shiftTo = keep(shiftCur, need, room); sxTo = side ? side[0] * keep(side[0] * sxCur, needX, roomX) : 0;
      }

      // Zeiger: Maus zieht und dreht; Touch: ein Finger nur waagerecht, zwei Finger zoomen und kippen; unter 6 px zählt als Tippen
      const ptr = new Map(); let gest = null, g2 = null, lastTap = null, hoverAt = null, hovRaf = 0;
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
      function pickAt(cx, cy, tol) {
        const r = cv.getBoundingClientRect(); if (!r.width) return null;
        ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, cam);
        const hits = ray.intersectObjects(picks, false);
        if (hits.length) {
          const solid = hits.find(hh => hh.object.userData.k !== 'zeta'); // Die Tore des ZETA-Guards sind durchsichtig: Körper dahinter haben Vorrang
          return (solid || hits[0]).object.userData.k;
        }
        if (!tol) return null;
        let best = null, bd = tol; // Finger: nächster Baustein im Umkreis
        Object.keys(N).forEach(k => {
          if (!isFocus(k)) return;
          tv.set(N[k][0], .5, N[k][1]).project(cam);
          const d = Math.hypot(r.left + (tv.x + 1) / 2 * r.width - cx, r.top + (1 - tv.y) / 2 * r.height - cy);
          if (d < bd) { bd = d; best = k; }
        });
        return best;
      }
      function setHover(k) {
        if (k === hovK) return; hovK = k;
        cv.style.cursor = k ? 'pointer' : '';
        nodeLabels.forEach(l => l.d.classList.toggle('hov', l.k === k));
        ringAt(hovRing, k && k !== selK ? k : null); gateHL(); updateEdges(); kick();
      }
      function hoverTick() { hovRaf = 0; if (!hoverAt || ptr.size || camA) return; const [x, y] = hoverAt; hoverAt = null; setHover(pickAt(x, y)); }
      function tap(e) {
        const k = pickAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 30), now = performance.now();
        const dbl = !!k && !!lastTap && lastTap.k === k && now - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24;
        lastTap = dbl ? null : { k, t: now, x: e.clientX, y: e.clientY };
        const r = st3.getBoundingClientRect();
        if (dbl) open(k); else pick(k, { x: e.clientX - r.left, y: e.clientY - r.top });
      }
      // Gesten auf der ganzen Bühne: auch ein Finger auf einer Beschriftung dreht oder zoomt die Karte
      const onSurf = e => e.target === cv || !!(e.target.closest && e.target.closest('.nl'));
      let dragEnd = 0;
      st3.addEventListener('pointerdown', e => {
        if (!onSurf(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const onLab = e.target !== cv; // Beschriftung: Klick bleibt bei ihr, Zeiger erst beim Ziehen fangen
        if (!onLab) try { cv.setPointerCapture(e.pointerId); } catch (_) { /* Zeiger schon weg */ }
        ptr.set(e.pointerId, [e.clientX, e.clientY]); g2 = null;
        if (ptr.size === 1) gest = { x: e.clientX, y: e.clientY, moved: 0, multi: false, dir: '', touch: e.pointerType !== 'mouse', lab: onLab };
        else if (gest) gest.multi = true;
      });
      st3.addEventListener('pointermove', e => {
        if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse' && e.target === cv) { hoverAt = [e.clientX, e.clientY]; if (!hovRaf) hovRaf = requestAnimationFrame(hoverTick); } return; }
        const [px, py] = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (gest && ptr.size === 1) {
          const dx = e.clientX - gest.x, dy = e.clientY - gest.y;
          gest.moved = Math.max(gest.moved, Math.hypot(dx, dy)); if (gest.moved < 6) return;
          if (!gest.dir) { gest.dir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v'; if (gest.lab && !gest.touch) try { st3.setPointerCapture(e.pointerId); } catch (_) { /* Zeiger schon weg */ } }
        }
        if (ptr.size === 1) {
          if (gest && gest.touch && gest.dir !== 'h') return; // senkrecht wischen: die Seite scrollt
          stopCam(); th -= (e.clientX - px) * .006;
          if (!gest || !gest.touch) ph = clampPh(ph - (e.clientY - py) * .005);
          kick();
        } else if (ptr.size === 2) {
          const [a, b] = [...ptr.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]), my = (a[1] + b[1]) / 2;
          if (g2 && dd > 0) { stopCam(); rad = clampR(rad * g2.d / dd); ph = clampPh(ph - (my - g2.y) * .005); kick(); }
          g2 = { d: dd, y: my };
        }
      });
      const up = e => {
        if (!ptr.has(e.pointerId)) return;
        ptr.delete(e.pointerId); g2 = null;
        if (e.type === 'pointerup' && gest && !gest.lab && !gest.multi && gest.moved < 6 && !ptr.size) tap(e);
        if (!ptr.size) { if (gest && gest.moved >= 6) { needShift = true; dragEnd = performance.now(); } gest = null; kick(); }
      };
      st3.addEventListener('pointerup', up); st3.addEventListener('pointercancel', up);
      const onLeave = e => { hoverAt = null; if (!ptr.size && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.nl'))) setHover(null); };
      cv.addEventListener('pointerleave', onLeave);
      st3.addEventListener('touchmove', e => { if (e.touches.length > 1 && ptr.size > 1) e.preventDefault(); }, { passive: false }); // zwei Finger: Karte, nicht Seite
      // Mausrad: zoomt nur mit Strg oder Cmd (auch Zwei-Finger-Zoom am Trackpad), sonst scrollt die Seite; einmal ein Hinweis
      let hintT = 0;
      st3.addEventListener('wheel', e => {
        if (e.target.closest && e.target.closest('.caption, .eb-sel, .m3-reset')) return;
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault(); stopCam();
          const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
          rad = clampR(rad * Math.exp(Math.max(-60, Math.min(60, dy)) * .0025)); kick(); return;
        }
        if (!HINTED && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { HINTED = true; hint.classList.add('on'); hintT = setTimeout(() => hint.classList.remove('on'), 2400); }
      }, { passive: false });
      resetB.addEventListener('click', () => { saved = null; camTo(homeCopy(), 650); });
      // Beschriftungen: Klick wählt, Doppelklick öffnet; Leertaste wählt, Eingabetaste öffnet
      const labK = e => { const d = e.target.closest('.nl'); return d && d.dataset.k && !d.classList.contains('dim') ? d.dataset.k : null; };
      lab.addEventListener('click', e => { const k = labK(e); if (!k || performance.now() - dragEnd < 250) return; const r = st3.getBoundingClientRect(); pick(k, { x: e.clientX - r.left, y: e.clientY - r.top }); });
      lab.addEventListener('dblclick', e => { const k = labK(e); if (!k) return; e.preventDefault(); open(k); });
      lab.addEventListener('keydown', e => {
        const k = labK(e); if (!k) return;
        if (e.key === 'Enter') { e.preventDefault(); open(k, { kbd: true }); }
        else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); pick(k, { kbd: true }); }
      });
      lab.addEventListener('focusin', e => { const k = labK(e); if (k) setHover(k); kick(); });
      lab.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || ptr.size) return; const k = labK(e); if (k) { hoverAt = null; setHover(k); } });
      lab.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse' || ptr.size) return; const t = e.relatedTarget; if (!t || !st3.contains(t)) setHover(null); });
      lab.addEventListener('focusout', () => { setHover(null); kick(); });

      // Kartenszenen
      let auto = false, stepI = 0, cur = null, packets = [], autoTimer = 0;
      const hl = (...ks) => nodeLabels.forEach(l => l.d.classList.toggle('hl', ks.includes(l.k)));
      function fire(a, b) { const m = new THREE.Mesh(pkGeo, pkMat); scene.add(m); packets.push({ m, a: P(a), b: P(b), t: 0 }); hl(a, b); kick(); }
      const playBtn = cap.querySelector('.cplay');
      function arm() { clearTimeout(autoTimer); if (auto && cur) autoTimer = setTimeout(autoStep, 3400); }
      function autoStep() {
        if (!running || !auto || !cur) return;
        if (paused || !visible || document.hidden) { arm(); return; }
        stepI = (stepI + 1) % SCEN[cur].steps.length; showStep();
      }
      function showStep() {
        const s = SCEN[cur], st = s.steps[stepI], id = stepSim(s, st), f = flowOf(id);
        cap.hidden = false; cap.querySelector('.ct').textContent = `${s.n} · ${N[st[0]][2]} → ${N[st[1]][2]}`;
        cap.querySelector('.cx').textContent = st[2]; cap.querySelector('.cstep').textContent = `Schritt ${stepI + 1} von ${s.steps.length}`;
        csim.hidden = !f;
        if (f) { csim.href = '#simulator:' + id; csim.innerHTML = `${ic('play')}<span>Schritt für Schritt im Ablauf-Simulator${s.simNote ? ` (${esc(s.simNote)})` : ''}</span><span class="sr">: ${esc(f.title)}</span>`; }
        fire(st[0], st[1]); needShift = true; arm();
      }
      function startScen(k) {
        host.querySelectorAll('.scen button[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k && k ? 'true' : 'false'));
        if (ctl) ctl.pick(null); // Auswahlkarte schließen, damit die Erklärung frei bleibt
        if (!k || !SCEN[k]) { // Alles zeigen: Szene beenden und die Startansicht anfliegen
          cur = null; auto = false; clearTimeout(autoTimer); cap.hidden = true; hl();
          packets.forEach(p => scene.remove(p.m)); packets = [];
          saved = null; needShift = true; camTo(homeCopy(), 700); return;
        }
        cur = k; stepI = 0; auto = true; playBtn.textContent = 'Pause'; showStep();
      }
      host.querySelectorAll('.scen button').forEach(b => b.onclick = () => startScen(b.dataset.k));
      const manual = () => { auto = false; clearTimeout(autoTimer); playBtn.textContent = 'Automatisch'; };
      cap.querySelector('.cnext').onclick = () => { if (!cur) return; manual(); stepI = (stepI + 1) % SCEN[cur].steps.length; showStep(); };
      cap.querySelector('.cprev').onclick = () => { if (!cur) return; manual(); stepI = (stepI - 1 + SCEN[cur].steps.length) % SCEN[cur].steps.length; showStep(); };
      playBtn.onclick = () => { auto = !auto; playBtn.textContent = auto ? 'Pause' : 'Automatisch'; arm(); };

      // Hervorhebung der Verbindungen des gewählten oder berührten Bausteins
      function updateEdges() {
        const fk = hovK || selK;
        edges.forEach(e => {
          const on = !!fk && (e.a === fk || e.b === fk);
          if (on === e.on) return; e.on = on;
          if (on && !e.rib) { e.rib = ribbon(e); scene.add(e.rib); }
          if (e.rib) e.rib.visible = on;
          e.line.visible = !on && e.sty !== 'org';
          if (e.txt) {
            if (!e.d) { e.d = document.createElement('div'); e.d.className = 'el'; e.d.textContent = e.txt; e.d.setAttribute('aria-hidden', 'true'); lab.appendChild(e.d); }
            e.d.hidden = !on;
          }
        });
      }

      // Beschriftungen: drei Formen (ganz, nur Titel, Kurzform), oberhalb oder unterhalb; was sich nicht unterbringen lässt, wird ausgeblendet
      let measured = false;
      function measure() {
        measured = true;
        const ls = nodeLabels.filter(l => l.focus);
        ls.forEach(l => { l.d.style.display = ''; });
        [['f', false, false], ['c', true, false], ['s', false, true]].forEach(([f, c, s]) => {
          ls.forEach(l => { l.d.classList.toggle('f-c', c); l.d.classList.toggle('f-s', s); });
          ls.forEach(l => { l.sz[f] = { w: l.d.offsetWidth, h: l.d.offsetHeight }; });
        });
        ls.forEach(l => { l.d.classList.remove('f-c', 'f-s'); l.form = 'f'; });
        zoneLabels.forEach(l => { l.w = l.d.offsetWidth; l.h = l.d.offsetHeight; });
        edges.forEach(e => { e.sz = null; });
      }
      const setForm = (l, f) => { if (l.form === f) return; l.form = f; l.d.classList.toggle('f-c', f === 'c'); l.d.classList.toggle('f-s', f === 's'); };
      const setPos = (l, x, y) => { if (l.tx === x && l.ty === y) return; l.tx = x; l.ty = y; l.d.style.transform = `translate(${x}px,${y}px)`; };
      const setCl = (l, c) => { if (l.cl === c) return; l.cl = c; l.d.classList.toggle('cl', c); };
      const near = k => { const fk = hovK || selK; return !!fk && edges.some(e => (e.a === fk && e.b === k) || (e.b === fk && e.a === k)); };
      const rank = l => (l.d === document.activeElement ? 6 : l.k === selK ? 5 : l.k === hovK ? 4 : l.d.classList.contains('hl') ? 3 : near(l.k) ? 2 : 0);
      const C_BIG = [['f', 'a', 0], ['c', 'a', 0], ['c', 'r', 0], ['c', 'l', 0]], C_SHORT = [['s', 'a', 0], ['s', 'r', 0], ['s', 'l', 0], ['s', 'a', -16], ['s', 'a', 16], ['s', 'b', 0]];
      function drawLabels() {
        const w = st3.clientWidth, h = st3.clientHeight, PAD = 3;
        if (!measured) measure();
        // Flächen, die Beschriftungen verdecken würden: Knopf oben links, Erklärung unten, Auswahlkarte
        const boxes = [];
        [resetB, cap, st3.querySelector('.eb-sel')].forEach(el => { if (el && !el.hidden && el.offsetWidth) boxes.push([el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]); });
        const free = r => r[0] >= 2 && r[2] <= w - 2 && r[1] >= 2 && r[3] <= h - 2 && !boxes.some(q => r[0] < q[2] + PAD && r[2] > q[0] - PAD && r[1] < q[3] + PAD && r[3] > q[1] - PAD);
        nodeLabels.forEach(l => {
          if (!l.focus) return;
          tv.copy(l.v).project(cam); l.hide = tv.z > 1; l.z = tv.z; l.x = (tv.x + 1) / 2 * w; l.y = (1 - tv.y) / 2 * h;
          tv.copy(l.g).project(cam); l.yb = (1 - tv.y) / 2 * h;
          const disp = l.hide ? 'none' : ''; if (l.d.style.display !== disp) l.d.style.display = disp;
        });
        // Körper der Bausteine: Beschriftungen sollen möglichst keinen anderen Baustein verdecken
        const order = nodeLabels.filter(l => l.focus && !l.hide).sort((a, b) => rank(b) - rank(a) || a.z - b.z), bodies = [];
        order.forEach(l => {
          const n = N[l.k]; tv.set(n[0] - .65, .2, n[1]).project(cam); const xa = (tv.x + 1) / 2 * w;
          tv.set(n[0] + .65, .2, n[1]).project(cam); const xb = (tv.x + 1) / 2 * w;
          tv.set(n[0], 0, n[1] + .5).project(cam); const yb = (1 - tv.y) / 2 * h;
          tv.set(n[0], l.v.y - .3, n[1]).project(cam); const yt = (1 - tv.y) / 2 * h;
          l.xl = Math.min(xa, xb); l.xr = Math.max(xa, xb); l.ym = (yt + yb) / 2;
          bodies.push({ k: l.k, r: [l.xl, yt, l.xr, yb] });
        });
        const clear = (r, k) => free(r) && !bodies.some(b => b.k !== k && r[0] < b.r[2] && r[2] > b.r[0] && r[1] < b.r[3] && r[3] > b.r[1]);
        // Lage: a über dem Baustein, r rechts, l links daneben, b darunter (nur Kurzform)
        const rectOf = (l, c) => {
          const s = l.sz[c[0]]; if (!s || !s.w) return null;
          let x0, y0;
          if (c[1] === 'a' || c[1] === 'b') { x0 = Math.round(Math.min(w - s.w - 3, Math.max(3, l.x - s.w / 2 + c[2]))); y0 = Math.round(c[1] === 'b' ? l.yb + 3 : l.y - s.h); }
          else { x0 = Math.round(c[1] === 'r' ? l.xr + 4 : l.xl - 4 - s.w); y0 = Math.round(l.ym - s.h / 2); }
          return [x0, y0, x0 + s.w, y0 + s.h];
        };
        const tryC = (l, test, list) => { for (const c of list) { if (narrow && c[0] === 'f') continue; const r = rectOf(l, c); if (r && test(r, l.k)) return [c, r]; } return null; };
        // Erst bekommt jede Beschriftung einen Platz in Kurzform, dann werden sie nach Rang vergrößert, wo Platz ist
        order.forEach(l => {
          l.pc = null; l.pr = null;
          const r = rank(l);
          if (r >= 5) { // Fokus und Auswahl: immer mit Namen, die anderen weichen aus
            const t = r === 5 && (tryC(l, clear, C_BIG) || tryC(l, free, C_BIG));
            if (t) [l.pc, l.pr] = t; else { l.pc = C_BIG[narrow ? 1 : 0]; l.pr = rectOf(l, l.pc); }
            if (l.pr) boxes.push(l.pr); else l.pc = null;
            return;
          }
          const t = tryC(l, clear, C_SHORT) || tryC(l, free, C_SHORT); if (t) { [l.pc, l.pr] = t; boxes.push(l.pr); }
        });
        // vergrößern: zuerst ohne andere Bausteine zu verdecken, sonst wenigstens der Titel über dem Baustein
        [[clear, C_BIG], [free, C_BIG.slice(1, 2)]].forEach(([test, list], pass) => order.forEach(l => {
          if (!l.pc || rank(l) >= 5 || (pass && l.pc[0] !== 's')) return;
          const i = boxes.indexOf(l.pr); boxes.splice(i, 1);
          const t = tryC(l, test, list); if (t) [l.pc, l.pr] = t;
          boxes.splice(i, 0, l.pr);
        }));
        order.forEach(l => {
          if (!l.pc) { setCl(l, true); return; }
          setCl(l, false); setForm(l, l.pc[0]); setPos(l, l.pr[0], l.pr[1]);
        });
        // Erklärungen an den hervorgehobenen Verbindungen
        edges.forEach(e => {
          if (!e.d || e.d.hidden) return;
          if (!e.sz) e.sz = { w: e.d.offsetWidth, h: e.d.offsetHeight };
          const A = P(e.a), Bv = P(e.b); let ok = null;
          for (const t of [.5, .4, .6, .3, .7, .22, .78]) {
            tv.set(A.x + (Bv.x - A.x) * t, .12, A.z + (Bv.z - A.z) * t).project(cam);
            if (tv.z > 1) continue;
            const x0 = Math.round((tv.x + 1) / 2 * w - e.sz.w / 2), y0 = Math.round((1 - tv.y) / 2 * h - e.sz.h / 2), r = [x0, y0, x0 + e.sz.w, y0 + e.sz.h];
            if (free(r)) { ok = r; break; }
          }
          if (ok) { setCl(e, false); setPos(e, ok[0], ok[1]); boxes.push(ok); } else setCl(e, true);
        });
        // Zonennamen vorne, nur wenn Platz ist
        zoneLabels.forEach(l => {
          if (narrow || !l.w) return;
          tv.copy(l.v).project(cam);
          const x0 = Math.round((tv.x + 1) / 2 * w - l.w / 2), y0 = Math.round((1 - tv.y) / 2 * h), r = [x0, y0, x0 + l.w, y0 + l.h];
          const ok = tv.z <= 1 && free(r); setCl(l, !ok); if (ok) { setPos(l, x0, y0); boxes.push(r); }
        });
      }

      // Zeichnen nur bei Änderung: Kamerafahrt, Datenpakete und Verschiebung laufen weiter, sonst ruht die Schleife
      let raf = 0, last = 0, paused = false, needSize = false, running = true, visible = false, introDone = false;
      function kick() { if (!raf && running && !paused && visible) raf = requestAnimationFrame(frame); }
      function frame(now) {
        raf = 0;
        if (!running || paused || !visible) { last = 0; return; }
        const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
        let more = false;
        if (camA) {
          const t = Math.min(1, (now - camA.t0) / camA.ms), e = ease(t), a = camA.from, b = camA.to;
          th = a.th + (b.th - a.th) * e; ph = a.ph + (b.ph - a.ph) * e; rad = a.rad + (b.rad - a.rad) * e; tgt.lerpVectors(a.tgt, b.tgt, e);
          if (t >= 1) { const d = camA.done; camA = null; d(); needShift = true; } else more = true;
        }
        if (packets.length) {
          packets = packets.filter(p => {
            p.t += dt / (reduce ? .3 : 1.3); const t = Math.min(1, p.t);
            p.m.position.lerpVectors(p.a, p.b, t); p.m.position.y = .4 + Math.sin(t * Math.PI) * 2;
            if (t >= 1) { scene.remove(p.m); return false; } return true;
          });
          more = more || packets.length > 0;
        }
        if (needShift) calcShift();
        if (Math.abs(shiftTo - shiftCur) > .5) { shiftCur += (shiftTo - shiftCur) * (reduce ? 1 : Math.min(1, dt * 9)); more = true; } else shiftCur = shiftTo;
        if (Math.abs(sxTo - sxCur) > .5) { sxCur += (sxTo - sxCur) * (reduce ? 1 : Math.min(1, dt * 9)); more = true; } else sxCur = sxTo;
        applyShift(); place();
        if (ren) ren.render(scene, cam);
        drawLabels();
        const showReset = !camA && !isHome();
        if (resetB.hidden === showReset) resetB.hidden = !showReset;
        if (more) raf = requestAnimationFrame(frame); else last = 0;
      }
      function size() {
        if (paused) { needSize = true; return; }
        const w = st3.clientWidth, h = st3.clientHeight; if (!w || !h) return;
        const intro0 = !!(camA && camA.intro), atHome = !inited || (!camA && isHome());
        if (ren) ren.setSize(w, h, false);
        cam.aspect = w / h;
        cam.fov = Math.min(40, 2 * Math.atan(Math.tan(28 * Math.PI / 180) / cam.aspect) * 180 / Math.PI); // breite Bühne: längere Brennweite, weniger Verzerrung
        const nw = w < 600; if (nw !== narrow) { narrow = nw; wrap.classList.toggle('narrow', narrow); measured = false; }
        Object.assign(home, homeView());
        if (intro0) camA.to = homeCopy(); // Einschwenken läuft: neues Ziel
        else if (atHome) { stopCam(); th = home.th; ph = home.ph; rad = home.rad; tgt.copy(home.tgt); }
        inited = true; needShift = true; applyShift(); place(); kick();
      }
      // Beim ersten Sichtbarwerden am Desktop eine kurze Einschwenkbewegung, auf Touch-Geräten nie
      function intro() {
        introDone = true;
        if (reduce || !fine || saved || camA || selK || paused || !isHome()) return;
        th = home.th - .32; ph = clampPh(home.ph - .05); rad = home.rad * 1.08;
        camTo(homeCopy(), 1500); if (camA) camA.intro = true;
      }
      const ro = new ResizeObserver(size); ro.observe(st3); size();
      const io = new IntersectionObserver(es => {
        const was = visible; visible = es[es.length - 1].isIntersecting;
        if (visible && !was) { last = 0; kick(); if (!introDone) intro(); }
      }, { rootMargin: '60px' });
      io.observe(wrap);
      // hell/dunkel: Farben neu lesen
      const onTheme = () => requestAnimationFrame(() => { if (!running) return; pal = palette(wrap); applyPalette(); measured = false; kick(); });
      const mo = new MutationObserver(onTheme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      const mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', onTheme);
      // Auswahlkarte der Ebenen-Ansicht geht auf oder zu: Bühne nachführen
      const mo2 = new MutationObserver(() => { needShift = true; kick(); }); mo2.observe(st3, { attributes: true, attributeFilter: ['class'] });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measured = false; kick(); });

      // Schnittstelle für die Ebenen-Ansicht (js/ebenen.js)
      const api = {
        select(k) { selK = k || null; nodeLabels.forEach(l => l.d.classList.toggle('sel', l.k === selK)); ringAt(selRing, selK); if (hovK === selK) ringAt(hovRing, null); gateHL(); updateEdges(); needShift = true; kick(); },
        fly(k, ms) { if (!saved) saved = { th, ph, rad, tgt: tgt.clone() }; return camTo(nodeView(k), ms); },
        snap(k) { camTo(nodeView(k), 0); },
        home(ms) { const to = saved || home; saved = null; return camTo({ th: to.th, ph: to.ph, rad: to.rad, tgt: to.tgt.clone() }, ms); },
        screen(k) { applyShift(); place(); tv.set(N[k][0], .6, N[k][1]).project(cam); return { x: (tv.x + 1) / 2 * st3.clientWidth, y: (1 - tv.y) / 2 * st3.clientHeight }; },
        label: k => { const l = labelOf(k); return l ? l.d : null; },
        pause() { paused = true; },
        resume() { const fresh = !ren && running; if (fresh) mkRen(); if (!paused && !fresh) return; paused = false; last = 0; if (needSize || fresh) { needSize = false; size(); } kick(); },
        // WebGL-Kontext abgeben (die Karte ruht verdeckt); resume() baut ihn wieder auf
        release() { dropRen(); },
        scen: k => startScen(k)
      };
      if (ctl) ctl.set3D(api);
      kick();
      return {
        hl: k => hl(k),
        destroy() {
          running = false; cancelAnimationFrame(raf); cancelAnimationFrame(hovRaf); clearTimeout(autoTimer); clearTimeout(hintT);
          ro.disconnect(); io.disconnect(); mo.disconnect(); mo2.disconnect(); if (mq.removeEventListener) mq.removeEventListener('change', onTheme);
          scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => mm.dispose()); });
          pkGeo.dispose(); pkMat.dispose(); dropRen();
        }
      };
    }
    return handle;
  }
  // kit: gemeinsame Bauteile für die Komponenten-Simulation (js/innen3d.js)
  return { mount, svg2d, N, SCEN, ZONES, EDGES, SHORT, kit: { loadThree, hasGL, palette, mixC, hex, esc, shape, outlineAll } };
})();
