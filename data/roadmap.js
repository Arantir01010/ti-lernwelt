/* Roadmap-Daten nach gematik OneRoadmap Q4 2026 (Stand 03.12.2026).
   h = Halbjahr der geplanten Bereitstellung laut Übersichtsseite des Fachportals.
   phase = "Akt. Phase" laut Detail-PDF Q4 2026. Termine verschieben sich erfahrungsgemäß: immer die aktuelle Roadmap prüfen.
   area steuert Farbe und Filter. mod verweist auf ein Lernmodul. */
TI.roadmap.meta = { stand: '03.12.2026', src: 'rm-q4-26', halves: ['2026 H2', '2027 H1', '2027 H2', '2028 H1'] };
TI.roadmap.areas = {
  epa: { n: 'ePA', c: '#0071e3' }, erp: { n: 'E-Rezept', c: '#30a14e' }, kom: { n: 'Kommunikation', c: '#bf5af2' },
  id: { n: 'Identität', c: '#ff9500' }, zugang: { n: 'Zugang & TI 2.0', c: '#ff3b30' }, vsdm: { n: 'Versicherte & Abrechnung', c: '#64d2ff' },
  eu: { n: 'EU & Standards', c: '#8e8e93' }
};
TI.roadmap.items = [
  { h: '2026 H2', area: 'epa', n: 'ePA 3.1.3 Teil 1', d: 'Elektronischer Medikationsplan (eMP) und Push-Benachrichtigungen in der ePA-App.', phase: 'keine Phase im Detail-PDF', mod: 'epa' },
  { h: '2026 H2', area: 'kom', n: 'KIM 1.5.5', d: 'Sicherheitsupdates, nur noch ECC-Zertifikate für die sichere Nachrichtenübermittlung.', phase: 'Hypercare', mod: 'kim' },
  { h: '2026 H2', area: 'vsdm', n: 'DiPag 1.0', d: 'Digitale Patientenrechnung.', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2026 H2', area: 'vsdm', n: 'VSDM 2.0', d: 'Online-Abruf der Versichertenstammdaten aus einem Fachdienst. Das Aktualisieren der Karte im Feld entfällt.', phase: 'Fachdienste in Zulassung (Q3)', mod: 'vsdm' },
  { h: '2026 H2', area: 'zugang', n: 'PoPP 1.0 – eGK lokal', d: 'Nachweis des Patientenkontakts. Normale Kartenleser, auch NFC-Smartphones, können die eGK lesen.', phase: 'Hypercare', mod: 'popp' },
  { h: '2026 H2', area: 'zugang', n: 'ZETA 1.0 – Zero Trust Access Stufe 1', d: 'Erste Stufe des Zero-Trust-Zugangs vor Fachdiensten (stationäre Clients).', phase: 'Hypercare', mod: 'zerotrust' },
  { h: '2027 H1', area: 'epa', n: 'ePA 3.1.3 Teil 2', d: 'Volltextsuche in Dokumenten und Freigabe von Daten für die Forschung.', phase: 'Hypercare', mod: 'epa' },
  { h: '2027 H1', area: 'eu', n: 'NCPeH 2.1', d: 'E-Rezepte in ausgewählten EU-Ländern einlösen (MyHealth@EU).', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2027 H1', area: 'erp', n: 'eRp 26.4 – T-Rezepte', d: 'Elektronische Verordnung von T-Rezepten.', phase: 'Inbetriebnahme (Q3)', mod: 'erezept' },
  { h: '2027 H1', area: 'id', n: 'gID 3.0.1 – EUDI-Wallet als Identmittel', d: 'GesundheitsID mit EUDI-Wallet und eIDAS 2.0.', phase: 'Entwicklung', mod: 'gesundheitsid' },
  { h: '2027 H1', area: 'zugang', n: 'TI-G 3.0 – Cloud-Anbindung', d: 'Einfachere, skalierbare TI-Anbindung für cloudbasierte Clients.', phase: 'Inbetriebnahme', mod: 'zugang' },
  { h: '2027 H1', area: 'zugang', n: 'ZETA 2.0 – Zero Trust Access Stufe 2', d: 'Einheitlicher Zugang für Versicherte über TI-Anwendungen hinweg (mobile Clients).', phase: 'Entwicklung', mod: 'zerotrust' },
  { h: '2027 H1', area: 'id', n: 'IDH SMB 1.1', d: 'SM-B für die Länderidentität im NCPeH.', phase: 'Entwicklung', mod: 'karten' },
  { h: '2027 H1', area: 'eu', n: 'HDDT 1.0', d: 'Gesundheitsdaten aus Hilfsmitteln und Implantaten für die DiGA-Versorgung.', phase: 'Entwicklung', mod: 'weitere' },
  { h: '2027 H2', area: 'epa', n: 'ePA 27 – Laborprozess', d: 'Laborbefunde stehen kurz nach Erstellung in der ePA.', phase: 'Spezifikation', mod: 'epa' },
  { h: '2027 H2', area: 'erp', n: 'eRp 27.3 – E-BtM-Rezept', d: 'Elektronische Verordnung von Betäubungsmitteln.', phase: 'Discovery', mod: 'erezept' },
  { h: '2027 H2', area: 'kom', n: 'TI-M Pro 1.1', d: 'TI-Messenger-Integration in Primärsysteme, Grundlagen für Automation und Bots.', phase: 'Entwicklung', mod: 'timessenger' },
  { h: '2027 H2', area: 'zugang', n: 'PoPP 2.0 – gID & eGK in der Fernversorgung', d: 'Telemedizin; löst CardLink ab; GesundheitsID als Alternative zur eGK.', phase: 'Spezifikation', mod: 'popp' },
  { h: '2028 H1', area: 'erp', n: 'eRp 27.2 – Häusliche Krankenpflege', d: 'Elektronische Verordnung häuslicher Krankenpflege.', phase: 'Konzeption', mod: 'erezept' },
  { h: '2028 H1', area: 'id', n: 'eID-LE 1.0', d: 'Kartenlose digitale Identität für Leistungserbringende.', phase: 'Spezifikation', mod: 'gesundheitsid' },
  { h: '2028 H1', area: 'kom', n: 'FHIR-VZD 1.5', d: 'Bessere Suche im Verzeichnisdienst, etwa für KIM-Adressen.', phase: 'Spezifikation', mod: 'kim' }
];
/* Weitere Vorhaben ohne Halbjahr auf der Übersichtsseite (Phase laut Detail-PDF Q4 2026) */
TI.roadmap.later = [
  ['ePA 28 – Patient Summary & Discharge Report', 'Open'], ['ePA 29 – Bildbefunde', 'Open'], ['TI Flow 1.0 – E-Rezept-Fachdienst', 'Entwicklung'],
  ['eÜB 1.0 – E-Überweisung', 'Konzeption'], ['eRp 29.1 – Heilmittel', 'Konzeption'], ['DiPag 1.1 (2027)', 'Open'],
  ['VertrReg 1.0 – Vertretungsfunktion', 'Konzeption'], ['eID-LEI 1.0 – Institutionsidentität', 'Discovery'], ['gID 3.0.2 – EUDI-Wallet als Versicherungsnachweis', 'Discovery'],
  ['FeSi 1.0 – Fernsignaturdienst', 'Spezifikation'], ['CloSer 1.0', 'Entwicklung'], ['TSP OCSP-R 2.0 (HCSL)', 'Entwicklung'],
  ['ISiK 5 und 6', 'Inbetriebnahme'], ['ISiK 7', 'Discovery'], ['ZTS 2.0 – Terminologieserver', 'Entwicklung'],
  ['APP-FdV 1.0 – Kommunikation im E-Rezept-Kontext', 'Discovery'], ['KOM v1.0', 'Discovery'], ['NCPeH 4.0 – Patient Summary', 'Discovery']
];
