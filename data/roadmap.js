/* Roadmap-Daten nach gematik OneRoadmap Q4 2026 (Datenstand 03.12.2026, veröffentlicht 07.12.2026).
   h     = Halbjahresspalte auf der Roadmap-Seite des Fachportals.
   phase = "Akt. Phase" laut Übersichts-PDF Q4 2026.
   d     = Kurzbeschreibung nach der Roadmap-Seite, sinngemäß.
   Die Roadmap ist eine Planung, keine Frist. Vor jeder Planung die aktuelle Ausgabe prüfen.
   area steuert Farbe und Filter, mod verweist auf ein Lernmodul. */
TI.roadmap.meta = {
  stand: '03.12.2026', src: 'rm-q4-26', srcPhase: 'rm-q4-26-ue', srcDetail: 'rm-q4-26-pdf',
  halves: ['2026 H2', '2027 H1', '2027 H2', '2028 H1'],
  phases: ['Discovery', 'Konzeption', 'Spezifikation', 'Entwicklung', 'Zulassung', 'Inbetriebnahme', 'Hypercare/Pilot', 'Rollout']
};
TI.roadmap.areas = {
  epa: { n: 'ePA', c: '#0071e3' }, erp: { n: 'E-Rezept', c: '#30a14e' }, kom: { n: 'Kommunikation', c: '#bf5af2' },
  id: { n: 'Identität', c: '#ff9500' }, zugang: { n: 'Zugang & TI 2.0', c: '#ff3b30' }, vsdm: { n: 'Versicherte & Abrechnung', c: '#64d2ff' },
  eu: { n: 'EU & Daten', c: '#8e8e93' }
};
TI.roadmap.items = [
  { h: '2026 H2', area: 'epa', n: 'ePA 3.1.3 Teil 1', d: 'Digitaler Medikationsplan und Push-Benachrichtigungen für Versicherte, gemeinsam gepflegter Medikationsplan für Leistungserbringende.', phase: 'Rollout', mod: 'epa' },
  { h: '2026 H2', area: 'kom', n: 'KIM 1.5.5', d: 'Sicherheitsupdates: nur noch ECC-Zertifikate. KIM transportiert Patientendaten und automatisierte Prozesse wie eAU, eArztbrief und eEB.', phase: 'Hypercare', mod: 'kim' },
  { h: '2026 H2', area: 'vsdm', n: 'DiPag 1.0', d: 'Digitale Patientenrechnung: Leistungserbringende senden Rechnungen digital, Versicherte reichen sie an ihre Versicherung weiter.', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2026 H2', area: 'vsdm', n: 'VSDM 2.0', d: 'Versichertenstammdaten online beim Fachdienst der Krankenkasse abfragen. Die Aktualisierung der eGK im Feld entfällt.', phase: 'Hypercare (Fachdienste und Clientsysteme)', mod: 'vsdm2' },
  { h: '2026 H2', area: 'zugang', n: 'PoPP 1.0 – eGK lokal', d: 'Nachweis des Patientenkontakts. Standard-Kartenleser, auch NFC-Smartphones, statt E-Health-Kartenterminals in vielen Einsatzszenarien.', phase: 'Hypercare', mod: 'popp' },
  { h: '2027 H1', area: 'epa', n: 'ePA 3.1.3 Teil 2', d: 'Volltextsuche in Dokumenten und Datenfreigabe für die Forschung.', phase: 'Hypercare', mod: 'epa' },
  { h: '2027 H1', area: 'eu', n: 'NCPeH 2.1', d: 'E-Rezepte in ausgewählten europäischen Ländern einlösen, weitere Länder folgen.', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2027 H1', area: 'erp', n: 'eRp 26.4 – T-Rezepte', d: 'Mit eRp 26.4 können T-Rezepte elektronisch verordnet werden.', phase: 'Hypercare', mod: 'erezept' },
  { h: '2027 H1', area: 'id', n: 'gID 3.0.1', d: 'GesundheitsID mit EUDI-Wallet und eIDAS 2.0 als Identifikationsmittel.', phase: 'Entwicklung', mod: 'gesundheitsid' },
  { h: '2027 H1', area: 'zugang', n: 'TI-G 3.0', d: 'Vereinfachte, skalierbare TI-Anbindung für cloudbasierte Clientsysteme, mehr Anwendungen und Nutzerzugriffe, höhere Betriebsstabilität.', phase: 'Inbetriebnahme', mod: 'zugang' },
  { h: '2027 H1', area: 'zugang', n: 'ZETA 2.0', d: 'Mobiler und stationärer Zugang für Versicherte, Anmeldung mit eGK oder GesundheitsID. Weitere TI-Anwendungen ziehen später auf ZETA um.', phase: 'Entwicklung', mod: 'zerotrust' },
  { h: '2027 H1', area: 'eu', n: 'IDH SMB 1.1', d: 'SM-B für die Länderidentität des deutschen NCPeH im europäischen Austausch.', phase: 'Entwicklung', mod: 'karten' },
  { h: '2027 H1', area: 'eu', n: 'HDDT 1.0', d: 'Health Device Data Transfer: Daten aus Hilfsmitteln und Implantaten standardisiert für die DiGA-Versorgung nutzen.', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2027 H2', area: 'epa', n: 'ePA 27 – Laborprozess', d: 'Laborbefunde und Verläufe kurz nach Erstellung in der ePA, auch einrichtungsübergreifend.', phase: 'Spezifikation', mod: 'epa' },
  { h: '2027 H2', area: 'erp', n: 'eRp 27.3', d: 'Elektronisches BtM-Rezept.', phase: 'Discovery', mod: 'erezept' },
  { h: '2027 H2', area: 'kom', n: 'TI-M Pro 1.1', d: 'TI-Messenger in Primärsysteme und Fachanwendungen integrieren, technische Grundlagen für Automation und Bots.', phase: 'Entwicklung', mod: 'timessenger' },
  { h: '2027 H2', area: 'zugang', n: 'PoPP 2.0', d: 'Fernversorgung: unterstützt Telemedizin und löst CardLink ab. Die GesundheitsID kommt als Nachweismittel zur eGK hinzu.', phase: 'Spezifikation', mod: 'popp' },
  { h: '2028 H1', area: 'erp', n: 'eRp 27.2', d: 'Elektronische Verordnung häuslicher Krankenpflege.', phase: 'Konzeption', mod: 'erezept' },
  { h: '2028 H1', area: 'id', n: 'eID-LE 1.0', d: 'Kartenlose digitale Identität für Leistungserbringende, ohne Kartenleser und Konnektor.', phase: 'Spezifikation', mod: 'ti20-weitere' },
  { h: '2028 H1', area: 'kom', n: 'FHIR-VZD 1.5', d: 'Verzeichnisdienst mit besserer Suche und Adressierung, etwa für eArztbriefe und andere KIM-Nachrichten.', phase: 'Spezifikation', mod: 'kim' }
];
/* Vorhaben ohne Halbjahresspalte auf der Roadmap-Seite. Phase laut Übersichts-PDF, Backlog-Hinweise laut Detail-PDF. */
TI.roadmap.later = [
  { n: 'eRp 26.1 – Rezeptanforderung per KIM', phase: 'Rollout', mod: 'erezept' },
  { n: 'BaCo 1.3 – Basis-Consumer (PTV 1.9.0)', phase: 'Rollout', mod: 'zugang' },
  { n: 'Konn 1.2.1 – Konnektor PTV 6, Teil 2 PoPP', phase: 'Rollout', mod: 'zugang' },
  { n: 'TI-G 2.0 – RSA2ECC', phase: 'Rollout', mod: 'zugang' },
  { n: 'TI-G 2.0.1 – HSM-B und PoPP', phase: 'Rollout', mod: 'zugang' },
  { n: 'IDH SMB 1.2 – SM-B-Personalisierung', phase: 'Rollout', mod: 'karten' },
  { n: 'RSA2ECC – QES und nonQES', phase: 'Rollout', mod: 'pki' },
  { n: 'eRp 26.3 – Anpassungen für PoPP', phase: 'Hypercare', mod: 'erezept' },
  { n: 'ZETA 1.0 – Zero Trust Access Stufe 1', phase: 'Hypercare', mod: 'zerotrust' },
  { n: 'ISiK 5 und ISiK 6', phase: 'Inbetriebnahme', mod: 'weitere' },
  { n: 'TI Flow 1.0 – neuer E-Rezept-Fachdienst, löst nach dem Rollout den Fachdienst 1.0 ab', phase: 'Entwicklung', mod: 'erezept' },
  { n: 'CloSer 1.0 – Cloud Service', phase: 'Entwicklung', mod: 'ti20-weitere' },
  { n: 'TSP OCSP-R 2.0 – hashbasierte Zertifikatsstatuslisten (HCSL)', phase: 'Entwicklung', mod: 'pki' },
  { n: 'ZTS 2.0 – zentraler Terminologieserver', phase: 'Entwicklung', mod: 'weitere' },
  { n: 'NCPeH 3.0 – E-Rezept, Szenario Land B', phase: 'Spezifikation', mod: 'weitere' },
  { n: 'FeSi 1.0 – (Fern-)Signaturdienst', phase: 'Spezifikation', mod: 'ti20-weitere' },
  { n: 'eRp 29.1 – Verordnung von Heilmitteln', phase: 'Konzeption', mod: 'erezept' },
  { n: 'eÜB 1.0 – E-Überweisung', phase: 'Konzeption', mod: 'weitere' },
  { n: 'VertrReg 1.0 – anwendungsübergreifende Vertretung', phase: 'Konzeption', mod: 'ti20-weitere' },
  { n: 'NCPeH 4.0 – Patient Summary', phase: 'Discovery', mod: 'weitere' },
  { n: 'KOM v1.0 – sichere Kommunikation als Plattformdienst', phase: 'Discovery', mod: 'kim' },
  { n: 'APP-FdV 1.0 – Kommunikation im E-Rezept-Kontext', phase: 'Discovery', mod: 'erezept' },
  { n: 'eID-LEI 1.0 – Identität für Institutionen', phase: 'Discovery', mod: 'ti20-weitere' },
  { n: 'gID 3.0.2 – EUDI-Wallet als Versicherungsnachweis', phase: 'Discovery', mod: 'gesundheitsid' },
  { n: 'VZD FHIR 1.6 – Verzeichnisdienst', phase: 'Discovery', mod: 'kim' },
  { n: 'ISiK 7', phase: 'Discovery', mod: 'weitere' },
  { n: 'ePA 28 – Patient Summary & Discharge Report', phase: 'Open', mod: 'epa' },
  { n: 'ePA 29 – Bildbefunde', phase: 'Open', mod: 'epa' },
  { n: 'NCPeH 5.0 – Laborbefunde', phase: 'Open', mod: 'weitere' },
  { n: 'NCPeH 6.0 – Entlassbericht und Bildgebung', phase: 'Open', mod: 'weitere' },
  { n: 'eRp – Anbindung der Pflege', phase: 'Open', mod: 'erezept' },
  { n: 'eRp – Verordnung von Hilfsmitteln', phase: 'Open', mod: 'erezept' },
  { n: 'eRp 29.3 – E-Rezept mit eID-LE (QES, eID-LEI)', phase: 'Open', mod: 'erezept' },
  { n: 'VSDM 2.x – Stammdatenabruf mit eID-LE', phase: 'Open', mod: 'vsdm2' },
  { n: 'DiPag 1.1 (2027) und DiPag 2.x mit eID-LE', phase: 'Open', mod: 'weitere' },
  { n: 'gID 3.0.3 – native EUDI-Wallet als Authentisierungsmittel', phase: 'Open', mod: 'gesundheitsid' },
  { n: 'ZETA Stufe 3 (laut Detail-PDF „in 2027“)', phase: 'Backlog', mod: 'zerotrust' },
  { n: 'ZTS 3.0 – zentraler Terminologieserver (ab 01.01.2027)', phase: 'Backlog', mod: 'weitere' },
  { n: 'HDDT 2.0 – neue Hilfsmittelgruppen, etwa Puls- und Herzfrequenzmessung', phase: 'Backlog', mod: 'weitere' },
  { n: 'eGK-Optimierungen ohne RSA, gegebenenfalls ohne eMP und NFD', phase: 'Backlog', mod: 'karten' },
  { n: 'App Project – Externalisierung der Entwicklung der gematik App (PU/RU)', phase: 'In Progress', mod: '' }
];
