(() => {
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const q = document.getElementById("q"), liste = document.getElementById("treffer"), info = document.getElementById("treffer-info");
  let daten = null;
  const laden = () => daten ? Promise.resolve(daten) :
    fetch("suche.json").then(r => r.json()).then(d => (daten = d.map(e => ({...e, n: norm(e.x), nt: norm(e.t)}))));

  function ausschnitt(text, woerter) {
    const n = norm(text);
    let pos = -1;
    for (const w of woerter) { const p = n.indexOf(w); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
    const start = Math.max(0, pos - 60);
    let s = (start > 0 ? "… " : "") + text.slice(start, start + 180) + (start + 180 < text.length ? " …" : "");
    let out = esc(s);
    // Markieren (umlaut-tolerant über normalisierte Positionen)
    for (const w of woerter) {
      const re = new RegExp("(" + w.split("").map(c => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).map(c => ({a:"[aäà]",o:"[oö]",u:"[uü]",e:"[eé]"}[c] || c)).join("") + ")", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    }
    return out;
  }

  function suchen() {
    const roh = q.value.trim();
    history.replaceState(null, "", roh ? "#suche=" + encodeURIComponent(roh) : location.pathname);
    if (roh.length < 2) { liste.innerHTML = ""; info.textContent = ""; return; }
    laden().then(d => {
      const woerter = norm(roh).split(/\s+/).filter(Boolean);
      const treffer = d.filter(e => woerter.every(w => e.n.includes(w)))
        .map(e => ({e, p: woerter.reduce((s, w) => s + (e.nt.includes(w) ? 10 : 0) + e.n.split(w).length - 1, 0) * (/quellen|literatur|abgleich|worauf dieses kapitel/.test(e.nt) ? .25 : 1)}))
        .sort((a, b) => b.p - a.p).slice(0, 40);
      info.textContent = treffer.length ? `${treffer.length} Treffer` : "Keine Treffer. Probier ein anderes Wort.";
      liste.innerHTML = treffer.map(({e}) => `<li><a href="kapitel/${e.k}.html?q=${encodeURIComponent(roh)}#${e.id}">
        <div class="tk">${esc(e.kt)}</div><div class="tt">${esc(e.t)}</div><div class="ts">${ausschnitt(e.x, woerter)}</div></a></li>`).join("");
    });
  }
  let t;
  q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(suchen, 150); });
  document.getElementById("vorschlaege").addEventListener("click", e => {
    if (e.target.tagName === "BUTTON") { q.value = e.target.textContent; suchen(); }
  });
  const m = location.hash.match(/^#suche(?:=(.*))?/);
  if (m) { if (m[1]) { q.value = decodeURIComponent(m[1]); suchen(); } setTimeout(() => q.focus(), 50); }

  // Eigene Einträge
  const eintr = () => Object.keys(localStorage).filter(k => k.startsWith("gv:"));
  const zeige = () => { const n = eintr().length; document.getElementById("eintraege-info").textContent =
    n ? `${n} Einträge sind auf diesem Gerät gespeichert.` : "Noch keine Einträge gespeichert."; };
  zeige();
  document.getElementById("eintraege-loeschen").addEventListener("click", () => {
    if (!eintr().length) return;
    const b = document.getElementById("eintraege-loeschen");
    if (b.dataset.sicher) { eintr().forEach(k => localStorage.removeItem(k)); delete b.dataset.sicher; b.textContent = "Gelöscht ✓"; zeige(); }
    else { b.dataset.sicher = "1"; b.textContent = "Wirklich löschen? Nochmal antippen"; }
  });

  // Wie geht es dir heute? (für heute gemerkt)
  const heuteKey = "gv:befinden", tag = new Date().toISOString().slice(0, 10);
  const waehle = (bid, merken) => {
    document.querySelectorAll(".h-chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.b === bid)));
    document.querySelectorAll(".h-tipps").forEach(t => t.hidden = t.dataset.b !== bid);
    if (merken) try { bid ? localStorage.setItem(heuteKey, JSON.stringify({tag, b: bid})) : localStorage.removeItem(heuteKey); } catch {}
  };
  document.querySelectorAll(".h-chip").forEach(c => c.addEventListener("click", () =>
    waehle(c.getAttribute("aria-pressed") === "true" ? null : c.dataset.b, true)));
  try { const h = JSON.parse(localStorage.getItem(heuteKey) || "null"); if (h && h.tag === tag) waehle(h.b, false); } catch {}

  // Meine Fragen: Anzahl offener Fragen
  try {
    const offen = JSON.parse(localStorage.getItem("gv:fragen") || "[]").filter(f => !f.x).length;
    const el = document.getElementById("mm-fragen");
    if (el && offen) el.textContent = offen === 1 ? "1 offene Frage" : `${offen} offene Fragen`;
  } catch {}

  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
})();
