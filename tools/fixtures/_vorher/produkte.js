/* AFO-Listen der Steckbriefe (gemProdT, gemAnbT, gemSST, gemAnw, gemVZ). Automatisch erzeugt von tools/quellen-update.mjs; Anleitung: ANLEITUNG-UPDATES.md.
   Je Steckbrief: produkt, steckbrief, version, typVersion, datum, url, abgerufen, herkunft, vollstaendig (false: nur ein Auszug),
   afos: [[AFO-Nummer, Titel laut Steckbrief, Quelldokument, Prüfverfahren laut Steckbrief, Fassung der Quelle (wenn bekannt)], …]. */
TI.produkteAll({
 "gemAnbT_TI_Gateway": {"produkt":"Anbieter TI-Gateway","steckbrief":"gemAnbT_TI_Gateway","version":"1.1.0","datum":"2026-10-22","abgerufen":"2026-12-09","herkunft":"TESTFALL: früherer vollständiger Lauf","vollstaendig":true,"afos":[
  ["A_23241","Nutzer-Portal für Leistungserbringer","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23281","Schutz der privaten VPN-Schlüssel und initialer Passwörter bei zentraler Speicherung","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["TIP1-A_4338-01","TI-GW-Zugangsmodul, Sicherung zum Transportnetz Internet durch Paketfilter","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23303","TLS mit Client-Authentisierung verpflichtend für Clientsystemanbindungen","gemF_Highspeed-Konnektor","Sicherheitsgutachten"],
  ["A_23248","DDoS-Protection","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23249","Erkennung und Abwehr unberechtigter Zugriffe","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23392","Sperrung VPN-Zugänge bei detektierten Angriffen","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23457","Weiterleitung gesammelter Informationen zu Bedrohungen an zentrales Security Monitoring","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23237","Rollenausschluss Betreiber - DVO","gemF_TI-Gateway","Anbietererklärung betriebliche Eignung"],
  ["A_23237","Rollenausschluss Betreiber - DVO","gemF_TI-Gateway","Sicherheitsgutachten"],
  ["A_23494","4-Augen-Prinzip bei Wartung HSK","gemF_TI-Gateway","Sicherheitsgutachten"]
 ]},
 "gemVZ_Afo_ZETA_Guard": {"produkt":"ZETA Guard","steckbrief":"gemVZ_Afo_ZETA_Guard","version":"1.0.2","typVersion":"1.3.0-0","datum":"2026-06-30","abgerufen":"2026-12-09","herkunft":"TESTFALL: früherer Lauf mit einer zusätzlichen AFO","vollstaendig":true,"afos":[
  ["A_28426","ZETA Client, Service Discovery","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25432-01","ZETA Client - Ablauf Client-Registrierung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25434","ZETA Client - Client-Registrierung mit bestätigten Umgebungseigenschaften Android","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25338-01","ZETA Client - Authentifizierung beim Token Exchange","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25767","ZETA Client - Clientkey in JWT","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25782","ZETA Client - OAuth2 Session Management","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_27802-02","ZETA Guard, JWT Prüfung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_28963","ZETA Guard, DPoP Prüfung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_26477","PEP HTTP Proxy - PoPP Token Validierung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_26450","PoPP-Verifier - PoPP-Token Signaturprüfung","gemSpec_PoPP_Service","Produkttest/Produktübergreifender Test"],
  ["A_26493-01","PEP HTTP Proxy - Umgang mit JWKS des Popp Servers","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25669-01","PEP HTTP Proxy - Zusätzliche HTTP-Header","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_27266","PEP HTTP Proxy - Protected Resource Metadata Well-known","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25644-01","PDP Client-Registrierung mit Attestation","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25650","PDP Client-Registrierung - TI-Identität in Attestation","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25645-01","PDP Authentifizierung mittels TI-Smartcard","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25657","PDP - Authentication über sektoralen IDP","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_26944","PDP Authorization Server - Access Token Inhalt","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25663","PDP Authorization Server - Token-Binding an Client-Registrierung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_28527","PDP Authorization Server - Gültigkeitsdauer Access und Refresh Token","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25662","PDP Authorization Server - Refresh Token Rotation","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_27401","PDP Policy Engine - Decision Eigenschaften","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_25739-02","PDP Policy Engine, OPA Instanzen","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_27264","ZETA Guard, Telemetriedaten","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_27260","ZETA Guard, Telemetriedaten-Service, Weitergabe der Daten ohne Profilbildung","gemSpec_ZETA","Produkttest/Produktübergreifender Test"],
  ["A_26452","PoPP-Verifier - JWT Claims Validierung","gemSpec_PoPP_Service","Produkttest/Produktübergreifender Test"],
  ["A_26534","PoPP-Verifier - PoPP-Service JWK-Set Signatur Prüfung","gemSpec_PoPP_Service","Herstellererklärung sicherheitstechnische Eignung"],
  ["A_25339","ZETA Client - Exponential Backoff","gemSpec_ZETA","Produkttest/Produktübergreifender Test"]
 ]}
});
