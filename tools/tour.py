"""Inhalte der App-Vorstellung (Einführung beim ersten Öffnen)."""

# (Bild, Farbe, Überschrift, Text-HTML, Zusatz-HTML)
FOLIEN = [
    ("s01-familie-erwartet", "#f8d2b6", "Willkommen bei Klug versorgt",
     "<p class=\"t-unter\">Wissen, das trägt. Gewohnheiten, die wachsen.</p>"
     "<p>Schön, dass du da bist! Diese App begleitet dich durch die Schwangerschaft: mit Wissen, das auf Studien beruht, und mit kleinen Gewohnheiten, die in deinen Alltag passen.</p>"
     "<p>In ein paar Schritten zeigen wir dir, wie alles funktioniert.</p>", ""),
    ("e05-hebamme-hoerrohr", "#bcdcc6", "Sechs Kapitel",
     "<p><b>Ernährung &amp; Mikrobiom</b>, <b>Bewegung &amp; Schlaf</b>, <b>Nährstoffe &amp; Medikamente</b>, <b>Good to know</b> mit den großen Mythen und <b>Auf deinen Körper hören</b> zu Beschwerden wie Übelkeit, mit dem Wegweiser „Wann rufe ich an?“, und <b>Alles geregelt</b> mit Terminrechner und Fristen.</p>"
     "<p>Tipp auf ein Kapitel, um es zu lesen. Oben rechts öffnet <b>☰</b> das Inhaltsverzeichnis, und <b>←</b> bringt dich zurück zur Startseite.</p>", ""),
    ("e07-wenn-dann", "#f6dc94", "Antippen für mehr",
     "<p>Damit es nicht zu viel auf einmal wird, sind Hintergründe zugeklappt: <b>Die Studien dahinter</b>, <b>Für Fachpersonen</b> und der <b>Quellenabgleich</b>.</p>"
     "<p>Tipp auf einen Kasten mit Pfeil, wenn du mehr wissen möchtest. <span class=\"app-ql\">Gepunktet unterstrichene</span> Begriffe erklären sich kurz und führen dich zur passenden Stelle, egal in welchem Kapitel.</p>",
     '<div class="t-demo-mehr"><span>›</span> Die Studien dahinter <em>antippen für mehr</em></div>'),
    ("g01-mythen-detektivinnen", "#f3c0c9", "Suchen und finden",
     "<p>Auf der Startseite durchsucht das Suchfeld alle Kapitel auf einmal, zum Beispiel nach <i>Kaffee</i>, <i>Folsäure</i> oder <i>Seitenschlaf</i>.</p>"
     "<p>Ein Treffer springt direkt an die richtige Stelle und markiert das Wort gelb.</p>",
     '<div class="t-demo-suche">🔍 Koffein</div>'),
    ("e02-tellermodell", "#bcdcc6", "Mitmachen",
     "<p><b>Wie geht es dir heute?</b> Tipp an, wie du dich fühlst, und du bekommst zwei, drei kleine Schritte aus der Broschüre.</p>"
     "<p>Im <b>Teller-Baukasten</b> stellst du einen Teller zusammen und siehst, wie blutzuckerfreundlich er ist. Im <b>Mythen-Quiz</b> rätst du erst und erfährst dann, was stimmt.</p>"
     "<p>Mit <b>❓</b> merkst du dir beim Lesen Fragen. Unter <b>Meine Fragen</b> wartet die Liste für deinen nächsten Termin.</p>", ""),
    ("s06-hebamme-beraet", "#c6dfec", "Die Evidenz-Ampel",
     "<p>Unter jeder Aussage siehst du, wie gut sie belegt ist:</p>",
     '<p class="t-ampel"><span class="amp g">gut belegt</span> Leitlinien, große Studien und Übersichtsarbeiten sind sich einig.</p>'
     '<p class="t-ampel"><span class="amp y">teilweise belegt</span> Erste Hinweise oder Studien, die sich widersprechen.</p>'
     '<p class="t-ampel"><span class="amp o">kaum untersucht</span> Wenig Daten, eher Erfahrungswissen.</p>'),
    ("s11-wenn-dann", "#d7ccef", "Ausfüllen erlaubt",
     "<p>Alle Felder in den Kapiteln kannst du direkt antippen und beschreiben, Kreise und Kästchen hakst du mit einem Tipp ab.</p>"
     "<p><b>Alles bleibt nur auf deinem Handy.</b> Nichts wird verschickt. Im Garten kannst du eine Sicherung speichern.</p>", ""),
    ("e06-darmgarten", "#a9d8bf", "Dein Gewohnheitsgarten",
     "<p>Unter <b>Mein Garten</b> notierst du, was dir heute gelungen ist. Dafür bekommst du <b>Tropfen</b>, und <b>jeder Tag wird eine Pflanze</b>, die mit den Tropfen wächst.</p>",
     '<div class="t-pflanzen" aria-hidden="true"><i class="s0"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div>'
     '<ul class="t-tropfen"><li><b>10 Min. Bewegung</b> = 1 Tropfen <small>(bis 4)</small></li><li><b>Teller-Häkchen</b> = 1 Tropfen <small>(bis 6)</small></li>'
     '<li><b>Gewohnheit geschafft</b> = 2 Tropfen</li><li><b>Neue Pflanze gegessen</b> = 1 Tropfen <small>(bis 3)</small></li></ul>'
     '<p class="t-klein">5 Tropfen sind dein Tagesziel. Kein Kalorienzählen, kein Wiegen: notiert wird, was gelingt.</p>'),
    ("s12-mini-schritte", "#f6db82", "Die Gewohnheits-Werkstatt",
     "<p>Mit <b>+ Eigene Gewohnheit planen</b> baust du dir in 6 kurzen Schritten deinen Dranbleib-Plan:</p>",
     '<ol class="t-schritte"><li>Was möchtest du, und warum?</li><li>Klein anfangen: Mini-Version, Wenn-Dann, Wo</li><li>Was könnte dazwischenkommen? Plan B</li>'
     '<li>Passt das zu dir?</li><li>Kleine Erfolge feiern</li><li>Wer geht mit? (freiwillig)</li></ol>'
     '<p class="t-klein">Jeden Tag tippst du <b>✓ Geschafft</b> oder <b>🐣 Mini</b>. Die Mini-Version zählt voll. Höchstens drei Gewohnheiten auf einmal, denn eine reicht für den Anfang.</p>'),
    ("s08-seitenschlaf", "#d7ccef", "Kette, Pausen und Abzeichen",
     "<p>Die <b>Gewohnheits-Kette</b> zählt deine Gartentage. Ein ausgelassener Tag ist erlaubt, erst zwei hintereinander beenden sie.</p>"
     "<p>Bei Übelkeit, Krankheit oder vollen Tagen tippst du <b>🌙 Pause-Tag</b>. Dann wartet dein Garten, und die Kette bleibt.</p>",
     '<p class="t-klein">Für kleine Erfolge gibt es <b>Abzeichen</b>, zum Beispiel „Mini zählt“ oder „Wieder da“. Und sonntags lädt der <b>Wochenrückblick</b> zum Nachdenken ein.</p>'),
    ("e08-mama-baby-kuscheln", "#f3b9c8", "Bereit?",
     "<p>Tipp im Browser-Menü auf <b>„Zum Startbildschirm hinzufügen“</b>. Dann öffnet sich Klug versorgt wie eine App und funktioniert auch ohne Internet.</p>"
     "<p class=\"t-klein\">Die App ersetzt keine Beratung durch deine Hebamme oder Ärztin. Bei Warnzeichen wende dich bitte sofort an deine Praxis oder Klinik.</p>", ""),
]
GARTEN_START = 7   # Folie, mit der die Garten-Anleitung beginnt
