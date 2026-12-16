# TI-Lernwelt

Interaktive Lernwebseite zur Telematikinfrastruktur (TI) des deutschen Gesundheitswesens: alle wichtigen gematik-Produkte von eGK bis Zero Trust, eine 3D-Landkarte mit animierten Abläufen, die Roadmap 2026/2027 sowie Zulassung, Sicherheits- und Produktgutachten und BSI TR-03161. Mit aufbauendem Lernpfad (8 Stufen, 24 Module), Simulationen, Quiz, Glossar, Quellenverzeichnis und Sprechertexten.

Reine statische Seite ohne Build-Schritt. Funktioniert per Doppelklick auf `index.html` und auf GitHub Pages. three.js (r128) kommt vom CDN; ohne WebGL zeigt die Karte die Abläufe als Liste.

> Lernmaterial, keine offizielle Veröffentlichung der gematik, des BSI oder einer Krankenkasse. Stand der Recherche: Dezember 2026. Verbindlich sind die Originaldokumente.

## Aufbau

```
index.html              Gerüst, bindet alle Skripte ein
css/style.css           Design (Systemschrift, hell/dunkel)
js/core.js              Registry (TI.stage, TI.module, TI.sim …) und Schreibhilfen S, U, GUT, WARN, BOX, SIM, MAP3D
js/ti3d.js              3D-Landkarte: Bausteine (N), Verbindungen, Abläufe (SCEN)
js/sims.js              Simulationen (Reihenfolge-, Zuordnungsspiele, Zertifikatsprüfung, Roadmap)
js/tts.js               Sprecher: MP3 aus audio/, sonst Browserstimme
js/app.js               Routing, Ansichten, Fortschritt, Quiz, Suche
data/sources.js         Quellenverzeichnis
data/glossary.js        Glossar
data/roadmap.js         Roadmap-Einträge (OneRoadmap Q4 2026)
modules/s0…s7-*.js      Inhalte, eine Datei je Stufe
narration/              exportierte Sprechertexte (txt je Modul, ALLE.md)
audio/                  vorproduzierte Sprecher-Dateien + manifest.js
tools/                  Export der Sprechertexte, Audio-Erzeugung mit ElevenLabs
```

## Neues Modul hinzufügen

In einer Datei unter `modules/` (bestehende Stufe oder neue Datei, dann in `index.html` einbinden):

```js
TI.module({
  id: 'mein-modul', stage: 3, order: 6, title: 'Titel', minutes: 10, icon: '🧩',
  short: 'Ein Satz für Karten und Suche.',
  html: `
<p class="memo">Kernaussage.</p>
<p>Belegter Satz ${S('rm-q4-26')}. ${U('Ungeprüfte Aussage', 'Warum ungeprüft')}</p>
${GUT(`<p>Hinweis aus Gutachter-Sicht.</p>`, 'Optionaler Titel')}
${MAP3D('epa', ['praxis', 'aks'])}   <!-- 3D-Ausschnitt mit Ablauf -->
${SIM('zul-flow')}                   <!-- Simulation -->
`,
  narration: `Sprechertext, Absätze durch Zeilenumbruch.`,
  quiz: [{ q: 'Frage?', a: ['A', 'B', 'C'], c: 1, e: 'Erklärung' }],
  sources: ['rm-q4-26']
});
```

Neue Stufe: `TI.stage({ n: 8, title: '…', sub: '…' })`. Neue Quelle: Eintrag in `data/sources.js`. Neuer 3D-Baustein oder Ablauf: `N` bzw. `SCEN` in `js/ti3d.js`. Innerhalb von `GUT(…)`, `WARN(…)` und `BOX(…)` immer Backticks verwenden, damit `${S(…)}` funktioniert.

## Sprecher (ElevenLabs)

Ohne Aufnahmen liest die Sprachausgabe des Browsers vor. Für professionelle Stimmen:

1. Sprechertexte prüfen: `node tools/export-narration.mjs` (schreibt `narration/`).
2. Audio erzeugen (verbraucht ElevenLabs-Guthaben, rund 20.000 Zeichen für alle Module):
   ```
   ELEVENLABS_API_KEY=… ELEVENLABS_VOICE_ID=… VOICE_NAME="Name der Stimme" node tools/generate-audio.mjs
   ```
   Einzelne Module: Modul-IDs anhängen. `--force` überschreibt vorhandene Dateien.
3. Die Seite spielt `audio/<modul-id>.mp3` automatisch ab, sobald sie in `audio/manifest.js` steht.

Der API-Schlüssel gehört niemals in den Quellcode oder ins Repository (`.gitignore` schließt `.env` aus). Im Browser wird kein Schlüssel verwendet.

Eigener Anbieter im Browser: `TTS.use({ name, speak(text, {rate, onend, onstate}), stop() })`.

## Quellen

Siehe Seite „Quellen“ bzw. `data/sources.js`. Hauptquellen: gematik OneRoadmap Q4 2026 (Stand 03.12.2026), gemKPT_Zul V1.3.0, gemZul_Best_SiGu V1.14.1, gemZul_Prod_ePA_FdV V1.6.0, gemZUL_Best_Betreiber_Aktensystem_ePA V1.2.0, gemInfo_Gutachter_ePA-FdV, VSDM/ZETA/PoPP-Infoveranstaltung (09/2025), BSI TR-03161.
