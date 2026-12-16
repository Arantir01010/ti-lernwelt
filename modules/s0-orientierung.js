TI.stage({ n: 0, title: 'Orientierung', sub: 'Worum es geht, wie die Lernwelt funktioniert und wie die TI als Ganzes aussieht.' });

TI.module({
  id: 'start-hier', stage: 0, order: 1, title: 'So lernst du hier', minutes: 4, icon: '🧭',
  short: 'Aufbau der Lernwelt, Markierungen, Fortschritt und Sprecher.',
  html: `
<p class="memo">Diese Lernwelt führt dich in acht Stufen von den Grundlagen der Telematikinfrastruktur (TI) bis zu der Frage, wie eine Krankenkasse eine ePA-App zugelassen an den Markt bringt und was eine Sicherheitsgutachterin dabei prüft.</p>
<h3>Für wen ist das gedacht?</h3>
<p>Für alle, die TI-Projekte fachlich begleiten wollen: Beraterinnen und Berater von Krankenkassen, angehende Sicherheitsgutachter, Projektleitungen bei Herstellern und Betreibern. Vorwissen in IT-Sicherheit hilft, ist aber nicht nötig. Die Stufen bauen aufeinander auf.</p>
<h3>Die Stufen</h3>
<ol class="steps">
<li><b>Orientierung:</b> die TI als Landkarte.</li>
<li><b>Grundlagen:</b> Akteure und Recht, Spezifikationen und Steckbriefe, PKI und Kryptografie.</li>
<li><b>Identität und Zugang:</b> Karten, GesundheitsID, Konnektor, TI-Gateway, Basis-Consumer, VSDM.</li>
<li><b>Fachanwendungen:</b> ePA, E-Rezept, KIM, TI-Messenger und weitere.</li>
<li><b>TI 2.0:</b> Zero Trust (ZETA) und Proof of Patient Presence (PoPP).</li>
<li><b>Roadmap 2026/2027:</b> was wann kommt und wie man die Roadmap liest.</li>
<li><b>Zulassung und Gutachten:</b> Zulassungsverfahren, Sicherheits- und Produktgutachten, BSI TR-03161.</li>
<li><b>Praxis:</b> der Weg einer ePA-App an den Markt, Gutachter-Werkzeugkasten, Abschlussquiz.</li>
</ol>
<h3>Markierungen im Text</h3>
<ul>
<li>Hochgestellte Zahlen ${S('gemspec')} verweisen auf Quellen. Ein Klick öffnet das Quellenverzeichnis.</li>
<li>${U('Gestrichelt unterstrichene Aussagen', 'Beispiel für eine ungeprüfte Aussage')} sind plausibel, aber nicht gegen eine Primärquelle geprüft. Vor einer Verwendung im Gutachten unbedingt im Original nachlesen.</li>
<li>Lila Kästen zeigen den <b>Blick der Gutachterin, des Gutachters</b>: worauf man in der Praxis achtet.</li>
</ul>
<h3>Fortschritt und Sprecher</h3>
<p>Ein Modul gilt als erledigt, wenn du es abhakst oder sein Quiz bestehst. Der Fortschritt bleibt nur in deinem Browser. Jedes Modul hat einen Sprechertext. Mit „Anhören“ liest ihn die Sprachausgabe deines Browsers vor. Wenn vorproduzierte Audiodateien vorhanden sind (etwa mit ElevenLabs erzeugt), werden diese automatisch verwendet.</p>
${WARN(`<p>Das hier ist Lernmaterial. Verbindlich sind die Dokumente der gematik, des BSI und die Gesetze in der jeweils gültigen Fassung. Spezifikationen ändern sich mit jedem Release.</p>`, 'Wichtig')}
`,
  narration: `Willkommen in der TI-Lernwelt. Hier lernst du Schritt für Schritt, wie die Telematikinfrastruktur des deutschen Gesundheitswesens aufgebaut ist, welche Produkte der gematik es gibt und wie sie zugelassen werden.
Die Lernwelt hat acht Stufen. Du startest mit einer Landkarte der TI. Danach geht es um die Grundlagen: wer ist beteiligt, wie sind Spezifikationen aufgebaut, und wie funktioniert die Kryptografie. Dann folgen Identitäten und Zugänge, die großen Fachanwendungen wie ePA und E-Rezept, und die TI 2.0 mit Zero Trust.
In den letzten Stufen wird es praktisch. Du lernst, die Roadmap der gematik für 2026 und 2027 zu lesen, du verstehst Zulassungsverfahren, Sicherheitsgutachten und die Technische Richtlinie TR-03161 des BSI. Zum Schluss gehst du den kompletten Weg einer ePA-App bis in den App-Store.
Achte auf die Markierungen: Hochgestellte Zahlen sind Quellen. Gestrichelt unterstrichene Aussagen sind noch nicht gegen eine Primärquelle geprüft. Und in den lila Kästen erfährst du, worauf eine Gutachterin in der Praxis achtet.`,
  quiz: [
    { q: 'Was bedeutet eine gestrichelte Unterstreichung im Text?', a: ['Ein wichtiger Fachbegriff', 'Die Aussage ist nicht gegen eine Primärquelle geprüft', 'Ein Link auf ein anderes Modul'], c: 1, e: 'Solche Aussagen vor der Verwendung immer im Original prüfen.' }
  ],
  sources: ['gemspec']
});

TI.module({
  id: 'ueberblick', stage: 0, order: 2, title: 'Die TI als Landkarte', minutes: 12, icon: '🗺️',
  short: 'Zonen, Akteure und Dienste der TI in 3D, mit animierten Abläufen.',
  map: ['vers', 'praxis', 'kon', 'tig', 'zeta', 'aks', 'erp', 'kim', 'kk'],
  html: `
<p class="memo">Die TI ist kein einzelnes System, sondern ein Verbund: Karten und Apps bei den Menschen, Primärsysteme und Konnektoren in den Einrichtungen, zentrale Dienste der Plattform und die Fachdienste der Anwendungen.</p>
<p>Die Telematikinfrastruktur ist im Elften Kapitel des SGB V geregelt ${S('sgbv')}. Sie verbindet Arztpraxen, Zahnarztpraxen, Apotheken, Krankenhäuser, Pflege, Kostenträger und Versicherte. Die gematik spezifiziert sie, lässt Komponenten und Dienste zu und betreibt einige zentrale Teile selbst oder lässt sie betreiben ${S('kpt-zul')}.</p>
${MAP3D('', [])}
<h3>Fünf Zonen</h3>
<div class="cards">
<div class="card"><h4>Versicherte</h4><p>eGK, GesundheitsID, ePA-App der Krankenkasse, E-Rezept-App. Zugriff aus dem Internet, abgesichert über Identität und Zero Trust.</p></div>
<div class="card"><h4>Leistungserbringer</h4><p>Primärsysteme (PVS, AVS, KIS), Kartenterminals, HBA und SMC-B. Sie arbeiten mit den Daten.</p></div>
<div class="card"><h4>TI-Zugang</h4><p>Konnektor in der Praxis, TI-Gateway im Rechenzentrum, Basis-Consumer für Kostenträger, künftig ZETA-Guard vor jedem Fachdienst.</p></div>
<div class="card"><h4>Zentrale Plattform</h4><p>PKI und Vertrauenslisten, Verzeichnisdienst, Federation Master für Identitäten, PoPP-Dienst, Namensauflösung und Zeit.</p></div>
<div class="card"><h4>Fachdienste</h4><p>ePA-Aktensysteme, E-Rezept-Fachdienst, KIM-Fachdienste, TI-Messenger, VSDM-Fachdienste der Krankenkassen.</p></div>
</div>
<h3>Probier die Abläufe aus</h3>
<p>Wähle in der 3D-Karte einen Ablauf, etwa „E-Rezept“ oder „ePA-Zugriff mit PoPP“. Die Datenpakete laufen Schritt für Schritt über die beteiligten Komponenten. Ein Klick auf ein Element zeigt eine Kurzbeschreibung und führt zum passenden Modul.</p>
${GUT(`<p>Bevor du irgendetwas prüfst, zeichne die Systemgrenze: Welche Komponenten gehören zum Prüfgegenstand, welche sind Umgebung? Diese Landkarte ist die Vorlage dafür. Im Gutachten muss klar sein, ob z. B. das Aktensystem, die App oder der Betrieb im Rechenzentrum begutachtet wird.</p>`)}
`,
  narration: `Stell dir die Telematikinfrastruktur als Landkarte mit fünf Zonen vor.
Links stehen die Versicherten mit ihrer Gesundheitskarte, ihrer GesundheitsID und den Apps der Krankenkasse. Daneben die Leistungserbringer: Praxen, Apotheken und Krankenhäuser mit ihren Primärsystemen, Kartenterminals und Ausweisen.
In der Mitte liegt der Zugang zur TI. Heute ist das meist ein Konnektor in der Praxis oder ein TI-Gateway im Rechenzentrum. Kostenträger nutzen zum Beispiel den Basis-Consumer. Mit der TI 2.0 kommt ein Zero-Trust-Zugang dazu, der vor jedem Fachdienst sitzt.
Dahinter die zentrale Plattform: Zertifikate und Vertrauenslisten, der Verzeichnisdienst, die Föderation der Identitäten und der neue Dienst für den Nachweis des Patientenkontakts.
Ganz rechts die Fachdienste: ePA-Aktensysteme, der E-Rezept-Fachdienst, KIM, der TI-Messenger und die Versichertenstammdaten-Dienste der Krankenkassen.
Wähle in der 3D-Karte einen Ablauf und beobachte, welchen Weg die Daten nehmen.`,
  quiz: [
    { q: 'Wo ist die Telematikinfrastruktur gesetzlich geregelt?', a: ['Im BSI-Gesetz', 'Im Elften Kapitel des SGB V', 'In der DSGVO'], c: 1, e: 'Die §§ 306 ff. SGB V regeln TI, gematik, Zulassung und Anwendungen.' },
    { q: 'Welche Komponente bindet eine Praxis klassisch an die TI an?', a: ['Der Konnektor', 'Der Verzeichnisdienst', 'Die ePA-App'], c: 0, e: 'Der Konnektor baut das VPN auf und spricht die Karten an. Alternativ gibt es das TI-Gateway.' },
    { q: 'Was gehört zu den Fachdiensten?', a: ['Kartenterminal', 'E-Rezept-Fachdienst', 'HBA'], c: 1, e: 'Kartenterminal und HBA gehören zur Leistungserbringer-Umgebung.' }
  ],
  sources: ['sgbv', 'kpt-zul']
});
