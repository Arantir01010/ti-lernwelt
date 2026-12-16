# Sprechertexte der TI-Lernwelt

Je Modul ein Text. Dateiname = Modul-ID = Name der Audiodatei unter audio/.

## start-hier – So lernst du hier

Willkommen in der TI-Lernwelt. Hier lernst du Schritt für Schritt, wie die Telematikinfrastruktur des deutschen Gesundheitswesens aufgebaut ist, welche Produkte der gematik es gibt und wie sie zugelassen werden.
Die Lernwelt hat acht Stufen. Du startest mit einer Landkarte der TI. Danach geht es um die Grundlagen: wer ist beteiligt, wie sind Spezifikationen aufgebaut, und wie funktioniert die Kryptografie. Dann folgen Identitäten und Zugänge, die großen Fachanwendungen wie ePA und E-Rezept, und die TI 2.0 mit Zero Trust.
In den letzten Stufen wird es praktisch. Du lernst, die Roadmap der gematik für 2026 und 2027 zu lesen, du verstehst Zulassungsverfahren, Sicherheitsgutachten und die Technische Richtlinie TR-03161 des BSI. Zum Schluss gehst du den kompletten Weg einer ePA-App bis in den App-Store.
Achte auf die Markierungen: Hochgestellte Zahlen sind Quellen. Gestrichelt unterstrichene Aussagen sind noch nicht gegen eine Primärquelle geprüft. Und in den lila Kästen erfährst du, worauf eine Gutachterin in der Praxis achtet.

## ueberblick – Die TI als Landkarte

Stell dir die Telematikinfrastruktur als Landkarte mit fünf Zonen vor.
Links stehen die Versicherten mit ihrer Gesundheitskarte, ihrer GesundheitsID und den Apps der Krankenkasse. Daneben die Leistungserbringer: Praxen, Apotheken und Krankenhäuser mit ihren Primärsystemen, Kartenterminals und Ausweisen.
In der Mitte liegt der Zugang zur TI. Heute ist das meist ein Konnektor in der Praxis oder ein TI-Gateway im Rechenzentrum. Kostenträger nutzen zum Beispiel den Basis-Consumer. Mit der TI 2.0 kommt ein Zero-Trust-Zugang dazu, der vor jedem Fachdienst sitzt.
Dahinter die zentrale Plattform: Zertifikate und Vertrauenslisten, der Verzeichnisdienst, die Föderation der Identitäten und der neue Dienst für den Nachweis des Patientenkontakts.
Ganz rechts die Fachdienste: ePA-Aktensysteme, der E-Rezept-Fachdienst, KIM, der TI-Messenger und die Versichertenstammdaten-Dienste der Krankenkassen.
Wähle in der 3D-Karte einen Ablauf und beobachte, welchen Weg die Daten nehmen.

## akteure – Akteure und Rechtsrahmen

In der Telematikinfrastruktur gibt es klare Rollen.
Der Gesetzgeber und das Bundesgesundheitsministerium legen im Sozialgesetzbuch Fünf fest, was kommen muss und bis wann. Die gematik übersetzt das in Spezifikationen, Steckbriefe und Zulassungsverfahren. Das BSI bringt die Sicherheitssicht ein und zertifiziert Produkte, zum Beispiel nach Common Criteria oder nach der Technischen Richtlinie TR-03161. Die Datenschutzaufsicht wacht über den Umgang mit Gesundheitsdaten.
Die Krankenkassen sind in der TI nicht nur Kostenträger. Sie stellen ihren Versicherten die elektronische Patientenakte, die App dazu und die GesundheitsID bereit. Hersteller entwickeln Produkte und beantragen eine Produktzulassung. Anbieter betreiben Dienste und brauchen eine Anbieterzulassung. Gutachter, Prüfstellen und das Testlabor liefern die Nachweise.
Merke dir: Gesetze begründen, warum etwas gemacht wird. Die Anforderungen in den Steckbriefen der gematik legen fest, was konkret geprüft wird.

## specs – Spezifikationen, Releases und Steckbriefe

Alles, was in der TI geprüft wird, steht in Dokumenten der gematik. Es gibt Konzepte, die erklären, warum etwas so gebaut wird. Es gibt Spezifikationen mit den technischen Anforderungen. Und es gibt Steckbriefe.
Ein Produkttypsteckbrief listet alle Anforderungen an einen Produkttyp, zum Beispiel an die ePA-App. Ein Anbietertypsteckbrief listet die Anforderungen an den Betreiber eines Dienstes. Jede Anforderung hat eine Nummer mit Versionsendung, zum Beispiel A Unterstrich eins sieben drei neun sieben Strich null eins. Wird der Text geändert, steigt die Endung.
Das Wichtigste am Steckbrief ist die Spalte mit dem Prüfverfahren. Sie sagt, ob eine Anforderung per Sicherheitsgutachten, per Produktgutachten, im Funktionstest oder per Selbsterklärung nachgewiesen wird.
Für ein Gutachten heißt das: Steckbrief in der beantragten Version holen, alle Anforderungen mit dem Nachweis Sicherheitsgutachten herausziehen und daraus die Prüfmatrix bauen.

## pki – Vertrauen: PKI, Zertifikate und Kryptografie

Vertrauen entsteht in der TI über Zertifikate. Ein Zertifikat verbindet einen öffentlichen Schlüssel mit einer Identität, zum Beispiel einer Praxis, einer Ärztin oder einem Fachdienst. Unterschrieben wird es von einer Zertifizierungsstelle.
Damit alle wissen, welchen Zertifizierungsstellen sie trauen dürfen, veröffentlicht die gematik eine signierte Vertrauensliste. Und ob ein einzelnes Zertifikat noch gültig ist, fragt man bei einem OCSP-Responder nach.
Signaturen belegen, wer etwas erstellt hat und dass es unverändert ist. Beim E-Rezept unterschreibt die Ärztin qualifiziert mit ihrem Heilberufsausweis. Verschlüsselung funktioniert hybrid: Die Daten werden symmetrisch verschlüsselt, der Schlüssel dafür asymmetrisch für jeden Empfänger.
Eine große Baustelle der letzten Jahre ist der Wechsel von RSA auf elliptische Kurven. Im Gutachten fragt man deshalb immer: Welche Verfahren werden genutzt, wo liegen die privaten Schlüssel, und wer darf sie verwenden?

## karten – Karten: eGK, HBA, SMC-B und Co.

Karten sind die klassischen Ausweise der Telematikinfrastruktur. Auf ihrem Chip liegen private Schlüssel, die ihn nie verlassen.
Die elektronische Gesundheitskarte bekommen gesetzlich Versicherte von ihrer Krankenkasse. Sie weist die Versicherung nach und zeigt, dass ein Patient tatsächlich in der Praxis war. Der Heilberufsausweis ist der persönliche Ausweis von Ärztinnen, Apothekern und anderen Heilberufen. Mit ihm wird zum Beispiel ein E-Rezept qualifiziert signiert. Die SMC-B ist die Karte der Einrichtung, also der Praxis, der Apotheke oder auch der Krankenkasse.
Im Rechenzentrum gibt es die SMC-B auch ohne Plastik, als Schlüssel in einem Hardware-Sicherheitsmodul. Und die Roadmap zeigt den Weg zu kartenlosen Identitäten für Leistungserbringer.
Für Krankenkassen ist die Ausgabe der Karte selbst ein sicherheitskritischer Prozess, den die gematik bestätigt.

## gesundheitsid – GesundheitsID und Identity Provider

Die GesundheitsID ist der digitale Ausweis der Versicherten. Sie wird nicht von der gematik ausgegeben, sondern von der eigenen Krankenkasse.
Jede Kasse betreibt dafür einen sektoralen Identity Provider oder lässt ihn betreiben. Bei der Einrichtung weist sich die Versicherte einmal sicher aus, zum Beispiel mit dem Online-Ausweis. Danach ist ihr Smartphone an die Identität gebunden.
Will die ePA-App auf das Aktensystem zugreifen, schickt das Aktensystem die App zum Identity Provider der Kasse. Nach der Anmeldung bekommt die App ein signiertes Token, das der Fachdienst prüft. Welche Identity Provider vertrauenswürdig sind, regelt der Federation Master der gematik.
Der Identity Provider braucht eine Produktzulassung. Für die nächsten Jahre plant die gematik die europäische EUDI-Wallet als weiteres Identmittel.
Im Gutachten liegt der Fokus auf der Ersteinrichtung, der Gerätebindung und der Wiederherstellung, wenn das Handy verloren geht.

## zugang – Konnektor, TI-Gateway und Basis-Consumer

Heute führt der Weg in die TI über ein virtuelles privates Netz. Es gibt drei typische Varianten.
Die klassische Variante ist der Konnektor in der Praxis. Er baut das VPN auf, steuert die Kartenterminals, prüft Zertifikate und enthält die Logik einiger Fachanwendungen.
Beim TI-Gateway steht der Konnektor nicht mehr in der Praxis, sondern als Highspeed-Konnektor im Rechenzentrum eines Anbieters. Die Praxis verbindet sich gesichert dorthin. Die Institutionskarte kann dann als Schlüssel in einem Sicherheitsmodul liegen.
Für Krankenkassen und andere Organisationen gibt es den Basis-Consumer. Er wird im Rechenzentrum betrieben und erlaubt zum Beispiel die Teilnahme an KIM, aber keinen Zugriff auf Fachanwendungen.
Laut Roadmap kommt 2027 das TI-Gateway 3.0 für cloudbasierte Clients. Langfristig ersetzt der Zero-Trust-Zugang das reine VPN-Modell.

## vsdm – Versichertenstammdaten: VSDM 1 bis 2.0

Wenn du in der Praxis deine Gesundheitskarte steckst, wird geprüft, ob du versichert bist. Das nennt man Versichertenstammdatenmanagement, kurz VSDM.
Bisher lagen die Daten auf der Karte. Der Konnektor glich sie mit dem Dienst der Krankenkasse ab und schrieb Änderungen zurück. Der Prüfungsnachweis diente gleichzeitig als Beleg, dass der Patient wirklich da war, damit die Praxis auf ePA und E-Rezept zugreifen durfte.
Mit VSDM 2.0 ändert sich das grundlegend. Die Daten liegen in einem Fachdienst und werden online abgerufen. Den Patientenkontakt belegt künftig ein PoPP-Token, und der Zugriff läuft über den Zero-Trust-Zugang ZETA.
Für Krankenkassen heißt das: ein neuer, hochverfügbarer Dienst mit Daten aller Versicherten, der zugelassen und abgesichert werden muss.

## epa – Elektronische Patientenakte (ePA 3.x)

Seit 2025 gilt die ePA für alle. Jede gesetzlich versicherte Person bekommt eine elektronische Patientenakte, es sei denn, sie widerspricht.
Technisch besteht die ePA aus einem Aktensystem, das ein zugelassener Betreiber für mehrere Krankenkassen betreibt. Die Daten liegen verschlüsselt und werden in einer vertrauenswürdigen Ausführungsumgebung verarbeitet. Die Versicherten greifen über die App ihrer Kasse zu und melden sich mit der GesundheitsID an.
Praxen, Apotheken und Krankenhäuser dürfen zugreifen, wenn ein Behandlungskontext besteht. Bisher entsteht der beim Einlesen der Gesundheitskarte. Künftig belegt ihn ein PoPP-Token.
Die ePA wächst in Stufen. Ende 2026 kamen Medikationsplan und Push-Benachrichtigungen, Anfang 2027 folgen Volltextsuche und die Freigabe von Daten für die Forschung. Mit ePA 27 kommen Laborbefunde, danach Patientenkurzakte, Entlassbericht und Bildbefunde.
Für die Zulassung gilt: Das Aktensystem braucht eine Produktzulassung, der Betreiber eine Bestätigung und Anbieterzulassung, und die App eine eigene Produktzulassung mit Produktgutachten oder BSI-Zertifikat.

## erezept – E-Rezept

Das E-Rezept ist seit 2024 in der gesetzlichen Krankenversicherung Pflicht.
Die Praxis erstellt die Verordnung als strukturierten Datensatz, die Ärztin signiert ihn qualifiziert mit ihrem Heilberufsausweis, und das Primärsystem stellt ihn in den zentralen E-Rezept-Fachdienst ein. Auf der Karte liegt dabei nichts.
Einlösen können Versicherte auf drei Wegen: mit der Gesundheitskarte in der Apotheke, mit der E-Rezept-App oder mit einem Papierausdruck, auf dem ein Code steht. Die Apotheke ruft das Rezept ab, gibt das Medikament ab und quittiert. Die Abgabedaten landen automatisch in der Medikationsliste der ePA.
Als nächstes kommen laut Roadmap T-Rezepte, dann Betäubungsmittelrezepte, häusliche Krankenpflege und ein neuer Fachdienst namens TI Flow.

## kim – KIM – Kommunikation im Medizinwesen

KIM steht für Kommunikation im Medizinwesen und ist die sichere E-Mail der Telematikinfrastruktur.
Wer eine Nachricht schickt, sucht den Empfänger im Verzeichnisdienst. Dort steht auch dessen Verschlüsselungszertifikat. Ein Clientmodul verschlüsselt und signiert die Nachricht, bevor sie zum KIM-Fachdienst geht. Entschlüsselt wird erst beim Empfänger, mit dessen Institutionskarte.
Ein großer Anwendungsfall ist die elektronische Arbeitsunfähigkeitsbescheinigung, die Praxen per KIM an die Krankenkassen schicken. Krankenkassen nehmen dafür aus dem Rechenzentrum teil, zum Beispiel über den Basis-Consumer.
Mit KIM 1.5.5 sind nur noch Zertifikate mit elliptischen Kurven erlaubt.

## timessenger – TI-Messenger

Der TI-Messenger ist der Chat der Telematikinfrastruktur. Er basiert auf dem offenen Matrix-Protokoll. Verschiedene Anbieter betreiben eigene Fachdienste, die sich untereinander verbinden.
Es gibt zwei Welten: TI-M Pro für Praxen, Kliniken und andere Einrichtungen, und TI-M ePA für Versicherte, eingebaut in die ePA-App der Krankenkasse.
Wichtig für Krankenkassen: Wer den Messenger in die App integriert, braucht zusätzlich eine Herstellerzulassung mit Prozessprüfung. Das sollte man früh im Projektplan berücksichtigen.

## weitere – Weitere Anwendungen und Standards

Neben ePA, E-Rezept, KIM und Messenger gibt es viele weitere Bausteine.
Die elektronische Arbeitsunfähigkeitsbescheinigung läuft bereits über KIM. Notfalldaten und Medikationsplan wandern von der Karte in die ePA. Neu entstehen die digitale Patientenrechnung, die E-Überweisung und die Anbindung an das europäische Netz MyHealth at EU, mit dem E-Rezepte und Patientenkurzakten grenzüberschreitend nutzbar werden.
Für Krankenhäuser legt ISiK verbindliche Schnittstellen fest. Und mit HDDT sollen Daten aus Hilfsmitteln und Implantaten in digitale Gesundheitsanwendungen fließen. Diese DiGA müssen seit 2025 ein BSI-Zertifikat nach TR-03161 vorweisen.

## zerotrust – Zero Trust und ZETA

Zero Trust heißt: Niemandem wird automatisch vertraut, jeder Zugriff wird geprüft.
In der heutigen TI gilt: Wer über einen Konnektor im Netz ist, kommt an die Dienste. Das ist wie eine Burg mit Graben. In der TI 2.0 sitzt vor jedem Fachdienst ein Wächter, der ZETA-Guard. Er prüft bei jeder Anfrage, wer fragt, mit welchem Gerät und ob die Richtlinie das erlaubt.
Auf der Seite der Praxis oder der App steckt ein ZETA-Client, eine Bibliothek, die das Gerät registriert, seinen Zustand belegt und die Anmeldung übernimmt. Die Richtlinien stellt die gematik maschinenlesbar bereit.
ZETA kommt in Stufen. Stufe eins für stationäre Systeme läuft seit Ende 2026. Stufe zwei für mobile Geräte und Versicherte ist für 2027 geplant.
Für Gutachten heißt das: Man prüft weniger Netzgrenzen und mehr Richtlinien, Geräteprüfung und Protokolle.

## popp – PoPP – Proof of Patient Presence

PoPP steht für Proof of Patient Presence, also den Nachweis, dass Patient und Praxis tatsächlich Kontakt hatten.
Bisher diente dafür der Prüfungsnachweis aus dem Versichertenstammdatenabgleich. Künftig übernimmt das ein zentraler Dienst. Die Praxis meldet sich mit ihrer Institutionskarte an, der Patient mit seiner Gesundheitskarte oder seiner GesundheitsID. Erst wenn beide authentisiert sind, stellt der Dienst ein signiertes Token aus.
Dieses Token legt das Praxissystem über den Zero-Trust-Zugang dem Fachdienst vor, etwa der ePA oder dem E-Rezept. Das Token ist an genau diese Einrichtung gebunden und kann nicht weitergegeben werden. Es ist weder Unterschrift noch Leistungsnachweis.
PoPP eins kam Ende 2026 für das lokale Einlesen der Karte, auch per Smartphone. PoPP zwei ist für die Telemedizin gedacht und soll das Übergangsverfahren CardLink ablösen.

## ti20-weitere – Cloud, neue Identitäten und EUDI-Wallet

Die TI 2.0 umfasst mehr als Zero Trust. Mit dem TI-Gateway 3.0 werden cloudbasierte Praxissysteme einfacher angebunden. Leistungserbringer und Einrichtungen sollen kartenlose digitale Identitäten bekommen. Ein Vertretungsregister soll regeln, wer für wen handeln darf, und ein Fernsignaturdienst ermöglicht Signaturen ohne Karte vor Ort.
Für Versicherte wird die europäische EUDI-Wallet zum möglichen Identmittel für die GesundheitsID. Für Krankenkassen kann das bedeuten, dass sich Identifizierungsprozesse ändern und neu begutachtet werden müssen.

## roadmap-lesen – Die gematik-Roadmap lesen

Die gematik veröffentlicht jedes Quartal eine Roadmap, die OneRoadmap. Die aktuelle Ausgabe ist von Anfang Dezember 2026.
Jedes Vorhaben steckt in einer Phase. Von Open über Discovery, Konzeption und Spezifikation geht es zur Entwicklung, dann in die Zulassung, die Inbetriebnahme und schließlich in die Hypercare-Phase, in der der neue Dienst besonders eng betreut wird.
Für Krankenkassen sind Ende 2026 und Anfang 2027 vor allem die neuen Funktionen der ePA-App wichtig, also Medikationsplan, Push-Nachrichten, Volltextsuche und Forschungsdaten, außerdem VSDM 2.0 und PoPP für die eigenen Fachdienste. 2027 folgen die EUDI-Wallet für die GesundheitsID, ZETA für mobile Geräte, Laborbefunde in der ePA und PoPP für die Telemedizin.
Denk daran: Die Roadmap zeigt Planungen, keine gesetzlichen Fristen. Und jede neue Produkttypversion kann neue Anforderungen bringen, die ein Gutachten nachziehen muss.

## zulassung – Zulassungsverfahren der gematik

Die gematik kennt drei große Verfahrensarten. Die Produktzulassung beantragen Hersteller für ihre Produkte, zum Beispiel für eine ePA-App. Die Anbieterzulassung brauchen Betreiber von Diensten. Und mit einer Bestätigung bestätigt die gematik weitere Dinge, etwa ein Sicherheitsgutachten oder den Betreiber eines Aktensystems. Am Ende steht immer ein Verwaltungsakt.
Nachgewiesen werden Funktion, Interoperabilität, Sicherheit und, bei Betreibern, der Betrieb.
Am Beispiel der ePA-App: Der Hersteller stellt den Antrag im Fachportal und bekommt einen Verfahrensschlüssel. Er testet selbst, bis alle Testfälle abgedeckt sind, und das Testlabor der gematik testet nach. Für die Sicherheit braucht er entweder ein Produktgutachten oder ein Zertifikat des BSI, dazu ein bestätigtes Sicherheitsgutachten für seinen Entwicklungsprozess. Dann kommt der Bescheid. Gibt es Auflagen, folgt eine kontrollierte Inbetriebnahme.
Merke dir den Verfahrensschlüssel. Er verbindet Antrag, Gutachten und Bescheid.

## gutachten – Sicherheitsgutachten und Produktgutachten

In der TI gibt es zwei Arten von Gutachten, die man auseinanderhalten muss.
Das Sicherheitsgutachten bewertet Prozesse: Wie entwickelt ein Hersteller sicher, wie betreibt ein Anbieter seinen Dienst, wie geht er mit sicherheitsrelevanten Daten um. Das Produktgutachten bewertet das Produkt selbst, also zum Beispiel, ob eine App die vorgeschriebene Kryptografie und Protokollierung umsetzt. Beide gelten drei Jahre. Bei manchen Produkten kann statt des Produktgutachtens ein BSI-Zertifikat stehen, das fünf Jahre gilt.
Der Ablauf: Zuerst wird der Gegenstand genau festgelegt, mit Prozessname und Version. Der Auftraggeber stellt den Antrag und bekommt einen Verfahrensschlüssel. Dann prüft der Gutachter Dokumente, führt Audits und Interviews durch, dokumentiert Abweichungen und prüft deren Behebung. Das fertige Gutachten geht direkt an die Zulassungsstelle der gematik. Dort prüft die Abteilung Datenschutz und Informationssicherheit, ob es vollständig, sorgfältig, objektiv und nachvollziehbar ist.
Bei wesentlichen Änderungen braucht es ein neues Gutachten. Und ganz wichtig: Jede Anforderung muss einzeln und für Dritte nachvollziehbar bewertet werden.

## tr03161 – BSI TR-03161 und C5

Die Technische Richtlinie TR null drei eins sechs eins des BSI beschreibt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen. Sie hat drei Teile: mobile Apps, Web-Anwendungen und Hintergrundsysteme.
Digitale Gesundheitsanwendungen auf Rezept müssen seit 2025 ein Zertifikat nach dieser Richtlinie vorweisen. Der Weg dorthin: Zuerst eine Lückenanalyse, dann die Umsetzung, dann die Prüfung durch eine vom BSI anerkannte Prüfstelle. Die Prüfstelle reicht ihren Bericht beim BSI ein, und das BSI erteilt das Zertifikat.
Für Backends in der Cloud kommt der C5-Katalog des BSI ins Spiel. Cloud-Dienste brauchen für Gesundheitsdaten ein entsprechendes Testat.
Auch für die ePA-App sieht die Zulassung eine Prüfung durch eine BSI-anerkannte Prüfstelle als Alternative zum Produktgutachten vor. Wer solche Prozesse begleitet, sollte früh klären, welche Teile anwendbar sind, und Nachweise geschickt wiederverwenden.

## kk-epa-app – Wie eine Krankenkasse eine ePA-App an den Markt bringt

Wie bringt eine Krankenkasse eine ePA-App an den Markt? Die kurze Antwort: Sie steuert ein Netz aus Partnern und trägt die Verantwortung.
Am Anfang steht die gesetzliche Pflicht, eine ePA, eine App und eine GesundheitsID anzubieten. Dann klärt die Kasse den Umfang: Welche Funktionen verlangt die aktuelle Produkttypversion, welche Zusatzfunktionen will sie selbst anbieten, und sollen Module wie der TI-Messenger oder das E-Rezept in die App?
Danach Make or Buy. Das Aktensystem kommt praktisch immer von einem zugelassenen Anbieter. Die App baut ein Hersteller, oft mit einem fertigen ePA-Modul. Die GesundheitsID kommt aus einem eigenen oder eingekauften Identity Provider.
Dann laufen die Zulassungen: Die App braucht eine Produktzulassung mit Tests, Produktgutachten oder BSI-Zertifikat und ein bestätigtes Sicherheitsgutachten. Das Aktensystem braucht Produktzulassung, Betreiberbestätigung und Anbieterzulassung. Parallel laufen Datenschutz, Verträge und die Ombudsstelle.
Nach dem Bescheid geht die App in den Store. Und dann beginnt der Betrieb: Mit jedem neuen Release der Spezifikation kommt eine Folgezulassung, Gutachten laufen nach drei Jahren ab, und wesentliche Änderungen brauchen ein neues Gutachten.

## werkzeugkasten – Werkzeugkasten für Gutachten

Im Werkzeugkasten findest du Vorlagen für die Praxis.
Das wichtigste Werkzeug ist die Prüfmatrix. Für jede Anforderung aus dem Steckbrief steht dort die Nummer mit Version, das Quelldokument, die Prüfmethode, der konkrete Nachweis, die Bewertung und gegebenenfalls die Feststellung mit Maßnahme.
Dazu kommen eine Dokumentenliste vom Sicherheitskonzept bis zum Notfallhandbuch, Beispielfragen für Interviews und eine Liste typischer Feststellungen. Ein Klassiker: Das Konzept beschreibt den Soll-Zustand, aber der Betrieb sieht anders aus.
Plane für ein Gutachten je nach Umfang einige Wochen bis mehrere Monate ein, plus die Bewertungszeit bei der gematik.

## abschluss – Abschlussquiz

Zum Abschluss kommen fünfzehn zufällige Fragen aus allen Stufen. Ab achtzig Prozent hast du die Lernwelt bestanden. Viel Erfolg.
