/* Komponenten-Simulationen: TI-Gateway und ePA-Aktensystem (Pilot und Vorbild für data/innen-a.js und data/innen-b.js).
   Format: TI.innen in js/core.js und /home/user/work/research/_innen_format.md. Nur Belegtes: Die Texte stützen sich auf die Teile in
   data/ebenen.js (tig, aks), auf das Feld what der AFOs in data/afos.js und auf die Abläufe in data/flows.js. Eigene Erklärungen von
   Fachbegriffen stehen als Nebensatz („also …“). Eine AFO steht nur an dem Schritt, den sie selbst regelt. */

/* ---------- TI-Gateway ---------- */
TI.innen({
  node: 'tig',
  kurz: 'Der Konnektor im Rechenzentrum: Die Einrichtung verbindet sich per VPN mit ihrer eigenen Konnektor-Instanz und kommt über den SZZP in die TI.',
  szenen: [
    {
      id: 'verbinden', n: 'So arbeitet das TI-Gateway: Die Praxis verbindet sich', lern: false,
      kurz: 'Die Einrichtung meldet sich im Nutzerportal an, bekommt eine eigene HSK-Instanz und ein VPN-Profil und verbindet sich über das Internet mit dem TI-Gateway.',
      schritte: [
        { von: 'ext:le', nach: 'portal', m: 'Im Nutzerportal anmelden', pk: 'Anmeldung', afos: ['A_23241', 'A_23242'],
          d: 'Die Einrichtung öffnet das Nutzerportal des Zugangsmoduls im Browser. Der Server weist sich mit einem EV-TLS-Zertifikat aus, einem Zertifikat mit erweiterter Prüfung des Inhabers. Anmelden muss man sich mit zwei Faktoren aus verschiedenen Kategorien, also aus Wissen, Besitz oder Biometrie.' },
        { von: 'portal', nach: 'hsk', m: 'Eigene HSK-Instanz anlegen', pk: 'Instanz', afos: ['A_23363-01'],
          d: 'Ist ein Vertrag geschlossen und hat der Vertrieb die Instanz freigegeben, erzeugt das Zugangsmodul die HSK-Instanz der Einrichtung. Das ist ihr eigener virtueller Konnektor auf dem Highspeed-Konnektor (HSK) im Rechenzentrum.' },
        { bei: 'hsk', m: 'Getrennt von anderen Kunden', afos: ['A_22041', 'TIP1-A_4820-02'],
          d: 'Auf dem HSK laufen die Instanzen vieler Kunden. Er trennt sie so, dass keine Instanz auf eine andere zugreifen kann, und ordnet jeden Mandanten fest einer Instanz zu. Eine neue Instanz erhält sofort den aktuellen Vertrauensraum, also die vertrauenswürdigen Zertifikate.' },
        { von: 'portal', nach: 'ext:le', m: 'VPN-Profil bereitstellen', pk: 'VPN-Profil', afos: ['A_23353-01', 'A_23281'],
          d: 'Für die Einrichtung stellt das Zugangsmodul ein VPN-Profil mit Routing und einem ersten Administrator-Passwort bereit. Beides darf nur der angemeldete Nutzer oder sein IT-Dienstleister sehen. Zentral gespeicherte private VPN-Schlüssel müssen geschützt sein.' },
        { von: 'ext:le', nach: 'vpn', m: 'VPN-Tunnel aufbauen', pk: 'VPN', afos: ['A_23375', 'A_23376'],
          d: 'Mit dem Profil baut die Einrichtung über das Internet einen VPN-Tunnel zum Zugangsmodul auf, also eine verschlüsselte Verbindung. Beide Seiten weisen sich dabei mit festen Schlüsselpaaren aus. Festgelegte Verfahren wie AES schützen den Kanal vor Mitlesen und Verändern.' },
        { bei: 'vpn', m: 'Ist der Zugang gesperrt?', afos: ['A_23380', 'A_23351'],
          d: 'Beim Aufbau prüft das Zugangsmodul, ob die Identität des VPN-Clients der Einrichtung gesperrt ist. Zu den HSK-Instanzen lässt es nur Verbindungen durch, die über einen solchen VPN-Kanal kommen.' },
        { von: 'vpn', nach: 'hsk', m: 'Primärsystem ruft seine Instanz', pk: 'Aufruf', afos: ['A_23394-02'],
          d: 'Durch den Tunnel ruft das Primärsystem seine Instanz auf, so wie sonst den Konnektor vor Ort. Die Kartenterminals bleiben in der Praxis und sind mit der Instanz gekoppelt. Die fachlichen Schnittstellen der Instanz erreicht nur das Netz der Einrichtung, nicht das ihres IT-Dienstleisters.' },
        { von: 'hsk', nach: 'ext:ti', m: 'Über den SZZP in die TI', pk: 'Anfrage', afos: [],
          d: 'Über einen sicheren zentralen Zugangspunkt (SZZP) ist das TI-Gateway an die TI angebunden. So erreicht die Instanz die Dienste der TI. Was ein Konnektor vor Ort zusätzlich leistet, etwa den Schutz des Praxisnetzes, den Sicheren Internet Service und den Zeitdienst, muss die Einrichtung anders lösen.' }
      ]
    },
    {
      id: 'smcb', n: 'Erst die SMC-B, dann die TI', lern: false,
      kurz: 'Bevor die Einrichtung offene Fachdienste erreicht, prüft das Zugangsmodul ihre SMC-B. Die Schlüssel des HSK liegen in einem Hardware-Sicherheitsmodul.',
      schritte: [
        { bei: 'vpn', m: 'Vorher nur Erlaubtes', afos: ['A_23249'],
          d: 'Auch über VPN angebundene Netze dürfen nur erlaubte Verbindungen nutzen. Denn bevor die SMC-B geprüft ist, steht noch nicht fest, ob der Nutzer berechtigt ist. Die SMC-B ist die Institutionskarte, also der Ausweis der Einrichtung in der TI.' },
        { von: 'ext:le', nach: 'vpn', m: 'SMC-B nachweisen', pk: 'SMC-B', afos: ['A_23243'],
          d: 'Die Einrichtung weist sich mit ihrer SMC-B aus. Das Zugangsmodul prüft dabei auch, ob sie den privaten Schlüssel der Karte wirklich besitzt.' },
        { bei: 'vpn', m: 'Sperrstatus online prüfen', afos: ['A_23243'],
          d: 'Zur Prüfung gehört der Sperrstatus der SMC-B, den das Zugangsmodul online abfragt. Erst wenn die Prüfung gelingt, gibt es den Weg weiter frei.' },
        { von: 'vpn', nach: 'ext:ti', m: 'Weg zu offenen Fachdiensten', pk: 'Freigabe', afos: ['A_23243'],
          d: 'Nach bestandener Prüfung lässt das Zugangsmodul die Einrichtung zu den offenen Fachdiensten der TI und zu weiteren Anwendungen im Netz der TI durch.' },
        { bei: 'vpn', m: 'Zentrale Dienste bleiben zu', afos: ['A_23343'],
          d: 'Anders als offene Fachdienste erreicht niemand die zentralen Dienste und die gesicherten Fachdienste der TI direkt aus dem Internet oder aus den Netzen der Nutzer.' },
        { von: 'hsk', nach: 'hsm', m: 'Geräteidentität im HSM', pk: 'Schlüssel', afos: ['TIP1-A_4503-04'],
          d: 'Ein Konnektor vor Ort trägt seine Geräteidentität auf einer Chipkarte, der gSMC-K. Der HSK nutzt stattdessen ein zertifiziertes Hardware-Sicherheitsmodul (HSM), also ein Gerät, das Schlüssel geschützt erzeugt, speichert und nutzt.' },
        { bei: 'hsm', m: 'Auf Wunsch: SMC-B im HSM', afos: ['A_23654', 'A_23628', 'A_24016'],
          d: 'Optional hält das HSM als HSM-B auch die Institutionsidentität einer Einrichtung, also die Schlüssel, die sonst auf der SMC-B liegen. Sie entstehen im HSM und lassen sich weder auslesen noch im Klartext exportieren. Der Betreiber kommt von außen nicht an das HSM.' }
      ]
    },
    {
      id: 'angriff', n: 'Störfall: Angriff aus einem Praxisnetz', lern: false,
      kurz: 'Aus dem Netz einer Einrichtung kommen unerlaubte Verbindungen. Das Zugangsmodul wehrt sie ab, der Anbieter informiert die Einrichtung und meldet den Angriff weiter.',
      schritte: [
        { von: 'ext:le', nach: 'vpn', m: 'Unerlaubte Verbindungen', pk: 'Angriff', afos: [],
          d: 'Ein Rechner im Netz einer Einrichtung ist zum Beispiel mit Schadsoftware befallen. Durch den VPN-Tunnel versucht er Verbindungen, die nicht erlaubt sind.' },
        { bei: 'vpn', m: 'Erkennen und abwehren', afos: ['A_23249'],
          d: 'Das Zugangsmodul muss unberechtigte Zugriffe aus dem Internet und aus den angeschlossenen Netzen erkennen und abwehren. Dafür nutzt es zum Beispiel Paketfilter, die Auswertung von Verbindungsdaten (Netflow) oder Systeme zur Angriffserkennung (IDS/IPS).' },
        { von: 'vpn', nach: 'betrieb', m: 'Hinweise beim Anbieter', pk: 'Hinweis', afos: [],
          d: 'Die Hinweise auf den Angriff sammelt der Anbieter, der das TI-Gateway im Rechenzentrum betreibt. Er muss es aktiv schützen und auf Angriffe aus Nutzernetzen reagieren.' },
        { von: 'betrieb', nach: 'ext:le', m: 'Einrichtung informieren', pk: 'Information', afos: ['A_23392'],
          d: 'Bei Angriffen aus Nutzernetzen muss der Anbieter die betroffenen Nutzer informieren und Gegenmaßnahmen ergreifen. Die Einrichtung erfährt so, dass in ihrem Netz etwas nicht stimmt.' },
        { bei: 'betrieb', m: 'An das Security Monitoring', afos: ['A_23457'],
          d: 'Seine gesammelten Hinweise auf mögliche Angriffe gibt der Anbieter an ein zentrales Security Monitoring der TI weiter. Dort lassen sich Angriffe auch über mehrere Anbieter hinweg erkennen und auswerten.' },
        { von: 'betrieb', nach: 'vpn', m: 'Sperre nur als letztes Mittel', pk: 'Sperre', afos: ['A_23392'],
          d: 'Hilft nichts anderes, kann der Anbieter den VPN-Zugang der Einrichtung sperren. Das soll aber nur das letzte Mittel sein, denn ohne Zugang arbeitet die Praxis nicht mehr mit der TI.' }
      ]
    }
  ]
});

/* ---------- ePA-Aktensystem ---------- */
TI.innen({
  node: 'aks',
  kurz: 'Das Aktensystem führt die ePA. Clients sprechen über einen verschlüsselten Kanal bis in die VAU, und Einrichtungen brauchen für den Zugriff eine Befugnis.',
  szenen: [
    {
      id: 'dokument', n: 'So arbeitet das Aktensystem: ein Dokument ablegen', lern: false,
      kurz: 'Die Praxis baut einen Kanal bis in die VAU auf, meldet sich mit der SMC-B an, weist den Behandlungskontext nach und stellt ein Dokument ein. Das Aktensystem protokolliert den Vorgang.',
      schritte: [
        { von: 'ext:ps', nach: 'vau', m: 'Kanal bis in die VAU', pk: 'VAU-Kanal', afos: ['A_24494'],
          d: 'Zuerst baut das Primärsystem nach dem VAU-Protokoll einen eigenen verschlüsselten Kanal auf. Er endet erst in der vertrauenswürdigen Ausführungsumgebung (VAU), also einem besonders geschützten Bereich, in dem die Dienste des Aktensystems laufen.' },
        { von: 'ext:ps', nach: 'auth', m: 'Mit der SMC-B anmelden', pk: 'Code', afos: ['A_20665-02', 'A_24766'],
          d: 'Die Einrichtung weist sich mit ihrer Institutionskarte SMC-B über den zentralen IDP-Dienst aus. Dafür lässt das Primärsystem eine Aufgabe (Challenge) des IDP-Dienstes mit der SMC-B signieren. Den Autorisierungscode, den es dafür bekommt, reicht es im Kanal beim Aktensystem ein.' },
        { bei: 'auth', m: 'Die Sitzung steht', afos: ['A_25006', 'A_17080'],
          d: 'Jetzt gilt eine User Session, also eine Sitzung der Einrichtung. Ohne Aktivität endet sie nach 20 Minuten. Das Aktensystem schützt sie dagegen, dass jemand eine fremde Sitzung übernimmt (Session Hijacking).' },
        { von: 'ext:ps', nach: 'bef', m: 'Befugnis einstellen', pk: 'Prüfziffer', afos: ['A_24391', 'A_24400', 'A_24528'],
          d: 'Für den Zugriff braucht die Praxis eine Befugnis. Steckt die eGK der Patientin, entsteht beim Abgleich der Versichertenstammdaten (VSDM) eine Prüfziffer. Das Primärsystem signiert sie mit der SMC-B und stellt sie innerhalb von 20 Minuten als Befugnis ein, ohne dass jemand eigens etwas tun muss.' },
        { bei: 'bef', m: 'Nachweis prüfen', afos: ['A_24573-07', 'A_24574'],
          d: 'Das Befugnisverifikations-Modul prüft den Nachweis nach festen Regeln. Es läuft nur in einem VAU-HSM oder in einer eigenen VAU. Die Befugnis gilt dann standardmäßig 90 Tage, für Apotheken, den öffentlichen Gesundheitsdienst und die Arbeitsmedizin 3 Tage.' },
        { von: 'ext:ps', nach: 'vau', m: 'Dokument hochladen', pk: 'Dokument', afos: ['A_24661-04', 'A_24816-01'],
          d: 'Über die Dokumentenschnittstelle schickt das Primärsystem das Dokument durch den Kanal. Im HTTP-Header x-insurantId nennt es die Akte, also die Krankenversichertennummer (KVNR) der Patientin. Fehlt diese Angabe, lehnt das Aktensystem den Aufruf mit Status 400 ab.' },
        { von: 'vau', nach: 'med', m: 'Im Document Service ablegen', pk: 'XDS', afos: [],
          d: 'In der VAU nimmt der XDS Document Service das Dokument an und legt es in der Akte ab. XDS ist ein Standard für den Austausch medizinischer Dokumente.' },
        { von: 'med', nach: 'audit', m: 'Vorgang protokollieren', pk: 'Protokoll', afos: ['A_24580'],
          d: 'Der Audit Event Service protokolliert die Operation auf der Akte. So kann die versicherte Person später in ihren Protokollen nachsehen, was mit ihrer Akte geschehen ist.' }
      ]
    },
    {
      id: 'befugnis-widerspruch', n: 'Die Versicherte entscheidet: Befugnis oder Widerspruch', lern: false,
      kurz: 'In der ePA-App erteilt die Versicherte eine Befugnis. Einen Widerspruch gegen die ePA hinterlegt ihre Krankenkasse im Aktenkonto, dann wird die Akte gelöscht.',
      schritte: [
        { von: 'ext:app', nach: 'auth', m: 'Anmelden mit der GesundheitsID', pk: 'Anmeldung', afos: [],
          d: 'Die Versicherte meldet sich in der ePA-App mit ihrer GesundheitsID an, also ihrer digitalen Identität für das Gesundheitswesen. Das Aktensystem tritt dabei als Fachdienst der Identitätsföderation auf.' },
        { von: 'auth', nach: 'ext:idp', m: 'Anfrage an ihren IdP', pk: 'PAR', afos: ['AF_10117'],
          d: 'Das Aktensystem schickt einen Pushed Authorization Request (PAR), also eine vorab direkt übermittelte Anmeldeanfrage, an den sektoralen Identity Provider (IdP). Das ist der Anmeldedienst, den die Versicherte ausgewählt hat, etwa der ihrer Krankenkasse.' },
        { bei: 'auth', m: 'Nur über das Access Gateway', afos: ['A_24992', 'A_24993'],
          d: 'Ihre Sitzung ist an der Krankenversichertennummer (KVNR) als Nutzerkennung erkennbar. Sie ist nur über das Access Gateway erreichbar, einen Zugang allein für Versicherte. Sitzungen anderer Nutzer sind darüber nicht erreichbar.' },
        { von: 'ext:app', nach: 'bef', m: 'Befugnis erteilen', pk: 'Befugnis', afos: ['A_24691'],
          d: 'In der App erteilt die Versicherte eine Befugnis, zum Beispiel für eine DiGA. Solche Befugnisse prüft das Aktensystem in seinem Befugnisverifikations-Modul.' },
        { bei: 'bef', m: 'Befugnis sicher ablegen', afos: ['A_24644', 'A_24647'],
          d: 'Befugnisse, die außerhalb der VAU gespeichert werden, verschlüsselt das Aktensystem mit einem eigenen Schlüssel, dem Befugnispersistierungsschlüssel. Die Befugnisverifikations-VAU selbst speichert keine Daten.' },
        { von: 'ext:kk', nach: 'konto', m: 'Widerspruch hinterlegen', pk: 'Widerspruch', afos: ['A_30373', 'A_30357'],
          d: 'Widerspricht die Versicherte der ePA, hinterlegt ihre Krankenkasse den Widerspruch über das Account Management im Aktenkonto. Das geht nur mit einem gültigen Token zur Krankenversichertennummer (KVNR-Token).' },
        { bei: 'konto', m: 'Die Akte wird gelöscht', afos: ['A_30374', 'A_30357'],
          d: 'Bevor die Akte gelöscht wird, gibt das Aktensystem auch einen Widerspruch gegen die Weitergabe von Daten an das Forschungsdatenzentrum (FDZ) weiter, wenn dort noch keiner vorliegt. Danach löscht es die bestehende Akte.' },
        { von: 'ext:kk', nach: 'konto', m: 'Widerspruch zurücknehmen', pk: 'Rücknahme', afos: ['A_30358', 'A_30390'],
          d: 'Nimmt die Versicherte ihren Widerspruch zurück, legt der Anbieter im Aktenkonto wieder eine Akte an und löscht den Widerspruch. Die Akte wird aktiviert und ist wieder nutzbar.' }
      ]
    },
    {
      id: 'medikation', n: 'E-Rezept-Daten und Protokoll', lern: false,
      kurz: 'Der E-Rezept-Fachdienst stellt Abgabedaten für die Medikationsliste ein. Jede Änderung wird protokolliert, und die Versicherte liest das Protokoll in ihrer App.',
      schritte: [
        { von: 'ext:erp', nach: 'konto', m: 'Führt dieses System die Akte?', pk: 'KVNR', afos: ['A_24344'],
          d: 'Der E-Rezept-Fachdienst fragt beim Information Service, ob dieses Aktensystem die Akte zur Krankenversichertennummer (KVNR) der Versicherten führt.' },
        { von: 'ext:erp', nach: 'med', m: 'Abgabedaten einstellen', pk: 'Abgabe', afos: ['IG-MED00206H71-02', 'IG-MED17488MTF'],
          d: 'Nach der Abgabe in der Apotheke stellt der Fachdienst die Dispensierdaten, also die Angaben zur Abgabe, beim Medication Service ein. Dessen Schnittstellen liegen auf festen Pfaden im VAU-Kanal. Hat die Versicherte widersprochen, übermittelt der Fachdienst nichts.' },
        { bei: 'med', m: 'Medikationsliste fortschreiben', afos: [],
          d: 'Mit diesen Daten führt der Medication Service die elektronische Medikationsliste (eML). Daneben führt er den elektronischen Medikationsplan (eMP).' },
        { von: 'med', nach: 'audit', m: 'Änderung protokollieren', pk: 'Eintrag', afos: ['IG-EPA14427UWQ'],
          d: 'Für Änderungen im Medication Service schreibt der Audit Event Service Protokolleinträge.' },
        { von: 'ext:app', nach: 'audit', m: 'Protokoll abrufen', pk: 'Abruf', afos: [],
          d: 'In der ePA-App ruft die Versicherte die Protokolle ihrer Akte ab. Darin sieht sie die Operationen auf ihrer Akte, auch die Einträge aus dem Medication Service.' },
        { von: 'audit', nach: 'ext:app', m: 'Signierte Protokollliste', pk: 'PDF', afos: ['A_21106', 'IG-EPA95505YF8'],
          d: 'Die Protokollliste signiert das Aktensystem mit einer eigenen Signaturidentität (Zertifikat C.FD.SIG). Als PDF trägt sie eine PAdES-Signatur, die im PDF selbst steckt. So lässt sich prüfen, dass die Liste echt und unverändert ist.' },
        { bei: 'vau', m: 'Der Betreiber sieht keine Inhalte', afos: ['A_24695', 'A_24719'],
          d: 'Anders als diese Protokolle für die Versicherte dürfen die Protokolle des Betreibers über die VAU weder medizinische Informationen noch Schlüsselmaterial enthalten.' }
      ]
    }
  ]
});
