TI.stage({ n: 5, title: 'Roadmap 2026 und 2027', sub: 'Was die gematik plant, in welcher Phase es steckt und was das für Kassen und Gutachten bedeutet.' });

TI.module({
  id: 'roadmap-lesen', stage: 5, order: 1, title: 'Die gematik-Roadmap lesen', minutes: 15, icon: '🛣️',
  short: 'OneRoadmap, Phasen von Discovery bis Hypercare, die wichtigsten Termine 2026 bis 2028.',
  sim: 'roadmap',
  html: `
<p class="memo">Die gematik veröffentlicht jedes Quartal eine „OneRoadmap“. Die aktuelle Ausgabe Q4 2026 hat den Stand 03.12.2026 ${S('rm-q4-26')}.</p>
<h3>Phasen eines Vorhabens</h3>
<p>Jedes Vorhaben durchläuft Phasen, die im Detail-PDF als „Akt. Phase“ stehen ${S('rm-q4-26-pdf')}:</p>
<ol class="steps">
<li><b>Open / Backlog:</b> gesetzt, aber noch nicht begonnen.</li>
<li><b>Discovery:</b> Problem und Lösungsraum werden erkundet.</li>
<li><b>Konzeption:</b> Fachkonzept entsteht.</li>
<li><b>Spezifikation:</b> gemSpec und Steckbriefe werden geschrieben. Ab hier lohnt es sich für Hersteller und Gutachter, mitzulesen.</li>
<li><b>Entwicklung:</b> Industrie entwickelt.</li>
<li><b>Zulassung:</b> Verfahren laufen. Hier werden Gutachten eingereicht.</li>
<li><b>Inbetriebnahme:</b> Start im Produktivbetrieb.</li>
<li><b>Hypercare:</b> intensive Betreuung nach dem Start.</li>
</ol>
${SIM('roadmap')}
<h3>Was bedeutet das für die Beratung einer Krankenkasse?</h3>
<ul>
<li><b>Ende 2026 / Anfang 2027:</b> ePA 3.1.3 (Medikationsplan, Push, Volltextsuche, Forschungsdaten) betrifft die ePA-App; VSDM 2.0 und PoPP betreffen die Fachdienste der Kasse; KIM 1.5.5 die KIM-Anbindung.</li>
<li><b>2027:</b> GesundheitsID mit EUDI-Wallet, ZETA 2.0 für mobile Zugriffe, ePA 27 mit Laborbefunden, PoPP 2.0 für Telemedizin, TI-M Pro 1.1.</li>
<li><b>2028 ff.:</b> kartenlose Identitäten, weitere E-Rezept-Arten, ePA 28 und 29, EU-Fristen.</li>
</ul>
${WARN(`<p>Die Halbjahresangaben sind Planungen, keine Fristen. Gesetzliche Termine stehen im SGB V oder in Verordnungen, nicht in der Roadmap. In vergangenen Jahren haben sich Termine wiederholt verschoben. Für Gutachtenplanung gilt: Den Zeitpunkt, ab dem ein Steckbrief zulassungsrelevant ist, auf gemspec und im Fachportal prüfen.</p>`, 'Roadmap ist keine Frist')}
${GUT(`<p>Jede neue Produkttypversion kann neue AFOs bringen, die ein bestehendes Gutachten nicht abdeckt. Lege für jede betreute Kasse eine Liste an: Produkt, aktuelle PTV/ATV, Gültigkeit des Gutachtens (drei Jahre), nächste geplante Version laut Roadmap. So erkennst du früh, wann ein Nachtrag oder neues Gutachten fällig wird.</p>`, 'Gutachten-Kalender')}
`,
  narration: `Die gematik veröffentlicht jedes Quartal eine Roadmap, die OneRoadmap. Die aktuelle Ausgabe ist von Anfang Dezember 2026.
Jedes Vorhaben steckt in einer Phase. Von Open über Discovery, Konzeption und Spezifikation geht es zur Entwicklung, dann in die Zulassung, die Inbetriebnahme und schließlich in die Hypercare-Phase, in der der neue Dienst besonders eng betreut wird.
Für Krankenkassen sind Ende 2026 und Anfang 2027 vor allem die neuen Funktionen der ePA-App wichtig, also Medikationsplan, Push-Nachrichten, Volltextsuche und Forschungsdaten, außerdem VSDM 2.0 und PoPP für die eigenen Fachdienste. 2027 folgen die EUDI-Wallet für die GesundheitsID, ZETA für mobile Geräte, Laborbefunde in der ePA und PoPP für die Telemedizin.
Denk daran: Die Roadmap zeigt Planungen, keine gesetzlichen Fristen. Und jede neue Produkttypversion kann neue Anforderungen bringen, die ein Gutachten nachziehen muss.`,
  quiz: [
    { q: 'In welcher Phase werden Gutachten typischerweise eingereicht?', a: ['Discovery', 'Zulassung', 'Hypercare'], c: 1, e: 'Vorbereitung beginnt aber schon ab der Spezifikation.' },
    { q: 'Was bedeutet „Hypercare“?', a: ['Intensive Betreuung nach dem Start', 'Ein Notfallprozess', 'Die Phase vor der Spezifikation'], c: 0, e: 'Direkt nach der Inbetriebnahme.' },
    { q: 'Welches Vorhaben ist laut Roadmap für 2027 H2 geplant?', a: ['ePA 27 – Laborprozess', 'KIM 1.5.5', 'VSDM 2.0'], c: 0, e: 'KIM 1.5.5 und VSDM 2.0 sind 2026 H2.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf', 'rm-q3-26']
});
