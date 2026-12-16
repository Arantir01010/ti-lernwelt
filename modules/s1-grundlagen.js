TI.stage({ n: 1, title: 'Grundlagen', sub: 'Wer entscheidet, wo die Anforderungen stehen und wie Vertrauen technisch entsteht.' });

TI.module({
  id: 'akteure', stage: 1, order: 1, title: 'Akteure und Rechtsrahmen', minutes: 12, icon: '🏛️',
  short: 'gematik, BMG, BSI, BfDI, Krankenkassen, Hersteller, Anbieter und die wichtigsten Paragrafen.',
  html: `
<p class="memo">Wer eine Krankenkasse begleitet, muss wissen, wer was entscheidet: Der Gesetzgeber legt Pflichten und Fristen fest, die gematik macht daraus Spezifikationen und Zulassungen, das BSI und die Datenschutzaufsicht setzen Sicherheits- und Datenschutzleitplanken.</p>
<h3>Die wichtigsten Rollen</h3>
<div class="tw"><table>
<tr><th>Rolle</th><th>Aufgabe in der TI</th></tr>
<tr><td><b>Gesetzgeber, BMG</b></td><td>Pflichten und Fristen im SGB V, Rechtsverordnungen. Das BMG ist Mehrheitsgesellschafter der gematik ${U('(51 Prozent der Anteile seit 2019)', 'Stand TSVG 2019; Änderungen durch spätere Gesetze bitte prüfen')}.</td></tr>
<tr><td><b>gematik</b></td><td>Spezifiziert die TI, legt Anforderungen in Steckbriefen fest, lässt Komponenten, Dienste und Anbieter zu, bestätigt Gutachten, veröffentlicht die Roadmap ${S('kpt-zul', 'rm-q4-26')}.</td></tr>
<tr><td><b>BSI</b></td><td>Sicherheitsvorgaben im Einvernehmen mit der gematik, Zertifizierung (z. B. Common Criteria für Konnektor und Karten, TR-03161 für Gesundheitsanwendungen) ${S('bsi-tr03161')}.</td></tr>
<tr><td><b>BfDI und Landesdatenschutz</b></td><td>Datenschutzaufsicht. ${U('Für bundesunmittelbare Krankenkassen ist die BfDI zuständig.', 'Zuständigkeit je nach Kasse prüfen')}</td></tr>
<tr><td><b>Krankenkassen</b></td><td>Stellen ihren Versicherten die ePA, die ePA-App und die GesundheitsID bereit, betreiben VSDM-Dienste und kommunizieren über KIM.</td></tr>
<tr><td><b>Hersteller</b></td><td>Entwickeln Produkte (App, Aktensystem, Konnektor) und beantragen die <b>Produktzulassung</b>.</td></tr>
<tr><td><b>Anbieter, Betreiber</b></td><td>Betreiben Dienste in der TI und brauchen eine <b>Anbieterzulassung</b> oder Bestätigung.</td></tr>
<tr><td><b>Gutachter, Prüfstellen, Testlabor</b></td><td>Erstellen Sicherheits- und Produktgutachten, prüfen nach BSI-Vorgaben, testen Funktion und Interoperabilität.</td></tr>
</table></div>
<h3>Paragrafen, die man kennen sollte</h3>
<p>Die folgende Übersicht nennt die Normen, die in TI-Projekten am häufigsten fallen. ${U('Die Nummerierung entspricht dem Stand nach dem Digital-Gesetz (DigiG); vor einer Zitierung im Gutachten im aktuellen Gesetzestext prüfen.', 'Paragrafen werden durch Gesetzesänderungen verschoben')} ${S('sgbv')}</p>
<ul>
<li><b>§ 306 SGB V</b>: Begriff und Bestandteile der TI.</li>
<li><b>§ 311 SGB V</b>: Aufgaben der gematik.</li>
<li><b>§ 324 und § 325 SGB V</b>: Zulassung von Anbietern sowie von Komponenten und Diensten.</li>
<li><b>§§ 341 ff. SGB V</b>: elektronische Patientenakte, darunter die Pflicht der Krankenkassen, eine ePA und eine App anzubieten.</li>
<li><b>§ 360 SGB V</b>: elektronische Verordnungen (E-Rezept).</li>
<li><b>§ 291 SGB V</b>: elektronische Gesundheitskarte und digitale Identität (GesundheitsID).</li>
<li><b>§ 33a und § 139e SGB V</b>: DiGA und der Nachweis der Datensicherheit per BSI-Zertifikat ${S('pwc-tr')}.</li>
<li><b>§ 393 SGB V</b>: Cloud-Einsatz im Gesundheitswesen und C5-Testat ${S('pwc-tr')}.</li>
</ul>
${GUT(`<p>In jedem Gutachten sollte die Rechtsgrundlage des Verfahrens genannt sein, aber die <b>Prüfgrundlage</b> sind die Steckbriefe der gematik in der beantragten Version. Gesetze begründen, warum geprüft wird. Die AFOs legen fest, was geprüft wird.</p>`)}
`,
  narration: `In der Telematikinfrastruktur gibt es klare Rollen.
Der Gesetzgeber und das Bundesgesundheitsministerium legen im Sozialgesetzbuch Fünf fest, was kommen muss und bis wann. Die gematik übersetzt das in Spezifikationen, Steckbriefe und Zulassungsverfahren. Das BSI bringt die Sicherheitssicht ein und zertifiziert Produkte, zum Beispiel nach Common Criteria oder nach der Technischen Richtlinie TR-03161. Die Datenschutzaufsicht wacht über den Umgang mit Gesundheitsdaten.
Die Krankenkassen sind in der TI nicht nur Kostenträger. Sie stellen ihren Versicherten die elektronische Patientenakte, die App dazu und die GesundheitsID bereit. Hersteller entwickeln Produkte und beantragen eine Produktzulassung. Anbieter betreiben Dienste und brauchen eine Anbieterzulassung. Gutachter, Prüfstellen und das Testlabor liefern die Nachweise.
Merke dir: Gesetze begründen, warum etwas gemacht wird. Die Anforderungen in den Steckbriefen der gematik legen fest, was konkret geprüft wird.`,
  quiz: [
    { q: 'Wer beantragt eine Produktzulassung?', a: ['Die Krankenkasse', 'Der Hersteller des Produkts', 'Das BSI'], c: 1, e: 'Produktzulassungen beantragen Hersteller; Anbieterzulassungen die Betreiber.' },
    { q: 'Was ist die eigentliche Prüfgrundlage eines Sicherheitsgutachtens?', a: ['Das SGB V', 'Die Anforderungen im Steckbrief der beantragten Version', 'Die ISO 27001'], c: 1, e: 'Der Steckbrief listet die AFOs und ihre Nachweisart.' },
    { q: 'Welche Norm regelt den Datensicherheitsnachweis für DiGA?', a: ['§ 139e SGB V', '§ 360 SGB V', '§ 291 SGB V'], c: 0, e: '§ 139e Abs. 10 SGB V verlangt ein BSI-Zertifikat nach TR-03161.' }
  ],
  sources: ['sgbv', 'kpt-zul', 'bsi-tr03161', 'pwc-tr']
});

TI.module({
  id: 'specs', stage: 1, order: 2, title: 'Spezifikationen, Releases und Steckbriefe', minutes: 14, icon: '📚',
  short: 'gemSpec, gemProdT, gemAnbT, AFOs, Nachweisarten und wie man sich im gemspec-Portal zurechtfindet.',
  sim: 'afo-sort',
  html: `
<p class="memo">Alles, was in der TI geprüft wird, steht als nummerierte Anforderung (AFO) in einer Spezifikation. Der Steckbrief sagt, welche AFOs für einen Produkt- oder Anbietertyp gelten und wie jede nachzuweisen ist.</p>
<h3>Die Dokumentfamilien</h3>
<div class="tw"><table>
<tr><th>Kürzel</th><th>Was es ist</th><th>Beispiel</th></tr>
<tr><td><code>gemKPT_*</code></td><td>Konzept: Architektur und Ziele, meist nicht direkt prüfrelevant</td><td>gemKPT_Zul, gemKPT_PoPP</td></tr>
<tr><td><code>gemSpec_*</code></td><td>Spezifikation: technische Anforderungen eines Bausteins</td><td>gemSpec_Basis_Consumer, gemSpec_IDP_Sek</td></tr>
<tr><td><code>gemProdT_*</code></td><td>Produkttypsteckbrief, versioniert über die Produkttypversion (PTV)</td><td>gemProdT_ePA_FdV</td></tr>
<tr><td><code>gemAnbT_*</code></td><td>Anbietertypsteckbrief (ATV)</td><td>gemAnbT_Aktensystem_ePA</td></tr>
<tr><td><code>gemZul_*</code></td><td>Verfahrensbeschreibung einer Zulassung oder Bestätigung</td><td>gemZul_Prod_ePA_FdV, gemZul_Best_SiGu</td></tr>
<tr><td><code>gemRL_*</code></td><td>Richtlinie, z. B. zur Prüfung der Sicherheitseignung</td><td>gemRL_PruefSichEig_DS</td></tr>
</table></div>
<p>Spezifikationen und Steckbriefe liegen im Portal gemspec.gematik.de, gebündelt in Releases (etwa „ePA_27“). Verfahrensbeschreibungen und Anträge liegen im Downloadbereich des Fachportals ${S('gemspec', 'kpt-zul')}.</p>
<h3>Aufbau einer AFO</h3>
<p>Eine AFO hat eine eindeutige ID mit Versionssuffix, etwa <code>A_17397-01</code>. Wird der Text geändert, steigt das Suffix. Eine AFO enthält Schlüsselwörter wie MUSS, DARF NICHT, SOLL oder KANN. Im Steckbrief steht zu jeder AFO, aus welchem Quelldokument sie stammt und mit welchem <b>Prüfverfahren</b> sie nachgewiesen wird.</p>
<h3>Typische Nachweisarten im Steckbrief</h3>
<ul>
<li><b>Sicherheitsgutachten</b>: Prozesse und Betrieb, Sicherheit organisatorisch und technisch.</li>
<li><b>Produktgutachten</b>: Sicherheitseigenschaften des Produkts selbst.</li>
<li><b>Funktionstest / Zulassungstest</b>: durch das Testlabor der gematik.</li>
<li><b>Herstellererklärung / Anbietererklärung</b>: Selbsterklärung des Antragstellers.</li>
<li><b>CC-Evaluierung oder BSI-Zertifikat</b>: etwa beim Konnektor oder bei Karten.</li>
</ul>
<p>${U('Die genauen Bezeichnungen der Prüfverfahren unterscheiden sich zwischen Steckbriefen und Versionen.', 'Begriffe im jeweiligen Steckbrief nachlesen')} Im Basis-Consumer-Anbietersteckbrief etwa werden einige Netz-AFOs per Sicherheitsgutachten, andere per Anbietererklärung nachgewiesen ${S('spec-bc')}.</p>
${SIM('afo-sort')}
${GUT(`<p>Die erste Arbeit in jedem Gutachten: den Steckbrief in der <b>beantragten</b> Version holen und alle AFOs mit Nachweisart „Sicherheitsgutachten“ in eine Prüfmatrix übernehmen. Versionen nie mischen. Wenn der Antragsteller auf eine neuere Version wechselt, ändern sich oft nur einzelne AFO-Suffixe, aber jede Änderung muss nachgezogen werden.</p>`, 'Prüfmatrix zuerst')}
`,
  narration: `Alles, was in der TI geprüft wird, steht in Dokumenten der gematik. Es gibt Konzepte, die erklären, warum etwas so gebaut wird. Es gibt Spezifikationen mit den technischen Anforderungen. Und es gibt Steckbriefe.
Ein Produkttypsteckbrief listet alle Anforderungen an einen Produkttyp, zum Beispiel an die ePA-App. Ein Anbietertypsteckbrief listet die Anforderungen an den Betreiber eines Dienstes. Jede Anforderung hat eine Nummer mit Versionsendung, zum Beispiel A Unterstrich eins sieben drei neun sieben Strich null eins. Wird der Text geändert, steigt die Endung.
Das Wichtigste am Steckbrief ist die Spalte mit dem Prüfverfahren. Sie sagt, ob eine Anforderung per Sicherheitsgutachten, per Produktgutachten, im Funktionstest oder per Selbsterklärung nachgewiesen wird.
Für ein Gutachten heißt das: Steckbrief in der beantragten Version holen, alle Anforderungen mit dem Nachweis Sicherheitsgutachten herausziehen und daraus die Prüfmatrix bauen.`,
  quiz: [
    { q: 'Was sagt das Suffix „-01“ in A_17397-01?', a: ['Es ist die erste AFO im Dokument', 'Der Text der AFO wurde einmal geändert', 'Die AFO ist optional'], c: 1, e: 'Das Versionssuffix steigt mit jeder inhaltlichen Änderung.' },
    { q: 'In welchem Dokument steht, wie eine AFO nachzuweisen ist?', a: ['Im Konzept (gemKPT)', 'Im Steckbrief (gemProdT / gemAnbT)', 'In der Roadmap'], c: 1, e: 'Der Steckbrief nennt Quelldokument und Prüfverfahren je AFO.' },
    { q: 'Was beschreibt ein gemZul-Dokument?', a: ['Den Ablauf eines Zulassungs- oder Bestätigungsverfahrens', 'Die Kryptografie der TI', 'Eine App-Oberfläche'], c: 0, e: 'Zum Beispiel gemZul_Prod_ePA_FdV oder gemZul_Best_SiGu.' }
  ],
  sources: ['gemspec', 'kpt-zul', 'spec-bc']
});

TI.module({
  id: 'pki', stage: 1, order: 3, title: 'Vertrauen: PKI, Zertifikate und Kryptografie', minutes: 14, icon: '🔐',
  short: 'Zertifikatsketten, Vertrauenslisten, Sperrprüfung, Signatur, Verschlüsselung und die Umstellung auf ECC.',
  sim: 'cert-chain',
  html: `
<p class="memo">Jede Identität in der TI, ob Karte, Konnektor oder Fachdienst, wird über ein Zertifikat einer TI-Zertifizierungsstelle belegt. Wer einem Zertifikat traut, prüft die Kette bis zu einer vertrauenswürdigen Wurzel und fragt nach, ob es gesperrt ist.</p>
<h3>Bausteine</h3>
<div class="cards">
<div class="card"><h4>Zertifikat</h4><p>Bindet einen öffentlichen Schlüssel an eine Identität, etwa eine Praxis (SMC-B), eine Person (HBA) oder einen Dienst. Signiert von einer Zertifizierungsstelle (CA).</p></div>
<div class="card"><h4>Vertrauensliste (TSL)</h4><p>Die gematik veröffentlicht eine signierte Liste der vertrauenswürdigen CAs der TI. Komponenten laden sie regelmäßig.</p></div>
<div class="card"><h4>Sperrprüfung (OCSP)</h4><p>Ein OCSP-Responder antwortet, ob ein Zertifikat noch gültig ist. Die Roadmap führt dazu „TSP OCSP-R 2.0“ ${S('rm-q4-26-pdf')}.</p></div>
<div class="card"><h4>Signatur</h4><p>Belegt Herkunft und Unversehrtheit. Die qualifizierte elektronische Signatur (QES) mit dem HBA ersetzt die Unterschrift, z. B. beim E-Rezept.</p></div>
<div class="card"><h4>Verschlüsselung</h4><p>Hybrid: Daten symmetrisch (AES), Schlüssel asymmetrisch für die Empfänger. So arbeitet etwa KIM Ende zu Ende.</p></div>
<div class="card"><h4>Vertrauenswürdige Ausführungsumgebung</h4><p>Bei ePA und E-Rezept werden Daten serverseitig in einer abgeschotteten Umgebung verarbeitet, in die auch der Betreiber nicht hineinsehen soll.</p></div>
</div>
<h3>RSA geht, ECC kommt</h3>
<p>Die TI stellt seit einigen Jahren von RSA-Schlüsseln auf elliptische Kurven (ECC) um, weil das BSI RSA-2048 nur noch befristet als ausreichend einstuft. ${U('Viele RSA-Zertifikate von Karten und Konnektoren liefen deshalb 2025 und 2026 aus und mussten getauscht werden.', 'Genaue Fristen in den gematik-Informationen zur ECC-Migration prüfen')} KIM 1.5.5 erlaubt laut Roadmap nur noch ECC-Zertifikate ${S('rm-q4-26')}.</p>
${SIM('cert-chain')}
${GUT(`<p>Bei Krypto-AFOs prüft man drei Dinge: Werden nur die in der Spezifikation erlaubten Verfahren verwendet (die gematik verweist dazu auf eine eigene Krypto-Spezifikation)? Wo liegen die privaten Schlüssel (HSM, Karte, Software)? Und wer kann sie wann nutzen? Schlüsselzeremonien, HSM-Rollen und Vier-Augen-Prinzip sind typische Nachweise im Sicherheitsgutachten.</p>`)}
`,
  narration: `Vertrauen entsteht in der TI über Zertifikate. Ein Zertifikat verbindet einen öffentlichen Schlüssel mit einer Identität, zum Beispiel einer Praxis, einer Ärztin oder einem Fachdienst. Unterschrieben wird es von einer Zertifizierungsstelle.
Damit alle wissen, welchen Zertifizierungsstellen sie trauen dürfen, veröffentlicht die gematik eine signierte Vertrauensliste. Und ob ein einzelnes Zertifikat noch gültig ist, fragt man bei einem OCSP-Responder nach.
Signaturen belegen, wer etwas erstellt hat und dass es unverändert ist. Beim E-Rezept unterschreibt die Ärztin qualifiziert mit ihrem Heilberufsausweis. Verschlüsselung funktioniert hybrid: Die Daten werden symmetrisch verschlüsselt, der Schlüssel dafür asymmetrisch für jeden Empfänger.
Eine große Baustelle der letzten Jahre ist der Wechsel von RSA auf elliptische Kurven. Im Gutachten fragt man deshalb immer: Welche Verfahren werden genutzt, wo liegen die privaten Schlüssel, und wer darf sie verwenden?`,
  quiz: [
    { q: 'Wozu dient die TSL?', a: ['Sie listet die vertrauenswürdigen Zertifizierungsstellen der TI', 'Sie speichert ePA-Dokumente', 'Sie ist ein Kartenterminal'], c: 0, e: 'Komponenten laden die signierte TSL und vertrauen nur darin gelisteten CAs.' },
    { q: 'Womit signiert eine Ärztin ein E-Rezept qualifiziert?', a: ['Mit der SMC-B', 'Mit dem HBA', 'Mit der eGK'], c: 1, e: 'Die QES erfolgt mit dem persönlichen Heilberufsausweis.' },
    { q: 'Warum wird von RSA auf ECC migriert?', a: ['ECC ist schneller zu tippen', 'RSA-2048 gilt nur noch befristet als ausreichend', 'Weil Karten keinen RSA-Chip haben'], c: 1, e: 'Die Vorgaben des BSI zu Schlüssellängen treiben die Migration.' }
  ],
  sources: ['rm-q4-26', 'rm-q4-26-pdf']
});
