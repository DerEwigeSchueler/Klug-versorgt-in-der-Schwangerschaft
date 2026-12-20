(() => {
  const kap = document.body.dataset.kapitel;
  const P = "gv:" + kap + ":";
  const hinweis = document.createElement("div");
  hinweis.className = "app-gespeichert"; hinweis.textContent = "Gespeichert ✓";
  document.body.appendChild(hinweis);
  let ht;
  const gespeichert = () => { hinweis.classList.add("zeigen"); clearTimeout(ht); ht = setTimeout(() => hinweis.classList.remove("zeigen"), 1200); };

  // Druck-Layouts an schmale Bildschirme anpassen: Raster und Reihen, die überlaufen, umbrechen
  function passeAn() {
    if (innerWidth > 640) return;
    const seiten = document.querySelectorAll("section");
    for (let runde = 0; runde < 3; runde++) {
      seiten.forEach(sec => sec.querySelectorAll("*").forEach(el => {
        if (el.closest("svg") || el.tagName === "svg") return;
        const cs = getComputedStyle(el);
        const zuBreit = el.scrollWidth > el.clientWidth + 2 || el.getBoundingClientRect().right > sec.getBoundingClientRect().right + 1;
        if (!zuBreit) return;
        if (cs.display.includes("grid")) {
          const n = el.children.length, kurz = [...el.children].every(c => c.textContent.trim().length < 6);
          el.style.gridTemplateColumns = (kurz && n >= 5) ? `repeat(${Math.min(n, 11)}, minmax(0,1fr))` : "repeat(auto-fit, minmax(min(100%, 8.5em), 1fr))";
          [...el.children].forEach(c => c.style.minWidth = "0");
        } else if (cs.display.includes("flex") && cs.flexDirection.startsWith("row")) {
          el.style.flexWrap = "wrap";
          [...el.children].forEach(c => { c.style.minWidth = "0"; c.style.maxWidth = "100%"; });
        } else if (el.tagName === "TABLE" && !el.closest(".app-tabelle")) {
          const w = document.createElement("div"); w.className = "app-tabelle"; el.before(w); w.append(el);
        } else if (parseFloat(cs.width) > sec.clientWidth) {
          el.style.width = "auto"; el.style.maxWidth = "100%";
        }
      }));
    }
  }
  passeAn();
  const inApp = el => !el.closest(".app-leiste,.app-inhalt,.app-fuss");

  // 1) Echte Formularfelder (Inputs, Checkboxen)
  [...document.querySelectorAll("input,textarea,select")].filter(inApp).forEach((el, i) => {
    const key = P + "i" + i;
    const v = localStorage.getItem(key);
    if (v !== null) {
      if (el.type === "checkbox" || el.type === "radio") el.checked = v === "1"; else el.value = v;
      el.dispatchEvent(new Event("input", {bubbles: true}));
    }
    const sp = () => { localStorage.setItem(key, (el.type === "checkbox" || el.type === "radio") ? (el.checked ? "1" : "0") : el.value); gespeichert(); };
    el.addEventListener("change", sp);
    if (el.type !== "checkbox" && el.type !== "radio") el.addEventListener("input", () => localStorage.setItem(key, el.value));
  });

  // 2) Leere Schreibflächen aus dem Druck werden beschreibbar
  const FELDER = [
    ".feld:not(input)",              // Ernährung
    ".linie > span", ".pb:not(.beispiel) > span", ".nacht:not(:first-child) > span", "span.leer", ".wz:not(.kopf) > em", // Bewegung & Schlaf
    "span.aus", ".schreib", ".zeile"
  ].join(",");
  [...document.querySelectorAll(FELDER)].filter(el => inApp(el) && !el.children.length && !el.textContent.trim())
    .forEach((el, i) => {
      const key = P + "e" + i;
      el.classList.add("app-feld");
      el.setAttribute("contenteditable", "plaintext-only");
      if (el.getAttribute("contenteditable") !== "plaintext-only") el.setAttribute("contenteditable", "true");
      el.setAttribute("role", "textbox");
      el.dataset.ph = "antippen …";
      const v = localStorage.getItem(key);
      if (v) el.textContent = v;
      el.addEventListener("input", () => localStorage.setItem(key, el.textContent));
      el.addEventListener("blur", () => { if (el.textContent.trim()) gespeichert(); });
      el.addEventListener("keydown", e => { if (e.key === "Enter" && el.tagName === "SPAN") { e.preventDefault(); el.blur(); } });
    });

  // 3) Häkchen-Kreise und Tracker zum Antippen
  const TIPP = [".tracker > span", "span.tick", ".tracker > i", ".kreise > span"].join(",");
  [...document.querySelectorAll(TIPP)].filter(inApp).forEach((el, i) => {
    const key = P + "t" + i;
    el.classList.add("app-tipp");
    el.setAttribute("role", "checkbox"); el.tabIndex = 0;
    const setz = an => { el.classList.toggle("app-an", an); el.setAttribute("aria-checked", an ? "true" : "false"); };
    setz(localStorage.getItem(key) === "1");
    const um = () => { const an = !el.classList.contains("app-an"); setz(an); localStorage.setItem(key, an ? "1" : "0"); gespeichert(); };
    el.addEventListener("click", um);
    el.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); um(); } });
  });

  // Inhaltsverzeichnis
  const knopf = document.getElementById("app-inhalt-knopf"), nav = document.getElementById("app-inhalt");
  const zu = () => { nav.hidden = true; knopf.setAttribute("aria-expanded", "false"); };
  knopf.addEventListener("click", e => { e.stopPropagation(); nav.hidden = !nav.hidden; knopf.setAttribute("aria-expanded", String(!nav.hidden)); });
  nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  document.addEventListener("click", e => { if (!nav.hidden && !nav.contains(e.target)) zu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") zu(); });

  // Suchbegriff markieren und passende Kästen aufklappen
  const q = new URLSearchParams(location.search).get("q");
  if (q) {
    const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const woerter = norm(q).split(/\s+/).filter(w => w.length > 1);
    const ziel = location.hash ? document.getElementById(location.hash.slice(1)) : document.body;
    const walker = document.createTreeWalker(ziel || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest("svg,script,style,.app-leiste,.app-inhalt") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const knoten = []; let n;
    while ((n = walker.nextNode())) if (woerter.some(w => norm(n.nodeValue).includes(w))) knoten.push(n);
    let erste = null;
    knoten.forEach(tn => {
      const t = tn.nodeValue, nt = norm(t);
      const frag = document.createDocumentFragment(); let i = 0;
      while (i < t.length) {
        let best = -1, wl = 0;
        for (const w of woerter) { const p = nt.indexOf(w, i); if (p >= 0 && (best < 0 || p < best)) { best = p; wl = w.length; } }
        if (best < 0) { frag.append(t.slice(i)); break; }
        frag.append(t.slice(i, best));
        const m = document.createElement("mark"); m.className = "app-mark"; m.textContent = t.slice(best, best + wl);
        frag.append(m); erste = erste || m; i = best + wl;
      }
      tn.replaceWith(frag);
    });
    document.querySelectorAll("mark.app-mark").forEach(m => { const d = m.closest("details"); if (d) d.open = true; });
    if (erste) setTimeout(() => erste.scrollIntoView({block: "center"}), 120);
  }
  // Sprungziel in zugeklapptem Kasten öffnen
  const oeffne = () => { const z = location.hash && document.getElementById(location.hash.slice(1)); const d = z && z.closest("details"); if (d) d.open = true; };
  addEventListener("hashchange", oeffne); oeffne();

  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("../sw.js");
})();
