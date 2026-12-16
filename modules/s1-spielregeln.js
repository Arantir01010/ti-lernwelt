TI.stage({ n: 1, title: 'Spielregeln', sub: 'Wer in der TI entscheidet, wo die Anforderungen stehen und welche Grundbegriffe der Zulassung alle späteren Module brauchen.' });

TI.module({
  id: 'akteure', stage: 1, order: 1, title: 'Akteure und Rechtsrahmen', minutes: 14, icon: 'building',
  short: 'Gesetzgeber, gematik, BSI, Datenschutzaufsicht, Krankenkassen, Hersteller, Anbieter und die wichtigsten Paragrafen.',
  goals: [
    'Du kannst die Rollen von Gesetzgeber, gematik, BSI und Datenschutzaufsicht unterscheiden.',
    'Du weißt, welche Pflichten das SGB V den Krankenkassen in der TI auferlegt.',
    'Du kennst die Paragrafen, die in TI-Projekten am häufigsten fallen, und den Unterschied zwischen „Benehmen“ und „Einvernehmen“.'
  ],
  pre: ['ueberblick'],
  key: [
    'Das Gesetz sagt, was kommen muss und bis wann. Die gematik legt fest, wie es technisch aussieht, und lässt zu.',
    'Sicherheitsvorgaben trifft die gematik im Benehmen mit dem BSI: Das BSI wird angehört, hat aber kein Vetorecht.',
    'Krankenkassen sind in der TI auch Anbieter: ePA mit App, GesundheitsID, eGK, Stammdatendienste und Ombudsstelle.',
    'Gesetze begründen, warum geprüft wird. Die Anforderungen im Steckbrief legen fest, was geprüft wird.'
  ],
  html: `
<p class="memo">Wer eine Krankenkasse begleitet, muss wissen, wer was entscheidet: Der Gesetzgeber legt Pflichten und Fristen fest, die gematik macht daraus Spezifikationen und Zulassungen, das BSI und die Datenschutzaufsicht setzen Leitplanken für Sicherheit und Datenschutz.</p>
<h2>Die Rollen</h2>
<div class="tw"><table>
<tr><th>Rolle</th><th>Aufgabe in der TI</th></tr>
<tr><td><b>Gesetzgeber, BMG</b></td><td>Pflichten und Fristen im SGB V, Rechtsverordnungen. Der Bund, vertreten durch das BMG, hält 51 Prozent der gematik. Je 24,5 Prozent halten der GKV-Spitzenverband und gemeinsam die Spitzenorganisationen der Leistungserbringer ${S('sgbv-310')}.</td></tr>
<tr><td><b>gematik</b></td><td>Gesellschaft für Telematik nach § 310 SGB V. Spezifiziert die TI, legt Anforderungen in Steckbriefen fest, lässt Komponenten, Dienste und Anbieter zu, bestätigt Gutachten und veröffentlicht die Roadmap ${S('sgbv-311', 'kpt-zul', 'rm-q4-26')}.</td></tr>
<tr><td><b>BSI</b></td><td>Wird bei den Sicherheitsfestlegungen der gematik beteiligt ${S('sgbv-311')}, gibt Schutzprofile nach Common Criteria heraus, etwa für Konnektor, Kartenterminals und Kartenbetriebssystem, und zertifiziert Produkte dagegen ${S('bsi-pp-ehealth')}. Legt die Datensicherheitsanforderungen für DiGA fest ${S('sgbv-139e')} und prüft und bestätigt das externe Sicherheitsgutachten zu den E-Rezept-Komponenten für Versicherte, die die gematik bereitstellt ${S('sgbv-360')}.</td></tr>
<tr><td><b>Datenschutzaufsicht</b></td><td>Für bundesunmittelbare Krankenkassen die oder der Bundesbeauftragte für den Datenschutz und die Informationsfreiheit (BfDI), für landesunmittelbare Kassen die Landesbehörden ${S('sgbx-81')}.</td></tr>
<tr><td><b>Krankenkassen</b></td><td>Stellen ePA, ePA-App und auf Verlangen die GesundheitsID bereit, geben die eGK aus und richten Ombudsstellen ein ${S('sgbv-342', 'sgbv-342a', 'sgbv-291')}. Dazu kommen die Fachdienste für die Versichertenstammdaten, selbst oder über Dienstleister betrieben, und die Kommunikation über KIM.</td></tr>
<tr><td><b>Hersteller</b></td><td>Entwickeln Produkte (App, Aktensystem, Konnektor) und beantragen die <b>Produktzulassung</b>. Das Gesetz spricht vom Anbieter einer Komponente oder eines Dienstes, die Verfahren der gematik vom Hersteller ${S('sgbv-325', 'kpt-zul')}.</td></tr>
<tr><td><b>Anbieter, Betreiber</b></td><td>Betreiben Dienste in der TI und brauchen eine <b>Anbieterzulassung</b> oder eine Bestätigung ${S('sgbv-324', 'kpt-zul')}.</td></tr>
<tr><td><b>Gutachter, Prüfstellen, Testlabor</b></td><td>Erstellen Sicherheits- und Produktgutachten, prüfen nach Vorgaben des BSI, testen Funktion und Interoperabilität. Was das im Einzelnen heißt, erklärt das Modul ${ML('grundbegriffe', 'Grundbegriffe der Zulassung')}.</td></tr>
</table></div>
<h2>Benehmen oder Einvernehmen?</h2>
<p>Zwei Wörter, die in TI-Paragrafen ständig vorkommen und Wesentliches entscheiden:</p>
<div class="cards">
<div class="card"><h4>Im Benehmen</h4><p>Die andere Stelle wird angehört, ihre Stellungnahme muss gewürdigt werden. Entscheiden darf am Ende aber die zuständige Stelle allein. So trifft die gematik ihre Sicherheitsfestlegungen im Benehmen mit dem BSI ${S('sgbv-311', 'sgbv-325')}.</p></div>
<div class="card"><h4>Im Einvernehmen</h4><p>Ohne Zustimmung der anderen Stelle geht es nicht. Beispiel: Das BSI legt die Datensicherheitsanforderungen für DiGA im Einvernehmen mit dem BfArM fest ${S('sgbv-139e')}.</p></div>
</div>
<h2>Paragrafen, die man kennen sollte</h2>
<ul>
<li><b>§ 306 SGB V</b>: Begriff und Bestandteile der TI ${S('sgbv-306')}.</li>
<li><b>§§ 310, 311 SGB V</b>: die gematik und ihre Aufgaben ${S('sgbv-310', 'sgbv-311')}.</li>
<li><b>§ 324 SGB V</b>: Zulassung von Anbietern von Betriebsleistungen. <b>§ 325 SGB V</b>: Zulassung von Komponenten und Diensten ${S('sgbv-324', 'sgbv-325')}.</li>
<li><b>§§ 341 ff. SGB V</b>: elektronische Patientenakte, darunter die Pflichten der Krankenkassen (§ 342), die Ombudsstellen (§ 342a) und der Widerspruch (§ 344) ${S('sgbv-342', 'sgbv-342a', 'sgbv-344')}.</li>
<li><b>§ 360 SGB V</b>: elektronische Verordnungen, also das E-Rezept ${S('sgbv-360')}.</li>
<li><b>§ 291 SGB V</b>: elektronische Gesundheitskarte und digitale Identität ${S('sgbv-291')}.</li>
<li><b>§ 33a und § 139e SGB V</b>: DiGA und ihr Datensicherheitsnachweis ${S('sgbv-139e')}.</li>
<li><b>§ 393 SGB V</b>: Cloud-Einsatz im Gesundheitswesen ${S('sgbv-393')}.</li>
</ul>
<p>Paragrafen werden bei Gesetzesänderungen verschoben oder neu gefasst. Zitiere deshalb im Gutachten immer die Fassung, die zum Prüfzeitpunkt gilt.</p>
${DEEP('Was sich gerade ändert', `<p>Der Entwurf eines Gesetzes für Daten und digitale Innovation im Gesundheitswesen (GeDIG, Bundestagsdrucksache 21/8279 vom 30.09.2026) soll unter anderem die Befugnisse der gematik erweitern ${S('gedig')}. Das Gesetzgebungsverfahren ist noch nicht abgeschlossen. Prüfe vor jeder Zitierung, ob und in welcher Fassung es in Kraft getreten ist.</p>`)}
${GUT(`<p>In jedem Gutachten wird die Rechtsgrundlage des Verfahrens genannt. Die eigentliche <b>Prüfgrundlage</b> sind aber die Steckbriefe der gematik in der beantragten Version. Gesetze begründen, warum geprüft wird. Die Anforderungen legen fest, was geprüft wird.</p>`)}
`,
  narration: `In der Telematikinfrastruktur gibt es klare Rollen.
Der Gesetzgeber und das Bundesgesundheitsministerium legen im Sozialgesetzbuch Fünf fest, was kommen muss und bis wann. Der Bund hält die Mehrheit an der gematik. Die gematik übersetzt die gesetzlichen Vorgaben in Spezifikationen, Steckbriefe und Zulassungsverfahren.
Das BSI bringt die Sicherheitssicht ein. Die gematik trifft ihre Sicherheitsfestlegungen im Benehmen mit dem BSI. Benehmen heißt: Das BSI wird angehört, aber die gematik entscheidet. Einvernehmen dagegen heißt: Ohne Zustimmung geht es nicht. Außerdem zertifiziert das BSI Produkte wie den Konnektor nach Schutzprofilen und legt die Sicherheitsanforderungen für digitale Gesundheitsanwendungen fest.
Die Datenschutzaufsicht für bundesunmittelbare Krankenkassen ist die oder der Bundesbeauftragte für den Datenschutz und die Informationsfreiheit, für landesunmittelbare Kassen die jeweilige Landesbehörde.
Die Krankenkassen sind in der TI mehr als Kostenträger. Sie stellen die elektronische Patientenakte, die App und auf Verlangen die GesundheitsID bereit, geben die Gesundheitskarte aus und richten Ombudsstellen ein. Hersteller beantragen Produktzulassungen, Anbieter brauchen eine Anbieterzulassung.
Merke dir: Gesetze begründen, warum etwas geprüft wird. Die Anforderungen in den Steckbriefen legen fest, was geprüft wird.`,
  quiz: [
    { q: 'Wer ist Antragsteller einer Produktzulassung?', a: ['Das BSI', 'Der Hersteller des Produkts', 'Die Datenschutzaufsicht'], c: 1, e: 'Anbieterzulassungen beantragen die Anbieter. Hersteller einer ePA-App ist teils die Krankenkasse selbst, häufig ein IT-Dienstleister.' },
    { q: 'Die gematik trifft Sicherheitsfestlegungen „im Benehmen“ mit dem BSI. Was heißt das?', a: ['Das BSI muss zustimmen', 'Das BSI wird angehört, entscheiden darf die gematik', 'Das BSI entscheidet allein'], c: 1, e: 'Einvernehmen hieße Zustimmungspflicht.' },
    { q: 'Wer ist Datenschutzaufsicht einer bundesunmittelbaren Krankenkasse?', a: ['Die Landesdatenschutzbehörde', 'Die oder der BfDI', 'Die gematik'], c: 1, e: 'So regelt es § 81 SGB X.' },
    { q: 'Was ist die eigentliche Prüfgrundlage eines Sicherheitsgutachtens?', a: ['Das SGB V', 'Die Anforderungen im Steckbrief der beantragten Version', 'Die ISO 27001'], c: 1, e: 'Der Steckbrief listet die Anforderungen und ihre Nachweisart.' },
    { q: 'Eine Versicherte will der ePA widersprechen und fragt, an wen sie sich wenden kann. Was richtet jede Krankenkasse dafür ein?', a: ['Eine Ombudsstelle', 'Ein eigenes Testlabor', 'Eine Zertifizierungsstelle'], c: 0, e: 'Nach § 342a SGB V richten die Kassen Ombudsstellen ein. Sie beraten zur ePA und nehmen Widersprüche entgegen.' }
  ],
  sources: ['sgbv-306', 'sgbv-310', 'sgbv-311', 'sgbv-324', 'sgbv-325', 'sgbv-342', 'sgbv-342a', 'sgbv-344', 'sgbv-360', 'sgbv-291', 'sgbv-139e', 'sgbv-393', 'sgbx-81', 'kpt-zul', 'rm-q4-26', 'gedig', 'bsi-pp-ehealth']
});

TI.module({
  id: 'specs', stage: 1, order: 2, title: 'Spezifikationen, Releases und Steckbriefe', minutes: 14, icon: 'book',
  short: 'Dokumentfamilien der gematik, Anforderungen (AFOs), Steckbriefe mit PTV und ATV und wie man daraus eine Prüfmatrix baut.',
  sim: 'afo-sort',
  goals: [
    'Du ordnest gematik-Dokumente ihren Familien zu und weißt, wo du sie findest.',
    'Du liest eine Anforderung (AFO) mit ID, Verbindlichkeit und Quelle.',
    'Du erkennst im Steckbrief, wie eine Anforderung nachzuweisen ist, und baust daraus eine Prüfmatrix.'
  ],
  pre: ['akteure'],
  key: [
    'Konzepte erklären, Spezifikationen fordern, Steckbriefe sammeln die Anforderungen je Produkt- oder Anbietertyp, Verfahrensbeschreibungen regeln den Ablauf.',
    'Die Nachweisart einer Anforderung ergibt sich aus dem Kapitel des Steckbriefs, in dem sie steht.',
    'Welche Produkttyp- und Anbietertypversionen zulassungsfähig sind, steht in gemPTV_ATV_Festlegungen.'
  ],
  html: `
<p class="memo">Alles, was in der TI geprüft wird, steht als nummerierte Anforderung (AFO) in einer Spezifikation. Der Steckbrief sammelt die Anforderungen für einen Produkt- oder Anbietertyp und ordnet jede einer Nachweisart zu.</p>
<h2>Die Dokumentfamilien</h2>
<div class="tw"><table>
<tr><th>Kürzel</th><th>Was es ist</th><th>Beispiel</th></tr>
<tr><td><code>gemKPT_*</code></td><td>Konzept: Architektur und Ziele</td><td>gemKPT_Zul, gemKPT_PoPP</td></tr>
<tr><td><code>gemSpec_*</code></td><td>Spezifikation: technische Anforderungen eines Bausteins</td><td>gemSpec_Basis_Consumer, gemSpec_ZETA</td></tr>
<tr><td><code>gemProdT_*</code></td><td>Produkttypsteckbrief, versioniert über die Produkttypversion (PTV)</td><td>gemProdT_ePA_FdV</td></tr>
<tr><td><code>gemAnbT_*</code></td><td>Anbietertypsteckbrief, versioniert über die Anbietertypversion (ATV)</td><td>gemAnbT_Aktensystem_ePA</td></tr>
<tr><td><code>gemRL_*</code></td><td>Richtlinie, z. B. zur Prüfung der Sicherheitseignung</td><td>gemRL_PruefSichEig_DS</td></tr>
<tr><td><code>gemILF_*</code>, <code>gemF_*</code></td><td>Implementierungsleitfaden, Feature-Beschreibung</td><td>gemILF_PS_ePA</td></tr>
<tr><td><code>gemZul_*</code></td><td>Verfahrensbeschreibung einer Zulassung oder Bestätigung</td><td>gemZul_Prod_ePA_FdV, gemZul_Best_SiGu</td></tr>
</table></div>
<p>Spezifikationen, Steckbriefe und Richtlinien liegen im Portal gemspec, gebündelt in Releases. Ein Beispiel ist das Release „ePA_27“, das seit 08.12.2026 veröffentlicht ist. Verfahrensbeschreibungen und Anträge stehen im Downloadbereich des Fachportals ${S('gemspec', 'kpt-zul')}.</p>
<h2>Aufbau einer Anforderung</h2>
<p>Eine Anforderung hat eine eindeutige ID, etwa <code>A_17397-01</code>, einen Titel und einen Text. Die Verbindlichkeit steht in Großbuchstaben: <b>MUSS</b>, <b>DARF NICHT</b>, <b>SOLL</b>, <b>SOLL NICHT</b> oder <b>KANN</b>. Die Schlüsselwörter sind an RFC 2119 angelehnt, den Standard der IETF für Anforderungswörter. MUSS und DARF NICHT sind verpflichtend. SOLL und SOLL NICHT sind starke Empfehlungen: Abweichen ist nur mit gutem Grund erlaubt, dessen Folgen man abgewogen hat. KANN ist freigestellt. ${U('Die Endung „-01“ zählt Überarbeitungen des Anforderungstexts.', 'Gängige Lesart, aber in keiner geprüften gematik-Quelle als Regel definiert. Es gibt auch IDs ohne Endung und mit anderen Präfixen, etwa GS-A_.')}</p>
<h2>Der Steckbrief</h2>
<p>Ein Steckbrief listet die Anforderungen als Tabelle mit den Spalten <b>ID</b>, <b>Bezeichnung</b> und <b>Quelle</b> (das Dokument, aus dem die Anforderung stammt). Eine eigene Spalte für die Nachweisart gibt es nicht. Die Nachweisart ergibt sich aus dem Kapitel, in dem die Anforderung steht ${S('steckbriefe')}.</p>
<div class="tw"><table>
<tr><th>Kapitel im Produkttypsteckbrief ePA-FdV (Beispiel PTV 4.0.0-0)</th><th>Nachweis</th></tr>
<tr><td>3.1.1 Produkttest / Produktübergreifender Test</td><td>Tests, u. a. im Testlabor der gematik</td></tr>
<tr><td>3.1.2 Herstellererklärung funktionale Eignung</td><td>Selbsterklärung des Herstellers</td></tr>
<tr><td>3.2.1 CC-Evaluierung oder Produktgutachten</td><td>Prüfung des Produkts selbst</td></tr>
<tr><td>3.2.2 Herstellererklärung sicherheitstechnische Eignung</td><td>Selbsterklärung zur Sicherheit</td></tr>
<tr><td>3.2.3 Sicherheitsgutachten</td><td>Gutachten über die Prozesse, etwa die sichere Entwicklung</td></tr>
</table></div>
<p>Anbietertypsteckbriefe sind ähnlich gegliedert, nach betrieblicher und sicherheitstechnischer Eignung, mit eigenen Kapiteln je Nachweisart. Ein Beispiel: Im Anbietertypsteckbrief Basis-Consumer (ATV 1.6.1-0) stehen 22 Anforderungen im Kapitel Sicherheitsgutachten, sechs davon zum Netzwerk. Drei weitere Netzwerk-Anforderungen stehen im Kapitel „Anbietererklärung betriebliche Eignung“. Das Kapitel „Anbietererklärung sicherheitstechnische Eignung“ enthält dort nur eine einzige Anforderung, zur Personalisierung eines HSM ${S('steckbriefe')}.</p>
<h2>Welche Version gilt?</h2>
<p>Welche Produkttyp- und Anbietertypversionen gerade zulassungsfähig sind, legt die gematik im Dokument gemPTV_ATV_Festlegungen fest ${S('ptv-atv')}. Ein Antrag bezieht sich immer auf eine bestimmte Version. Diese Version ist dann für Tests und Gutachten maßgeblich.</p>
<p>Ein veröffentlichter Steckbrief ist nicht automatisch zulassungsfähig. Beispiel Basis-Consumer: Die Festlegungen in Version 4.77.0 vom 24.06.2026 nennen ältere Versionen (ATV 1.6.0, PTV 1.10.2-0) als die Steckbriefe, die auf gemspec schon stehen (ATV 1.6.1-0, PTV 1.10.3-0) ${S('ptv-atv', 'steckbriefe')}. Prüfe deshalb immer beide Dokumente.</p>
<h2>Roadmap-Angaben richtig lesen</h2>
<p>Viele Module nennen, in welcher Phase ein Vorhaben laut OneRoadmap der gematik steht. Die Roadmap ordnet jedes Vorhaben einem Halbjahr zu, etwa 2027 H1, und einer von acht Phasen: Discovery, Konzeption, Spezifikation, Entwicklung, Zulassung, Inbetriebnahme, Hypercare/Pilot und Rollout ${S('rm-q4-26', 'rm-q4-26-ue')}. Eine Roadmap-Angabe ist eine Planung, keine Frist. Verbindlich für ein Verfahren sind Steckbrief und Festlegungen. Wie man die Roadmap für die Planung von Gutachten nutzt, zeigt das Modul ${ML('roadmap-lesen', 'Die gematik-Roadmap lesen')} in Stufe 7.</p>
${SIM('afo-sort')}
${GUT(`<p>Die erste Arbeit in jedem Gutachten: den Steckbrief in der <b>beantragten</b> Version holen und alle Anforderungen aus dem Kapitel „Sicherheitsgutachten“ in eine Prüfmatrix übernehmen. Aus jeder Anforderung wird eine Zeile: ID, Anforderungstext, Prüfmethode, Befund und Bewertung. Versionen nie mischen. Wechselt der Antragsteller auf eine neuere Version, vergleiche beide Steckbriefe Zeile für Zeile.</p>`, 'Prüfmatrix zuerst')}
`,
  narration: `Alles, was in der TI geprüft wird, steht in Dokumenten der gematik. Konzepte erklären, warum etwas so gebaut wird. Spezifikationen enthalten die technischen Anforderungen. Steckbriefe sammeln die Anforderungen für einen Produkttyp, etwa die ePA-App, oder für einen Anbietertyp, etwa den Betreiber eines Dienstes. Und Verfahrensbeschreibungen regeln, wie eine Zulassung abläuft.
Jede Anforderung hat eine eindeutige Kennung und eine Verbindlichkeit: muss, darf nicht, soll oder kann.
Im Steckbrief gibt es keine eigene Spalte für die Nachweisart. Sie ergibt sich aus dem Kapitel, in dem eine Anforderung steht. Steht sie im Kapitel Sicherheitsgutachten, wird sie dort geprüft. Steht sie im Kapitel Produktgutachten, prüft sie der Produktgutachter. Andere Kapitel verlangen Tests oder eine Erklärung des Herstellers.
Muss und darf nicht sind verpflichtend, soll ist eine starke Empfehlung, kann ist freigestellt.
Welche Versionen gerade zugelassen werden können, steht in einem eigenen Dokument der gematik, den Festlegungen. Ein Steckbrief, der schon auf gemspec steht, ist deshalb noch nicht automatisch zulassungsfähig. Und Roadmap-Angaben sind Planungen, keine Fristen.
Für ein Gutachten heißt das: Steckbrief in der beantragten Version holen, alle Anforderungen aus dem Kapitel Sicherheitsgutachten herausziehen und daraus die Prüfmatrix bauen.`,
  quiz: [
    { q: 'Woran erkennst du im Steckbrief, dass eine Anforderung per Sicherheitsgutachten nachzuweisen ist?', a: ['An einer Spalte „Prüfverfahren“', 'Am Kapitel, in dem sie steht', 'An der Endung der ID'], c: 1, e: 'Die Tabellen haben nur ID, Bezeichnung und Quelle. Die Nachweisart folgt aus dem Kapitel.' },
    { q: 'Was beschreibt ein gemZul-Dokument?', a: ['Den Ablauf eines Zulassungs- oder Bestätigungsverfahrens', 'Die Kryptografie der TI', 'Eine App-Oberfläche'], c: 0, e: 'Zum Beispiel gemZul_Prod_ePA_FdV oder gemZul_Best_SiGu.' },
    { q: 'Wo steht, welche Produkttypversionen aktuell zulassungsfähig sind?', a: ['In der Roadmap', 'In gemPTV_ATV_Festlegungen', 'Im SGB V'], c: 1, e: 'Die Roadmap zeigt Planungen, die Festlegungen den zulassungsfähigen Stand.' },
    { q: 'Was bedeutet „SOLL“ in einer Anforderung?', a: ['Es ist verboten', 'Eine starke Empfehlung: abweichen nur mit gewichtigem, dokumentiertem Grund', 'Es ist rein informativ'], c: 1, e: 'MUSS ist verpflichtend, SOLL eine starke Empfehlung, KANN optional (angelehnt an RFC 2119).' }
  ],
  sources: ['gemspec', 'steckbriefe', 'ptv-atv', 'kpt-zul', 'rm-q4-26', 'rm-q4-26-ue']
});

TI.module({
  id: 'grundbegriffe', stage: 1, order: 3, title: 'Grundbegriffe der Zulassung', minutes: 12, icon: 'list',
  short: 'Zulassung oder Bestätigung, Hersteller, Anbieter und Betreiber, die Nachweisarten und wie man die Zulassungstabellen dieser Lernwelt liest.',
  sim: 'nachweis-sort',
  goals: [
    'Du unterscheidest Produktzulassung, Anbieterzulassung und Bestätigung.',
    'Du ordnest Hersteller, Anbieter, Betreiber und Antragsteller einem Verfahren zu.',
    'Du kennst die Nachweisarten und liest eine Tabelle „Zulassung und Nachweise auf einen Blick“ mit vier Fragen.'
  ],
  pre: ['specs'],
  key: [
    'Produkte werden zugelassen (Antrag vom Hersteller), Anbieter von Betriebsleistungen werden zugelassen (Antrag vom Anbieter), vieles andere wird bestätigt, etwa ein Sicherheitsgutachten.',
    'Zulassungen und Bestätigungen sind Verwaltungsakte der gematik. Der Bescheid kann Nebenbestimmungen enthalten.',
    'Nachweise sind Tests, Erklärungen, Gutachten oder Zertifikate und Prozessprüfungen. Welcher gilt, sagt das Kapitel im Steckbrief.',
    'Ein bestätigtes Sicherheitsgutachten ist ein eigenes, vorgelagertes Verfahren. Im Zulassungsverfahren wird es als Kopie oder über seine Nummer nachgewiesen.'
  ],
  html: `
<p class="memo">Ab Stufe 3 steht unter fast jedem Produkt eine Tabelle „Zulassung und Nachweise auf einen Blick“. Damit du sie lesen kannst, brauchst du ein kleines Vokabular: drei Verfahrensarten, vier Rollen und sechs Nachweisarten.</p>
<h2>Drei Verfahrensarten</h2>
<div class="cards">
<div class="card"><h4>Produktzulassung</h4><p>Für Komponenten und Dienste, etwa einen Konnektor, eine ePA-App oder ein Aktensystem. Rechtsgrundlage ist § 325 SGB V ${S('sgbv-325')}.</p></div>
<div class="card"><h4>Anbieterzulassung</h4><p>Für Anbieter von Betriebsleistungen, etwa wer einen Fachdienst oder einen Zugangsdienst in der TI anbietet. Rechtsgrundlage ist § 324 SGB V ${S('sgbv-324')}.</p></div>
<div class="card"><h4>Bestätigung</h4><p>Für weitere Gegenstände, etwa ein Sicherheitsgutachten, den Betreiber eines Aktensystems oder die Kartenprozesse einer Krankenkasse ${S('kpt-zul')}.</p></div>
</div>
<p>Alle drei Verfahren führt die Zulassungsstelle der gematik. Jede Entscheidung ist ein Verwaltungsakt ${S('kpt-zul')}. Der Bescheid kann Nebenbestimmungen enthalten, die du im Projekt nachhalten musst ${S('zul-fdv')}. Die Verfahren im Einzelnen behandelt Stufe 6.</p>
<h2>Vier Rollen</h2>
<div class="tw"><table>
<tr><th>Rolle</th><th>Wer das ist</th><th>Beispiel</th></tr>
<tr><td><b>Hersteller</b></td><td>Entwickelt das Produkt und beantragt die Produktzulassung ${S('kpt-zul')}.</td><td>Hersteller einer ePA-App: teils die Krankenkasse selbst, häufig ein IT-Dienstleister ${S('fp-zul')}.</td></tr>
<tr><td><b>Anbieter</b></td><td>Bietet eine Betriebsleistung in der TI an, verantwortet sie und beantragt die Anbieterzulassung ${S('sgbv-324')}.</td><td>Kranken- und PKV-Versicherer erscheinen in der Zulassungsübersicht als Anbieter eines ePA-Aktensystems ${S('fp-zul')}.</td></tr>
<tr><td><b>Betreiber</b></td><td>Betreibt einen Dienst technisch, oft im Auftrag eines Anbieters.</td><td>Der Betreiber eines Aktensystems erhält eine eigene Bestätigung. Die Kasse als Anbieter kann sie für ihre Zulassung übernehmen ${S('zul-aks-betr')}.</td></tr>
<tr><td><b>Antragsteller</b></td><td>Stellt den Antrag und erhält den Bescheid. Je nach Verfahren ist das der Hersteller, der Anbieter oder der Betreiber.</td><td>In den Tabellen dieser Lernwelt steht er in einer eigenen Spalte.</td></tr>
</table></div>
<h2>Sechs Nachweisarten</h2>
<p>Welche Nachweise ein Verfahren verlangt, legt der Steckbrief fest: Die Nachweisart einer Anforderung ergibt sich aus dem Kapitel, in dem sie steht ${S('steckbriefe')}.</p>
<div class="tw"><table>
<tr><th>Nachweis</th><th>Wer ihn erbringt</th><th>Was er belegt</th></tr>
<tr><td><b>Eigenverantwortliche Tests (EvT)</b></td><td>Hersteller, abgeschlossen mit einem Testbericht</td><td>Das Produkt erfüllt die funktionalen Anforderungen ${S('zul-fdv')}.</td></tr>
<tr><td><b>Tests der gematik</b></td><td>Testlabor der gematik, auch produktübergreifend</td><td>Das Produkt arbeitet mit den anderen Bausteinen der TI zusammen ${S('steckbriefe')}.</td></tr>
<tr><td><b>Erklärung</b></td><td>Hersteller oder Anbieter als Selbstauskunft</td><td>Funktionale, betriebliche oder sicherheitstechnische Anforderungen sind umgesetzt ${S('steckbriefe')}.</td></tr>
<tr><td><b>Sicherheitsgutachten</b></td><td>Sicherheitsgutachter, von der gematik bestätigt</td><td>Prozesse und Umgebung sind sicher, etwa die sichere Entwicklung oder der sichere Betrieb ${S('zul-sigu', 'rl-pruefsicheig')}.</td></tr>
<tr><td><b>Produktgutachten oder Zertifikat</b></td><td>Produktgutachter, bei Zertifizierungen eine vom BSI anerkannte Prüfstelle</td><td>Das Produkt selbst ist sicher, bis hin zu Quellcode-Analyse und Penetrationstest ${S('steckbriefe', 'info-gut-fdv')}.</td></tr>
<tr><td><b>Prozessprüfung</b></td><td>gematik</td><td>Beschriebene Prozesse werden gelebt, etwa beim Betreiber eines Aktensystems oder in der Herstellerzulassung einer ePA-App ${S('zul-aks-betr', 'zul-fdv')}.</td></tr>
</table></div>
<p>Ein bestätigtes Sicherheitsgutachten ist ein <b>vorgelagertes Verfahren</b>: Es hat ein eigenes Bestätigungsverfahren und eine eigene Gültigkeit. Im Zulassungsverfahren für die ePA-App wird es als Kopie oder über seine Nummer nachgewiesen ${S('zul-fdv')}.</p>
<h2>So liest du eine Zulassungstabelle</h2>
<p>Jede Tabelle „Zulassung und Nachweise auf einen Blick“ beantwortet vier Fragen:</p>
<ol class="steps">
<li><b>Gegenstand:</b> Was genau wird zugelassen oder bestätigt? Ein Produkt, ein Anbieter, ein Betreiber oder ein Gutachten?</li>
<li><b>Verfahren:</b> Produktzulassung, Anbieterzulassung oder Bestätigung, oft mit Steckbrief und Version.</li>
<li><b>Antragsteller:</b> Wer stellt den Antrag und bekommt den Bescheid?</li>
<li><b>Nachweise:</b> Welche Nachweisarten verlangt der Steckbrief, und welche davon sind vorgelagert?</li>
</ol>
${ZUL([
  ['ePA-App (ePA-FdV)', 'Produktzulassung ' + S('zul-fdv'), 'Hersteller der App', 'Tests, bestätigtes Sicherheitsgutachten, Produktgutachten oder Zertifikat des BSI, Umsetzungsbeschreibung für die kontrollierte Inbetriebnahme']
], 'Beispiel: eine Zeile lesen')}
<p>Gelesen heißt diese Zeile: Der Hersteller beantragt für die App eine Produktzulassung. Er weist Funktion und Zusammenspiel durch Tests nach, die Sicherheit der Entwicklung durch ein vorab bestätigtes Sicherheitsgutachten und die Sicherheit der App selbst durch ein Produktgutachten oder ein Zertifikat des BSI. Die Einzelheiten folgen im Modul ${ML('zulassung', 'Zulassungsverfahren der gematik')}.</p>
${WARN(`<ul>
<li><b>Bestätigung:</b> Bei der gematik eine eigene Verfahrensart. Wenn das BSI ein Gutachten „bestätigt“, etwa zu den E-Rezept-Komponenten für Versicherte, ist das ein anderes Verfahren nach § 360 SGB V ${S('sgbv-360')}.</li>
<li><b>Zertifikat:</b> In der PKI ein signierter Datensatz, der einen Schlüssel an eine Identität bindet. Als Nachweis die Urkunde über eine bestandene Prüfung, etwa nach Common Criteria. Ein C5-Testat ist dagegen ein Prüfbericht nach dem Prüfstandard ISAE 3000, kein Zertifikat ${S('bsi-c5-intro')}.</li>
<li><b>Stufe:</b> In dieser Lernwelt ein Lernabschnitt. Produkte haben Ausbaustufen, die Roadmap hat Phasen.</li>
<li><b>Token:</b> Ein signierter Nachweis, etwa das PoPP-Token für den Patientenkontakt oder ein Zugriffstoken nach OAuth. Beim E-Rezept heißt auch der Code zum Einlösen Token.</li>
</ul>`, 'Gleiches Wort, andere Bedeutung')}
<h2>Übung: Welcher Nachweis ist das?</h2>
${SIM('nachweis-sort')}
${GUT(`<p>Kläre zu Beginn jedes Projekts drei Fragen: Welches Verfahren mit welcher Steckbrief-Version? Wer ist Antragsteller? Welche Nachweise sind vorgelagert und haben eigene Laufzeiten? Vorgelagerte Verfahren wie die Bestätigung eines Sicherheitsgutachtens bestimmen oft den kritischen Pfad.</p>`)}
`,
  narration: `In diesem Modul lernst du das Vokabular, das du für alle Zulassungstabellen brauchst.
Es gibt drei Verfahrensarten. Produkte wie ein Konnektor oder eine ePA-App bekommen eine Produktzulassung. Anbieter, die eine Betriebsleistung in der TI erbringen, bekommen eine Anbieterzulassung. Und für weitere Gegenstände, zum Beispiel ein Sicherheitsgutachten oder den Betreiber eines Aktensystems, gibt es die Bestätigung. Jede dieser Entscheidungen ist ein Verwaltungsakt der gematik.
Dazu kommen vier Rollen. Der Hersteller entwickelt das Produkt. Der Anbieter bietet einen Dienst an und verantwortet ihn. Der Betreiber betreibt ihn technisch, oft im Auftrag des Anbieters. Und der Antragsteller ist, wer den Antrag stellt und den Bescheid bekommt.
Nachgewiesen wird auf sechs Arten: durch eigene Tests des Herstellers, durch Tests der gematik, durch Erklärungen, durch ein Sicherheitsgutachten über die Prozesse, durch ein Produktgutachten oder Zertifikat über das Produkt selbst und durch eine Prozessprüfung der gematik.
Wichtig ist das Wort vorgelagert. Ein Sicherheitsgutachten wird in einem eigenen Verfahren bestätigt, bevor es im Zulassungsverfahren als Nachweis dient.
Und Vorsicht bei Wörtern mit zwei Bedeutungen: Bestätigung, Zertifikat, Stufe und Token meinen je nach Zusammenhang Verschiedenes.`,
  quiz: [
    { q: 'Ein Unternehmen entwickelt einen Konnektor. Welches Verfahren beantragt es?', a: ['Anbieterzulassung', 'Produktzulassung', 'Bestätigung'], c: 1, e: 'Komponenten und Dienste werden nach § 325 SGB V zugelassen. Den Antrag stellt der Hersteller.' },
    { q: 'Was wird bestätigt statt zugelassen?', a: ['Eine ePA-App', 'Ein Sicherheitsgutachten', 'Ein Konnektor'], c: 1, e: 'Bestätigungen gibt es etwa für Sicherheitsgutachten, den Betreiber eines Aktensystems oder die Kartenprozesse einer Kasse.' },
    { q: 'Eine Anforderung steht im Steckbrief im Kapitel „Herstellererklärung sicherheitstechnische Eignung“. Wie wird sie nachgewiesen?', a: ['Durch einen Penetrationstest', 'Durch eine Selbstauskunft des Herstellers', 'Durch eine Prozessprüfung'], c: 1, e: 'Die Nachweisart folgt aus dem Kapitel. Eine Erklärung ist eine Selbstauskunft.' },
    { q: 'Das Sicherheitsgutachten einer ePA-App ist ein vorgelagertes Verfahren. Was heißt das?', a: ['Es wird erst nach dem Bescheid erstellt', 'Es wird vorher in einem eigenen Verfahren bestätigt und im Zulassungsverfahren als Kopie oder über seine Nummer nachgewiesen', 'Es ersetzt alle Tests'], c: 1, e: 'So beschreibt es die Verfahrensbeschreibung zur Zulassung des ePA-FdV.' }
  ],
  sources: ['sgbv-324', 'sgbv-325', 'sgbv-360', 'kpt-zul', 'fp-zul', 'zul-aks-betr', 'zul-fdv', 'zul-sigu', 'rl-pruefsicheig', 'steckbriefe', 'info-gut-fdv', 'bsi-c5-intro']
});
