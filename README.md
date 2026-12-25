# TI-Lernwelt

Interaktive Lernwebseite zur Telematikinfrastruktur (TI) des deutschen Gesundheitswesens: alle wichtigen gematik-Produkte von eGK bis Zero Trust, eine 3D-Landkarte mit animierten Abläufen, die Roadmap 2026/2027 sowie Zulassung, Sicherheits- und Produktgutachten und BSI TR-03161. Mit aufbauendem Lernpfad (8 Stufen, 30 Module), Simulationen, Quiz, Glossar, Quellenverzeichnis und Sprechertexten.

Reine statische Seite ohne Build-Schritt und ohne externe Anfragen (kein CDN, keine Tracker, keine Webfonts von Dritten). Funktioniert per Doppelklick auf `index.html` und auf GitHub Pages. three.js (r128) liegt unter `js/vendor/` und wird erst geladen, wenn eine 3D-Karte erscheint; ohne WebGL zeigt die Karte eine 2D-Skizze und die Abläufe als Liste. Fortschritt und Quizergebnisse bleiben im Browser (localStorage).

> Lernmaterial, keine offizielle Veröffentlichung der gematik, des BSI oder einer Krankenkasse. Stand der Recherche: Dezember 2026. Verbindlich sind die Originaldokumente.

## Aufbau

```
index.html              Gerüst, bindet alle Skripte in fester Reihenfolge ein (icons → core → data → modules → ti3d, sims, tts, app)
css/style.css           Design: Grundgerüst, hell/dunkel, Breakpoints, Druckansicht
css/theme.css           Schriften (Georgia für Titel, Arial für Text) und Farben (Orange #FD5107, Dunkel #111113)
js/icons.js             ICON(name, cls): Linien-Icons als Inline-SVG (24×24, currentColor)
js/core.js              Registry (TI.stage, TI.module, TI.source, TI.term, TI.sim …) und Schreibhilfen
                        S, U, GUT, WARN, BOX, DEEP, ZUL, ML, SIM, MAP3D
js/ti3d.js              3D-Landkarte: Zonen, Bausteine (N), Verbindungen (EDGES), Abläufe (SCEN), 2D-Skizze
js/vendor/three.min.js  three.js r128 (MIT, siehe js/vendor/three.LICENSE), wird bei Bedarf nachgeladen
js/sims.js              Simulationen (Reihenfolge-, Zuordnungsspiele, Zertifikatsprüfung, Roadmap)
js/tts.js               Sprecher: MP3 aus audio/, sonst Browserstimme
js/app.js               Routing, Ansichten, Suche, Inhaltsverzeichnis, Fortschritt, Quiz
js/ebenen.js            Ebenen der Landkarte (Baustein, Teil, AFO), AFO-Karte und AFO-Verzeichnis
js/flows.js             Ablauf-Simulator (Schritte in der App und zwischen Anwendungen, Fehlerfälle)
js/afosim.js            AFO-Prüfstände: einzelne Anforderungen mit Stellschrauben ausprobieren
js/afolab.js            AFO-Labor: Erklärung und Simulation zu jeder einzelnen AFO (Daten in data/wissen/)
js/quellen.js           Quellenstand und Produkt-Steckbriefe (aus data/stand.js, data/produkte.js)
data/hoerreihen.js      Hörreihen: kurze Sprechertexte zu einem Baustein (Basis-Consumer)
js/hoeren.js            Knöpfe „Anhören“ für AFOs, Steckbriefe, Teile und Hörreihen
data/zusammenfassungen.js  Zusammenfassung je Steckbrief und je Modul mit Einstiegs-AFOs
data/ebenen.js          Innenansichten der Bausteine; data/afos*.js AFO-Katalog; data/flows.js Abläufe;
                        data/afosim.js Prüfstände; data/register.js, stand.js, produkte.js Quellen-Update
data/wissen-index.js    AFO-Labor: Dokument, Abschnitt, Verbindlichkeit, Thema und Simulationsart je AFO (sofort geladen)
data/wissen/*.js        AFO-Labor: Erklärungen und Simulationen in Stücken bis 250 KB (erst bei Bedarf geladen)
tools/wissen-bauen.mjs  baut data/wissen* aus JSON-Zeilen; tools/wissen-schema.mjs prüft jeden Datensatz
tools/quellen-update.mjs  wöchentliche Prüfung neuer gematik-Versionen (.github/workflows/quellen-update.yml,
                        Anleitung in ANLEITUNG-UPDATES.md)
data/sources.js         Quellenverzeichnis (Gruppe, Titel, Herausgeber, URL, Version/Stand, Primär-/Sekundärquelle)
data/glossary.js        Glossar
data/roadmap.js         Roadmap-Einträge (OneRoadmap Q4 2026)
modules/s0…s7-*.js      Inhalte, eine Datei je Stufe:
                        s0-orientierung, s1-spielregeln, s2-sicherheit, s3-identitaet-zugang,
                        s4-fachanwendungen, s5-ti20, s6-zulassung-gutachten, s7-praxis
narration/              exportierte Sprechertexte (txt je Modul, ALLE.md)
audio/                  vorproduzierte Sprecher-Dateien + manifest.js
tools/                  check.mjs (Konsistenzprüfung), Export der Sprechertexte, Audio-Erzeugung mit ElevenLabs
```

Adressen: `#afo` (AFO-Verzeichnis), `#afo:<Nummer>` (eine AFO), `#afo:p=<Steckbrief>&g=t` (AFOs eines Produkts, nach Thema), `#start`, `#pfad`, `#m/<modul-id>`, `#karte`, `#roadmap`, `#glossar`, `#quellen` (`#quellen:<id>` hebt eine Quelle hervor), `#sprecher`. Suche mit `/` oder `Strg/Cmd + K`.

## Neues Modul hinzufügen

In einer Datei unter `modules/` (bestehende Stufe oder neue Datei, dann in `index.html` vor `js/ti3d.js` einbinden):

```js
TI.module({
  id: 'mein-modul', stage: 3, order: 6, title: 'Titel', minutes: 10, icon: 'shield',
  short: 'Ein Satz für Karten und Suche.',
  goals: ['Du kannst erklären, wofür … gebraucht wird.', 'Du erkennst …'],   // Lernziele
  pre: ['pki', 'karten'],                                                     // Vorwissen: Modul-IDs
  key: ['Merksatz eins.', 'Merksatz zwei.', 'Merksatz drei.'],                // „Das Wichtigste“
  html: `
<p class="memo">Kernaussage in einem Satz.</p>
<h2>Abschnitt</h2>
<p>Belegter Satz ${S('rm-q4-26')}. ${U('Ungeprüfte Aussage', 'Warum ungeprüft')}</p>
<h3>Unterabschnitt</h3>
<ol class="steps"><li><b>Schritt</b> Erklärung</li></ol>
${GUT(`<p>Worauf man als Prüfer achtet.</p>`, 'Optionaler Titel')}
${DEEP('Für Neugierige', `<p>Vertiefung, standardmäßig zugeklappt.</p>`)}
${ZUL([['ePA-App', 'Produktzulassung', 'Hersteller', 'Produktgutachten oder BSI-Zertifikat, Tests']])}
<p>Siehe auch ${ML('pki', 'Vertrauen in der TI')}.</p>
${MAP3D('epa', ['praxis', 'aks'])}
${SIM('zul-flow')}
`,
  narration: `Sprechertext, Absätze durch Zeilenumbruch.`,
  quiz: [{ q: 'Frage?', a: ['A', 'B', 'C'], c: 1, e: 'Erklärung' }],
  sources: ['rm-q4-26']
});
```

- **Gliederung:** `<h2>` für Abschnitte, `<h3>` für Unterabschnitte. Daraus entsteht automatisch das Inhaltsverzeichnis rechts.
- **Icons:** Namen aus `js/icons.js` (z. B. `compass`, `map`, `building`, `doc`, `key`, `seal`, `card`, `person`, `plug`, `list`, `mail`, `pill`, `folder`, `chat`, `grid`, `shield`, `pin`, `refresh`, `cloud`, `check`, `magnifier`, `phone`, `road`, `rocket`, `wrench`, `flag`, `lock`, `server`, `book`). Emojis werden nicht angezeigt; unbekannte Namen ergeben ein neutrales Dokument-Icon.
- **Bausteine im Text:** `.memo` (Kernaussage), `.steps` (nummerierte Abfolge), `.cards` mit `.card` (Kacheln), `<div class="tw"><table>…</table></div>` (Tabelle; auf dem Handy werden Zeilen gestapelt).
- **Querverweise:** `ML(id, text)` verlinkt ein anderes Modul. `tools/check.mjs` meldet Links auf Module, die es nicht gibt.
- **Kennzeichnung:** `S(id, …)` setzt Quellenverweise, `U(text, grund)` markiert ungeprüfte Aussagen (gestrichelt, Grund per Klick). Die Anzahl ungeprüfter Aussagen steht im Modulkopf.
- Innerhalb von `GUT(…)`, `WARN(…)`, `BOX(…)`, `DEEP(…)` immer Backticks verwenden, damit `${S(…)}` funktioniert. In `ZUL([…])`-Zeilen Texte mit `+` verketten, etwa `'Bestätigung ' + S('zul-sigu')`.
- **Lernpfad:** `pre` darf nur Module nennen, die im Pfad vorher kommen. Ein Modul, das nur vorgreift, verweist mit `ML(…)` nach vorn, statt es als Vorwissen zu verlangen.

Neue Stufe: `TI.stage({ n: 8, title: '…', sub: '…' })`. Neue Quelle: Eintrag in `data/sources.js`. Neuer 3D-Baustein oder Ablauf: `N` bzw. `SCEN` in `js/ti3d.js`. Neue Simulation: `TI.sim('id', host => { … })` in `js/sims.js`.

## AFO-Labor

Jede AFO bekommt auf ihrer Einzelseite (`#afo:<Nummer>`) einen Merksatz, eine Erklärung, eine kleine Simulation und Prüfpunkte. Die Texte sind eigene Worte. Der Originaltext der gematik steht nicht im Repository, die Seite verlinkt ihn auf gemspec.gematik.de.

Eine AFO ist eine Zeile JSON in einer Datei `*.jsonl`:

```json
{"id":"A_12345-01","kurz":"Merksatz, höchstens 90 Zeichen","was":"Was die AFO verlangt.","warum":"Wozu das gut ist.","wo":"An welcher Stelle sie greift.","beleg":["Woran man die Erfüllung erkennt"],"thema":"zugriff","sim":{"typ":"wert","g":"Antwortzeit","e":"ms","min":0,"max":3000,"start":600,"schritt":50,"regel":"<=","grenze":1000,"ok":"Text, wenn eingehalten","nok":"Text, wenn verletzt"}}
```

| Simulation (`sim.typ`) | wofür | Felder |
| --- | --- | --- |
| `ablauf` | Nachrichten zwischen Beteiligten, als 3D-Szene | `akteure` [[Name, Art]], `schritte` [[von, nach, Text]], `pruef` (Akteur, bei dem die AFO greift), `faelle` [{t, ok, r, bei?, halt?, dann?, s?}] |
| `wert` | eine Grenze | `g`, `e`, `min`, `max`, `start`, `schritt`, `regel` (<=, <, >=, >, =, zwischen), `grenze`, `ok`, `nok` |
| `wahl` | zulässig oder nicht | `frage`, `opt` [[Text, richtig, Begründung]] |
| `fall` | Entscheidung in der Praxis | `lage`, `opt` wie bei `wahl` |
| `zustand` | Zustände und Ereignisse | `start`, `kanten` [[von, Ereignis, nach, Erklärung]], `gut`, `schlecht` |
| `zugriff` | wer darf was | `wer`, `was`, `ja` ["Zeile-Spalte"], `text` |
| `reihe` | feste Reihenfolge | `frage`, `schritte` (richtig sortiert), `r` |

Die genauen Grenzen und die Liste der Themen stehen in `tools/wissen-schema.mjs`. Eine Zeile ergänzen oder ersetzen:

```sh
node tools/wissen-bauen.mjs <Ordner mit jsonl>             # ergänzt den vorhandenen Stand
node tools/wissen-bauen.mjs <Ordner mit jsonl> <rec.json>  # baut alles neu, rec.json ist die Liste aller AFOs
node tools/check.mjs
```

Steht die AFO noch nicht im Index, gehören in ihre Zeile zusätzlich `dok`, `abschnitt`, `version` und `verb` (MUSS, DARF NICHT, SOLL, SOLL NICHT oder KANN). Die Dateien unter `data/wissen*` werden erzeugt, bitte nicht von Hand ändern.

Im Index steht je Abschnitt eine Zeichenkette `NUMMER:SSTAV …`: SS das Datenstück (36er-System, `--` ohne Erklärung), T das Thema, A die Art der Simulation, V die Verbindlichkeit. `js/core.js` liest ihn aus und lädt mit `TI.wissenLaden(id)` das passende Stück als Skript nach, deshalb läuft die Seite auch per Doppelklick.

## Prüfen

`node tools/check.mjs` prüft ohne Browser: Gibt es jede zitierte Quelle und steht sie in `sources` des Moduls, steht jedes Vorwissen-Modul im Lernpfad davor, führt jeder Modul-Link (`ML`) zu einem vorhandenen Modul, gibt es jede Simulation und jeden 3D-Ablauf, sind alle Quizlösungen gültig, verweisen Glossar, Roadmap und Landkarte auf vorhandene Module, und enthält keine Datei einen API-Schlüssel. Dazu kommt das AFO-Labor: Ist jeder Datensatz gültig, sind alle Datenstücke da, und passt der Index dazu? Eigene Sperrbegriffe kannst du in `tools/.sperrliste` ablegen, ein regulärer Ausdruck je Zeile. Die Datei bleibt auf deinem Rechner (`.gitignore`). Bei Fehlern endet das Skript mit Code 1.

## Sprecher (ElevenLabs)

Ohne Aufnahmen liest die Sprachausgabe des Browsers vor. Für professionelle Stimmen:

1. Sprechertexte prüfen: `node tools/export-narration.mjs` (schreibt `narration/`).
2. Audio erzeugen (verbraucht ElevenLabs-Guthaben, rund 42.000 Zeichen für alle Module):
   ```
   ELEVENLABS_API_KEY=… ELEVENLABS_VOICE_ID=… VOICE_NAME="Name der Stimme" node tools/generate-audio.mjs
   ```
   Einzelne Module: Modul-IDs anhängen. `--force` überschreibt vorhandene Dateien.
3. Die Seite spielt `audio/<modul-id>.mp3` automatisch ab, sobald sie in `audio/manifest.js` steht.

Die Bausteine der Landkarte haben eigene, kurze Texte (`TI.sprechtexte` in `data/zusammenfassungen.js`). Ihre Aufnahmen liegen als `audio/komp-<baustein>.mp3` bei. Wer einen dieser Texte ändert, muss die passende Aufnahme neu erzeugen.

Der API-Schlüssel gehört niemals in den Quellcode oder ins Repository (`.gitignore` schließt `.env` aus). Im Browser wird kein Schlüssel verwendet.

Für Stücke ohne Aufnahme liegt eine Computerstimme bei (`audio/stimme/`, Liste in `audio/ersatz.js`). Sie entsteht kostenlos und ohne Internetdienst mit `tools/computerstimme.py` (Piper, Stimme „Thorsten“, Datensatz CC0). Eine Aufnahme in `audio/manifest.js` hat immer Vorrang. `node tools/check.mjs` warnt, wenn sich ein Text seit der Erzeugung geändert hat. Die einzelnen AFOs liest die Sprachausgabe des Browsers vor.

Eigener Anbieter im Browser: `TTS.use({ name, speak(text, {rate, onend, onstate}), stop() })`.

## Quellen

Siehe Seite „Quellen“ bzw. `data/sources.js`. Hauptquellen: gematik OneRoadmap Q4 2026 (Stand 03.12.2026, Roadmap-Seite, Übersichts- und Detail-PDF), gemKPT_Zul V1.3.0, gemZul_Anbieter V2.22.0, gemZul_Best_SiGu V1.14.1, gemRL_PruefSichEig_DS V3.0.1, gemZul_Prod_ePA_FdV V1.6.0, gemZUL_Best_Betreiber_Aktensystem_ePA V1.2.0, gemInfo_Gutachter_ePA-FdV (2020), VSDM/ZETA/PoPP-Infoveranstaltung (09/2025), SGB V in der jeweils gültigen Fassung, BSI TR-03161, TR-02102 und C5.

Aussagen, die sich nicht an einer Primärquelle belegen ließen, sind im Text gestrichelt markiert und nennen den Grund.
