"""Daten für die Mitmach-Seiten aus den fertigen Kapiteln (Build-Zeit)."""
import re

from bs4 import BeautifulSoup


def _t(el):
    return re.sub(r"\s+", " ", el.get_text("")).strip() if el else ""


def gi_liste(soup):
    """Die GI-Tabelle aus dem Ernährungskapitel: [{n, gi, gr}]"""
    h = next((h for h in soup.find_all("h2") if _t(h).startswith("Die GI-Liste")), None)
    if not h:
        return []
    sec = h.find_parent("section")
    out, gruppe = [], ""
    for tr in sec.select(".gi tr"):
        tds = tr.find_all("td")
        if len(tds) == 1 and "gruppe" in (tds[0].get("class") or []):
            gruppe = _t(tds[0])
        elif len(tds) == 2:
            m = re.search(r"\d+", _t(tds[1]))
            if m:
                out.append({"n": _t(tds[0]), "gi": int(m.group()), "gr": gruppe})
    return out


def mythen(soup):
    """Mythos-Karten aus Good to know: [{id, nr, fakt, mythos, warum, ampel}]"""
    out = []
    for i, a in enumerate(soup.select("article.karte"), 1):
        a["id"] = a.get("id") or f"mythos-{i}"
        fakt = _t(a.select_one(".fakt h3"))
        my = a.select_one("p.mythos")
        mythos = " ".join(_t(q) for q in my.find_all("q")) if my else ""
        warum_p = next((p for p in a.select(".inhalt > p") if p.select_one(".warum")), None)
        warum = ""
        if warum_p:
            w = BeautifulSoup(str(warum_p), "html.parser")
            for x in w.select(".warum, sup"):
                x.decompose()
            warum = _t(w)
        amp = next((s for s in a.select("span.amp") if "Gesamt" in _t(s)), None)
        ampel = ""
        if amp:
            ampel = {"g": "g", "y": "y", "o": "o"}.get(next((c for c in amp.get("class", []) if c in "gyo"), ""), "")
        if fakt and mythos:
            out.append({"id": a["id"], "nr": _t(a.select_one(".fakt .nr")), "fakt": fakt, "mythos": mythos,
                        "warum": warum, "ampel": ampel, "ampeltext": _t(amp).replace("Gesamt: ", "") if amp else ""})
    return out
