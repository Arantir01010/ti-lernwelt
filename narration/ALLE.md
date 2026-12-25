# Sprechertexte der TI-Lernwelt

Je Modul ein Text. Dateiname = Modul-ID = Name der Audiodatei unter audio/.

## start-hier – So lernst du hier

Willkommen in der TI-Lernwelt. Hier lernst du Schritt für Schritt, wie die Telematikinfrastruktur des deutschen Gesundheitswesens aufgebaut ist, welche Produkte es gibt und wie sie zugelassen werden.
Die Lernwelt hat acht Stufen, gezählt von null bis sieben. In Stufe null bekommst du eine Landkarte der TI. In Stufe eins lernst du die Spielregeln: wer entscheidet, wo die Anforderungen stehen und welche Grundbegriffe der Zulassung du überall brauchst. In Stufe zwei geht es um Kryptografie, Zertifikate und die Organisation von Informationssicherheit, denn darauf baut alles Weitere auf. Stufe drei behandelt Karten, die GesundheitsID und die Wege in die TI, Stufe vier die großen Anwendungen wie E-Rezept und elektronische Patientenakte und Stufe fünf die TI 2.0 mit Zero Trust.
In den letzten beiden Stufen wird es praktisch. In Stufe sechs verstehst du Zulassungsverfahren, lernst Gutachten zu bewerten und kennst die Technische Richtlinie TR-03161 des BSI. In Stufe sieben liest du die Roadmap der gematik und gehst den kompletten Weg einer ePA-App an den Markt.
Achte auf die Markierungen. Hochgestellte Zahlen sind Quellen. Gestrichelt unterstrichene Aussagen sind nicht gegen eine Primärquelle geprüft. Und in den Kästen mit der Überschrift Prüfblick erfährst du, worauf man in einer Prüfung achtet.
Wenn du die TI schon kennst, lies zuerst die Grundbegriffe der Zulassung und beginne dann mit Stufe sechs.
Im AFO-Labor findest du zu jeder Anforderung der gematik einen Merksatz, eine Erklärung, den Grund und eine eigene Simulation. Du kannst nach Produkten vorgehen und abhaken, was du verstanden hast.

## ueberblick – Die TI als Landkarte

Stell dir die Telematikinfrastruktur als Landkarte mit fünf Zonen vor.
Links stehen die Versicherten mit ihrer Gesundheitskarte, ihrer GesundheitsID und den Apps. Daneben die Leistungserbringer: Praxen, Apotheken und Krankenhäuser mit ihren Primärsystemen, Kartenterminals und Ausweisen.
In der Mitte liegt der Zugang zur TI. Das ist ein Konnektor in der Praxis, ein TI-Gateway im Rechenzentrum oder, bei Krankenkassen, der Basis-Consumer. Mit der TI 2.0 kommt ein Zero-Trust-Zugang dazu, der vor einem Dienst jede einzelne Anfrage prüft, zuerst bei den Versichertenstammdaten und beim Nachweis des Patientenkontakts.
Dahinter liegt die zentrale Plattform: Zertifikate und Vertrauenslisten, der Verzeichnisdienst, die Föderation der Identitäten und der Dienst für den Nachweis des Patientenkontakts.
Ganz rechts die Fachdienste: ePA-Aktensysteme, der E-Rezept-Fachdienst, KIM, der TI-Messenger und die Stammdatendienste der Krankenkassen.
Und wo steht die Krankenkasse? Sie gibt die Gesundheitskarte aus, betreibt selbst oder über Dienstleister den Fachdienst für die Stammdaten, bietet ihren Versicherten die ePA und eine App an, stellt auf Wunsch die GesundheitsID bereit und empfängt zum Beispiel Arbeitsunfähigkeitsbescheinigungen über KIM.
Wähle in der Karte eine Szene und beobachte, welchen Weg die Daten nehmen. Jeden Baustein kannst du auf der Landkarte öffnen, über seine Teile bis zu den einzelnen Anforderungen der gematik. Im Ablauf-Simulator gehst du Abläufe Schritt für Schritt durch. Und merke dir für jede Prüfung: Zuerst wird die Systemgrenze gezeichnet.
Hinter jedem Baustein der Karte steckt ein Steckbrief mit seinen Anforderungen. Die Spanne ist groß: Das ePA-Aktensystem hat rund eintausendvierhundert, die neue Schnittstelle der Praxissoftware für Stammdaten nicht einmal vierzig.

## akteure – Akteure und Rechtsrahmen

In der Telematikinfrastruktur gibt es klare Rollen.
Der Gesetzgeber und das Bundesgesundheitsministerium legen im Sozialgesetzbuch Fünf fest, was kommen muss und bis wann. Der Bund hält die Mehrheit an der gematik. Die gematik übersetzt die gesetzlichen Vorgaben in Spezifikationen, Steckbriefe und Zulassungsverfahren.
Das BSI bringt die Sicherheitssicht ein. Die gematik trifft ihre Sicherheitsfestlegungen im Benehmen mit dem BSI. Benehmen heißt: Das BSI wird angehört, aber die gematik entscheidet. Einvernehmen dagegen heißt: Ohne Zustimmung geht es nicht. Außerdem zertifiziert das BSI Produkte wie den Konnektor nach Schutzprofilen und legt die Sicherheitsanforderungen für digitale Gesundheitsanwendungen fest.
Die Datenschutzaufsicht für bundesunmittelbare Krankenkassen ist die oder der Bundesbeauftragte für den Datenschutz und die Informationsfreiheit, für landesunmittelbare Kassen die jeweilige Landesbehörde.
Die Krankenkassen sind in der TI mehr als Kostenträger. Sie stellen die elektronische Patientenakte, die App und auf Verlangen die GesundheitsID bereit, geben die Gesundheitskarte aus und richten Ombudsstellen ein. Hersteller beantragen Produktzulassungen, Anbieter brauchen eine Anbieterzulassung.
Merke dir: Gesetze begründen, warum etwas geprüft wird. Die Anforderungen in den Steckbriefen legen fest, was geprüft wird.

## specs – Spezifikationen, Releases und Steckbriefe

Alles, was in der TI geprüft wird, steht in Dokumenten der gematik. Konzepte erklären, warum etwas so gebaut wird. Spezifikationen enthalten die technischen Anforderungen. Steckbriefe sammeln die Anforderungen für einen Produkttyp, etwa die ePA-App, oder für einen Anbietertyp, etwa den Betreiber eines Dienstes. Und Verfahrensbeschreibungen regeln, wie eine Zulassung abläuft.
Jede Anforderung hat eine eindeutige Kennung und eine Verbindlichkeit: muss, darf nicht, soll oder kann.
Im Steckbrief gibt es keine eigene Spalte für die Nachweisart. Sie ergibt sich aus dem Kapitel, in dem eine Anforderung steht. Steht sie im Kapitel Sicherheitsgutachten, wird sie dort geprüft. Steht sie im Kapitel Produktgutachten, prüft sie der Produktgutachter. Andere Kapitel verlangen Tests oder eine Erklärung des Herstellers.
Muss und darf nicht sind verpflichtend, soll ist eine starke Empfehlung, kann ist freigestellt.
Welche Versionen gerade zugelassen werden können, steht in einem eigenen Dokument der gematik, den Festlegungen. Ein Steckbrief, der schon auf gemspec steht, ist deshalb noch nicht automatisch zulassungsfähig. Und Roadmap-Angaben sind Planungen, keine Fristen.
Für ein Gutachten heißt das: Steckbrief in der beantragten Version holen, alle Anforderungen aus dem Kapitel Sicherheitsgutachten herausziehen und daraus die Prüfmatrix bauen.
Beim Lesen einer Anforderung helfen vier Fragen: Wer muss etwas tun? Was genau? In welcher Situation? Und woran erkennt man, dass es erfüllt ist? Viele Anforderungen verweisen auf Tabellen. Ohne diese Tabelle ist die Anforderung nicht vollständig, sie gehört also in die Prüfunterlagen.

## grundbegriffe – Grundbegriffe der Zulassung

In diesem Modul lernst du das Vokabular, das du für alle Zulassungstabellen brauchst.
Es gibt drei Verfahrensarten. Produkte wie ein Konnektor oder eine ePA-App bekommen eine Produktzulassung. Anbieter, die eine Betriebsleistung in der TI erbringen, bekommen eine Anbieterzulassung. Und für weitere Gegenstände, zum Beispiel ein Sicherheitsgutachten oder den Betreiber eines Aktensystems, gibt es die Bestätigung. Jede dieser Entscheidungen ist ein Verwaltungsakt der gematik.
Dazu kommen vier Rollen. Der Hersteller entwickelt das Produkt. Der Anbieter bietet einen Dienst an und verantwortet ihn. Der Betreiber betreibt ihn technisch, oft im Auftrag des Anbieters. Und der Antragsteller ist, wer den Antrag stellt und den Bescheid bekommt.
Nachgewiesen wird auf sechs Arten: durch eigene Tests des Herstellers, durch Tests der gematik, durch Erklärungen, durch ein Sicherheitsgutachten über die Prozesse, durch ein Produktgutachten oder Zertifikat über das Produkt selbst und durch eine Prozessprüfung der gematik.
Wichtig ist das Wort vorgelagert. Ein Sicherheitsgutachten wird in einem eigenen Verfahren bestätigt, bevor es im Zulassungsverfahren als Nachweis dient.
Und Vorsicht bei Wörtern mit zwei Bedeutungen: Bestätigung, Zertifikat, Stufe und Token meinen je nach Zusammenhang Verschiedenes.
An den Anforderungen sieht man den Unterschied zwischen Produkt und Anbieter gut. Beim Produkt geht es um Funktionen, Schnittstellen und Kryptografie. Beim Anbieter geht es vor allem um den Betrieb: Störungen, Änderungen, Meldewege und Personal.

## krypto – Kryptografie kompakt

Kryptografie ist das Werkzeug, mit dem die TI ihre Schutzziele erreicht: Vertraulichkeit, Integrität und Authentizität.
Eine Hashfunktion macht aus beliebigen Daten einen kurzen Fingerabdruck. Schon die kleinste Änderung ergibt einen anderen Wert. Kommt ein geheimer Schlüssel dazu, spricht man von einem MAC. Nur wer den Schlüssel kennt, kann ihn erzeugen.
Bei symmetrischer Verschlüsselung nutzen beide Seiten denselben Schlüssel. Das ist schnell, aber der Schlüssel muss irgendwie sicher zum Gegenüber. Asymmetrische Verfahren lösen das mit Schlüsselpaaren: Den öffentlichen Schlüssel darf jeder kennen, den privaten nur der Besitzer. Mit dem öffentlichen Schlüssel verschlüsselt man für den Besitzer, mit dem privaten Schlüssel signiert der Besitzer.
In der Praxis kombiniert man beides. Die Daten werden mit einem zufälligen symmetrischen Schlüssel verschlüsselt, und dieser Schlüssel wird für jeden Empfänger asymmetrisch verschlüsselt. Das nennt man hybride Verschlüsselung. Auch TLS funktioniert so: Zertifikat prüfen, Sitzungsschlüssel aushandeln, dann symmetrisch weiter.
Die qualifizierte elektronische Signatur ist rechtlich der Unterschrift gleichgestellt. Ärztinnen und Ärzte erzeugen sie mit ihrem Heilberufsausweis.
Welche Verfahren in der TI erlaubt sind, steht in der Krypto-Spezifikation der gematik. Und im Gutachten fragt man immer: Wo liegen die privaten Schlüssel, und wer darf sie benutzen?
Die Anforderungen übersetzen das in klare Regeln: Nur bestimmte Verfahren sind erlaubt, private Schlüssel verlassen die geschützte Hardware nicht, und Schlüssel werden regelmäßig erneuert. Besonders sorgfältig geregelt ist, was beim Wechsel eines Schlüssels passiert, damit unterwegs niemand ausgesperrt wird.

## pki – Vertrauen in der TI: PKI und Zertifikate

Vertrauen entsteht in der TI über Zertifikate. Ein Zertifikat verbindet einen öffentlichen Schlüssel mit einer Identität, zum Beispiel einer Praxis, einer Ärztin oder einem Fachdienst. Ausgestellt wird es von einer Zertifizierungsstelle.
Welchen Zertifizierungsstellen man trauen darf, steht in der Vertrauensliste der gematik, der TSL. Die Komponenten laden sie regelmäßig. Ob ein einzelnes Zertifikat gesperrt ist, fragt man bei einem OCSP-Responder nach.
Eine Ausnahme sind die qualifizierten Zertifikate für die elektronische Unterschrift auf dem Heilberufsausweis. Sie werden gegen die Vertrauensliste der Bundesnetzagentur geprüft.
Die Prüfung eines Zertifikats besteht aus Teilprüfungen, die alle bestanden sein müssen: Ist es zeitlich gültig? Steht die ausstellende Stelle in der Vertrauensliste? Stimmt die Signatur? Und ist es nicht gesperrt? Fällt eine Teilprüfung durch, ist das Zertifikat nicht vertrauenswürdig.
In den letzten Jahren hat die TI von RSA auf elliptische Kurven umgestellt. RSA mit 2048 Bit war nur bis Ende 2025 zulässig. Bei Konnektoren, die nur RSA können, kann es seither zu Störungen kommen. Heilberufsausweise und Praxiskarten brauchen spätestens seit Juli 2026 Zertifikate auf elliptischen Kurven.
In den Anforderungen zieht sich das durch fast alle Produkte. Sperrauskünfte dürfen nur kurze Zeit zwischengespeichert werden, Zertifikate werden vor der Nutzung geprüft und nicht danach, und manche Anbieter müssen täglich nach fremden Zertifikaten auf ihren Namen suchen.

## isms – Informationssicherheit organisieren

Kryptografie und Zertifikate sind Werkzeuge. Ob sie richtig eingesetzt werden, entscheidet die Organisation.
Dafür gibt es das Managementsystem für Informationssicherheit, kurz ISMS. Es umfasst Regeln, Rollen und Abläufe. Bekannte Rahmenwerke sind die Norm ISO 27001 und der IT-Grundschutz des BSI. Sicherheit wird dort als Kreislauf verstanden: planen, umsetzen, prüfen und verbessern.
Drei Begriffe solltest du sicher unterscheiden. Der Schutzbedarf fragt, wie schlimm ein Schaden wäre. Das Risiko verbindet diesen Schaden mit der Wahrscheinlichkeit, dass er eintritt. Und das Restrisiko ist das, was nach allen Maßnahmen bleibt. Die Leitung muss es kennen und bewusst tragen.
Zwei weitere Wörter kommen in jedem Gutachten vor. Angemessen heißt: Die Maßnahme passt zum Risiko und ist richtig eingerichtet. Wirksam heißt: Sie funktioniert im Alltag tatsächlich. Die gematik verlangt für eine umgesetzte Anforderung beides. Und beim Cloud-Testat C5 bestätigt Typ eins die Angemessenheit zu einem Zeitpunkt, Typ zwei zusätzlich die Wirksamkeit über einen Zeitraum.
Zum Schluss zwei Fragen, die dich durch jedes Gutachten begleiten: Ist es richtig gebaut? Und gibt es einen gelebten Prozess, der es richtig hält?
In den Steckbriefen der Anbieter findest du das wieder. Kritische Schritte gehen nur zu zweit, Rollen sind getrennt, Angriffe müssen erkannt werden, und Vorfälle werden gemeldet. Solche Anforderungen prüft man nicht am Produkt, sondern an Abläufen, Protokollen und Gesprächen.

## karten – Karten: eGK, HBA, SMC-B und Co.

Karten sind die klassischen Ausweise der Telematikinfrastruktur. Auf ihrem Chip liegen Zertifikate und private Schlüssel.
Die elektronische Gesundheitskarte stellt die Krankenkasse für jede versicherte Person aus. Sie weist die Versicherung nach und zeigt beim Einlesen, dass ein Patient tatsächlich in der Praxis war. Mit PIN kann man sich mit ihr auch in der ePA-App anmelden.
Der Heilberufsausweis ist der persönliche Ausweis von Ärztinnen, Apothekern und anderen Heilberufen. Ausgegeben wird er über die Kammer. Mit ihm entsteht die qualifizierte elektronische Signatur, etwa für das E-Rezept.
Die SMC-B ist die Karte der Einrichtung, also der Praxis, der Apotheke oder des Krankenhauses. Für Krankenkassen gibt es eine eigene Variante. Im Rechenzentrum kann die Institutionsidentität auch ohne Plastik in einem Hardware-Sicherheitsmodul liegen. Dann spricht man von einer HSM-B.
Für Krankenkassen ist die Ausgabe der Karte selbst ein sicherheitskritischer Prozess. Die gematik bestätigt die Personalisierung und die Ausgabeprozesse. Nach den Angriffen auf die ePA Ende 2024 kündigte die Bundesregierung strengere Ausgabe- und Sperrprozesse an. Für die eGK gleicht die Kasse vor dem Versand die Anschrift mit dem Melderegister ab.
Bei den Karten beschreiben die Anforderungen zwei Dinge. Erstens den Chip: jede Datei, jeder Schlüssel und wer sie benutzen darf. Zweitens die Herstellung: PIN und PUK entstehen im Sicherheitsmodul, erscheinen unterwegs nie im Klartext, und kritische Schritte gehen nur zu zweit.

## gesundheitsid – GesundheitsID und Identity Provider

Die GesundheitsID ist der digitale Ausweis der Versicherten. Sie kommt nicht von der gematik, sondern von der eigenen Krankenkasse. Die Kasse muss sie auf Verlangen bereitstellen, zusätzlich zur Gesundheitskarte. Ab 2027 dient sie auch als Versicherungsnachweis.
Jede Kasse betreibt dafür einen sektoralen Identity Provider oder nutzt den eines Dienstleisters. Welche Identity Provider und Fachdienste zur Föderation gehören, bestätigt der Federation Master der gematik.
Die Anmeldung läuft nach OpenID Connect. Die ePA-App wendet sich an das Aktensystem. Das Aktensystem schickt dem Identity Provider eine vorab hinterlegte, geschützte Anfrage. Die versicherte Person meldet sich in der Authenticator-App ihrer Kasse an. Zurück kommt ein kurzlebiger Code, den die App an das Aktensystem weiterreicht. Das Aktensystem tauscht den Code selbst gegen das Token. Das Token landet also beim Fachdienst, nicht in der App.
Für die nächsten Jahre plant die gematik die europäische EUDI-Wallet als weiteres Identmittel.
Im Gutachten liegt der Fokus auf der Ersteinrichtung, der Gerätebindung und der Wiederherstellung, wenn das Handy verloren geht.
Die Anforderungen sichern jeden Schritt dieses Ablaufs. Die vorab hinterlegte Anfrage verfällt nach höchstens neunzig Sekunden. Der Fachdienst gibt erst Zugriff, wenn Signatur, Zeit und Empfänger des Tokens stimmen. Und in der geschützten Umgebung des Anmeldedienstes startet veränderte Software gar nicht erst.

## zugang – Konnektor, TI-Gateway und Basis-Consumer

Wer in die heutige TI will, braucht einen zugelassenen Zugang. Es gibt drei typische Varianten.
Die klassische Variante ist der Konnektor in der Praxis. Er baut ein VPN zur TI auf, steuert die Kartenterminals und bietet dem Praxissystem Signatur, Verschlüsselung und Zertifikatsprüfung. Fachmodule enthält er nur noch für die Versichertenstammdaten, die Arzneimitteltherapiesicherheit und die Notfalldaten. Ein ePA- oder KIM-Modul gibt es im Konnektor nicht.
Beim TI-Gateway steht der Konnektor als Highspeed-Konnektor im Rechenzentrum eines Anbieters. Die Praxis verbindet sich über ein Zugangsmodul per VPN dorthin. Der Anbieter braucht dafür eine Anbieterzulassung, und die eingesetzten Produkte müssen selbst zugelassen sein.
Für Krankenkassen und andere berechtigte Organisationen gibt es den Basis-Consumer. Er läuft im Rechenzentrum, ist über einen sicheren zentralen Zugangspunkt angebunden und erlaubt zum Beispiel KIM und den Verzeichnisdienst. Seine Spezifikation schließt Fachanwendungen aus. Beim E-Rezept für DiGA nutzt die Kasse ihn trotzdem als Netzzugang. Das Modul DiGA erklärt, warum.
Laut Roadmap kommt 2027 das TI-Gateway 3.0 für cloudbasierte Systeme. Und die neuen Dienste der TI 2.0 erreicht man über den Zero-Trust-Zugang ZETA.
Beim Netz folgen die Anforderungen einem gemeinsamen Grundsatz: Erlaubt ist nur, was ausdrücklich freigegeben ist. Beim Gateway kommt hinzu, dass auch die Netze der Kunden als mögliche Angriffsquelle gelten. Und beim Highspeed-Konnektor sind Gerät und Sicherheitsmodul kryptografisch fest verbunden.

## vsdm – Versichertenstammdaten heute (VSDM)

Wenn du in der Praxis deine Gesundheitskarte steckst, wird geprüft, ob du versichert bist. Das nennt man Versichertenstammdatenmanagement, kurz VSDM.
Das Praxissystem ruft dafür das VSDM-Modul im Konnektor auf. Dieses fragt über die TI bei den Diensten deiner Krankenkasse nach, ob sich etwas geändert hat, und schreibt neue Daten auf die Karte. Am Ende entsteht ein Prüfungsnachweis mit einer Prüfziffer. Diese Ziffer berechnet die Kasse mit einem geheimen Schlüssel.
Die Prüfziffer wurde für die elektronische Patientenakte wichtig. Sie belegt, dass die Karte gerade in dieser Praxis geprüft wurde. Legt das Praxissystem sie dem Aktensystem vor, bekommt die Praxis für eine begrenzte Zeit Zugriff. Die Bundesregierung nennt das VSDM plus plus.
Das macht den Schlüssel hinter der Prüfziffer zu einem Angriffsziel. Nach den Angriffen Ende 2024 kündigte die Bundesregierung an, das Verfahren zu verschärfen. Und mit VSDM 2.0 und PoPP kommt in der TI 2.0 ein neuer Weg, den du in Stufe fünf kennenlernst.
Die Anforderungen beschreiben vor allem, was bei Störungen gilt. Ist das Zertifikat der Karte gesperrt, meldet der Konnektor einen Fehler, statt Daten zu liefern. Verbindungen haben eine Zeitgrenze, und pro Aufruf wird nur ein einziger Aktualisierungsauftrag abgearbeitet.

## kim – KIM – Kommunikation im Medizinwesen

KIM steht für Kommunikation im Medizinwesen und ist die sichere E-Mail der Telematikinfrastruktur.
Zwischen dem Mailprogramm und dem KIM-Fachdienst sitzt ein Clientmodul. Für das Mailprogramm sieht es aus wie ein normaler Mailserver. Tatsächlich holt es das Zertifikat des Empfängers aus dem Verzeichnisdienst, signiert die Nachricht mit der Institutionskarte des Absenders und verschlüsselt sie für den Empfänger.
Ein großer Anwendungsfall ist die elektronische Arbeitsunfähigkeitsbescheinigung. Die Praxis schickt sie per KIM an die Krankenkasse. Die Kasse holt sie über ihren Basis-Consumer ab und entschlüsselt sie mit ihrer Institutionsidentität, die dort in einem Hardware-Sicherheitsmodul liegen kann. Erst dann verarbeitet das System der Kasse die Bescheinigung.
Clientmodul und Fachdienst brauchen eine Produktzulassung, der Betreiber eine Anbieterzulassung. Die aktuelle Version KIM 1.5.5 bringt Sicherheitsupdates und folgt laut Roadmap dem Prinzip, nur noch elliptische Kurven zu nutzen.
Die Anforderungen klären die heiklen Fälle. Kann das Modul für eine Adresse nicht verschlüsseln, wird sie aus der Nachricht entfernt. Große Anhänge wandern verschlüsselt in einen eigenen Speicher, und die Mail enthält nur den Verweis. Störungsprotokolle enthalten so wenig Personendaten wie möglich.

## erezept – E-Rezept

Das E-Rezept ist seit Januar 2024 der Standard für verschreibungspflichtige Arzneimittel in der gesetzlichen Krankenversicherung.
Die Praxis legt im zentralen E-Rezept-Fachdienst einen Vorgang an. Die Ärztin signiert die Verordnung qualifiziert mit ihrem Heilberufsausweis, und das Praxissystem stellt sie ein. Der Fachdienst verarbeitet sie in einer abgeschotteten Umgebung, die auch den Betreiber vom Klartext ausschließen soll.
Die versicherte Person sieht das Rezept in der App oder bekommt einen Ausdruck mit Code. In der Apotheke öffnet die Gesundheitskarte oder der Code den Zugriff. Übergangsweise gibt es CardLink, bei dem die Karte über das Smartphone und die App einer Apotheke gelesen wird. Die Apotheke gibt ab, schließt den Vorgang und bekommt vom Fachdienst eine signierte Quittung. Verordnung und Abgabe landen in der Medikationsliste der ePA, wenn niemand widersprochen hat.
Krankenkassen dürfen E-Rezept-Funktionen in ihrer App nur anbieten, wenn sie die Komponenten der gematik nutzen, deren Sicherheit das BSI bestätigt hat.
Das elektronische T-Rezept ist schon in der Hypercare. Als Nächstes kommen laut Roadmap Betäubungsmittelrezepte, häusliche Krankenpflege und ein neuer Fachdienst namens TI Flow.
In den Anforderungen hat jeder Aufruf am Fachdienst eigene Regeln: wer ihn nutzen darf, was geprüft wird und welcher Fehler zurückkommt. Ohne passenden Zugriffscode gibt der Dienst ein Rezept nicht heraus. Und Versicherte können in der App sehen, wer auf ihre Rezepte zugegriffen hat.

## epa – Elektronische Patientenakte (ePA für alle)

Seit 2025 gilt die ePA für alle. Jede gesetzlich versicherte Person bekommt eine elektronische Patientenakte, es sei denn, sie widerspricht. Widersprechen kann man auch später jederzeit, dann wird die Akte gelöscht. Gestartet ist die ePA im Januar 2025 in Modellregionen, Ende April bundesweit, und seit Oktober 2025 müssen Praxen und Kliniken sie nutzen.
Technisch besteht die ePA aus einem Aktensystem, das ein Betreiber für viele Krankenkassen betreibt. Verarbeitet werden die Daten in einer vertrauenswürdigen Ausführungsumgebung, die auch den Betreiber technisch ausschließt. Die Versicherten nutzen die App ihrer Kasse auf dem Smartphone oder am Rechner und melden sich mit der GesundheitsID oder mit Karte und PIN an. In der App verwalten sie Dokumente und Befugnisse, benennen bis zu fünf Vertreter und nutzen den TI-Messenger, den jede Kasse anbieten muss.
Eine Praxis darf zugreifen, wenn sie einen Behandlungskontext nachweist: mit der Prüfziffer aus dem Stammdatenabgleich oder mit einem PoPP-Token. Dann gilt die Befugnis standardmäßig neunzig Tage, für Apotheken drei Tage.
Jede Kasse braucht außerdem eine Ombudsstelle. Sie berät, nimmt Widersprüche entgegen und gibt Protokolldaten heraus, sieht aber keine Inhalte der Akte.
Bei den Zulassungen gilt: Das Aktensystem braucht eine Produktzulassung, der Betreiber eine Bestätigung, und die Krankenkasse als Anbieterin eine Anbieterzulassung. Dafür kann sie die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen. Die App braucht eine eigene Produktzulassung.
Das Aktensystem hat die meisten Anforderungen aller Produkte. Sie regeln Dokumente, Medikation, Befugnisse, Geräte und Protokolle bis in einzelne Datenfelder. Zwei Beispiele für den Schutz der Versicherten: Der Signaturdienst erfährt nicht, wem man Zugriff gibt. Und wer von Hand in eine Akte eingreift, löst eine Benachrichtigung aus.

## timessenger – TI-Messenger

Der TI-Messenger ist der Chat der Telematikinfrastruktur. Er basiert auf dem offenen Matrix-Protokoll. Verschiedene Anbieter betreiben eigene Fachdienste, die sich untereinander verbinden.
Es gibt zwei Welten: TI-M Pro für Praxen, Kliniken und andere Einrichtungen, und TI-M ePA für Versicherte, eingebaut in die ePA-App der Krankenkasse. Den Dienst für Versicherte stellt immer die jeweilige Kasse bereit, und seit Juli 2025 muss sie ihn in der App anbieten.
Für die Zulassung heißt das: Der Fachdienst braucht eine Produktzulassung, der Betreiber eine Anbieterzulassung. Und wer den Messenger-Client in die App einbaut, braucht eine Herstellerzulassung mit Prozessprüfung. Das sollte man früh im Projektplan berücksichtigen.
Die Anforderungen halten den Verbund geschlossen. Server sprechen nur mit Servern aus einer signierten Liste, Brücken zu anderen Messengern sind verboten, und wer sich lange nicht als aktiv meldet, fliegt aus der Föderation. In der App gilt: Tracking nur mit Einwilligung, und ein Nein wird nicht ständig neu erfragt.

## diga – DiGA in der TI

Digitale Gesundheitsanwendungen, kurz DiGA, sind Anwendungen, auf die Versicherte einen gesetzlichen Anspruch haben. Das Bundesinstitut für Arzneimittel und Medizinprodukte nimmt sie in sein Verzeichnis auf. Mit der Telematikinfrastruktur hat eine DiGA an vier Stellen zu tun.
Erstens die Anmeldung: Versicherte müssen sich mit ihrer GesundheitsID anmelden können. Die DiGA prüft die Identität dabei nicht selbst, sondern verlässt sich auf den Anmeldedienst der Krankenkasse.
Zweitens die elektronische Patientenakte: Mit Einwilligung überträgt die DiGA Daten in die Akte, lesbar für Menschen und nach festen Regeln strukturiert.
Drittens das E-Rezept: Hier ruft nicht eine Apotheke das Rezept ab, sondern die Krankenkasse. Sie prüft den Anspruch und hinterlegt einen Freischaltcode, den eine E-Rezept-App anzeigt. Für Praxen ist das bisher freiwillig, das Papierrezept bleibt möglich.
Viertens Gerätedaten: Ab Juli 2027 müssen Hilfsmittel und Implantate ihre Daten an DiGA weitergeben können.
Für die Anbindung bestätigt die gematik jede DiGA nach Paragraf 327 des Fünften Buchs Sozialgesetzbuch. Nötig sind ein erfolgreicher Test, eine Erklärung des Herstellers und der Bescheid des Bundesinstituts, aber kein Sicherheitsgutachten. Die Datensicherheit weist die DiGA getrennt davon mit einem Zertifikat des Bundesamts für Sicherheit in der Informationstechnik nach.
Wer solche Unterlagen prüft, achtet auf Versionen. Der Steckbrief der gematik verweist noch auf eine ältere Fassung der Spezifikation zur Anmeldung, und in der neuen haben sich Nummern geändert.
Bei der Anmeldung verlangen die Anforderungen von der Anwendung eine vollständige Prüfung des Tokens, bevor sie etwas freigibt. Beim Schreiben in die Akte zählt das Format: Wer ein Dokument später ersetzen will, muss sich dessen Kennung merken.

## weitere – Weitere Anwendungen und Standards

Neben ePA, E-Rezept, KIM und Messenger gibt es viele weitere Bausteine.
Die elektronische Arbeitsunfähigkeitsbescheinigung ist gesetzlich vorgeschrieben und läuft über KIM. Der Medikationsplan zieht von der Karte in die ePA. Neu entstehen die digitale Patientenrechnung für Privatversicherte und die E-Überweisung. Für Krankenhäuser legt ISiK verbindliche Schnittstellen fest.
Europa setzt Fristen. Nach der Verordnung über den Europäischen Gesundheitsdatenraum sollen Patientenkurzakte und E-Rezept ab März 2029 grenzüberschreitend austauschbar sein, Laborbefunde, Entlassberichte und Bilder ab März 2031.
Über eine neue Schnittstelle für Gerätedaten sollen Daten aus Hilfsmitteln und Implantaten in digitale Gesundheitsanwendungen fließen. Ab Juli 2027 ist das Pflicht. Wie digitale Gesundheitsanwendungen selbst an die Telematikinfrastruktur angebunden sind, erklärt das vorige Modul.
Auch bei diesen Themen gibt es bereits Anforderungen, die du ausprobieren kannst: Laborbefunde und Impfungen in der Akte, der Medikationsplan, die Notfalldaten im Konnektor oder der Zugriff aus dem EU-Ausland mit einem eigenen Code.

## zerotrust – Zero Trust und ZETA

Zero Trust heißt: Niemandem wird automatisch vertraut, jeder Zugriff wird geprüft.
In der heutigen TI gilt im Kern: Wer über einen Konnektor im Netz ist, kommt an die Dienste. Das ist wie eine Burg mit Graben. In der TI 2.0 bekommt jeder Dienst seinen eigenen Wächter, den ZETA-Guard. Die gematik stellt ihn bereit, betrieben wird er vom Anbieter des Dienstes.
Der Guard hat zwei Teile. Ein Durchsetzungspunkt nimmt alle Anfragen entgegen. Ein Entscheidungspunkt, technisch ein OAuth-Autorisierungsserver, prüft Identität, Gerät und Kontext gegen eine Richtlinie, die die gematik signiert bereitstellt. Nur dann gibt es ein Zugriffstoken, das an den Client gebunden ist.
Auf der anderen Seite steckt im Praxissystem oder in der App ein ZETA-Client. Er registriert sich bei jedem Guard, belegt den Zustand des Geräts und holt die Tokens.
ZETA kommt in Ausbaustufen. Die erste für Einrichtungen läuft bereits, die ersten Dienste dahinter sind VSDM 2.0 und der PoPP-Dienst. Die zweite für Versicherte ist für 2027 eingeplant. ePA und E-Rezept erreicht man heute noch ohne ZETA.
Für Gutachten heißt das: weniger Netzgrenzen, mehr Richtlinien, Geräteprüfung, Tokens und Protokolle.
Die Anforderungen an den Guard zeigen, was das im Alltag heißt. Jeder Client registriert sich je Guard genau einmal und erneuert seine Schlüssel regelmäßig. Alles, was hereinkommt, wird vor der Nutzung geprüft. Und nach außen darf der Guard nur Verbindungen aufbauen, die auf einer Erlaubnisliste stehen.

## popp – PoPP – Proof of Patient Presence

PoPP steht für Proof of Patient Presence, also den Nachweis, dass Patient und Einrichtung tatsächlich Kontakt hatten.
Bisher diente dafür die Prüfziffer aus dem Stammdatenabgleich. Mit PoPP kommt ein zentraler Dienst dazu, und eine Zeit lang sollen beide Nachweise parallel gelten. Das Praxissystem meldet sich über den Zero-Trust-Zugang des PoPP-Dienstes an. Dann wird die Gesundheitskarte gelesen, am Terminal oder per Smartphone. Die Karte weist sich direkt gegenüber dem Dienst aus, eine PIN wird dabei nicht abgefragt. Zurück kommt ein signiertes Token.
Im Token stehen die Versichertennummer, die Kennung der Einrichtung und ein Zeitstempel. Es ist weder Unterschrift noch Leistungsnachweis. Achtung: Das Konzept sah eine Bindung des Tokens an einen Schlüssel des Praxissystems vor. In der aktuellen Spezifikation ist nur das Zugriffstoken von ZETA so gebunden.
Das Token legt das Praxissystem dem Fachdienst vor. Bei VSDM 2.0 läuft das über ZETA, bei ePA und E-Rezept derzeit noch direkt.
PoPP eins für das Einlesen vor Ort ist im Betrieb. PoPP zwei soll die Telemedizin abdecken, die GesundheitsID zusätzlich zur Karte nutzbar machen und das Übergangsverfahren CardLink ablösen.
Die Anforderungen beschreiben den Dialog mit der Karte bis zum einzelnen Befehl. Nach dem Token oder einem Fehler beendet der Dienst alle Verbindungen, und von den Daten bleibt nichts im Speicher. Beim Abruf von E-Rezepten gilt ein solcher Nachweis nur dreißig Minuten.

## vsdm2 – VSDM 2.0: Stammdaten aus dem Fachdienst

Mit VSDM 2.0 holt die Praxis die Versichertenstammdaten online beim Fachdienst der Krankenkasse. Die Karte wird nicht mehr beschrieben.
Der Abruf der Stammdaten verbindet alles, was du in dieser Stufe gelernt hast. Das Praxissystem meldet sich über ZETA beim PoPP-Dienst an, die Gesundheitskarte wird gelesen, und der Dienst stellt ein Token aus. Dann fragt das Praxissystem über den ZETA-Guard beim Fachdienst an und legt das Token vor. Der Guard prüft Client, Gerät und Richtlinie, der Fachdienst prüft das Token, und die aktuellen Daten kommen zurück.
Den Fachdienst betreibt die Kasse selbst oder ein Dienstleister, der auch mehrere Kassen bedienen kann. Vor jedem Fachdienst steht ein eigener ZETA-Guard. Die Reihenfolge der Zulassung ist festgelegt: zuerst ein bestätigtes Sicherheitsgutachten, dann die Produktzulassung, danach die Anbieterzulassung.
VSDM 2.0 wird kontrolliert in Betrieb genommen und ist laut Roadmap in der Hypercare. Die alte Variante läuft parallel weiter.
Für die Praxissoftware sind es nur wenige Anforderungen, aber sie ändern den Ablauf deutlich. Jede Anfrage trägt einen gültigen Nachweis über den Besuch. Der Fachdienst prüft zuerst, ob sich überhaupt etwas geändert hat. Und das Zugriffsprotokoll sehen nur Versicherte, Kasse und Ombudsstelle.

## ti20-weitere – Cloud, neue Identitäten und EUDI-Wallet

Die TI 2.0 umfasst mehr als Zero Trust. Mit dem TI-Gateway 3.0 werden cloudbasierte Praxissysteme einfacher angebunden. Leistungserbringer und Einrichtungen sollen kartenlose digitale Identitäten bekommen. Ein Vertretungsregister soll regeln, wer für wen handeln darf, und ein Fernsignaturdienst ermöglicht Signaturen ohne Karte vor Ort.
Für Versicherte wird die europäische Wallet wichtig. Die EU-Staaten müssen eine solche Wallet innerhalb von zwei Jahren nach den technischen Durchführungsrechtsakten bereitstellen, also etwa bis Ende 2026, und die gematik plant sie als Identmittel für die GesundheitsID. Für Krankenkassen kann das bedeuten, dass sich Identifizierungsprozesse ändern und neu begutachtet werden müssen.
Beim Gateway ist die Verwaltung der Schlüssel schon heute streng geregelt. Verantwortliche registrieren sich persönlich, Anmeldecodes gelten nur einmal und höchstens zehn Minuten, und Zugänge von Dienstleistern lassen sich jederzeit entziehen.

## zulassung – Zulassungsverfahren der gematik

Die gematik kennt drei Verfahrensarten. Die Produktzulassung gilt Produkten, zum Beispiel einer ePA-App oder einem Konnektor. Die Anbieterzulassung brauchen Anbieter, die einen Dienst betreiben. Und mit Bestätigungen prüft die gematik weitere Dinge, etwa ein Sicherheitsgutachten, den Betreiber eines Aktensystems oder die Kartenprozesse einer Krankenkasse. Jede Zulassung und jede Bestätigung ist ein Verwaltungsakt.
Produkte weisen nach, dass sie funktionieren, mit anderen zusammenarbeiten und sicher sind. Anbieter weisen nach, dass sie zuverlässig und sicher betreiben.
Am Beispiel der ePA-App: Der Antrag läuft über das Fachportal, und der Antragsteller bekommt einen Verfahrensschlüssel. Der Hersteller testet selbst und reicht einen Testbericht ein, danach testet das Testlabor der gematik. Für die Sicherheit braucht es ein bestätigtes Sicherheitsgutachten des Herstellers, das in einem eigenen, vorgelagerten Verfahren bestätigt wurde, und für die App selbst ein Produktgutachten oder ein Zertifikat des BSI. Sind Messenger oder E-Rezept eingebaut, kommt eine Herstellerzulassung mit Prozessprüfung dazu. Noch vor der Zulassung wird beschrieben, wie die kontrollierte Inbetriebnahme abläuft. Dann kommt der Bescheid, danach die kontrollierte Inbetriebnahme mit Abschlussbericht und Abschlussgespräch.
Eine feste Frist gibt es für die Anbieterzulassung: vier Wochen nach vollständigen Unterlagen, einmal verlängerbar.
Im AFO-Labor siehst du bei jeder Anforderung, für welche Produkte sie gilt und mit welchem Verfahren sie nachgewiesen wird. Dieselbe Anforderung kann bei einem Produkt getestet und bei einem anderen im Gutachten geprüft werden.

## gutachten – Gutachten bewerten

In der TI gibt es zwei Arten von Gutachten. Das Sicherheitsgutachten schaut vor allem auf die Betriebsumgebung und die Prozesse der Informationssicherheit, also zum Beispiel darauf, wie ein Hersteller sicher entwickelt oder wie ein Anbieter seinen Dienst betreibt. Das Produktgutachten prüft eine konkrete IT-Lösung in der Tiefe, bis hin zu Quellcode und Penetrationstest.
Bewertet wird jede Anforderung einzeln, und zwar zweimal. Zuerst der Umsetzungsstatus: umgesetzt, teilweise umgesetzt, nicht umgesetzt oder nicht anwendbar, letzteres immer mit Begründung. Dann die Sicherheitsbewertung. NC-A heißt: Die Schutzziele sind stark gefährdet, ein erheblicher Schaden ist zu erwarten, die Lücke muss sofort geschlossen werden. NC-B heißt: Die Schutzziele sind beeinträchtigt, der Mangel ist mittelfristig zu schließen. PI ist eine Empfehlung.
Für die Prüfung gibt es zehn feste Methoden, von der Aktenanalyse über Befragung und Beobachtung bis zum Penetrationstest. Eine gute Faustregel: Was im Konzept steht, prüfst du im Betrieb nach.
Und schreibe jede Zeile so, dass ein Dritter versteht, warum du so bewertet hast.
Zum Üben eignen sich die Prüfpunkte im AFO-Labor. Sie sagen bei jeder Anforderung, woran man die Umsetzung erkennt. Eine gute Feststellung nennt genau diesen Punkt, die Stelle im Nachweis und die Folge, wenn er fehlt.

## gutachten-verfahren – Vom Gutachten zur Bestätigung

Ein Gutachten nützt erst, wenn die gematik es bestätigt hat. Der Weg dahin beginnt mit dem Scoping: Welcher Gegenstand, welche Prozesse, welche Steckbrief-Version? Der Auftraggeber stellt den Antrag und bekommt einen Verfahrensschlüssel, der ins Gutachten gehört.
Das fertige Gutachten folgt dem Anhang A der Richtlinie und enthält eine Tabelle aller relevanten Anforderungen. Bei der gematik prüft zuerst die Zulassungsstelle, ob Gegenstand und Version passen. Dann beurteilt die Fachabteilung, ob das Gutachten vollständig, sorgfältig, objektiv und nachvollziehbar ist, und schreibt einen Prüfbericht. Auf dieser Grundlage bestätigt die Zulassungsstelle oder lehnt ab. Feste Fristen gibt es dafür nicht.
Gutachten gelten höchstens drei Jahre. Betrifft eine Änderung nur einen kleinen Teil eines Produkts, genügt oft ein Delta-Gutachten, das die Gültigkeit aber nicht verlängert. Bei der ePA-App gibt es keine Delta-Gutachten: Ist eine Änderung wesentlich, wird die App erneut begutachtet.
Ob ein Anbieter das Gutachten aus der Produktzulassung nachnutzen darf, hängt vom Anbietertyp ab. Beim ePA-Aktensystem, beim TI-Messenger oder beim VSDM-2-Fachdienst braucht er ein eigenes.
Begutachten darf nur, wer anerkannt ist. Erstgutachter ist immer ein Sicherheitsgutachter, dazu kommt mindestens ein Zweitgutachter. Und keiner von beiden darf den Gegenstand in den zwei Jahren davor beraten oder mitgestaltet haben.

## tr03161 – BSI TR-03161 und C5

Die Technische Richtlinie TR null drei eins sechs eins des BSI beschreibt Sicherheitsanforderungen an Anwendungen im Gesundheitswesen. Sie hat drei Teile: mobile Apps, Web-Anwendungen und Hintergrundsysteme. Eine App, die mit einem Backend spricht, braucht neben Teil eins auch Teil drei. Die Anforderungen an Apps sind in Prüfaspekte gegliedert, etwa Architektur, Kryptografie, Authentifizierung, Datensicherheit und Netzwerkkommunikation.
Zertifiziert wird in drei Phasen: Vorbereitung, Prüfung durch eine anerkannte Prüfstelle und Entscheidung des BSI. Ein einzelner nicht erfüllter Prüfaspekt schließt das Zertifikat nicht automatisch aus, entscheidend ist das Restrisiko. Das Zertifikat gilt grundsätzlich fünf Jahre, aber nur für die geprüfte Version.
Digitale Gesundheitsanwendungen müssen seit Anfang 2025 ein solches Zertifikat vorlegen.
Wichtig ist die Abgrenzung zur ePA-App. Sie braucht kein Zertifikat nach dieser Richtlinie. Für den Produktgutachter gibt es eine eigene Prüfvorschrift des BSI, die auf Teil eins der Richtlinie aufbaut. Alternativ prüft eine anerkannte Prüfstelle, und das BSI stellt ein Zertifikat aus.
Für Cloud-Dienste mit Gesundheitsdaten gilt Paragraf 393 des SGB V. Er verlangt unter anderem ein aktuelles C5-Testat oder einen gleichwertigen Nachweis. Seit Juli 2025 muss es grundsätzlich ein Typ-2-Testat sein, das die Wirksamkeit der Kontrollen über einen Zeitraum belegt. Ein Testat allein reicht aber nicht: Auch Standort und Schutzmaßnahmen müssen stimmen.

## roadmap-lesen – Die gematik-Roadmap lesen

Die gematik veröffentlicht jedes Quartal eine Roadmap, die OneRoadmap. Die aktuelle Ausgabe hat den Datenstand dritter Dezember 2026.
Drei Unterlagen gehören dazu. Die Roadmap-Seite zeigt, in welchem Halbjahr ein Vorhaben kommen soll. Das Übersichts-PDF zeigt, in welcher Phase es gerade steckt. Und das Detail-PDF enthält Hinweise und den Backlog mit späteren Vorhaben.
Es gibt acht Phasen: Discovery, Konzeption, Spezifikation, Entwicklung, Zulassung, Inbetriebnahme, Hypercare oder Pilot und schließlich Rollout. Nicht jedes Vorhaben durchläuft jede Phase, und manche haben statt einer Phase nur einen Status wie Open.
Für Krankenkassen sind vor allem die neuen Funktionen der ePA-App wichtig, außerdem VSDM 2.0 mit einem Fachdienst, den die Kasse selbst oder ein Dienstleister betreibt, ZETA für Versicherte und die EUDI-Wallet für die GesundheitsID.
Denk daran: Die Roadmap zeigt Planungen, keine gesetzlichen Fristen. Führe deshalb einen Gutachten-Kalender, der Roadmap, Steckbrief-Versionen und Gültigkeiten verbindet.

## kk-epa-app – Der Weg einer ePA-App an den Markt

Wie kommt eine ePA-App an den Markt? Die Krankenkasse ist Anbieterin der Akte und stellt die App bereit. Sie entwickelt selten selbst, sondern steuert ein Netz aus Herstellern, Betreibern, Gutachtern und Prüfstellen.
Am Anfang stehen die Pflichten: die ePA für alle, die nicht widersprechen, die App mit dem TI-Messenger, eine Ombudsstelle und die GesundheitsID auf Verlangen.
Dann legt die Kasse den Umfang fest. Welches Release, welche Steckbrief-Version, und sollen Messenger oder E-Rezept in die App? Beides löst eine Herstellerzulassung aus.
Die App braucht eine Produktzulassung mit Tests, einem Sicherheitsgutachten des Herstellers, das vorab in einem eigenen Verfahren bestätigt wurde, und einem Produktgutachten oder einem Zertifikat des BSI. Das Aktensystem braucht eine eigene Zulassung, sein Betreiber eine Bestätigung, und die Kasse eine Anbieterzulassung. Dafür kann sie die Bestätigung ihres Betreibers samt dessen Sicherheitsgutachten übernehmen. Dazu kommen Messenger-Fachdienst und Identity Provider.
Vor dem Start beschreibt der Antragsteller die kontrollierte Inbetriebnahme. Nach dem Bescheid läuft sie an, dann folgen Abschlussbericht und Abschlussgespräch.
Im Betrieb geben neue Releases und ablaufende Gutachten den Takt vor. Jede Änderung der App bewertet der Hersteller. Ist sie wesentlich, meldet er sie, und die App wird erneut begutachtet, denn Delta-Gutachten gibt es bei der App nicht.
Und die App ist nur ein Teil: Eine Kasse braucht auch Nachweise für ihre Kartenprozesse, ihre VSDM-Schnittstellen, die GesundheitsID und ihre Cloud-Dienste.
Die App selbst hat mehr als fünfhundert Anforderungen. Viele betreffen die Bedienung, nicht nur die Sicherheit: Eine Praxis findet man über ein einziges Suchfeld, mehrere Praxen lassen sich auf einmal berechtigen, und die App muss auch ohne Zustimmung zum Tracking funktionieren.

## werkzeugkasten – Werkzeugkasten für Gutachten

Im Werkzeugkasten findest du Arbeitshilfen für die Praxis.
Das wichtigste Werkzeug ist die Prüfmatrix. Für jede Anforderung aus dem Steckbrief stehen dort die Nummer, die Prüfmethode, der konkrete Nachweis, der Umsetzungsstatus und die Sicherheitsbewertung, also OK, NC-A, NC-B oder PI. Du kannst sie als Tabellenvorlage herunterladen.
Dazu kommen eine Dokumentenliste, Beispielfragen für Interviews und typische Feststellungen. Sie helfen dir, Konzept und Betrieb zu vergleichen, denn was im Konzept steht, prüfst du im Betrieb nach. Ein Klassiker: Das Konzept beschreibt den Soll-Zustand, aber der Betrieb sieht anders aus.
Vor dem Einreichen gehst du die Checkliste durch: Verfahrensschlüssel, exakter Gegenstand und Version, vollständige Anforderungstabelle, Begründungen, zwei Gutachter und die Unabhängigkeitserklärung.
Für die eigene Prüfmatrix kannst du die Prüfpunkte aus dem AFO-Labor als Startpunkt nehmen. Sie ersetzen den Originaltext nicht, helfen aber bei der Frage, welchen Nachweis man anfordert.

## abschluss – Abschlussquiz

Zum Abschluss kommen fünfzehn gemischte Fragen. Gut die Hälfte stammt aus Zulassung, Gutachten und Praxis, der Rest aus den übrigen Stufen. Ab achtzig Prozent hast du die Lernwelt bestanden.
Und danach? Die TI ändert sich ständig. Schau regelmäßig auf gemspec nach neuen Releases, im Fachportal nach Verfahren und Zulassungen, in die Roadmap jedes Quartal und ins SGB V. Viel Erfolg.
