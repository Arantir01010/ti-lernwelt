TI.stage({ n: 4, title: 'TI 2.0', sub: 'Weg vom geschlossenen Netz: Zero Trust, Nachweis des Patientenkontakts, Cloud und neue Identitäten.' });

TI.module({
  id: 'zerotrust', stage: 4, order: 1, title: 'Zero Trust und ZETA', minutes: 14, icon: '🛡️',
  short: 'Warum das VPN-Modell abgelöst wird und wie ZETA Zugriffe pro Anfrage prüft.',
  map: ['zeta', 'praxis', 'vers', 'aks', 'erp', 'vsdm'], scen: 'zeta',
  html: `
<p class="memo">„Niemandem vertrauen, jeden Zugriff prüfen.“ In der TI 2.0 entscheidet nicht mehr die Frage, ob jemand im Netz ist, sondern ob diese Identität mit diesem Gerät gerade diese Anfrage stellen darf.</p>
<h3>Vom Burggraben zur Einzelprüfung</h3>
<p>Die heutige TI ist ein geschlossenes Netz: Wer per Konnektor drin ist, erreicht die Dienste. Das macht jeden Zugangspunkt sehr wertvoll und die Hardware teuer. Zero Trust verschiebt die Kontrolle vor jeden einzelnen Fachdienst ${S('vsdm-zeta-popp')}.</p>
${MAP3D('zeta', ['praxis', 'zeta', 'aks', 'vsdm', 'erp'])}
<h3>Bausteine von ZETA</h3>
<div class="cards">
<div class="card"><h4>ZETA-Guard</h4><p>Sitzt vor jedem Fachdienst und setzt Richtlinien durch. Entscheidet pro Anfrage über Identität, Gerät und Kontext.</p></div>
<div class="card"><h4>ZETA-Client / SDK</h4><p>Bibliothek im Primärsystem oder in der App. Übernimmt Registrierung, Authentisierung, Attestierung und den gesicherten Kanal. Kotlin Multiplatform, als Quellcode geliefert ${S('vsdm-zeta-popp')}.</p></div>
<div class="card"><h4>Geräte-Attestierung</h4><p>Das Gerät belegt seinen Zustand, z. B. über ein TPM. Nur registrierte, intakte Geräte bekommen Zugriff.</p></div>
<div class="card"><h4>Richtlinie (Policy)</h4><p>Die gematik stellt eine maschinenlesbare Richtlinie bereit, die Fachdienste durchsetzen.</p></div>
</div>
<h3>Stufen laut Roadmap</h3>
<ul>
<li><b>ZETA 1.0 – Stufe 1</b> (stationäre Clients): Q4 2026 in Hypercare ${S('rm-q4-26-pdf')}.</li>
<li><b>ZETA 2.0 – Stufe 2</b> (mobile Clients, einheitlicher Zugang für Versicherte): in Entwicklung, geplant 2027 H1 ${S('rm-q4-26')}.</li>
<li>ZETA Stufe 3 und Unterstützung der Migration zur TI 2.0: 2027/2028 ${S('rm-q4-26-pdf')}.</li>
</ul>
<p>${U('Die gematik hat EY mit Teilen der Zero-Trust-Umsetzung beauftragt.', 'Pressebericht')} ${S('heise-zt')}</p>
${GUT(`<p>Zero Trust verschiebt Prüfpunkte: Statt Netzgrenzen prüft man <b>Policy-Management</b> (wer ändert Richtlinien, wie werden sie verteilt), <b>Attestierung</b> (was genau wird belegt, wie robust ist das gegen manipulierte Geräte), <b>Token-Lebensdauer</b> und die <b>Protokollierung</b> jeder Entscheidung. Für Betreiber eines Fachdienstes kommt der ZETA-Guard als neuer, sicherheitskritischer Baustein ins Anbietergutachten.</p>`)}
`,
  narration: `Zero Trust heißt: Niemandem wird automatisch vertraut, jeder Zugriff wird geprüft.
In der heutigen TI gilt: Wer über einen Konnektor im Netz ist, kommt an die Dienste. Das ist wie eine Burg mit Graben. In der TI 2.0 sitzt vor jedem Fachdienst ein Wächter, der ZETA-Guard. Er prüft bei jeder Anfrage, wer fragt, mit welchem Gerät und ob die Richtlinie das erlaubt.
Auf der Seite der Praxis oder der App steckt ein ZETA-Client, eine Bibliothek, die das Gerät registriert, seinen Zustand belegt und die Anmeldung übernimmt. Die Richtlinien stellt die gematik maschinenlesbar bereit.
ZETA kommt in Stufen. Stufe eins für stationäre Systeme läuft seit Ende 2026. Stufe zwei für mobile Geräte und Versicherte ist für 2027 geplant.
Für Gutachten heißt das: Man prüft weniger Netzgrenzen und mehr Richtlinien, Geräteprüfung und Protokolle.`,
  quiz: [
    { q: 'Wo sitzt der ZETA-Guard?', a: ['In der Praxis', 'Vor jedem Fachdienst', 'Auf der eGK'], c: 1, e: 'Er setzt die Richtlinie pro Anfrage durch.' },
    { q: 'Was belegt die Attestierung?', a: ['Den Zustand und die Registrierung des Geräts', 'Die Versicherung des Patienten', 'Die Signatur des Rezepts'], c: 0, e: 'Nur intakte, registrierte Geräte bekommen Zugriff.' },
    { q: 'Was bringt ZETA 2.0?', a: ['Mobile Clients und einheitlichen Zugang für Versicherte', 'Neue Karten', 'Das Ende der ePA'], c: 0, e: 'Laut Roadmap 2027 H1.' }
  ],
  sources: ['vsdm-zeta-popp', 'rm-q4-26', 'rm-q4-26-pdf', 'heise-zt']
});

TI.module({
  id: 'popp', stage: 4, order: 2, title: 'PoPP – Proof of Patient Presence', minutes: 12, icon: '📍',
  short: 'Wie ein signiertes Token den Patientenkontakt belegt und VSDM++ sowie CardLink ablöst.',
  map: ['popp', 'praxis', 'egk', 'zeta', 'aks', 'vsdm'], scen: 'epa', sim: 'popp-flow',
  html: `
<p class="memo">PoPP beantwortet eine einzige Frage: Waren diese versicherte Person und diese Einrichtung zu diesem Zeitpunkt zusammen? Die Antwort ist ein kryptografisch signiertes Token.</p>
<h3>Ablauf</h3>
<ol class="steps">
<li>Die Einrichtung (LEI) authentisiert sich mit SMC-B oder SM-B, die versicherte Person mit eGK oder GesundheitsID gegenüber dem zentralen PoPP-Dienst ${S('vsdm-zeta-popp', 'kpt-popp')}.</li>
<li>Erst nach beidseitiger Authentisierung stellt der Dienst das Token aus.</li>
<li>Das Primärsystem legt das Token über ZETA dem Fachdienst vor, z. B. ePA, E-Rezept oder VSDM 2.0.</li>
<li>Der Fachdienst prüft Signatur, Zeit und Einrichtung und gibt Zugriff.</li>
</ol>
${SIM('popp-flow')}
<h3>Was PoPP nicht ist</h3>
<ul>
<li>Keine Signatur und kein Leistungsnachweis.</li>
<li>Nicht übertragbar: an genau eine Einrichtung gebunden.</li>
<li>Nur für Einrichtungen, nicht für Versicherte selbst ${S('vsdm-zeta-popp')}.</li>
</ul>
<h3>Stufen</h3>
<ul>
<li><b>PoPP 1.0 – eGK lokal:</b> Standard-Lesegeräte und NFC-Smartphones lesen die eGK; Q4 2026 in Hypercare ${S('rm-q4-26')}.</li>
<li><b>PoPP 2.0 – gID und eGK in der Fernversorgung:</b> Telemedizin, löst CardLink ab, GesundheitsID als Alternative zur eGK, geplant 2027 H2 ${S('rm-q4-26')}.</li>
</ul>
<p>${U('Den PoPP-Dienst entwickelt bzw. betreibt im Auftrag der gematik RISE.', 'Pressebericht heise')} ${S('heise-popp')}</p>
${GUT(`<p>PoPP ist ein klassisches Ziel für Missbrauch: Wer Tokens fälschen oder fremde Karten nutzen kann, kommt an Akten. Prüfpunkte: Schlüssel für die Token-Signatur (HSM), Gültigkeitsdauer, Bindung an die LEI, Schutz gegen Replay, Protokollierung, Umgang mit verlorenen oder gestohlenen Karten, Ratenbegrenzung.</p>`)}
`,
  narration: `PoPP steht für Proof of Patient Presence, also den Nachweis, dass Patient und Praxis tatsächlich Kontakt hatten.
Bisher diente dafür der Prüfungsnachweis aus dem Versichertenstammdatenabgleich. Künftig übernimmt das ein zentraler Dienst. Die Praxis meldet sich mit ihrer Institutionskarte an, der Patient mit seiner Gesundheitskarte oder seiner GesundheitsID. Erst wenn beide authentisiert sind, stellt der Dienst ein signiertes Token aus.
Dieses Token legt das Praxissystem über den Zero-Trust-Zugang dem Fachdienst vor, etwa der ePA oder dem E-Rezept. Das Token ist an genau diese Einrichtung gebunden und kann nicht weitergegeben werden. Es ist weder Unterschrift noch Leistungsnachweis.
PoPP eins kam Ende 2026 für das lokale Einlesen der Karte, auch per Smartphone. PoPP zwei ist für die Telemedizin gedacht und soll das Übergangsverfahren CardLink ablösen.`,
  quiz: [
    { q: 'Was belegt ein PoPP-Token?', a: ['Dass eine Leistung erbracht wurde', 'Dass Versicherte und Einrichtung zu einem Zeitpunkt Kontakt hatten', 'Dass ein Rezept signiert wurde'], c: 1, e: 'Es ist kein Leistungsnachweis und keine Signatur.' },
    { q: 'Was soll PoPP 2.0 ablösen?', a: ['CardLink', 'KIM', 'Die SMC-B'], c: 0, e: 'Fernversorgung mit gID oder eGK.' },
    { q: 'Kann eine Praxis ein PoPP-Token an eine andere Praxis weitergeben?', a: ['Ja, für 90 Tage', 'Nein, es ist an eine Einrichtung gebunden', 'Nur mit QES'], c: 1, e: 'Das Token ist nicht übertragbar.' }
  ],
  sources: ['vsdm-zeta-popp', 'kpt-popp', 'rm-q4-26', 'heise-popp']
});

TI.module({
  id: 'ti20-weitere', stage: 4, order: 3, title: 'Cloud, neue Identitäten und EUDI-Wallet', minutes: 8, icon: '☁️',
  short: 'TI-G 3.0, eID-LE und eID-LEI, Vertretungsregister, Fernsignatur und die Wallet.',
  html: `
<p class="memo">TI 2.0 ist mehr als Zero Trust: Zugänge werden cloudfähig, Identitäten kartenlos, und europäische Identitäten werden eingebunden.</p>
<div class="tw"><table>
<tr><th>Vorhaben</th><th>Ziel</th><th>Stand ${S('rm-q4-26', 'rm-q4-26-pdf')}</th></tr>
<tr><td>TI-G 3.0</td><td>Skalierbare TI-Anbindung für cloudbasierte Clients</td><td>Inbetriebnahme, 2027 H1</td></tr>
<tr><td>eID-LE 1.0</td><td>Kartenlose Identität für Leistungserbringende</td><td>Spezifikation, 2028 H1</td></tr>
<tr><td>eID-LEI 1.0</td><td>Identität für Institutionen</td><td>Discovery</td></tr>
<tr><td>VertrReg 1.0</td><td>Anwendungsübergreifende Vertretungsfunktion</td><td>Konzeption</td></tr>
<tr><td>FeSi 1.0</td><td>Fernsignaturdienst</td><td>Spezifikation</td></tr>
<tr><td>gID 3.0.x</td><td>EUDI-Wallet als Identmittel, Versicherungsnachweis, native Anbindung</td><td>Entwicklung bis Open</td></tr>
<tr><td>CloSer 1.0</td><td>${U('Cloud-Services der TI', 'Bedeutung des Kürzels nicht geprüft')}</td><td>Entwicklung</td></tr>
</table></div>
${GUT(`<p>Für Kassen besonders relevant: Mit der EUDI-Wallet und eIDAS 2.0 kann sich der Identifizierungsprozess der GesundheitsID ändern. Wer heute IdP-Prozesse begutachtet, sollte Änderungen der Ident-Verfahren als „wesentliche Änderung“ im Blick behalten, die ein neues Gutachten auslösen kann.</p>`)}
`,
  narration: `Die TI 2.0 umfasst mehr als Zero Trust. Mit dem TI-Gateway 3.0 werden cloudbasierte Praxissysteme einfacher angebunden. Leistungserbringer und Einrichtungen sollen kartenlose digitale Identitäten bekommen. Ein Vertretungsregister soll regeln, wer für wen handeln darf, und ein Fernsignaturdienst ermöglicht Signaturen ohne Karte vor Ort.
Für Versicherte wird die europäische EUDI-Wallet zum möglichen Identmittel für die GesundheitsID. Für Krankenkassen kann das bedeuten, dass sich Identifizierungsprozesse ändern und neu begutachtet werden müssen.`,
  quiz: [
    { q: 'Was ist eID-LE?', a: ['Kartenlose Identität für Leistungserbringende', 'Eine neue eGK', 'Ein Laborstandard'], c: 0, e: 'Geplant 2028 H1.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf']
});
