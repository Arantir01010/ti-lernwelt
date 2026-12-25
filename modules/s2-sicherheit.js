TI.stage({ n: 2, title: 'Sicherheitsgrundlagen', sub: 'Kryptografie kompakt, die PKI der TI und wie Informationssicherheit organisiert wird: die Bausteine, auf denen jede Karte, jeder sichere Kanal und jedes Sicherheitsgutachten aufbaut.' });

TI.module({
  id: 'krypto', stage: 2, order: 1, title: 'Kryptografie kompakt', minutes: 16, icon: 'key',
  short: 'Schutzziele, Hash, symmetrische und asymmetrische Verfahren, Signatur, hybride Verschlüsselung und TLS, erklärt für die TI.',
  sim: 'krypto-sort',
  goals: [
    'Du ordnest Vertraulichkeit, Integrität und Authentizität den passenden Verfahren zu.',
    'Du erklärst den Unterschied zwischen symmetrischer und asymmetrischer Kryptografie und warum man beide kombiniert.',
    'Du beschreibst, was eine Signatur leistet und was bei einem TLS-Verbindungsaufbau passiert.',
    'Du weißt, wo die TI ihre erlaubten Verfahren festlegt.'
  ],
  pre: ['specs'],
  key: [
    'Hash prüft Unversehrtheit, Verschlüsselung schützt Vertraulichkeit, Signatur belegt Herkunft und Unversehrtheit.',
    'Symmetrisch ist schnell, braucht aber einen gemeinsamen Schlüssel. Asymmetrisch löst die Schlüsselverteilung. Hybrid kombiniert beides.',
    'Private Schlüssel gehören in geschützte Hardware: Chipkarte, HSM oder sicheres Element.',
    'Welche Verfahren in der TI erlaubt sind, legt gemSpec_Krypt fest.'
  ],
  html: `
<p class="memo">Kryptografie ist das Werkzeug, mit dem die TI ihre Schutzziele erreicht. Du musst keine Mathematik beherrschen, aber du musst wissen, welches Verfahren welches Problem löst. Sonst lassen sich Sicherheitsanforderungen nicht prüfen.</p>
<h2>Schutzziele</h2>
<div class="cards">
<div class="card"><h4>Vertraulichkeit</h4><p>Nur Berechtigte können die Daten lesen. Mittel: Verschlüsselung.</p></div>
<div class="card"><h4>Integrität</h4><p>Veränderungen fallen auf. Mittel: Hash, MAC, Signatur.</p></div>
<div class="card"><h4>Authentizität</h4><p>Der Absender ist der, der er vorgibt zu sein. Mittel: Signatur, Zertifikat, Authentisierung.</p></div>
<div class="card"><h4>Verfügbarkeit</h4><p>Dienste und Daten sind nutzbar, wenn sie gebraucht werden. Kein Krypto-Thema, aber ein zentrales Prüfthema im Betrieb.</p></div>
</div>
<h2>Die Bausteine</h2>
<h3>Hashfunktion</h3>
<p>Eine Hashfunktion wie SHA-256 macht aus beliebig langen Daten einen kurzen Fingerabdruck fester Länge. Schon eine winzige Änderung ergibt einen völlig anderen Wert, und aus dem Hash lässt sich das Original nicht zurückrechnen. Ein Hash allein schützt aber nicht vor Angreifern: Wer die Daten ändert, kann auch den Hash neu berechnen.</p>
<h3>MAC und HMAC</h3>
<p>Ein Message Authentication Code verbindet den Hash mit einem geheimen Schlüssel. Nur wer den Schlüssel kennt, kann einen gültigen Wert erzeugen oder prüfen. Ein Beispiel aus der TI ist die Prüfziffer beim Abgleich der Versichertenstammdaten, die als Nachweis für den Behandlungskontext dient (Modul Versichertenstammdaten).</p>
<h3>Symmetrische Verschlüsselung</h3>
<p>Beide Seiten nutzen denselben Schlüssel, etwa mit AES. Das ist sehr schnell und eignet sich für große Datenmengen. Das Problem: Wie kommt der Schlüssel sicher zur anderen Seite? Die TI verwendet unter anderem AES mit 256-Bit-Schlüsseln im Modus GCM, der zugleich die Integrität sichert ${S('spec-krypt')}.</p>
<h3>Asymmetrische Verfahren</h3>
<p>Jede Partei hat ein Schlüsselpaar. Der öffentliche Schlüssel darf bekannt sein, der private bleibt geheim. Mit dem öffentlichen Schlüssel verschlüsselt man für den Besitzer, nur er entschlüsselt mit dem privaten. Umgekehrt signiert der Besitzer mit dem privaten Schlüssel, und alle prüfen mit dem öffentlichen. Bekannte Verfahren sind RSA und Verfahren auf elliptischen Kurven (ECC). ECC erreicht dieselbe Sicherheit mit deutlich kürzeren Schlüsseln, deshalb stellt die TI von RSA auf ECC um (Modul PKI).</p>
<h3>Digitale Signatur</h3>
<p>Die Signatur ist ein Hash der Daten, verarbeitet mit dem privaten Schlüssel. Wer sie mit dem öffentlichen Schlüssel prüft, weiß: Die Daten sind unverändert und stammen vom Inhaber des Schlüssels. Die qualifizierte elektronische Signatur (QES) nach eIDAS hat die gleiche Rechtswirkung wie eine handschriftliche Unterschrift ${S('eidas')}. In der TI erzeugen Ärztinnen und Ärzte sie mit dem Heilberufsausweis, etwa für E-Rezepte.</p>
<h3>Hybride Verschlüsselung</h3>
<p>Für eine Nachricht wird ein zufälliger symmetrischer Schlüssel erzeugt, mit dem die Daten schnell verschlüsselt werden. Diesen Schlüssel verschlüsselt man asymmetrisch mit dem öffentlichen Schlüssel jedes Empfängers. So arbeitet zum Beispiel KIM.</p>
<h3>TLS</h3>
<p>TLS schützt Verbindungen im Netz. Beim Verbindungsaufbau weist sich der Server mit einem Zertifikat aus, beide Seiten handeln einen gemeinsamen Sitzungsschlüssel aus, danach läuft alles symmetrisch verschlüsselt. Bei <b>mutual TLS</b> (mTLS) weist sich auch der Client mit einem Zertifikat aus. Das kommt in der TI häufig vor, wenn Dienste miteinander sprechen.</p>
${SIM('krypto-sort')}
<h2>Wo liegen die privaten Schlüssel?</h2>
<p>Ein privater Schlüssel ist nur so sicher wie sein Aufbewahrungsort. In der TI liegen sie auf <b>Chipkarten</b> (eGK, HBA, SMC-B), in <b>Hardware-Sicherheitsmodulen</b> (HSM) im Rechenzentrum oder in einem sicheren Speicher des Smartphones. Auf der Chipkarte lässt sich ein privater Schlüssel nur benutzen, etwa nach Eingabe der PIN. Auslesen ist nicht vorgesehen: Die Zugriffsregeln der gematik erlauben für diese Schlüssel nur bestimmte Befehle, alle anderen stehen auf „NEVER“ ${S('spec-egk-objsys-471')}.</p>
<h2>Welche Verfahren erlaubt die TI?</h2>
<p>Die TI legt in der Spezifikation <b>gemSpec_Krypt</b> fest, welche Algorithmen, Schlüssellängen und Kurven verwendet werden dürfen. Sie wird gemeinsam mit dem BSI fortgeschrieben ${S('spec-krypt')}. Allgemeine Empfehlungen gibt das BSI in der Technischen Richtlinie TR-02102. Ihr Teil 1 empfiehlt in der Fassung 2026-01 für RSA Schlüssel mit mindestens 3000 Bit ${S('bsi-tr02102', 'keylength')}. RSA-2048 genügt dem nicht mehr. Statt auf längere RSA-Schlüssel setzt die TI auf ECC, das mit deutlich kürzeren Schlüsseln eine vergleichbare Sicherheit erreicht.</p>
${GUT(`<p>Bei Krypto-Anforderungen prüft man drei Fragen: Werden nur die in gemSpec_Krypt erlaubten Verfahren genutzt? Wo liegen die privaten Schlüssel (HSM, Karte, Software)? Und wer kann sie wann nutzen? Schlüsselerzeugung, HSM-Rollen und das Vier-Augen-Prinzip sind typische Nachweise im Sicherheitsgutachten.</p>`)}
`,
  narration: `Kryptografie ist das Werkzeug, mit dem die TI ihre Schutzziele erreicht: Vertraulichkeit, Integrität und Authentizität.
Eine Hashfunktion macht aus beliebigen Daten einen kurzen Fingerabdruck. Schon die kleinste Änderung ergibt einen anderen Wert. Kommt ein geheimer Schlüssel dazu, spricht man von einem MAC. Nur wer den Schlüssel kennt, kann ihn erzeugen.
Bei symmetrischer Verschlüsselung nutzen beide Seiten denselben Schlüssel. Das ist schnell, aber der Schlüssel muss irgendwie sicher zum Gegenüber. Asymmetrische Verfahren lösen das mit Schlüsselpaaren: Den öffentlichen Schlüssel darf jeder kennen, den privaten nur der Besitzer. Mit dem öffentlichen Schlüssel verschlüsselt man für den Besitzer, mit dem privaten Schlüssel signiert der Besitzer.
In der Praxis kombiniert man beides. Die Daten werden mit einem zufälligen symmetrischen Schlüssel verschlüsselt, und dieser Schlüssel wird für jeden Empfänger asymmetrisch verschlüsselt. Das nennt man hybride Verschlüsselung. Auch TLS funktioniert so: Zertifikat prüfen, Sitzungsschlüssel aushandeln, dann symmetrisch weiter.
Die qualifizierte elektronische Signatur ist rechtlich der Unterschrift gleichgestellt. Ärztinnen und Ärzte erzeugen sie mit ihrem Heilberufsausweis.
Welche Verfahren in der TI erlaubt sind, steht in der Krypto-Spezifikation der gematik. Und im Gutachten fragt man immer: Wo liegen die privaten Schlüssel, und wer darf sie benutzen?`,
  quiz: [
    { q: 'Welches Verfahren schützt die Vertraulichkeit großer Datenmengen effizient?', a: ['Hashfunktion', 'Symmetrische Verschlüsselung', 'Signatur'], c: 1, e: 'Symmetrisch ist schnell. Der Schlüssel wird meist asymmetrisch übertragen (hybrid).' },
    { q: 'Womit prüft man eine digitale Signatur?', a: ['Mit dem privaten Schlüssel des Unterzeichners', 'Mit dem öffentlichen Schlüssel des Unterzeichners', 'Mit einem gemeinsamen geheimen Schlüssel'], c: 1, e: 'Signieren mit dem privaten, prüfen mit dem öffentlichen Schlüssel.' },
    { q: 'Warum reicht ein Hash allein nicht gegen Manipulation durch Angreifer?', a: ['Weil Hashes zu lang sind', 'Weil der Angreifer den Hash nach der Änderung einfach neu berechnen kann', 'Weil Hashes verschlüsselt sind'], c: 1, e: 'Erst mit Schlüssel (MAC) oder Signatur wird daraus ein Schutz gegen Angreifer.' },
    { q: 'Was ist bei mutual TLS anders als bei normalem TLS?', a: ['Es wird nicht verschlüsselt', 'Auch der Client weist sich mit einem Zertifikat aus', 'Es funktioniert nur mit RSA'], c: 1, e: 'Beide Seiten authentisieren sich mit Zertifikaten.' }
  ],
  sources: ['spec-egk-objsys-471', 'spec-krypt', 'bsi-tr02102', 'keylength', 'eidas']
});

TI.module({
  id: 'pki', stage: 2, order: 2, title: 'Vertrauen in der TI: PKI und Zertifikate', minutes: 14, icon: 'seal',
  short: 'Zertifikatsketten, Vertrauensliste (TSL), Sperrprüfung (OCSP), qualifizierte Zertifikate und die Umstellung von RSA auf ECC.',
  sim: 'cert-chain',
  goals: [
    'Du erklärst, wie ein Zertifikat eine Identität an einen Schlüssel bindet.',
    'Du kennst die Teilprüfungen eines Zertifikats: Gültigkeitszeitraum, Aussteller in der TSL, Signatur und Sperrstatus.',
    'Du weißt, warum die TI von RSA auf ECC umgestellt hat und welche Termine das betraf.'
  ],
  pre: ['krypto'],
  key: [
    'Komponenten vertrauen nur Zertifizierungsstellen aus der Vertrauensliste (TSL) der gematik.',
    'Qualifizierte Zertifikate für die QES werden gegen die Vertrauensliste der Bundesnetzagentur geprüft.',
    'Ein Zertifikat ist nur vertrauenswürdig, wenn Aussteller, Signatur, Gültigkeitszeitraum und Sperrstatus passen.',
    'RSA-2048 war in der TI nur bis Ende 2025 zulässig. Was das für Konnektoren, Karten und Kartenterminals heißt, zeigt die Checkliste der gematik.'
  ],
  html: `
<p class="memo">Jede Identität in der TI, ob Karte, Konnektor oder Fachdienst, wird über ein Zertifikat belegt. Wer einem Zertifikat traut, prüft, ob es von einer vertrauenswürdigen Stelle stammt, unverändert, zeitlich gültig und nicht gesperrt ist.</p>
<h2>Bausteine</h2>
<div class="cards">
<div class="card"><h4>Zertifikat</h4><p>Bindet einen öffentlichen Schlüssel an eine Identität, etwa eine Praxis (SMC-B), eine Person (HBA) oder einen Dienst. Ausgestellt und signiert von einer Zertifizierungsstelle (CA).</p></div>
<div class="card"><h4>Vertrauensliste (TSL)</h4><p>Die gematik veröffentlicht eine signierte Liste der vertrauenswürdigen CAs der TI. Komponenten laden sie regelmäßig und prüfen dabei ihre Signatur und Aktualität ${S('spec-pki')}.</p></div>
<div class="card"><h4>Sperrprüfung (OCSP)</h4><p>Ein OCSP-Responder beantwortet, ob ein einzelnes Zertifikat gesperrt ist, etwa nach Verlust einer Karte ${S('spec-pki')}.</p></div>
<div class="card"><h4>Qualifizierte Zertifikate</h4><p>Zertifikate für die QES auf dem HBA stammen von qualifizierten Vertrauensdiensteanbietern. Sie werden gegen die Vertrauensliste der Bundesnetzagentur geprüft, nicht gegen die TSL ${S('spec-pki')}.</p></div>
</div>
<h2>Ein Zertifikat prüfen</h2>
<p>gemSpec_PKI beschreibt die Prüfung als technischen Anwendungsfall TUC_PKI_018 „Zertifikatsprüfung in der TI“. Er setzt sich aus Teilprüfungen zusammen, die alle bestanden sein müssen ${S('spec-pki')}:</p>
<ol class="steps">
<li><b>Gültigkeitszeitraum (TUC_PKI_002):</b> nicht abgelaufen und nicht erst in der Zukunft gültig.</li>
<li><b>Aussteller in der TSL finden (TUC_PKI_003):</b> Das Zertifikat der ausstellenden CA muss in der Vertrauensliste stehen. Fehlt es, gibt es keinen vertrauenswürdigen Schlüssel, mit dem man die Signatur prüfen könnte.</li>
<li><b>Signatur prüfen (TUC_PKI_004):</b> mit dem öffentlichen Schlüssel der CA.</li>
<li><b>Sperrstatus prüfen:</b> per OCSP (TUC_PKI_006), in bestimmten Fällen über eine Sperrliste (TUC_PKI_021).</li>
</ol>
<p>Fällt eine Teilprüfung durch, ist das Zertifikat nicht vertrauenswürdig. Die Übung geht die Teilprüfungen nacheinander durch und bricht beim ersten Fehler ab.</p>
${SIM('cert-chain')}
<h2>Von RSA zu ECC</h2>
<p>Die TI hat ihre Schlüssel von RSA auf elliptische Kurven (ECC) umgestellt. In der TI war RSA-2048 nur noch bis Ende 2025 zulässig ${S('spec-krypt')}. Die gematik nennt in ihrer Checkliste die Folgen ${S('rsa-ecc')}:</p>
<ul>
<li>Bei Konnektoren, die nur RSA beherrschen, kann es seit 01.01.2026 zu Beeinträchtigungen im TI-Betrieb kommen. Sie sollten umgestellt oder ersetzt sein.</li>
<li>HBA und SMC-B brauchen spätestens ab 01.07.2026 ECC-Zertifikate.</li>
<li>Die Gerätekarten in Kartenterminals (gSMC-KT) müssen bis 31.12.2026 ECC-fähig sein.</li>
</ul>
<p>Die Roadmap führt außerdem das Vorhaben TSP OCSP-R 2.0: hashbasierte Zertifikats-Status-Listen (HCSL) für die Sperrprüfung. Es steht in der Phase Entwicklung ${S('rm-q4-26-pdf', 'rm-q4-26-ue')}.</p>
${GUT(`<p>Bei Betreibern prüft man den <b>Lebenszyklus</b> von Schlüsseln und Zertifikaten: Wer beantragt sie, wo werden sie erzeugt, wie werden sie erneuert, bevor sie ablaufen, und wie schnell wird nach einem Vorfall gesperrt? Ein abgelaufenes Dienstzertifikat ist einer der häufigsten Gründe für Ausfälle.</p>`)}
`,
  narration: `Vertrauen entsteht in der TI über Zertifikate. Ein Zertifikat verbindet einen öffentlichen Schlüssel mit einer Identität, zum Beispiel einer Praxis, einer Ärztin oder einem Fachdienst. Ausgestellt wird es von einer Zertifizierungsstelle.
Welchen Zertifizierungsstellen man trauen darf, steht in der Vertrauensliste der gematik, der TSL. Die Komponenten laden sie regelmäßig. Ob ein einzelnes Zertifikat gesperrt ist, fragt man bei einem OCSP-Responder nach.
Eine Ausnahme sind die qualifizierten Zertifikate für die elektronische Unterschrift auf dem Heilberufsausweis. Sie werden gegen die Vertrauensliste der Bundesnetzagentur geprüft.
Die Prüfung eines Zertifikats besteht aus Teilprüfungen, die alle bestanden sein müssen: Ist es zeitlich gültig? Steht die ausstellende Stelle in der Vertrauensliste? Stimmt die Signatur? Und ist es nicht gesperrt? Fällt eine Teilprüfung durch, ist das Zertifikat nicht vertrauenswürdig.
In den letzten Jahren hat die TI von RSA auf elliptische Kurven umgestellt. RSA mit 2048 Bit war nur bis Ende 2025 zulässig. Bei Konnektoren, die nur RSA können, kann es seither zu Störungen kommen. Heilberufsausweise und Praxiskarten brauchen spätestens seit Juli 2026 Zertifikate auf elliptischen Kurven.`,
  quiz: [
    { q: 'Wozu dient die TSL?', a: ['Sie listet die vertrauenswürdigen Zertifizierungsstellen der TI', 'Sie speichert ePA-Dokumente', 'Sie ist ein Kartenterminal'], c: 0, e: 'Komponenten vertrauen nur CAs, die in der signierten TSL stehen.' },
    { q: 'Ein Zertifikat stammt von einer CA, die nicht in der TSL steht. Was folgt?', a: ['Man prüft trotzdem die Signatur', 'Die Prüfung endet: kein Vertrauen', 'Man fragt per OCSP nach'], c: 1, e: 'Ohne vertrauenswürdigen Aussteller gibt es keinen Schlüssel, gegen den man die Signatur prüfen könnte.' },
    { q: 'Wogegen werden qualifizierte Zertifikate für die QES geprüft?', a: ['Gegen die TSL der gematik', 'Gegen die Vertrauensliste der Bundesnetzagentur', 'Gegen den Verzeichnisdienst'], c: 1, e: 'So legt es gemSpec_PKI fest.' },
    { q: 'Was gilt seit 01.01.2026 für Konnektoren, die nur RSA beherrschen?', a: ['Nichts, RSA bleibt unbegrenzt zulässig', 'Es kann zu Beeinträchtigungen im TI-Betrieb kommen, sie sollten umgestellt oder ersetzt sein', 'Sie werden automatisch auf ECC umgestellt'], c: 1, e: 'So steht es in der Checkliste der gematik. RSA-2048 war in der TI nur bis Ende 2025 zulässig.' }
  ],
  sources: ['spec-pki', 'spec-krypt', 'rsa-ecc', 'rm-q4-26-pdf', 'rm-q4-26-ue']
});

TI.module({
  id: 'isms', stage: 2, order: 3, title: 'Informationssicherheit organisieren', minutes: 12, icon: 'target',
  short: 'Managementsystem für Informationssicherheit, Schutzbedarf und Risiko, angemessen oder wirksam, Standards und Schutzprofile: das Handwerkszeug für jedes Sicherheitsgutachten.',
  goals: [
    'Du erklärst, was ein Managementsystem für Informationssicherheit (ISMS) leistet und warum Sicherheit ein Kreislauf ist.',
    'Du unterscheidest Schutzbedarf, Risiko und Restrisiko.',
    'Du unterscheidest Angemessenheit und Wirksamkeit einer Maßnahme und erkennst beides in Gutachten und Testaten wieder.',
    'Du ordnest ISO/IEC 27001, IT-Grundschutz, Common Criteria und C5 ein.'
  ],
  pre: ['krypto'],
  key: [
    'Technik allein macht nicht sicher. Ein ISMS sorgt dafür, dass Sicherheit geplant, umgesetzt, geprüft und verbessert wird.',
    'Schutzbedarf fragt, wie schlimm ein Schaden wäre. Risiko verbindet Schaden und Wahrscheinlichkeit. Was nach allen Maßnahmen bleibt, ist Restrisiko und muss bewusst getragen werden.',
    'Angemessen heißt: Die Maßnahme passt zum Risiko und ist richtig eingerichtet. Wirksam heißt: Sie funktioniert im Alltag tatsächlich.',
    'Zwei Fragen begleiten jedes Gutachten: Ist es richtig gebaut? Und gibt es einen gelebten Prozess, der es richtig hält?'
  ],
  html: `
<p class="memo">Kryptografie und Zertifikate sind Werkzeuge. Ob sie richtig eingesetzt werden, entscheidet die Organisation: Wer ist verantwortlich, wie werden Risiken bewertet, und wie wird geprüft, ob Maßnahmen wirken? Genau darauf schaut ein Sicherheitsgutachten.</p>
<h2>Ein Managementsystem für Sicherheit</h2>
<p>Ein Managementsystem für Informationssicherheit (ISMS) umfasst die Regeln, Rollen und Abläufe, mit denen eine Organisation ihre Informationssicherheit steuert. Bekannte Rahmenwerke sind die internationale Norm ISO/IEC 27001 und der IT-Grundschutz des BSI. Beide verstehen Sicherheit als laufenden Prozess. Der BSI-Standard 200-1 beschreibt ihn als Kreislauf aus Planen, Umsetzen, Prüfen und Verbessern (PDCA). ISO/IEC 27001 nennt dieses Modell laut BSI nicht mehr ausdrücklich, die Abläufe lassen sich aber weiter danach ordnen ${S('bsi-200-1')}.</p>
<ol class="steps">
<li><b>Planen:</b> Geltungsbereich festlegen, Werte und ihren Schutzbedarf bestimmen, Risiken bewerten, Maßnahmen auswählen.</li>
<li><b>Umsetzen:</b> Maßnahmen einführen, Verantwortliche benennen, Mitarbeitende schulen.</li>
<li><b>Prüfen:</b> Wirken die Maßnahmen? Interne Audits, Kennzahlen, Auswertung von Vorfällen.</li>
<li><b>Verbessern:</b> Abweichungen beheben und den nächsten Durchlauf besser planen.</li>
</ol>
<h2>Schutzbedarf, Risiko, Restrisiko</h2>
<div class="cards">
<div class="card"><h4>Schutzbedarf</h4><p>Wie schlimm wäre es, wenn Vertraulichkeit, Integrität oder Verfügbarkeit verletzt würden? Der IT-Grundschutz unterscheidet dafür die Kategorien normal, hoch und sehr hoch ${S('bsi-200-2')}.</p></div>
<div class="card"><h4>Risiko</h4><p>Verbindet die Höhe eines möglichen Schadens mit der Wahrscheinlichkeit, dass er eintritt. Eine Maßnahme senkt die Wahrscheinlichkeit, den Schaden oder beides.</p></div>
<div class="card"><h4>Restrisiko</h4><p>Was nach allen Maßnahmen bleibt. Es verschwindet nie ganz. Die Leitung muss es kennen und bewusst tragen.</p></div>
</div>
<h2>Angemessen und wirksam</h2>
<p>Zwei Wörter, die in jedem Gutachten vorkommen und Verschiedenes meinen:</p>
<div class="cards">
<div class="card"><h4>Angemessen</h4><p>Die Maßnahme passt zum Risiko und ist richtig gestaltet und eingerichtet. Prüfen lässt sich das an Konzepten, Konfigurationen und Gesprächen.</p></div>
<div class="card"><h4>Wirksam</h4><p>Die Maßnahme funktioniert im Alltag tatsächlich und dauerhaft. Prüfen lässt sich das nur an Belegen aus dem Betrieb, etwa Protokollen, Tickets oder Stichproben.</p></div>
</div>
<p>Die Richtlinie der gematik zur Prüfung der Sicherheitseignung verlangt für den Status „umgesetzt“, dass alle Maßnahmen vollständig, wirksam und angemessen sind ${S('rl-pruefsicheig')}. Dieselbe Unterscheidung steckt im C5-Testat des BSI für Cloud-Dienste: Ein Testat vom Typ 1 bestätigt, dass die Kontrollen zum Prüfzeitpunkt angemessen gestaltet und eingerichtet sind. Ein Testat vom Typ 2 bestätigt zusätzlich, dass sie über einen Prüfzeitraum wirksam waren, typischerweise sechs oder zwölf Monate ${S('bsi-c5-intro')}.</p>
<h2>Woran Sicherheitsgutachten ansetzen</h2>
<p>Sicherheitsgutachten in der TI schauen vor allem auf die Betriebsumgebung und die Prozesse der Informationssicherheit ${S('rl-pruefsicheig')}. Welche Anforderungen gelten, steht im Steckbrief. Häufige Themen sind, als eigene Zusammenstellung dieser Lernwelt:</p>
<ul>
<li>Rollen und Verantwortlichkeiten, Sicherheitsleitlinie und Sicherheitskonzept</li>
<li>Risikomanagement mit dokumentierter Bewertung und Behandlung</li>
<li>Sichere Entwicklung: Anforderungen, Code-Reviews, Tests und Freigaben</li>
<li>Schwachstellen- und Patchmanagement</li>
<li>Protokollierung, Erkennung und Behandlung von Sicherheitsvorfällen</li>
<li>Zutritts-, Zugangs- und Zugriffsschutz, Umgang mit Schlüsseln</li>
<li>Steuerung von Dienstleistern</li>
<li>Notfallmanagement, Datensicherung und Wiederherstellung</li>
</ul>
<h2>Standards und Nachweise einordnen</h2>
<div class="tw"><table>
<tr><th>Rahmen</th><th>Worum es geht</th><th>Bezug zur TI</th></tr>
<tr><td><b>ISO/IEC 27001</b></td><td>Internationale Norm für ein ISMS. Zertifiziert wird die Organisation.</td><td>Ein ISO/IEC-27001-Lead-Auditor einer akkreditierten Zertifizierungsstelle erfüllt eine der Grundqualifikationen für Sicherheitsgutachter ${S('rl-pruefsicheig')}.</td></tr>
<tr><td><b>IT-Grundschutz</b></td><td>Methode und Kompendium des BSI für ein ISMS.</td><td>Auch ein ISO-27001-Auditor auf Basis von IT-Grundschutz erfüllt diese Grundqualifikation ${S('rl-pruefsicheig')}.</td></tr>
<tr><td><b>Common Criteria</b></td><td>Internationaler Standard, nach dem ein Produkt gegen ein Schutzprofil geprüft wird. Zertifiziert wird das Produkt.</td><td>Das BSI hat Schutzprofile für Konnektor, Kartenterminals, mobile Kartenterminals und das Kartenbetriebssystem herausgegeben ${S('bsi-pp-ehealth')}. Der Konnektor braucht eine solche Zertifizierung ${S('spec-kon')}.</td></tr>
<tr><td><b>C5</b></td><td>Kriterienkatalog des BSI für Cloud-Dienste, geprüft nach dem Prüfstandard ISAE 3000. Das Ergebnis ist ein Testat.</td><td>Nach § 393 SGB V Voraussetzung, um Gesundheitsdaten in der Cloud zu verarbeiten ${S('bsi-c5-intro', 'sgbv-393')}.</td></tr>
</table></div>
${BOX(`<p><b>Ist es richtig gebaut?</b> Das fragt vor allem das Produktgutachten, bis hin zu Quellcode-Analyse und Penetrationstest.</p><p><b>Gibt es einen gelebten Prozess, der es richtig hält?</b> Das fragt vor allem das Sicherheitsgutachten, mit Unterlagen, Befragungen und Stichproben aus dem Betrieb.</p>`, 'Zwei Fragen für jedes Gutachten')}
${GUT(`<p>Lass dir Wirksamkeit an Belegen aus dem Betrieb zeigen, nicht nur an Dokumenten. Ein Patchprozess ist erst dann wirksam, wenn die Tickets der letzten Monate zeigen, dass kritische Updates fristgerecht eingespielt wurden.</p>`)}
`,
  narration: `Kryptografie und Zertifikate sind Werkzeuge. Ob sie richtig eingesetzt werden, entscheidet die Organisation.
Dafür gibt es das Managementsystem für Informationssicherheit, kurz ISMS. Es umfasst Regeln, Rollen und Abläufe. Bekannte Rahmenwerke sind die Norm ISO 27001 und der IT-Grundschutz des BSI. Sicherheit wird dort als Kreislauf verstanden: planen, umsetzen, prüfen und verbessern.
Drei Begriffe solltest du sicher unterscheiden. Der Schutzbedarf fragt, wie schlimm ein Schaden wäre. Das Risiko verbindet diesen Schaden mit der Wahrscheinlichkeit, dass er eintritt. Und das Restrisiko ist das, was nach allen Maßnahmen bleibt. Die Leitung muss es kennen und bewusst tragen.
Zwei weitere Wörter kommen in jedem Gutachten vor. Angemessen heißt: Die Maßnahme passt zum Risiko und ist richtig eingerichtet. Wirksam heißt: Sie funktioniert im Alltag tatsächlich. Die gematik verlangt für eine umgesetzte Anforderung beides. Und beim Cloud-Testat C5 bestätigt Typ eins die Angemessenheit zu einem Zeitpunkt, Typ zwei zusätzlich die Wirksamkeit über einen Zeitraum.
Zum Schluss zwei Fragen, die dich durch jedes Gutachten begleiten: Ist es richtig gebaut? Und gibt es einen gelebten Prozess, der es richtig hält?`,
  quiz: [
    { q: 'Was unterscheidet „angemessen“ von „wirksam“?', a: ['Nichts, beides meint dasselbe', 'Angemessen: passt zum Risiko und ist richtig eingerichtet. Wirksam: funktioniert im Alltag tatsächlich', 'Angemessen bezieht sich nur auf die Kosten'], c: 1, e: 'Für den Status „umgesetzt“ verlangt die gematik beides, dazu Vollständigkeit.' },
    { q: 'Ein Cloud-Anbieter legt ein C5-Testat vom Typ 1 vor. Was belegt es?', a: ['Dass die Kontrollen über zwölf Monate wirksam waren', 'Dass die Kontrollen zum Prüfzeitpunkt angemessen gestaltet und eingerichtet sind', 'Dass das Produkt nach Common Criteria zertifiziert ist'], c: 1, e: 'Die Wirksamkeit über einen Zeitraum belegt erst ein Testat vom Typ 2.' },
    { q: 'Was ist ein Restrisiko?', a: ['Ein Risiko, das noch nicht bewertet wurde', 'Das Risiko, das nach allen Maßnahmen bleibt und bewusst getragen werden muss', 'Jedes Risiko unter einem Prozent'], c: 1, e: 'Keine Maßnahme senkt ein Risiko auf null.' },
    { q: 'Wogegen wird ein Konnektor nach Common Criteria geprüft?', a: ['Gegen ein Schutzprofil', 'Gegen den C5-Katalog', 'Gegen die ISO/IEC 27001'], c: 0, e: 'Das BSI hat Schutzprofile unter anderem für Konnektor, Kartenterminals und Kartenbetriebssystem herausgegeben.' }
  ],
  sources: ['bsi-200-1', 'bsi-200-2', 'rl-pruefsicheig', 'bsi-c5-intro', 'bsi-pp-ehealth', 'spec-kon', 'sgbv-393']
});
