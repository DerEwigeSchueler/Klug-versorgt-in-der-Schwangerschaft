#!/usr/bin/env python3
"""Baut die Web-App „Klug versorgt“ aus den fertigen Broschüren-Kapiteln.

Aufruf:  python3 tools/build.py [QUELLORDNER]
QUELLORDNER ist der Projektordner mit den Kapiteln (Standard: /mnt/project-files).
Ergebnis: docs/  (wird von GitHub Pages ausgeliefert)
"""
import json
import pathlib
import re
import shutil
import sys

from bs4 import BeautifulSoup, Comment

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
MIT_ENTWUERFEN = "--mit-entwuerfen" in sys.argv   # Kapitel, die Jasmin noch nicht freigegeben hat
SRC = pathlib.Path(ARGS[0] if ARGS else "/mnt/project-files")
OUT = ROOT / "docs"
WEB = ROOT / "web"

KAPITEL = [
    {
        "slug": "ernaehrung",
        "titel": "Ernährung & Mikrobiom",
        "unter": "Klug versorgt – für euch beide",
        "datei": "broschuere/kapitel-ernaehrung-mikrobiom/ernaehrung-mikrobiom.html",
        "bild": "e02-tellermodell",
        "farbe": "#bcdcc6",
        "zoom": True,
    },
    {
        "slug": "bewegung-schlaf",
        "titel": "Bewegung & Schlaf",
        "unter": "Kleine Schritte, ruhigere Nächte",
        "datei": "broschuere/kapitel-bewegung-schlaf/index.html",
        "bild": "s02-spaziergang-nach-dem-essen",
        "farbe": "#c6dfec",
        "zoom": False,
    },
    {
        "slug": "medikamente",
        "titel": "Nährstoffe & Medikamente",
        "unter": "Kleine Helfer, große Wirkung",
        "datei": "kapitel-medikamente/index.html",
        "bild": "m01-morgenroutine",
        "farbe": "#f6dc94",
        "zoom": False,
    },
    {
        "slug": "good-to-know",
        "titel": "Good to know",
        "unter": "Mythen & Wissenschaft",
        "datei": "broschuere/good-to-know/kapitel-good-to-know.html",
        "bild": "g01-mythen-detektivinnen",
        "farbe": "#f3c0c9",
        "zoom": True,
    },
    {
        "slug": "krankheiten",
        "titel": "Auf deinen Körper hören",
        "unter": "Beschwerden verstehen und gut begleitet sein",
        "datei": "broschuere/kapitel-schwangerschaftskrankheiten/index.html",
        "bild": "k01-wegweiser",
        "farbe": "#d7ccef",
        "zoom": "selbst",       # das Kapitel zoomt selbst (body{zoom:1.22}); App-Leiste gleicht nur aus
        "schnell": ("s2", "🧭 Wegweiser: Wann rufe ich an?"),
    },
]
KAPITEL.append({
    "slug": "organisatorisches",
    "titel": "Alles geregelt",
    "unter": "Termine, Fristen und Papierkram",
    "datei": "broschuere/kapitel-organisatorisches/index.html",
    "bild": "o01-alles-im-blick",
    "farbe": "#f6dc94",
    "zoom": True,
})
KAPITEL = [k for k in KAPITEL if MIT_ENTWUERFEN or not k.get("entwurf")]

# Kästen, die in der App zugeklappt erscheinen ("antippen für mehr")
EINKLAPPEN = [
    (".box.fach", "Für Fachpersonen"),
    (".studien", "Die Studien dahinter"),
    ("div.abgleich", "Quellenabgleich"),
    ("table.abgleich", "Quellenabgleich"),
    ("table.abgl", "Quellenabgleich"),
    ("ol.quellen", "Quellenliste"),
]

ILL = SRC / "broschuere/illustrationen/svg"


def text_of(el):
    t = el.get_text(" ", strip=True)
    return re.sub(r"\s+", " ", t)


def kurz(t, n=80):
    t = re.sub(r"\s+", " ", t).strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + " …"


def seiten(body):
    """Oberste Inhaltsabschnitte eines Kapitels (je Druckseite einer)."""
    main = body.find("main") or body
    return [c for c in main.find_all("section", recursive=False)]


def einklappen(soup, root):
    for sel, label in EINKLAPPEN:
        for el in root.select(sel):
            if el.find_parent("details"):
                continue
            kopf = el.find(["h3", "h4", "b", "span"], recursive=True)
            titel = label
            if kopf and sel in (".box.fach", ".studien"):
                k = text_of(kopf)
                if 3 < len(k) < 60:
                    titel = k
            d = soup.new_tag("details", attrs={"class": "app-mehr"})
            s = soup.new_tag("summary")
            s.string = titel
            el.wrap(d)
            d.insert(0, s)


def baue_kapitel(k, index):
    pfad = SRC / k["datei"]
    html = pfad.read_text(encoding="utf-8")
    soup = BeautifulSoup(html, "html.parser")

    # Externe Schriften und Artifact-spezifisches Speichern entfernen
    for l in soup.find_all("link"):
        if "fonts.g" in (l.get("href") or ""):
            l.decompose()
    for s in soup.find_all("script"):
        if "claude?.hot" in (s.string or ""):
            s.decompose()
    for m in soup.find_all("meta"):
        if (m.get("name") or "").startswith("claude:"):
            m.decompose()
    for c in soup.find_all(string=lambda x: isinstance(x, Comment)):
        c.extract()

    # Lokale Schriften
    for st in soup.find_all("style"):
        css = st.string or ""
        css = re.sub(r'url\("?(?:\.\./)*schriften/([\w-]+\.woff2)"?\)', r'url("../assets/fonts/\1")', css)
        st.string = css
    head = soup.head
    head.append(BeautifulSoup('<link rel="stylesheet" href="../assets/fonts.css">', "html.parser"))
    head.append(BeautifulSoup('<link rel="stylesheet" href="../assets/app.css"><link rel="stylesheet" href="../assets/kurzinfo.css">', "html.parser"))
    head.append(BeautifulSoup(
        '<link rel="manifest" href="../manifest.webmanifest"><meta name="theme-color" content="#fdf6ec">'
        '<link rel="apple-touch-icon" href="../assets/icons/icon-180.png"><link rel="icon" href="../assets/icons/icon-192.png">', "html.parser"))
    if not head.find("meta", attrs={"name": "viewport"}):
        head.append(BeautifulSoup('<meta name="viewport" content="width=device-width, initial-scale=1">', "html.parser"))
    if soup.title:
        soup.title.string = f'{k["titel"]} · Klug versorgt'

    body = soup.body
    body["data-kapitel"] = k["slug"]
    if k["zoom"]:
        soup.html["class"] = soup.html.get("class", []) + ["k-zoom"]
    if k["zoom"] == "selbst":
        soup.html["style"] = "--kz:1.22"

    inhalt = []
    for i, sec in enumerate(seiten(body), 1):
        sid = sec.get("id") or f"s{i}"
        sec["id"] = sid
        h = sec.find(["h1", "h2"])
        titel = text_of(h) if h else ""
        # Seiten ohne Text-Überschrift (z. B. Bildseiten) bekommen keinen Eintrag
        txt = re.sub(r"\s+", " ", " ".join(t for t in sec.find_all(string=True)
                                          if not t.find_parent(["svg", "script", "style"]) and not t.find_parent(class_="nur-druck"))).strip()
        if titel:
            inhalt.append({"id": sid, "t": kurz(titel, 70)})
        index.append({
            "k": k["slug"], "kt": k["titel"], "id": sid,
            "t": kurz(titel or k["titel"], 70), "x": txt,
        })

    einklappen(soup, body)
    # Bundesland-Karten: jede klappt nur ihr eigenes Land auf
    for inh in body.select("article.karte.land > .inhalt"):
        land = text_of(inh.find_parent("article").find("h3") or inh)
        d = soup.new_tag("details", attrs={"class": "app-mehr app-land"})
        sm = soup.new_tag("summary")
        sm.string = f"Was gilt in {land}?"
        inh.wrap(d)
        d.insert(0, sm)
    animiere(soup)

    # App-Leiste
    leiste = BeautifulSoup(f'''
<header class="app-leiste">
  <a class="app-knopf" href="../index.html" aria-label="Zur Startseite">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
  <div class="app-titel">{k["titel"]}</div>
  <button class="app-knopf" id="app-inhalt-knopf" aria-label="Inhalt" aria-expanded="false">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
  <a class="app-knopf" href="../garten.html" aria-label="Mein Garten: Bewegung und Essen notieren">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/></svg></a>
  <a class="app-knopf" href="../index.html#suche" aria-label="Suchen">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg></a>
</header>
<nav class="app-inhalt" id="app-inhalt" hidden>
  <div class="app-kl-lesen">{kl("07-sitzen-lesen", "kl")}</div>
  <h2>Inhalt</h2>
  <ol>{"".join(f'<li><a href="#{e["id"]}">{e["t"]}</a></li>' for e in inhalt)}</ol>
</nav>''', "html.parser")
    body.insert(0, leiste)
    body.append(BeautifulSoup(
        f'<footer class="app-fuss"><div class="app-kl-winken">{kl("04-einarmig-winken", "kl")}</div><a href="../index.html">← Zurück zu allen Kapiteln</a></footer>'
        '<script src="../assets/app.js" defer></script><script src="../assets/anim.js" defer></script>'
        '<script src="../assets/kurzinfo.js" defer></script><script src="../assets/fragen.js" defer></script>', "html.parser"))

    k["inhalt"] = inhalt
    k["soup"] = soup
    return soup


# ---------- Querverweise ----------
NICHT_IN = {"a", "h1", "h2", "h3", "h4", "summary", "script", "style", "svg", "button", "label",
            "input", "textarea", "option", "title", "mark", "output", "nav", "header", "footer"}


def ziel_finden(slug, ueberschrift):
    """Sprungziel (Datei, Anker, Titel) zu einer Überschrift; None, wenn es sie nicht gibt."""
    if slug == "garten":
        return ("garten.html", ueberschrift, "Mein Garten", None)
    k = next((k for k in KAPITEL if k["slug"] == slug), None)
    if not k:
        return None
    soup = k["soup"]
    for h in soup.find_all(["h1", "h2", "h3", "h4"]):
        if h.find_parent(["header", "nav", "details"]) and not h.find_parent("section"):
            continue
        if text_of(h).startswith(ueberschrift):
            sec = h.find_parent("section")
            erstes = sec.find(["h1", "h2"]) if sec else None
            if erstes is h and sec.get("id"):
                anker = sec["id"]
            else:
                anker = h.get("id") or "z-" + re.sub(r"[^a-z0-9]+", "-", ueberschrift.lower()).strip("-")[:40]
                h["id"] = anker
            return (f"kapitel/{slug}.html", anker, k["titel"], sec.get("id") if sec else None)
    print("  Hinweis: Ziel nicht gefunden:", slug, ueberschrift)
    return None


def begriffe_aufloesen():
    sys.path.insert(0, str(ROOT / "tools"))
    from begriffe import BEGRIFFE
    slugs = {k["slug"] for k in KAPITEL}
    liste = []
    for muster, name, erkl, ziel, ziel_neu in BEGRIFFE:
        wahl = ziel_neu if ziel_neu and ziel_neu[0] in slugs else ziel
        z = ziel_finden(*wahl) if wahl else None
        if z:
            liste.append({"re": re.compile(muster), "name": name, "erkl": erkl,
                          "datei": z[0], "anker": z[1], "wohin": z[2], "sec": z[3], "slug": wahl[0]})
    return liste


def verlinke(soup, begriffe, eigener_slug, praefix):
    """Je Abschnitt jeden Begriff einmal antippbar machen (nicht in Überschriften, Links, Feldern)."""
    n = 0
    bereiche = [x for x in soup.find_all("section") if not x.find_parent("section")] or [soup.body]
    for sec in bereiche:
        schon = set()
        for t in list(sec.find_all(string=True)):
            if not t.strip() or isinstance(t, Comment):
                continue
            eltern = [p for p in t.parents if p is not None and p.name]
            if any(p.name in NICHT_IN for p in eltern):
                continue
            if any(c.startswith("app-") or c in ("g-chips", "g-chip") for p in eltern for c in (p.get("class") or [])):
                continue
            knoten = t
            while knoten is not None:
                text = str(knoten)
                treffer = None
                for i, b in enumerate(begriffe):
                    if i in schon or (b["slug"] == eigener_slug and (not b["sec"] or b["sec"] == sec.get("id"))):
                        continue
                    m = b["re"].search(text)
                    if m and (treffer is None or m.start() < treffer[1].start()):
                        treffer = (i, m)
                if not treffer:
                    break
                i, m = treffer
                b = begriffe[i]
                a = soup.new_tag("a", attrs={"class": "app-ql", "href": praefix + b["datei"] + "#" + b["anker"], "data-b": str(i)})
                a.string = m.group(0)
                vor, nach = soup.new_string(text[:m.start()]), soup.new_string(text[m.end():])
                knoten.replace_with(vor)
                vor.insert_after(a)
                a.insert_after(nach)
                schon.add(i)
                n += 1
                knoten = nach
    daten = [{"n": b["name"], "e": b["erkl"], "h": praefix + b["datei"] + "#" + b["anker"], "w": b["wohin"]} for b in begriffe]
    tag = soup.new_tag("script", attrs={"type": "application/json", "id": "app-begriffe"})
    tag.string = json.dumps(daten, ensure_ascii=False)
    soup.body.append(tag)
    return n


def svg_inline(name, cls="ill", praefix=""):
    p = ILL / f"kluglinge-{name}.svg"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*\?>", "", s)
    s = re.sub(r'(<svg[^>]*?) width="[^"]*" height="[^"]*"', r"\1", s, count=1)
    v = praefix + name
    s = re.sub(r'id="([^"]+)"', lambda m: f'id="{v}-{m.group(1)}"', s)
    s = re.sub(r"url\(#([^)]+)\)", lambda m: f"url(#{v}-{m.group(1)})", s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{v}-{m.group(1)}"', s)
    return s.replace("<svg", f'<svg class="{cls}" aria-hidden="true"', 1)


def eindeutige_ids(soup):
    """Jede eingebettete Grafik bekommt eigene ids (z. B. clipPath mensch1), sonst verschwinden Teile."""
    for n, svg in enumerate(soup.find_all("svg")):
        if svg.find_parent("svg"):
            continue
        ids = {el["id"] for el in svg.find_all(id=True)}
        if not ids:
            continue
        neu = {i: f"v{n}-{i}" for i in ids}
        for el in svg.find_all(id=True):
            el["id"] = neu[el["id"]]
        for el in [svg] + svg.find_all(True):
            for att, wert in list(el.attrs.items()):
                if isinstance(wert, str) and "#" in wert:
                    w = re.sub(r"url\(#([^)]+)\)", lambda m: f"url(#{neu.get(m.group(1), m.group(1))})", wert)
                    if att in ("href", "xlink:href") and w.startswith("#") and w[1:] in neu:
                        w = "#" + neu[w[1:]]
                    el[att] = w
        for st in svg.find_all("style"):
            st.string = re.sub(r"url\(#([^)]+)\)", lambda m: f"url(#{neu.get(m.group(1), m.group(1))})", st.string or "")


# Sichtbarer Bereich je Pose (gemessen), damit kleine Begleiter nicht im Leerraum verschwinden
KL_BOX = {"04-einarmig-winken": [10, 26, 290, 160], "07-sitzen-lesen": [10, 97, 290, 182], "14-sitzen-winken": [8, 35, 252, 150],
          "20-aha": [82, 22, 178, 230], "21-gruebeln": [50, 26, 219, 225], "22-jubeln": [35, 39, 229, 236],
          "24-meditieren": [46, 36, 214, 202], "25-herz": [50, 48, 199, 223], "27-lupe": [20, 112, 280, 235],
          "29-schreiben": [20, 85, 260, 216], "30-ziel": [25, 25, 271, 228]}


def kl(name, cls="kl"):
    """Kluglinge-Begleiter (Kiki, Zacki, Bogi, Tropfi) aus web/kluglinge/."""
    t = (WEB / "kluglinge" / f"kluglinge-{name}.svg").read_text(encoding="utf-8")
    t = re.sub(r"<\?xml[^>]*\?>", "", t)
    t = re.sub(r"<title>.*?</title>", "", t, flags=re.S)
    t = re.sub(r'(<svg[^>]*?) width="[^"]*" height="[^"]*"', r"\1", t, count=1)
    if name in KL_BOX:
        x1, y1, x2, y2 = KL_BOX[name]
        t = re.sub(r'viewBox="[^"]*"', f'viewBox="{x1 - 6} {y1 - 6} {x2 - x1 + 12} {y2 - y1 + 12}"', t, count=1)
    return t.replace("<svg", f'<svg class="{cls}" aria-hidden="true"', 1)


def animiere(soup):
    eindeutige_ids(soup)
    """Figuren-Gruppen in Kluglinge-SVGs für sanfte Animationen markieren."""
    n = 0
    for svg in soup.find_all("svg"):
        figs = [g for g in svg.find_all("g", recursive=False) if (g.get("transform") or "").startswith("translate")]
        if not figs or len(figs) > 8 or svg.find_parent(id="anders"):   # Fehlgeburt-Seite: ruhig lassen
            continue
        svg["class"] = (svg.get("class") or []) + ["k-anim"]
        for i, g in enumerate(figs):
            w = soup.new_tag("g", attrs={"class": "k-fig", "style": f"--i:{i}"})
            g.wrap(w)
            n += 1
            # Augen: kleine dunkle Punkte blinzeln ab und zu
            for e in g.find_all(["ellipse", "circle"]):
                try:
                    r = float(e.get("ry") or e.get("r") or 99)
                except ValueError:
                    continue
                if (e.get("fill") or "").lower() in ("#3f3a47", "#2e2a33") and r <= 4.5:
                    e["class"] = (e.get("class") or []) + ["k-auge"]
    return n


def tour_html(start=0):
    sys.path.insert(0, str(ROOT / "tools"))
    from tour import FOLIEN
    folien = "".join(
        f'''<section class="t-folie" style="--f:{farbe}"><div class="t-inhalt">
<div class="t-bild">{svg_inline(bild, "t-svg", "tour-")}</div><h2>{titel}</h2>{text}{extra}</div></section>'''
        for bild, farbe, titel, text, extra in FOLIEN)
    return f'''<div class="tour" id="tour" role="dialog" aria-modal="true" aria-label="Vorstellung der App" data-start="{start}" hidden>
<div class="t-kopf"><b>So funktioniert Klug versorgt</b><button type="button" class="t-ueber">Überspringen</button></div>
<div class="t-bahn">{folien}</div>
<div class="t-fuss"><button type="button" class="t-knopf t-zurueck">Zurück</button><div class="t-punkte"></div><button type="button" class="t-knopf t-weiter">Weiter</button></div>
</div>'''


BEGRIFFE_AUFGELOEST = []
DATEN = {}


def seite_mit_svgs(name):
    html = (WEB / name).read_text(encoding="utf-8")
    html = re.sub(r"\{\{SVG:([\w-]+)\}\}", lambda m: svg_inline(m.group(1)), html)
    html = re.sub(r"\{\{KL:([\w-]+)(?::([\w-]+))?\}\}", lambda m: kl(m.group(1), "kl " + (m.group(2) or "")), html)
    from tour import GARTEN_START
    html = html.replace("{{TOUR}}", tour_html(GARTEN_START))
    for k, v in DATEN.items():
        html = html.replace("{{%s}}" % k, json.dumps(v, ensure_ascii=False).replace("</", "<\\/"))
    soup = BeautifulSoup(html, "html.parser")
    animiere(soup)
    if soup.find(attrs={"data-querverweise": True}):
        bereich = soup.find(attrs={"data-querverweise": True})
        print(f"  {name}: {verlinke(soup, BEGRIFFE_AUFGELOEST, name.split('.')[0], '')} Querverweise")
    return str(soup)


AMPELTEXT = {"g": "gut belegt", "y": "teilweise belegt", "o": "kaum untersucht"}


def heute_html():
    """„Wie geht es dir heute?“: Befinden antippen, passende Mini-Schritte mit Link ins Kapitel."""
    from heute import BEFINDEN
    chips, tipps = [], []
    for bid, emoji, label, liste in BEFINDEN:
        chips.append(f'<button type="button" class="h-chip" data-b="{bid}" aria-pressed="false"><span>{emoji}</span>{label}</button>')
        lis = []
        for text, ziel, amp in liste:
            href = wohin = None
            if ziel and ziel[0] == "teller":
                href, wohin = "teller.html", "Teller-Baukasten"
            elif ziel:
                z = ziel_finden(*ziel)
                if z:
                    href, wohin = (f"{z[0]}#{z[1]}", z[2])
                elif ziel[0] != "krankheiten":
                    print("  Hinweis: Heute-Ziel fehlt:", ziel)
            a = f' <a class="h-mehr" href="{href}">Mehr dazu: {wohin} →</a>' if href else ""
            am = f' <span class="amp {amp}">{AMPELTEXT[amp]}</span>' if amp else ""
            lis.append(f"<li>{text}{am}{a}</li>")
        tipps.append(f'<div class="h-tipps" data-b="{bid}" hidden><p class="h-satz">Such dir einen kleinen Schritt aus. Einer reicht.</p><ul>{"".join(lis)}</ul></div>')
    return f'<div class="h-chips" role="group" aria-label="Wie geht es dir heute?">{"".join(chips)}</div>{"".join(tipps)}'


def baue_start():
    vorlage = (WEB / "index.html").read_text(encoding="utf-8")
    kacheln = []
    for k in KAPITEL:
        kacheln.append(f'''
<a class="kachel" href="kapitel/{k["slug"]}.html" style="--tint:{k["farbe"]}">
  <div class="kachel-bild">{svg_inline(k["bild"])}</div>
  <div class="kachel-text"><h2>{k["titel"]}</h2><p>{k["unter"]}</p>
  <span class="kachel-zahl">{len(k["inhalt"])} Themen</span></div>
</a>''')
    html = vorlage.replace("{{KACHELN}}", "".join(kacheln))
    html = html.replace("{{HELD}}", svg_inline("s01-familie-erwartet", "held-bild"))
    html = html.replace("{{GARTEN}}", svg_inline("e06-darmgarten"))
    schnell = "".join(f'<a class="schnell" href="kapitel/{k["slug"]}.html#{k["schnell"][0]}">{k["schnell"][1]}</a>' for k in KAPITEL if k.get("schnell"))
    html = html.replace("{{SCHNELL}}", schnell)
    html = html.replace("{{TOUR}}", tour_html(0))
    html = html.replace("{{HEUTE}}", heute_html())
    html = re.sub(r"\{\{KL:([\w-]+)(?::([\w-]+))?\}\}", lambda m: kl(m.group(1), "kl " + (m.group(2) or "")), html)
    soup = BeautifulSoup(html, "html.parser")
    animiere(soup)
    (OUT / "index.html").write_text(str(soup), encoding="utf-8")
    for seite in ("garten.html", "teller.html", "quiz.html", "fragen.html"):
        (OUT / seite).write_text(seite_mit_svgs(seite), encoding="utf-8")


def icons():
    """App-Icon: Tropfi mit Herz (Baby) und Spross (Gewohnheiten wachsen), aus web/assets/icon.svg."""
    import cairosvg
    from PIL import Image
    import io
    d = OUT / "assets/icons"
    d.mkdir(parents=True, exist_ok=True)
    svg = (WEB / "assets/icon.svg").read_bytes()
    for groesse in (180, 192, 512):
        cairosvg.svg2png(bytestring=svg, write_to=str(d / f"icon-{groesse}.png"), output_width=groesse, output_height=groesse)
    # Maskierbare Variante: Motiv auf 80 % verkleinert, damit runde Masken nichts abschneiden
    gross = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg, output_width=512, output_height=512))).convert("RGB")
    bg = Image.new("RGB", (512, 512), gross.getpixel((4, 4)))
    klein = gross.resize((410, 410), Image.LANCZOS)
    bg.paste(klein, (51, 51))
    bg.save(d / "icon-maskable-512.png")
    shutil.copy(WEB / "assets/icon.svg", d / "icon.svg")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(WEB / "assets", OUT / "assets")
    fonts = OUT / "assets/fonts"
    fonts.mkdir(exist_ok=True)
    for f in (SRC / "broschuere/schriften").glob("*.woff2"):
        shutil.copy(f, fonts / f.name)
    for f in ("manifest.webmanifest", "sw.js"):
        shutil.copy(WEB / f, OUT / f)
    (OUT / ".nojekyll").write_text("")

    index = []
    for k in KAPITEL:
        baue_kapitel(k, index)
    sys.path.insert(0, str(ROOT / "tools"))
    import mitmachen
    soups = {k["slug"]: k["soup"] for k in KAPITEL}
    DATEN["GI"] = mitmachen.gi_liste(soups["ernaehrung"])
    DATEN["MYTHEN"] = mitmachen.mythen(soups["good-to-know"])
    global BEGRIFFE_AUFGELOEST
    BEGRIFFE_AUFGELOEST = begriffe_aufloesen()
    for k in KAPITEL:
        n = verlinke(k["soup"], BEGRIFFE_AUFGELOEST, k["slug"], "../")
        ziel = OUT / "kapitel" / f'{k["slug"]}.html'
        ziel.parent.mkdir(parents=True, exist_ok=True)
        ziel.write_text(str(k["soup"]), encoding="utf-8")
        print(f"  {k['slug']}: {n} Querverweise")
    (OUT / "suche.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    baue_start()
    icons()

    # Cache-Version für den Offline-Modus aus dem Inhalt ableiten
    import hashlib
    h = hashlib.sha1()
    for p in sorted(OUT.rglob("*")):
        if p.is_file() and p.name != "sw.js":
            h.update(p.read_bytes())
    sw = (OUT / "sw.js").read_text().replace("{{VERSION}}", h.hexdigest()[:10])
    dateien = sorted(str(p.relative_to(OUT)) for p in OUT.rglob("*") if p.is_file() and p.name not in ("sw.js", ".nojekyll"))
    sw = sw.replace("{{DATEIEN}}", json.dumps(["./"] + dateien, ensure_ascii=False))
    (OUT / "sw.js").write_text(sw)
    print("fertig:", len(index), "Abschnitte,", sum(len(k["inhalt"]) for k in KAPITEL), "Themen")


if __name__ == "__main__":
    main()
