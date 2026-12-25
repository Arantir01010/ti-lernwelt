TI.stage({ n: 0, title: 'Orientierung', sub: 'Worum es geht, wie du hier lernst und wie die TI als Ganzes aussieht.' });

TI.module({
  id: 'start-hier', stage: 0, order: 1, title: 'So lernst du hier', minutes: 6, icon: 'compass',
  short: 'Aufbau der Lernwelt, Markierungen, Fortschritt, Sprecher und wie die Inhalte geprüft wurden.',
  goals: [
    'Du kennst die acht Stufen und weißt, warum sie in dieser Reihenfolge kommen.',
    'Du erkennst Quellenverweise, ungeprüfte Aussagen und Prüfblick-Kästen.',
    'Du weißt, wo du einsteigst, wenn du die TI schon kennst.'
  ],
  pre: [],
  key: [
    'Die Stufen bauen aufeinander auf: erst Spielregeln und Sicherheitsgrundlagen, dann Identitäten und Anwendungen, zuletzt Zulassung, Gutachten und Praxis.',
    'Verbindlich sind immer die Originaldokumente. Gestrichelt markierte Aussagen sind nicht gegen eine Primärquelle geprüft.',
    'Wer die TI kennt, liest zuerst die Grundbegriffe der Zulassung in Stufe 1 und macht dann mit Stufe 6 weiter.'
  ],
  html: `
<p class="memo">Diese Lernwelt führt dich in acht Stufen, gezählt von 0 bis 7, von den Grundlagen der Telematikinfrastruktur (TI) bis zu der Frage, wie eine Krankenkasse eine ePA-App zugelassen an den Markt bringt und was Gutachterinnen und Gutachter dabei prüfen.</p>
<h2>Für wen ist das gedacht?</h2>
<p>Für alle, die TI-Projekte fachlich begleiten wollen: Beraterinnen und Berater von Krankenkassen, angehende Sicherheitsgutachter, Projektleitungen bei Herstellern und Betreibern. Das Niveau entspricht etwa dem zweiten Semester Informatik: Du solltest wissen, was ein Client, ein Server und eine Verschlüsselung grob sind. Alles andere wird erklärt.</p>
<h2>Die acht Stufen</h2>
<ol class="steps" style="counter-reset:s -1">
<li><b>Orientierung:</b> die TI als Landkarte, damit du jedes spätere Detail einordnen kannst.</li>
<li><b>Spielregeln:</b> wer entscheidet (Gesetz, gematik, BSI), wo die Anforderungen stehen (Spezifikationen und Steckbriefe) und die Grundbegriffe der Zulassung, die alle späteren Module brauchen.</li>
<li><b>Sicherheitsgrundlagen:</b> Kryptografie kompakt, die PKI der TI und wie Informationssicherheit organisiert wird. Ohne diese Begriffe versteht man keine Karte, keinen Fachdienst und kein Sicherheitsgutachten.</li>
<li><b>Identität und Zugang:</b> Karten, GesundheitsID und die Wege in die TI (Konnektor, TI-Gateway, Basis-Consumer).</li>
<li><b>Anwendungen:</b> Versichertenstammdaten, KIM, E-Rezept, ePA, TI-Messenger und weitere.</li>
<li><b>TI 2.0:</b> Zero Trust (ZETA), Nachweis des Patientenkontakts (PoPP), VSDM 2.0 und neue Identitäten.</li>
<li><b>Zulassung und Gutachten:</b> Verfahren der gematik, Gutachten bewerten, der Weg vom Gutachten zur Bestätigung, BSI TR-03161 und C5.</li>
<li><b>Praxis:</b> Roadmap lesen und Gutachten planen, der Weg einer ePA-App an den Markt, Werkzeugkasten, Abschlussquiz.</li>
</ol>
<p>Warum diese Reihenfolge? Die Stufen bauen aufeinander auf. Ein Beispiel: VSDM 2.0 braucht ZETA und PoPP, deshalb steht es in Stufe 5 nach diesen beiden. Die Roadmap steht am Ende, weil man sie erst mit Wissen über Zulassungen sinnvoll für die Gutachtenplanung lesen kann. Wo ein Modul doch einmal vorgreift, verweist es auf das Modul, das den Begriff erklärt.</p>
${BOX(`<p>Du kennst die TI schon? Lies zuerst das Modul ${ML('grundbegriffe', 'Grundbegriffe der Zulassung')} in Stufe 1 und mach dann mit <b>Stufe 6: Zulassung und Gutachten</b> weiter. Jedes Modul nennt oben sein Vorwissen. Über diese Hinweise springst du gezielt zurück, wenn dir etwas fehlt.</p>`, 'Einstieg für Erfahrene')}
${BOX(`<p>Die Lernwelt bereitet auf zwei Rollen vor: Projekte <b>begleiten</b>, etwa als Beraterin oder Berater einer Krankenkasse, und Gegenstände <b>begutachten</b>. Beim selben Gegenstand schließen sich beide Rollen aus: Wer ihn in den 24 Monaten vor der Prüfung beraten oder mitgestaltet hat, kann für ihn keine Unabhängigkeitserklärung abgeben und ihn deshalb nicht begutachten ${S('rl-pruefsicheig')}. Wer begleitet, nutzt das Wissen über Gutachten, um Nachweise rechtzeitig und vollständig vorzubereiten.</p>`, 'Begleiten oder begutachten?')}
<h2>So ist jedes Modul aufgebaut</h2>
<ul>
<li><b>Lernziele</b> und <b>Vorwissen</b> stehen oben.</li>
<li>Der Text ist in Abschnitte gegliedert. Rechts (auf dem Smartphone über „Module“) findest du das Inhaltsverzeichnis.</li>
<li><b>Vertiefungen</b> sind eingeklappt. Du brauchst sie nicht für das Quiz, aber für die Praxis.</li>
<li>Bei Produkten zeigt eine Tabelle <b>„Zulassung und Nachweise auf einen Blick“</b>, wer was beantragt und nachweist. Wie man sie liest, erklärt das Modul ${ML('grundbegriffe', 'Grundbegriffe der Zulassung')}.</li>
<li><b>„Das Wichtigste“</b> fasst das Modul in wenigen Sätzen zusammen. Danach kommt ein kurzes Quiz.</li>
</ul>
<h2>Markierungen im Text</h2>
<ul>
<li>Hochgestellte Zahlen ${S('gemspec')} verweisen auf Quellen. Ein Klick zeigt Titel, Version und Link.</li>
<li>${U('Gestrichelt unterstrichene Aussagen', 'Beispiel für eine ungeprüfte Aussage. Hier steht jeweils, warum sie nicht geprüft werden konnte.')} sind plausibel, aber nicht gegen eine Primärquelle geprüft. Ein Klick zeigt den Grund. Vor einer Verwendung im Gutachten unbedingt im Original nachlesen.</li>
<li>Kästen mit der Überschrift <b>Prüfblick</b> zeigen, worauf man in Prüfung und Begleitung achtet.</li>
<li>Kästen mit <b>Achtung</b> warnen vor typischen Missverständnissen.</li>
</ul>
<h2>Wie die Inhalte geprüft wurden</h2>
<p>Jede Aussage wurde, wo möglich, in zwei getrennten Durchgängen gegen eine Primärquelle geprüft: Gesetzestexte, Spezifikationen, Steckbriefe und Verfahrensbeschreibungen der gematik, Veröffentlichungen von BSI, BMG und EU. Im Quellenverzeichnis steht zu jeder Quelle die geprüfte Version. Sekundärquellen wie Presseberichte sind als solche gekennzeichnet und werden nur verwendet, wo es keine Primärquelle gibt. Stand der Recherche ist Dezember 2026.</p>
<h2>Fortschritt und Sprecher</h2>
<p>Ein Modul gilt als erledigt, wenn du es abhakst oder sein Quiz mit mindestens 70 Prozent bestehst. Der Fortschritt bleibt nur in deinem Browser. Mit „Anhören“ liest die Sprachausgabe deines Browsers den Sprechertext vor. Wenn vorproduzierte Audiodateien vorhanden sind, werden diese verwendet.</p>
${WARN(`<p>Das hier ist Lernmaterial, keine offizielle Veröffentlichung. Verbindlich sind die Dokumente der gematik, des BSI und die Gesetze in der jeweils gültigen Fassung. Spezifikationen ändern sich mit jedem Release.</p>`)}
`,
  narration: `Willkommen in der TI-Lernwelt. Hier lernst du Schritt für Schritt, wie die Telematikinfrastruktur des deutschen Gesundheitswesens aufgebaut ist, welche Produkte es gibt und wie sie zugelassen werden.
Die Lernwelt hat acht Stufen, gezählt von null bis sieben. In Stufe null bekommst du eine Landkarte der TI. In Stufe eins lernst du die Spielregeln: wer entscheidet, wo die Anforderungen stehen und welche Grundbegriffe der Zulassung du überall brauchst. In Stufe zwei geht es um Kryptografie, Zertifikate und die Organisation von Informationssicherheit, denn darauf baut alles Weitere auf. Stufe drei behandelt Karten, die GesundheitsID und die Wege in die TI, Stufe vier die großen Anwendungen wie E-Rezept und elektronische Patientenakte und Stufe fünf die TI 2.0 mit Zero Trust.
In den letzten beiden Stufen wird es praktisch. In Stufe sechs verstehst du Zulassungsverfahren, lernst Gutachten zu bewerten und kennst die Technische Richtlinie TR-03161 des BSI. In Stufe sieben liest du die Roadmap der gematik und gehst den kompletten Weg einer ePA-App an den Markt.
Achte auf die Markierungen. Hochgestellte Zahlen sind Quellen. Gestrichelt unterstrichene Aussagen sind nicht gegen eine Primärquelle geprüft. Und in den Kästen mit der Überschrift Prüfblick erfährst du, worauf man in einer Prüfung achtet.
Wenn du die TI schon kennst, lies zuerst die Grundbegriffe der Zulassung und beginne dann mit Stufe sechs.`,
  quiz: [
    { q: 'Was bedeutet eine gestrichelte Unterstreichung im Text?', a: ['Ein wichtiger Fachbegriff', 'Die Aussage ist nicht gegen eine Primärquelle geprüft', 'Ein Link auf ein anderes Modul'], c: 1, e: 'Solche Aussagen vor der Verwendung immer im Original prüfen. Ein Klick zeigt den Grund.' },
    { q: 'Warum steht VSDM 2.0 erst in Stufe 5?', a: ['Weil es unwichtig ist', 'Weil es ZETA und PoPP voraussetzt, die dort vorher erklärt werden', 'Weil es erst 2030 kommt'], c: 1, e: 'Die Stufen bauen aufeinander auf. Wo ein Modul vorgreift, verweist es auf das erklärende Modul.' },
    { q: 'Was zeigt ein Kasten mit der Überschrift „Prüfblick“?', a: ['Eine Werbung', 'Worauf du beim Begleiten oder Begutachten besonders achten solltest', 'Eine Zusammenfassung des Gesetzes'], c: 1, e: 'Prüfblick-Kästen übersetzen den Stoff in die Sicht der Begutachtung.' }
  ],
  sources: ['gemspec', 'rl-pruefsicheig']
});

TI.module({
  id: 'ueberblick', stage: 0, order: 2, title: 'Die TI als Landkarte', minutes: 12, icon: 'map',
  short: 'Fünf Zonen, die wichtigsten Bausteine und animierte Kartenszenen in einer 3D-Karte.',
  goals: [
    'Du kannst die fünf Zonen der TI benennen und jedem Baustein eine Zone zuordnen.',
    'Du verfolgst eine Kartenszene, etwa das E-Rezept, über alle beteiligten Bausteine.',
    'Du weißt, warum man vor jeder Prüfung die Systemgrenze zeichnet.'
  ],
  pre: ['start-hier'],
  key: [
    'Die TI ist ein Verbund: Karten und Apps, Primärsysteme, Zugänge, zentrale Dienste und Fachdienste.',
    'Rechtsgrundlage ist das Elfte Kapitel des SGB V (§§ 306 ff.).',
    'Die Krankenkasse ist an vielen Stellen beteiligt: eGK, Stammdaten, ePA mit App, GesundheitsID und KIM.',
    'Vor jeder Prüfung steht die Frage: Was gehört zum Prüfgegenstand, was ist Umgebung?'
  ],
  html: `
<p class="memo">Die TI ist kein einzelnes System, sondern ein Verbund: Karten und Apps bei den Menschen, Primärsysteme und Zugänge in den Einrichtungen, zentrale Dienste der Plattform und die Fachdienste der Anwendungen.</p>
<p>Geregelt ist die Telematikinfrastruktur im Elften Kapitel des SGB V. § 306 beschreibt sie als interoperable und kompatible Informations-, Kommunikations- und Sicherheitsinfrastruktur und unterscheidet dezentrale Teile, zentrale Teile und die Anwendungsinfrastruktur ${S('sgbv-306')}. Die gematik spezifiziert die TI, lässt Komponenten, Dienste und Anbieter zu und beauftragt Betreiber für zentrale Dienste ${S('kpt-zul')}.</p>
<h2>Die Karte</h2>
${MAP3D('', [])}
<h2>Fünf Zonen</h2>
<div class="cards">
<div class="card"><h4>Versicherte</h4><p>eGK, GesundheitsID, ePA-App der Krankenkasse, E-Rezept-App. Die Apps erreichen ihre Fachdienste über das Internet, geschützt durch Anmeldung und einen verschlüsselten Kanal.</p></div>
<div class="card"><h4>Einrichtungen, Kasse</h4><p>Primärsysteme in Praxis (PVS), Apotheke (AVS) und Krankenhaus (KIS), Kartenterminals, Heilberufsausweis (HBA) und Institutionskarte (SMC-B). Auch die Systeme der Krankenkasse stehen hier, denn sie nutzen die TI ebenfalls von außen über einen Zugang.</p></div>
<div class="card"><h4>TI-Zugang</h4><p>Konnektor in der Praxis, TI-Gateway im Rechenzentrum, Basis-Consumer für Kostenträger. Mit der TI 2.0 kommt Zero Trust dazu: Ein ZETA-Guard vor einem Dienst prüft jede einzelne Anfrage, zuerst bei VSDM 2.0 und beim PoPP-Dienst.</p></div>
<div class="card"><h4>Plattform, Identitäten</h4><p>PKI mit Vertrauensliste, Verzeichnisdienst, IDP-Dienst, Federation Master, PoPP-Dienst, Namensauflösung und Zeit. Dazu der sektorale IdP für die GesundheitsID, den jede Kasse selbst bereitstellt.</p></div>
<div class="card"><h4>Fachdienste</h4><p>ePA-Aktensysteme, E-Rezept-Fachdienst, KIM- und TI-Messenger-Fachdienste, Fachdienste der Krankenkassen für die Versichertenstammdaten.</p></div>
</div>
<p>Mit <b>Anwendungen</b> meint diese Lernwelt alles, was Versorgung oder Kommunikation über die TI digital macht: Versichertenstammdaten, E-Rezept, ePA, KIM und TI-Messenger. Gematik-Dokumente unterscheiden teils enger und nennen nur bestimmte davon Fachanwendungen. Das spielt etwa beim Basis-Consumer eine Rolle: Gedacht ist er für KIM und den Verzeichnisdienst, seine Spezifikation schließt Fachanwendungen aus, und beim E-Rezept für DiGA dient er der Kasse trotzdem als Netzzugang. Achte deshalb beim Lesen eines Steckbriefs auf die genaue Wortwahl.</p>
${BOX(`<ul>
<li><b>Karten:</b> Sie gibt die eGK an ihre Versicherten aus ${S('sgbv-291')}.</li>
<li><b>Stammdaten:</b> Sie betreibt, selbst oder über einen Dienstleister, den Fachdienst für die Versichertenstammdaten ${S('kpt-zul')}.</li>
<li><b>ePA:</b> Sie bietet ihren Versicherten die ePA und eine ePA-App an ${S('sgbv-342')}. Das Aktensystem betreibt ein Betreiber, die Kasse ist Anbieterin.</li>
<li><b>Identität:</b> Sie stellt auf Verlangen eine GesundheitsID bereit ${S('sgbv-291')}.</li>
<li><b>Kommunikation:</b> Sie empfängt etwa die elektronische Arbeitsunfähigkeitsbescheinigung über KIM ${S('sgbv-295')}, angebunden über den Basis-Consumer.</li>
</ul>`, 'Wo steht die Krankenkasse?')}
<h2>Was die Karte vereinfacht</h2>
<ul>
<li>Jeder Baustein steht einmal da, auch wenn es ihn mehrfach gibt. Aktensysteme, KIM-Fachdienste, Messenger-Server und sektorale IdPs haben mehrere Betreiber.</li>
<li>PKI, Namensauflösung, Zeitdienst und das zentrale Netz fehlen auf der Karte, obwohl fast jede Verbindung sie braucht.</li>
<li>Kartenterminal, KIM-Clientmodul und Intermediär sind keine eigenen Bausteine. Sie stecken in Praxis, TI-Zugang und VSDM 1.</li>
<li>Die Kartenszenen zeigen den Konnektor. Mit einem TI-Gateway laufen sie genauso ab.</li>
</ul>
<h2>Probier die Kartenszenen aus</h2>
<p>Wähle in der Karte eine Kartenszene, etwa „E-Rezept“ oder „ePA-Zugriff in der Praxis“. Die Datenpakete laufen Schritt für Schritt über die beteiligten Bausteine. Wählst du einen Baustein, zeigt die Karte eine Kurzbeschreibung und einen Link zum passenden Modul. Keine Sorge, wenn dir noch nicht alle Begriffe etwas sagen: Jeder Baustein bekommt später ein eigenes Modul.</p>
<h2>Vom Baustein bis zur Anforderung</h2>
<p>Die Karte hier ist eine kleine Fassung der <a href="#karte">Landkarte</a>. Dort öffnest du jeden Baustein in drei Ebenen. Ebene 1 zeigt den Baustein mit seinen Teilen. Ebene 2 zeigt einen Teil mit seinen wichtigsten Anforderungen der gematik, kurz AFOs, nach Gruppen geordnet. Ebene 3 zeigt eine einzelne AFO mit ihrem Dokument, einer Erklärung in eigenen Worten, dem Prüfverfahren und den Stellen, an denen sie sonst vorkommt, etwa im Simulator.</p>
<p>Der <a href="#simulator">Ablauf-Simulator</a> spielt Abläufe wie das E-Rezept für eine DiGA Schritt für Schritt durch: mit jeder Nachricht, den AFOs zu jedem Schritt und typischen Fehlerfällen. Alle AFOs der Lernwelt findest du mit Suche und Filtern im <a href="#afo">AFO-Verzeichnis</a>.</p>
${GUT(`<p>Bevor du irgendetwas prüfst, zeichne die <b>Systemgrenze</b>: Welche Bausteine gehören zum Prüfgegenstand, welche sind Umgebung? Im Gutachten muss eindeutig sein, ob etwa das Aktensystem, die App oder der Betrieb im Rechenzentrum begutachtet wird. Diese Karte ist eine gute Vorlage für die Skizze.</p>`)}
`,
  narration: `Stell dir die Telematikinfrastruktur als Landkarte mit fünf Zonen vor.
Links stehen die Versicherten mit ihrer Gesundheitskarte, ihrer GesundheitsID und den Apps. Daneben die Leistungserbringer: Praxen, Apotheken und Krankenhäuser mit ihren Primärsystemen, Kartenterminals und Ausweisen.
In der Mitte liegt der Zugang zur TI. Das ist ein Konnektor in der Praxis, ein TI-Gateway im Rechenzentrum oder, bei Krankenkassen, der Basis-Consumer. Mit der TI 2.0 kommt ein Zero-Trust-Zugang dazu, der vor einem Dienst jede einzelne Anfrage prüft, zuerst bei den Versichertenstammdaten und beim Nachweis des Patientenkontakts.
Dahinter liegt die zentrale Plattform: Zertifikate und Vertrauenslisten, der Verzeichnisdienst, die Föderation der Identitäten und der Dienst für den Nachweis des Patientenkontakts.
Ganz rechts die Fachdienste: ePA-Aktensysteme, der E-Rezept-Fachdienst, KIM, der TI-Messenger und die Stammdatendienste der Krankenkassen.
Und wo steht die Krankenkasse? Sie gibt die Gesundheitskarte aus, betreibt selbst oder über Dienstleister den Fachdienst für die Stammdaten, bietet ihren Versicherten die ePA und eine App an, stellt auf Wunsch die GesundheitsID bereit und empfängt zum Beispiel Arbeitsunfähigkeitsbescheinigungen über KIM.
Wähle in der Karte eine Szene und beobachte, welchen Weg die Daten nehmen. Jeden Baustein kannst du auf der Landkarte öffnen, über seine Teile bis zu den einzelnen Anforderungen der gematik. Im Ablauf-Simulator gehst du Abläufe Schritt für Schritt durch. Und merke dir für jede Prüfung: Zuerst wird die Systemgrenze gezeichnet.`,
  quiz: [
    { q: 'Wo ist die Telematikinfrastruktur gesetzlich geregelt?', a: ['Im BSI-Gesetz', 'Im Elften Kapitel des SGB V (§§ 306 ff.)', 'In der DSGVO'], c: 1, e: 'Die §§ 306 ff. SGB V regeln TI, gematik, Zulassung und Anwendungen.' },
    { q: 'Welche Komponente bindet eine Praxis klassisch an die TI an?', a: ['Der Konnektor', 'Der Verzeichnisdienst', 'Die ePA-App'], c: 0, e: 'Alternativ gibt es das TI-Gateway im Rechenzentrum.' },
    { q: 'Was gehört zu den Fachdiensten?', a: ['Kartenterminal', 'E-Rezept-Fachdienst', 'HBA'], c: 1, e: 'Kartenterminal und HBA gehören zur Umgebung der Leistungserbringer.' },
    { q: 'Welche Rolle hat die Krankenkasse bei der ePA?', a: ['Keine, die ePA gehört der gematik', 'Sie bietet ihren Versicherten die ePA und eine App an, das Aktensystem betreibt ein Betreiber', 'Sie entwickelt die Primärsysteme der Praxen'], c: 1, e: 'Die Kasse ist Anbieterin der ePA für ihre Versicherten. Mehr dazu in Stufe 4.' }
  ],
  sources: ['sgbv-306', 'kpt-zul', 'sgbv-291', 'sgbv-342', 'sgbv-295']
});
