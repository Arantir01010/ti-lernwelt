# Quellen aktuell halten

Die Lernwelt zitiert viele Dokumente der gematik, dazu Gesetze und Seiten von BSI und Fachportal. Ein Skript prüft jede Woche, ob es davon neuere Fassungen gibt. Es liest außerdem aus jedem Steckbrief die Liste der AFOs. Ein Steckbrief ist das Dokument der gematik, das für einen Produkttyp oder Anbietertyp festlegt, welche Anforderungen (AFOs) gelten und wie sie nachgewiesen werden (Prüfverfahren). So siehst du in der Lernwelt für jedes Produkt, welche AFOs dazugehören und wie weit sie schon erklärt sind.

Das kostet nichts. Der Ablauf läuft mit GitHub Actions, das ist für öffentliche Repositories kostenlos. Das Skript braucht keine Pakete und keine Schlüssel.

## Was automatisch passiert

Jeden Montag um 5:00 Uhr UTC (6:00 Uhr im Winter, 7:00 Uhr im Sommer) startet auf GitHub der Workflow „Quellen-Update“. Ein Workflow ist ein Ablauf, den GitHub selbst ausführt. Er steht in `.github/workflows/quellen-update.yml` und macht Folgendes:

1. Er liest für jedes Dokument im Register die aktuelle Seite auf gemspec.gematik.de, mit Version, Datum und Produkttypversion. Das Register ist die Liste der verfolgten Dokumente in `data/register.js`.
2. Er vergleicht diese Fassung mit der Fassung, die die Lernwelt zitiert.
3. Er liest aus jedem Steckbrief die Tabellen der AFOs: Nummer, Titel, Quelldokument und Prüfverfahren.
4. Er vergleicht diese Listen mit dem AFO-Verzeichnis der Lernwelt und erkennt neue AFOs, geänderte Titel, andere Endungen (zum Beispiel `-01`) und AFOs, die nicht mehr vorkommen.
5. Er prüft die weiteren Quellen auf Änderungen, etwa Gesetze und Seiten von BSI, Bundesgesundheitsministerium und Fachportal. Dazu vergleicht er Kennungen, die der Server mitschickt, oder eine Prüfsumme des Textes.
6. Er schreibt das Ergebnis nach `data/stand.js` und `data/produkte.js`, prüft die Seite mit `node tools/check.mjs` und speichert die Änderung mit der Nachricht „Quellenstand aktualisiert“ im Branch `main`.
7. Gibt es Neuigkeiten, legt er das Issue „Neue gematik-Versionen“ an. Ein Issue ist ein Eintrag in der Aufgabenliste des Repositories. Ist das Issue schon offen, schreibt er einen Kommentar dazu.

Fällt eine einzelne Seite aus, läuft der Rest weiter. Das Dokument bekommt den Hinweis „Prüfung fehlgeschlagen“, und die alten Daten bleiben stehen. Schlagen mehr als die Hälfte der Abrufe fehl, etwa weil gemspec nicht erreichbar ist, schreibt das Skript nichts und meldet einen Fehler.

## Von Hand starten

1. Öffne das Repository auf GitHub.
2. Wähle oben „Actions“ und links „Quellen-Update“.
3. Drücke rechts „Run workflow“. Im Feld „nur“ kannst du einzelne Dokumente angeben, zum Beispiel `gemProdT_Basis-Consumer,gemSpec_ZETA`. Lässt du es leer, prüft der Workflow alles.
4. Nach einigen Minuten ist der Lauf fertig.

## Wo du das Ergebnis siehst

* **In der Lernwelt.** Die Seite „Quellen“ zeigt oben das Datum der letzten Prüfung und bei jeder geprüften Quelle ein Etikett, zum Beispiel „aktuell, geprüft am …“ oder „neuere Version … verfügbar“. Im AFO-Verzeichnis wählst du unter „Produkt“ einen Steckbrief und siehst alle seine AFOs, geordnet nach Prüfverfahren, Thema oder Abschnitt. AFOs ohne Erklärung tragen den Hinweis „noch nicht erklärt“.
* **Im Issue „Neue gematik-Versionen“.** Dort steht kurz, was neu ist und was zu tun ist.
* **Im Lauf selbst.** Unter „Actions“ den Lauf öffnen. Unten liegt der Anhang `quellen-update-<Nummer>` mit `bericht.md` (der vollständige Bericht), `ergebnis.json` und den gelesenen Seiten im Ordner `roh/`. GitHub hebt den Anhang 7 Tage auf.

## Was ein Mensch oder Claude danach prüfen muss

Das Skript erkennt Änderungen. Was sie inhaltlich bedeuten, erkennt es nicht. Nach einer Meldung ist deshalb Folgendes zu tun:

1. **Neue Fassung eines Dokuments.** Lies das Original. Auf gemspec gibt es dazu oft eine Änderungsfassung mit „Aend“ im Namen. Prüfe die Module, die diese Quelle verwenden. Passe in `data/sources*.js` Version, Datum und Adresse der Quelle an und führe danach `node tools/quellen-update.mjs --register` aus.
2. **Neue AFO im Steckbrief.** Sie erscheint im AFO-Verzeichnis mit dem Hinweis „noch nicht erklärt“. So erklärst du sie:
   1. Lies sie im Original.
   2. Schreib eine Zeile JSON mit Erklärung und Simulation in eine Datei `neu.jsonl` in einem eigenen Ordner außerhalb des Repositories. Aufbau und Beispiel stehen in `README.md`, Abschnitt „AFO-Labor“. Bei einer neuen AFO gehören auch `dok`, `version`, `abschnitt` und `verb` dazu. Übernimm keinen Originaltext.
   3. Führe `node tools/wissen-bauen.mjs <Ordner>` aus. Das ergänzt `data/wissen/` und `data/wissen-index.js`.
3. **Anderer Titel oder andere Endung.** Lies die AFO im Original. Hat sich der Inhalt geändert, schreib für die neue Nummer eine neue Zeile wie bei Punkt 2. Steht die AFO auch in `data/afos.js` (Landkarte und Simulator), passe dort Titel und Endung an.
4. **AFO nicht mehr gefunden.** Prüfe, ob sie noch in der Landkarte (`data/ebenen.js`) oder im Ablauf-Simulator (`data/flows.js`) steht.
5. **Gesetz oder Seite geändert.** Lies die Seite. Ist die Änderung eingearbeitet oder betrifft sie die Lernwelt nicht, trage in `data/register.js` beim Eintrag unter `weitere` das Datum ein, zum Beispiel `"bestaetigt": "2027-01-11"`. Dann verschwindet der Hinweis auf der Quellenseite.
6. **Simulationen, Landkarte und Modultexte.** Diese passt das Skript nie an. Prüfe sie, wenn sich ein Ablauf, eine Schnittstelle oder ein Verfahren geändert hat.

Führe danach `node tools/check.mjs` aus. Es muss ohne Fehler enden.

## Ein Dokument hinzufügen

**Weg 1, für die meisten Fälle.** Lege die Quelle wie gewohnt in `data/sources*.js` an, mit der Adresse auf gemspec.gematik.de. Der nächste Lauf prüft sie automatisch mit. Damit sie dauerhaft im Register steht, führe `node tools/quellen-update.mjs --register` aus. Vorhandene Einträge bleiben dabei erhalten.

**Weg 2, von Hand.** Ergänze in `data/register.js` unter `docs` einen Eintrag. So sieht der Eintrag für den PoPP-Service aus (gekürzt):

```js
"gemProdT_PoPP_Service": {"typ":"gemProdT","url_latest":"https://gemspec.gematik.de/docs/gemProdT/gemProdT_PoPP_Service/latest/","version_genutzt":"PTV 1.1.0-0, Dokumentversion 1.1.0, 04.05.2026","quellen":["eb-prodt-popp-service-1-1-0-0"],"steckbrief":true,"produkt":"PoPP-Service","knoten":"popp"}
```

* `steckbrief: true` bedeutet: Das Skript liest die AFO-Liste dieses Dokuments.
* `produkt` ist der Name, der im AFO-Verzeichnis unter „Produkt“ erscheint.
* `knoten` ist der Baustein der Landkarte (Schlüssel aus `data/ebenen.js`). Die Produktansicht verlinkt dorthin.
* Eine Quelle, die kein Dokument auf gemspec ist, gehört unter `weitere`, mit `id`, `url` und `art`.

Neue Steckbriefe findet das Skript zum Teil selbst. Es liest die Übersichtsseiten der Steckbriefe auf gemspec und meldet Dokumente, die noch nicht im Register stehen.

## Lokal ausführen

Du brauchst Node.js ab Version 20, sonst nichts.

```sh
node tools/quellen-update.mjs                             # alles prüfen und nach data/ schreiben (braucht Zugang zu gemspec.gematik.de)
node tools/quellen-update.mjs --nur gemSpec_ZETA          # nur ein Dokument
node tools/quellen-update.mjs --offline tools/fixtures    # Test mit gespeicherten Testseiten, schreibt nach tools/out/offline/
node tools/quellen-update.mjs --register                  # Register aus den Quellen ergänzen
node tools/quellen-update.mjs --hilfe                     # alle Optionen
```

## Gut zu wissen

* **Erste Befüllung.** Der Stand vom 16.12.2026 stammt aus der Recherche. Die AFO-Listen sind dort Auszüge und in der Lernwelt als „Auszug“ markiert. Der erste automatische Lauf ersetzt sie durch die vollständigen Listen.
* **Seitenaufbau geändert.** Liest das Skript aus einem Steckbrief deutlich weniger AFOs als beim letzten Mal, behält es die alte Liste und schreibt einen Hinweis in den Bericht. Dann hat gemspec vermutlich den Seitenaufbau geändert. Der Leser steht in `tools/quellen-update.mjs` im Abschnitt „Parser“. Die Testseiten in `tools/fixtures/` helfen beim Anpassen.
* **GitHub Pages.** Commits, die ein Workflow mit dem eingebauten Schlüssel `GITHUB_TOKEN` macht, starten keine anderen Workflows, die auf `push` reagieren. Prüfe nach dem ersten Lauf unter „Actions“, ob die Seite neu veröffentlicht wurde. Falls nicht, braucht der Workflow am Ende einen Schritt, der die Veröffentlichung von Hand anstößt.
