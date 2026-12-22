"""„Wie geht es dir heute?“ – je Befinden zwei bis drei Mini-Schritte aus der Broschüre.
Ziel: (Kapitel-Slug, Anfang der Überschrift); None = ohne Link. Ampel wie im Kapitel, None bei Ratschlägen ohne eigene Studienlage."""

BEFINDEN = [
    ("muede", "😴", "müde", [
        ("Morgens zuerst ans Fenster oder raus ins Tageslicht.", ("bewegung-schlaf", "Fester Wecker, auch am Wochenende"), "y"),
        ("Koffein im Blick: höchstens 200 mg am Tag, am besten vor dem Mittag.", ("bewegung-schlaf", "Koffein-Rechner"), "g"),
        ("Dauernd müde, blass und außer Atem? Lass dein Eisen prüfen.", ("krankheiten", "Müde, blass, außer Atem"), None),
    ]),
    ("uebel", "🤢", "übel", [
        ("Klein und oft essen, lieber trocken und mild.", ("krankheiten", "Trocken und mild"), None),
        ("In kleinen Schlückchen trinken, oft ist Kaltes leichter.", ("krankheiten", "Trinken in Schlückchen"), None),
        ("Kaum noch etwas behalten? Bitte heute noch anrufen.", ("krankheiten", "Wegweiser: Wann rufe ich an?"), None),
    ]),
    ("unruhig", "😟", "unruhig", [
        ("Gedanken parken: 5 Minuten aufschreiben, was dich beschäftigt.", ("bewegung-schlaf", "Gedanken parken"), "o"),
        ("Erzähl einer vertrauten Person, was dich beschäftigt.", None, None),
        ("Wenn die Sorgen bleiben: Du musst da nicht allein durch.", ("krankheiten", "Nicht jede Schwangerschaft fühlt sich glücklich an"), None),
    ]),
    ("schlaf", "🌙", "schlecht geschlafen", [
        ("Heute Abend: Bett nur zum Schlafen. Nach 20 wachen Minuten kurz aufstehen.", ("bewegung-schlaf", "Bett = Schlafplatz"), "y"),
        ("Ab der 28. Woche auf der Seite einschlafen, Kissen zwischen die Knie.", ("bewegung-schlaf", "Auf der Seite einschlafen"), "y"),
        ("Nachmittags lieber ohne Kaffee.", ("bewegung-schlaf", "Koffein-Rechner"), "g"),
    ]),
    ("energie", "💪", "voller Energie", [
        ("Nach dem Essen 10 Minuten spazieren gehen.", ("bewegung-schlaf", "Der Verdauungs-Spaziergang"), "y"),
        ("10 sanfte Züge mit dem Theraband.", ("bewegung-schlaf", "Theraband zur Lieblingsserie"), "g"),
        ("Plane dir eine neue Mini-Gewohnheit.", ("garten", "gewohnheiten"), None),
    ]),
    ("hunger", "🍫", "Heißhunger", [
        ("Zuerst Gemüse, dann der Rest des Tellers.", ("ernaehrung", "Sanft für den Blutzucker"), "o"),
        ("Tausche schnelle Kohlenhydrate gegen ganze Körner.", ("ernaehrung", "Die GI-Liste zum Nachschlagen"), None),
        ("Probier den Teller-Baukasten aus.", ("teller", ""), None),
    ]),
]
