/* VSDM 1 auf der Landkarte (dazu eine Quelle zum TI-Zugang der DiGA): Quellen, AFOs, Innenansicht, Szenen und Sprechtext des bisherigen Stammdaten-Abgleichs.
   Belege: gemSpec_FM_VSDM 2.9.0, gemSpec_Intermediar_VSDM 1.17.1, gemSpec_SST_VSDM 2.9.1, gemSpec_SST_FD_VSDM 1.7.1. */
TI.sourcesAll({
  'eb-spec-intermediar-vsdm-1-17-1': { g: 'gematik: Spezifikationen und Steckbriefe zur Landkarte', t: 'gemSpec_Intermediar_VSDM – Spezifikation Intermediär VSDM', p: 'gematik', u: 'https://gemspec.gematik.de/docs/gemSpec/gemSpec_Intermediar_VSDM/latest/', v: 'Version 1.17.1, 23.07.2025', k: 'primär' },
  'eb-spec-sst-vsdm-2-9-1': { g: 'gematik: Spezifikationen und Steckbriefe zur Landkarte', t: 'gemSpec_SST_VSDM – Schnittstellenspezifikation Transport VSDM', p: 'gematik', u: 'https://gemspec.gematik.de/docs/gemSpec/gemSpec_SST_VSDM/latest/', v: 'Version 2.9.1, 15.07.2025', k: 'primär' },
  'eb-f-epa-diga-anbindung-1-1-0': { g: 'gematik: Spezifikationen und Steckbriefe zur Landkarte', t: 'gemF_ePA_DiGA_Anbindung – Feature ePA: Anbindung von DiGA', p: 'gematik', u: 'https://fachportal.gematik.de/fileadmin/Fachportal/Downloadcenter/Vorabveroeffentlichungen/Patient/gemF_ePA_DiGA_Anbindung_V1.1.0_CC_2.pdf', v: 'Version 1.1.0 CC 2, 18.03.2022 (Vorabveröffentlichung)', k: 'primär' },
  'eb-spec-sst-fd-vsdm-1-7-1': { g: 'gematik: Spezifikationen und Steckbriefe zur Landkarte', t: 'gemSpec_SST_FD_VSDM – Schnittstellenspezifikation Fachdienste (UFS/VSDD/CMS)', p: 'gematik', u: 'https://gemspec.gematik.de/docs/gemSpec/gemSpec_SST_FD_VSDM/latest/', v: 'Version 1.7.1, 14.02.2023', k: 'primär' }
});

{
  const kon = 'Produkttest/Produktübergreifender Test (gemProdT_Kon_PTV6)', gw = 'Sicherheitsgutachten Intermediär VSDM (gemAnbT_TI_Gateway)';
  const FM = ['gemSpec_FM_VSDM', 'eb-spec-fm-vsdm-2-9-0'], IM = ['gemSpec_Intermediar_VSDM', 'eb-spec-intermediar-vsdm-1-17-1'];
  const ST = ['gemSpec_SST_VSDM', 'eb-spec-sst-vsdm-2-9-1'], SF = ['gemSpec_SST_FD_VSDM', 'eb-spec-sst-fd-vsdm-1-7-1'];
  TI.afosAll(Object.fromEntries([
    ['VSDM-A_2563', 'Fachmodul VSDM: Abbruch nach Timeout', FM, kon],
    ['VSDM-A_2567', 'ReadVSD: VD, PD und Status-Container lesen', FM, kon],
    ['VSDM-A_2572', 'ReadVSD: GVD in Antwort enthalten', FM, kon],
    ['VSDM-A_2578-01', 'ReadVSD: Prüfungsnachweis erzeugen', FM, kon],
    ['VSDM-A_2579', 'ReadVSD: Prüfungsnachweis schreiben', FM, kon],
    ['VSDM-A_2580', 'Fachmodul VSDM: ReadVSD - Aktualisierungsaufträge ermitteln', FM, kon],
    ['VSDM-A_2581', 'ReadVSD: Aktualisierung durchführen', FM, kon],
    ['VSDM-A_2588', 'Fachmodul VSDM: Prüfungsnachweis erstellen', FM, kon],
    ['VSDM-A_2597', 'Fachmodul VSDM: Aktualisierungsaufträge ermitteln', FM, kon],
    ['VSDM-A_2601', 'Fachmodul VSDM: Aktualisierungsaufträge durchführen', FM, kon],
    ['VSDM-A_2664', 'Fachmodul VSDM: Ereignisdienst - maximale Offlinezeit überschritten', FM, kon],
    ['VSDM-A_3007', 'Fachmodul VSDM: Ermitteln der URL des zugeordneten VSDM Intermediärs', FM, kon],
    ['VSDM-A_2669', 'Intermediär VSDM: Zugriff nur für autorisierte Personen', IM, gw],
    ['VSDM-A_2748-01', 'Intermediär VSDM: Löschen von personenbeziehbaren Daten in Protokollen innerhalb von 30 Tagen', IM, gw],
    ['VSDM-A_2194', 'Fachmodul VSDM: mit TLS-Client X.509-Zertifikat authentifizieren', ST, kon],
    ['VSDM-A_3003', 'Verschlüsselter Transport durch Fachmodul VSDM', ST, kon],
    ['VSDM-A_2285', 'Fachmodul VSDM: optionale Updates nicht ausführen', SF, kon],
    ['VSDM-A_2298', 'Fachmodul VSDM: Sessioninformation für GetNextCommandPackage übernehmen', SF, kon],
    ['VSDM-A_2318', 'Fachmodul VSDM: Kommando-APDUs unverändert durchreichen', SF, kon],
    ['VSDM-A_2552', 'Fachmodul VSDM: Abbruch bei unerwarteten Statuscode', SF, kon]
  ].map(([id, t, [doc, src], check]) => [id, { t, type: 'AFO', doc, src, check }])));
}

TI.ebene({
  node: 'vsdm1',
  title: 'VSDM 1',
  summary: 'VSDM 1 ist der bisherige Online-Abgleich der Versichertenstammdaten (VSD). Das Fachmodul VSDM im Konnektor fragt beim Einlesen der eGK nach, ob die Krankenkasse Änderungen für diese Karte hat. Der Weg führt über einen Intermediär, der die Einrichtung gegenüber der Kasse verbirgt. Auf der Seite der Kasse antworten drei Fachdienste: der Update Flag Service (UFS) sagt, ob etwas zu tun ist, der Versichertenstammdatendienst (VSDD) und das Kartenmanagementsystem (CMS) ändern die Karte.',
  src: ['eb-spec-fm-vsdm-2-9-0', 'eb-spec-intermediar-vsdm-1-17-1', 'eb-spec-sst-fd-vsdm-1-7-1'],
  ext: [
    { id: 'praxis', n: 'Primärsystem', side: 'left', node: 'praxis' },
    { id: 'egk', n: 'eGK im Kartenterminal', side: 'left', node: 'egk' },
    { id: 'kk', n: 'Krankenkasse (Kostenträger)', side: 'right', node: 'kk' }
  ],
  parts: [
    { id: 'fm', n: 'Fachmodul VSDM', sub: 'Teil des Konnektors', mod: 'vsdm',
      d: 'Das Fachmodul steckt im Konnektor und steuert den ganzen Ablauf. Das Primärsystem ruft bei ihm die Operation ReadVSD auf. Das Fachmodul fragt nach Aktualisierungen, lässt sie auf die eGK schreiben, liest danach die Stammdaten und gibt sie zurück. Antwortet die Gegenseite nicht rechtzeitig, bricht es nur den Onlineteil ab. Die Karte wird trotzdem gelesen.',
      src: ['eb-spec-fm-vsdm-2-9-0'], links: ['ext:praxis', 'ext:egk', 'pnw', 'intm'],
      groups: [
        { g: 'Online prüfen und aktualisieren', a: ['VSDM-A_2580', 'VSDM-A_2581', 'VSDM-A_2563'] },
        { g: 'Stammdaten liefern', a: ['VSDM-A_2567', 'VSDM-A_2572'] }
      ] },
    { id: 'pnw', n: 'Prüfungsnachweis', sub: 'mit Prüfziffer der Kasse', mod: 'vsdm',
      d: 'Der Prüfungsnachweis hält fest, wie die Onlineprüfung ausgegangen ist. Das Fachmodul erstellt ihn, schreibt ihn auf die eGK und gibt ihn auf Wunsch an das Primärsystem. Er enthält die Prüfziffer eines Fachdienstes der Kasse. Sie sichert unter anderem Versichertennummer und Zeitpunkt mit einem HMAC, einer Prüfsumme mit geheimem Schlüssel. Deshalb können andere Dienste wie der E-Rezept-Fachdienst sie prüfen. War die Einrichtung zu lange offline, steht das ebenfalls im Nachweis.',
      src: ['eb-spec-fm-vsdm-2-9-0', 'eb-spec-sst-fd-vsdm-1-7-1'], links: ['fm', 'ext:egk', 'ext:praxis'],
      groups: [
        { g: 'Nachweis erstellen und ablegen', a: ['VSDM-A_2578-01', 'VSDM-A_2588', 'VSDM-A_2579'] },
        { g: 'Zu lange offline', a: ['VSDM-A_2664'] }
      ] },
    { id: 'intm', n: 'Intermediär VSDM', sub: 'Vermittler in der TI',
      d: 'Der Intermediär sitzt zwischen den Konnektoren und den Fachdiensten der Kassen. Er findet den zuständigen Fachdienst, reicht die Nachricht unverändert weiter und liefert die Antwort zurück. Dabei verbirgt er vor der Kasse, welche Einrichtung anfragt: IP-Adresse und Zertifikat der Praxis kommen dort nicht an. So kann die Kasse kein Profil über die Einrichtung bilden. Fällt der Intermediär aus, sind auch die Fachdienste dahinter nicht erreichbar.',
      src: ['eb-spec-intermediar-vsdm-1-17-1', 'eb-spec-sst-vsdm-2-9-1'], links: ['fm', 'ufs', 'ccs'],
      groups: [
        { g: 'Intermediär finden und sicher verbinden', a: ['VSDM-A_3007', 'VSDM-A_2194', 'VSDM-A_3003'] },
        { g: 'Protokolle schützen', a: ['VSDM-A_2669', 'VSDM-A_2748-01'] }
      ] },
    { id: 'ufs', n: 'Update Flag Service (UFS)', sub: 'Gibt es Änderungen?',
      d: 'Der UFS ist die Auskunft der Kasse. Will ein Fachdienst eine Karte ändern, setzt er dort ein Kennzeichen (Update Flag). Das Fachmodul fragt mit GetUpdateFlags nach und muss so nicht jeden Dienst einzeln ansprechen. Liegt kein Auftrag für die Stammdaten vor, liefert der UFS gleich die Prüfziffer mit.',
      src: ['eb-spec-sst-fd-vsdm-1-7-1'], links: ['intm', 'ccs', 'ext:kk'],
      groups: [{ g: 'Aufträge abfragen', a: ['VSDM-A_2597', 'VSDM-A_2285'] }] },
    { id: 'ccs', n: 'VSDD und CMS', sub: 'ändern die eGK',
      d: 'Der Versichertenstammdatendienst (VSDD) schreibt neue Stammdaten auf die eGK, das Kartenmanagementsystem (CMS) ändert die Karte selbst, etwa wenn sie gesperrt oder wieder entsperrt wird. Beide schicken Kartenbefehle paketweise über Intermediär und Fachmodul an die eGK. Das Fachmodul reicht sie unverändert durch. Nach einer erfolgreichen Aktualisierung der Stammdaten erstellt der VSDD die Prüfziffer.',
      src: ['eb-spec-sst-fd-vsdm-1-7-1'], links: ['intm', 'ufs', 'ext:kk'],
      groups: [
        { g: 'Karte aktualisieren', a: ['VSDM-A_2601', 'VSDM-A_2298', 'VSDM-A_2318'] },
        { g: 'Wenn die Karte anders antwortet', a: ['VSDM-A_2552'] }
      ] }
  ],
  open: [
    'Gezeigt sind vor allem Anforderungen an das Fachmodul, denn sie stehen in den Steckbriefen der Konnektoren. Die Steckbriefe für Intermediär und Fachdienste VSDM sind nicht im AFO-Verzeichnis der Lernwelt.',
    'Ein Abschaltdatum für VSDM 1 haben wir nicht gefunden. Das Konzept zur Inbetriebnahme von VSDM 2.0 nennt nur den Parallelbetrieb.'
  ]
});

TI.innen({
  node: 'vsdm1',
  kurz: 'VSDM 1 gleicht beim Einlesen der eGK die Stammdaten mit der Krankenkasse ab und legt dafür einen Prüfungsnachweis an.',
  szenen: [
    { id: 'ohne', n: 'Alles aktuell', kurz: 'Die Karte wird eingelesen, die Kasse hat keine Änderungen.', lern: false, schritte: [
      { von: 'ext:praxis', nach: 'fm', m: 'Karte einlesen (ReadVSD)', pk: 'ReadVSD', d: 'Die eGK steckt im Kartenterminal. Das Primärsystem ruft im Konnektor das Fachmodul VSDM auf und verlangt eine Onlineprüfung samt Prüfungsnachweis.', afos: ['VSDM-A_2580'] },
      { von: 'fm', nach: 'intm', m: 'Gibt es Änderungen?', pk: 'TLS', d: 'Das Fachmodul findet die Adresse des Intermediärs über den Namensdienst (DNS) der TI. Es baut eine TLS-Verbindung auf und weist sich mit dem Zertifikat der Praxis aus.', afos: ['VSDM-A_3007', 'VSDM-A_2194', 'VSDM-A_3003'] },
      { von: 'intm', nach: 'ufs', m: 'Anfrage weiterreichen', pk: 'GetUpdateFlags', d: 'Der Intermediär ermittelt den Fachdienst der zuständigen Kasse und reicht die Frage weiter. Welche Praxis fragt, erfährt die Kasse dabei nicht.', afos: ['VSDM-A_2597'] },
      { von: 'ufs', nach: 'intm', m: 'Kein Auftrag, Prüfziffer', pk: 'Prüfziffer', d: 'Für diese Karte liegt nichts vor. Der UFS schickt deshalb gleich die Prüfziffer mit.' },
      { von: 'intm', nach: 'fm', m: 'Antwort zustellen', pk: 'Prüfziffer', d: 'Der Intermediär liefert die Antwort unverändert an das Fachmodul zurück.' },
      { von: 'fm', nach: 'pnw', m: 'Nachweis erstellen', pk: 'Prüfziffer', d: 'Das Fachmodul baut die Prüfziffer in den Prüfungsnachweis ein.', afos: ['VSDM-A_2578-01', 'VSDM-A_2588'] },
      { von: 'pnw', nach: 'ext:egk', m: 'Nachweis auf die eGK', pk: 'Nachweis', d: 'Der Prüfungsnachweis wird auch auf die Karte geschrieben.', afos: ['VSDM-A_2579'] },
      { von: 'fm', nach: 'ext:praxis', m: 'Stammdaten und Nachweis', pk: 'VSD', d: 'Das Primärsystem bekommt die Stammdaten von der Karte und den Prüfungsnachweis. Den kann es zum Beispiel für die Abrechnung nutzen.', afos: ['VSDM-A_2567'] }
    ] },
    { id: 'umzug', n: 'Nach einem Umzug', kurz: 'Die Kasse hat eine neue Adresse und lässt sie beim Einlesen auf die Karte schreiben.', lern: false, schritte: [
      { von: 'ccs', nach: 'ufs', m: 'Kennzeichen setzen', pk: 'Flag', d: 'Die Kasse kennt die neue Adresse schon. Der VSDD setzt im UFS ein Kennzeichen für diese Karte. Wie das intern geschieht, regelt der Betreiber selbst.' },
      { von: 'ext:praxis', nach: 'fm', m: 'Karte einlesen (ReadVSD)', pk: 'ReadVSD', d: 'Beim nächsten Besuch steckt die Karte im Kartenterminal, und das Primärsystem startet die Onlineprüfung.', afos: ['VSDM-A_2580'] },
      { von: 'fm', nach: 'intm', m: 'Gibt es Änderungen?', pk: 'TLS', d: 'Das Fachmodul fragt über den Intermediär nach Aufträgen für diese Karte.', afos: ['VSDM-A_2597'] },
      { von: 'intm', nach: 'ufs', m: 'Anfrage weiterreichen', pk: 'GetUpdateFlags', d: 'Der UFS findet das Kennzeichen. Über den Intermediär meldet er zurück: Beim VSDD wartet ein Auftrag. Als optional markierte Aufträge würde das Fachmodul überspringen.', afos: ['VSDM-A_2285'] },
      { von: 'fm', nach: 'intm', m: 'Auftrag starten', pk: 'PerformUpdates', d: 'Das Fachmodul startet die Aktualisierung mit PerformUpdates.', afos: ['VSDM-A_2581', 'VSDM-A_2601'] },
      { von: 'intm', nach: 'ccs', m: 'An den VSDD', pk: 'PerformUpdates', d: 'Der Intermediär stellt den Aufruf dem VSDD zu. Der antwortet mit dem ersten Paket von Kartenbefehlen.' },
      { von: 'fm', nach: 'ext:egk', m: 'Befehle an die Karte', pk: 'APDU', d: 'Das Fachmodul gibt die Befehle unverändert an die eGK. Weitere Pakete holt es mit GetNextCommandPackage, bis alles geschrieben ist.', afos: ['VSDM-A_2318', 'VSDM-A_2298'] },
      { von: 'fm', nach: 'pnw', m: 'Nachweis erstellen', pk: 'Prüfziffer', d: 'Zum Schluss liefert der VSDD die Prüfziffer. Das Fachmodul erstellt damit den Prüfungsnachweis.', afos: ['VSDM-A_2588'] },
      { von: 'fm', nach: 'ext:praxis', m: 'Neue Adresse im System', pk: 'VSD', d: 'Das Fachmodul liest die Karte und gibt die neuen Stammdaten zurück.', afos: ['VSDM-A_2567'] }
    ] },
    { id: 'ausfall', n: 'Der Intermediär antwortet nicht', kurz: 'Die Onlineprüfung scheitert, die Praxis kann trotzdem weiterarbeiten.', lern: false, schritte: [
      { von: 'ext:praxis', nach: 'fm', m: 'Karte einlesen (ReadVSD)', pk: 'ReadVSD', d: 'Das Primärsystem startet wie immer die Onlineprüfung.', afos: ['VSDM-A_2580'] },
      { von: 'fm', nach: 'intm', m: 'Keine Antwort', pk: 'TLS', d: 'Der Intermediär ist ausgefallen. Damit ist kein Fachdienst der Kassen erreichbar.' },
      { bei: 'fm', m: 'Zeit abgelaufen', d: 'Nach einer einstellbaren Wartezeit bricht das Fachmodul den Onlineteil ab. Das Lesen der Karte darf es nicht abbrechen.', afos: ['VSDM-A_2563'] },
      { von: 'fm', nach: 'pnw', m: 'Nachweis mit Ergebnis 3', pk: 'Ergebnis 3', d: 'Der Prüfungsnachweis bekommt das Ergebnis 3: Aktualisierung technisch nicht möglich. Eine frische Prüfziffer der Kasse gibt es in diesem Fall nicht.', afos: ['VSDM-A_2563'] },
      { von: 'fm', nach: 'ext:praxis', m: 'Daten von der Karte', pk: 'VSD', d: 'Die Praxis bekommt die Stammdaten so, wie sie auf der Karte stehen.', afos: ['VSDM-A_2567'] }
    ] }
  ]
});

TI.sprechtexte({
  vsdm1: 'VSDM eins ist der bisherige Abgleich der Stammdaten. Steckt die Gesundheitskarte in der Praxis, fragt das Fachmodul im Konnektor bei der Krankenkasse nach Änderungen. Dazwischen sitzt ein Vermittler, der Intermediär. Er verbirgt vor der Kasse, welche Praxis gerade fragt. Gibt es Neues, wird es direkt auf die Karte geschrieben. Am Ende steht ein Prüfungsnachweis mit einer Prüfziffer der Kasse.'
});
