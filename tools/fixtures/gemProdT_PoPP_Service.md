<!-- Testdatei für tools/quellen-update.mjs (nur für Tests, keine echte Seite).
     Seitenaufbau nachgebildet nach gemspec.gematik.de, Abruf vom 16.12.2026. Kopfbereich wörtlich aus dem Abruf von gemProdT_PoPP_Service (PTV 1.1.0-0, Version 1.1.0). Zeilen aus den Recherche-Notizen (ti20.json). Form: Markdown, wie es ein Abrufwerkzeug liefert. -->

# gemProdT_PoPP_Service

Produkttypsteckbrief Prüfvorschrift PoPP-Service

```
Produkttyp Version1.1.0-0Produkttyp Statusfreigegeben
```

```
Version1.1.0Stand04.05.2026StatusfreigegebenKlassifizierungöffentlich
```

## 3 Normative Festlegungen

### 3.1 Festlegungen zur funktionalen Eignung

#### 3.1.1 Produkttest/Produktübergreifender Test

**Tabelle 4: Festlegungen zur funktionalen Eignung "Produkttest/Produktübergreifender Test"**

| ID | Bezeichnung | Quelle (Referenz) |
| --- | --- | --- |
| [AF_10402](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#AF_10402 "Verbindlichkeit: MUSS") | LEI am PoPP-Service registrieren / anmelden | gemSpec_PoPP_Service |
| [A_26361](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26361 "Verbindlichkeit: MUSS") | PoPP-Service - Zero Trust Schutz des PoPP-Interfaces | gemSpec_PoPP_Service |
| [AF_10393](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#AF_10393 "Verbindlichkeit: MUSS") | PoPP-Token mittels eGK im eH-KT | gemSpec_PoPP_Service |
| [AF_10387](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#AF_10387 "Verbindlichkeit: MUSS") | PoPP-Token mittels eGK im Standard-Kartenleser | gemSpec_PoPP_Service |
| [A_26345](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26345 "Verbindlichkeit: MUSS") | PoPP-Service - WebSocket Interface zur PoPP-Token-Erstellung EHC | gemSpec_PoPP_Service |
| [A_27046](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_27046 "Verbindlichkeit: MUSS") | PoPP-Service, eGK-Hash-Datenbank | gemSpec_PoPP_Service |
| [A_26432](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26432 "Verbindlichkeit: MUSS") | PoPP-Service - PoPP-Token JWT | gemSpec_PoPP_Service |
| [A_26431](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26431 "Verbindlichkeit: MUSS") | PoPP-Service - PoPP-Token Claims | gemSpec_PoPP_Service |
| [A_26433](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26433 "Verbindlichkeit: MUSS") | PoPP-Service - PoPP-Token Header und Signatur | gemSpec_PoPP_Service |
| [A_26961](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26961 "Verbindlichkeit: MUSS") | PoPP-Service - PoPP-Token Claims über Leistungserbringer (LE) | gemSpec_PoPP_Service |
| [A_26962](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26962 "Verbindlichkeit: MUSS") | PoPP-Service - PoPP-Token Claims über Versicherte | gemSpec_PoPP_Service |
| [A_26508-01](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26508-01 "Verbindlichkeit: MUSS") | PoPP-Service - Vertrauenswürdige Uhrzeit | gemSpec_PoPP_Service |
| [A_26434](https://gemspec.gematik.de/docs/gemSpec/gemSpec_PoPP_Service/gemSpec_PoPP_Service_V1.1.0/#A_26434 "Verbindlichkeit: MUSS") | PoPP-Service - Bereitstellung der öffentlichen Schlüssel zur Verifikation der PoPP-Token als JWKS | gemSpec_PoPP_Service |

### 3.2 Festlegungen zur sicherheitstechnischen Eignung

#### 3.2.1 Produktgutachten

Tabelle 6: Festlegungen zur sicherheitstechnischen Eignung "Produktgutachten"

A_26468 PoPP-Service - Bereitstellung VAU-Image-Build-Pipeline und automatisiertes Einbinden des ZETA Guard gemSpec_PoPP_Service
A_26469 PoPP-Service - Ausschließlich TLS-Verbindungen gemSpec_PoPP_Service
A_26470 PoPP-Service - Schutz vor Angriffen auf Anwendungsebene gemSpec_PoPP_Service
A_27130 PoPP-Service, Prüfen von X.509-Zertifikaten einer eGK gemSpec_PoPP_Service
A_26499 PoPP-Service - CV-Identität für eGK-Kommunikation gemSpec_PoPP_Service
A_26471 PoPP-Service - VAU - Umsetzung einer VAU gemSpec_PoPP_Service
A_27042 PoPP-Service - VAU - Gehärtete Schnittstellen für Anbieter gemSpec_PoPP_Service
A_26599 PoPP-Service - VAU - Isolation der VAU von Datenverarbeitungsprozessen des Anbieters gemSpec_PoPP_Service
A_26472 PoPP-Service - Eingeschränkte Speicherung von Daten gemSpec_PoPP_Service
A_27613 PoPP-Service - Maßnahmen gegen Datenverlust gemSpec_PoPP_Service
