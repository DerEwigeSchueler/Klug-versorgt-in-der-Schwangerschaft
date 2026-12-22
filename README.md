# Klug versorgt – Web-App zur Schwangerschafts-Broschüre

Evidenzbasierte, liebevoll illustrierte Broschüre für Schwangere als Web-App (PWA):
Ernährung & Mikrobiom, Bewegung & Schlaf, Nährstoffe & Medikamente und „Good to know“ (Mythen & Wissenschaft); Sonderkapitel „Übelkeit & Krankheiten“ in Arbeit (nur mit `--mit-entwuerfen`).
Illustrationen: die „Kluglinge“ von Jasmin.

## Funktionen
- Startseite mit den sechs Kapiteln, Volltextsuche, „Wie geht es dir heute?“ und Mitmach-Seiten (Teller-Baukasten, Mythen-Quiz, Meine Fragen)
- Querverweise: Fachbegriffe (tools/begriffe.py) sind in allen Kapiteln antippbar, mit Kurzinfo und Sprung ins passende Kapitel
- Kästen wie „Für Fachpersonen“, „Die Studien dahinter“ und Quellenabgleich klappen erst auf Antippen auf
- Ausfüllfelder, Häkchen und Tracker speichern sich nur auf dem eigenen Gerät (localStorage)
- „Mein Garten“: Bewegung und Teller notieren, Wochenauswertung, Wochenrückblick, Abzeichen; jeder Tag wird eine Pflanze, Pause-Tage reißen nichts
- „Gewohnheits-Werkstatt“ nach der Checkliste „Volition fördern“: eigene Gewohnheit in 6 Schritten (Ziel & Warum, Mini-Version & Wenn-Dann, Hindernisse & Plan B, Selbstbild, Feiern, Wer geht mit?)
- Sanft animierte Kluglinge (respektiert „Bewegung reduzieren“)
- Offline nutzbar und auf dem Startbildschirm installierbar

## Aufbau
- `web/` – Startseite, Garten, Stylesheets und Skripte der App
- `tools/build.py` – liest die fertigen Kapitel (HTML) aus dem Projektordner ein und baut `docs/`
- `docs/` – fertige Seite, wird von GitHub Pages ausgeliefert (Einstellungen → Pages → Branch `main`, Ordner `/docs`)

## Neu bauen
```
pip install beautifulsoup4 cairosvg pillow
python3 tools/build.py /pfad/zum/projektordner
```

Hinweis: Die Broschüre ersetzt keine Beratung durch Hebamme oder Ärztin.
