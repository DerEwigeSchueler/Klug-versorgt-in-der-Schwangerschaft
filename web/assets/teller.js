(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const GI = JSON.parse($("tb-gi").textContent);
  const gi = n => GI.find(x => x.n === n)?.gi;
  // Kategorien: g = Gemüse/Obst, s = Stärke/Getreide, e = Eiweiß, x = Extra/Süßes
  const AUSWAHL = [
    ["Gemüse & Salat", "g", ["Brokkoli", "Salat", "Paprika", "Tomate", "Gurke", "Karotten, gekocht", "Kürbis, gekocht", "Gemüsesuppe"]],
    ["Obst", "g", ["Apfel", "Orange", "Banane", "Beeren", "Wassermelone"]],
    ["Getreide & Beilagen", "s", ["Weißbrot", "Vollkornbrot, fein gemahlen", "Körnerbrot mit ganzen Körnern", "Haferflocken-Porridge (kernige Flocken)", "Cornflakes",
      "Spaghetti (weiß)", "Vollkornspaghetti", "Reis, weiß, gekocht", "Naturreis, gekocht", "Gerstengraupen", "Kartoffeln, gekocht", "Süßkartoffel, gekocht", "Pommes frites"]],
    ["Eiweiß", "e", ["Linsen", "Kichererbsen", "Kidneybohnen", "Ei", "Fisch", "Hähnchen", "Tofu", "Naturjoghurt", "Käse"]],
    ["Extras", "x", ["Schokolade", "Kartoffelchips", "Reiswaffeln", "Nüsse", "Olivenöl"]]
  ];
  const KAT = {}; AUSWAHL.forEach(([, k, l]) => l.forEach(n => KAT[n] = k));
  ["Linsen", "Kichererbsen", "Kidneybohnen"].forEach(n => KAT[n] = "e");
  const KURZ = n => n.replace(/, gekocht|, fein gemahlen| mit ganzen Körnern|-Porridge \(kernige Flocken\)| \(weiß\)/g, "").replace("Haferflocken", "Haferflocken (kernig)");
  const FARBE = {g: "#a9d8bf", s: "#f6db82", e: "#f3b9c8", x: "#c9bcec"};
  const NAME = {g: "Gemüse & Obst", s: "Getreide & Beilagen", e: "Eiweiß", x: "Extras"};
  const TAUSCH = {"Cornflakes": "Haferflocken-Porridge (kernige Flocken)", "Kartoffeln, gekocht": "Vollkornspaghetti", "Reis, weiß, gekocht": "Gerstengraupen",
    "Reiswaffeln": "Apfel", "Weißbrot": "Körnerbrot mit ganzen Körnern", "Vollkornbrot, fein gemahlen": "Körnerbrot mit ganzen Körnern", "Pommes frites": "Süßkartoffel, gekocht"};
  let teller = [];
  try { teller = JSON.parse(localStorage.getItem("gv:teller") || "[]"); } catch {}
  const speichern = () => { try { localStorage.setItem("gv:teller", JSON.stringify(teller)); } catch {} };

  function auswahl() {
    $("tb-auswahl").innerHTML = AUSWAHL.map(([titel, , liste]) => `<h3 class="tb-gr">${titel}</h3><div class="g-chips">${liste.map(n => {
      const w = gi(n); const st = w == null ? "" : w <= 55 ? "n" : w < 70 ? "m" : "h";
      return `<button type="button" class="g-chip tb-chip" data-n="${esc(n)}" style="--tint:${FARBE[KAT[n]]}">${esc(KURZ(n))}${w != null ? ` <span class="gi ${st}">${w}</span>` : ""}</button>`;
    }).join("")}</div>`).join("");
  }
  $("tb-auswahl").addEventListener("click", e => {
    const b = e.target.closest(".tb-chip"); if (!b) return;
    if (teller.length >= 8) { toast("Der Teller ist voll. Tipp oben etwas an, um es wegzunehmen."); return; }
    teller.push(b.dataset.n); speichern(); zeig(true);
  });
  $("tb-auf").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    teller.splice(+b.dataset.i, 1); speichern(); zeig();
  });
  $("tb-leeren").onclick = () => { teller = []; speichern(); zeig(); };

  function teller_svg() {
    const n = {g: 0, s: 0, e: 0, x: 0}; teller.forEach(t => n[KAT[t]]++);
    const sum = teller.length;
    let s = `<circle cx="113" cy="113" r="100" fill="#e8d9cc"/><circle cx="110" cy="110" r="100" fill="#fff" stroke="#3f3a47" stroke-width="2.4"/>
      <circle cx="110" cy="110" r="80" fill="none" stroke="#ead9c8" stroke-width="1.5" stroke-dasharray="3 5"/>`;
    if (!sum) return s + `<text x="110" y="106" text-anchor="middle" font-family="Poppins" font-size="12" fill="#8a7268">Dein Teller</text><text x="110" y="124" text-anchor="middle" font-family="Poppins" font-size="12" fill="#8a7268">ist noch leer</text>`;
    let a0 = -Math.PI / 2;
    for (const k of ["g", "s", "e", "x"]) {
      if (!n[k]) continue;
      const a1 = a0 + n[k] / sum * Math.PI * 2, gross = a1 - a0 > Math.PI ? 1 : 0, r = 78;
      const p = n[k] === sum ? `<circle cx="110" cy="110" r="${r}" fill="${FARBE[k]}"/>` :
        `<path d="M110,110 L${110 + r * Math.cos(a0)},${110 + r * Math.sin(a0)} A${r},${r} 0 ${gross} 1 ${110 + r * Math.cos(a1)},${110 + r * Math.sin(a1)}Z" fill="${FARBE[k]}" stroke="#3f3a47" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += `<g class="tb-stueck">${p}</g>`;
      const am = (a0 + a1) / 2;
      s += `<text x="${110 + 48 * Math.cos(am)}" y="${114 + 48 * Math.sin(am)}" text-anchor="middle" font-family="Poppins" font-size="11" font-weight="600" fill="#3f3a47">${Math.round(n[k] / sum * 100)} %</text>`;
      a0 = a1;
    }
    // Zielmarke: die halbe Seite fürs Gemüse
    s += `<path d="M110,8 L110,212" stroke="#3f3a47" stroke-width="1" stroke-dasharray="2 4" opacity=".35"/>`;
    return s;
  }

  function bewerten() {
    const sum = teller.length, n = {g: 0, s: 0, e: 0, x: 0}; teller.forEach(t => n[KAT[t]]++);
    if (!sum) return {sterne: 0, punkte: []};
    const punkte = [];
    let sterne = 0;
    const anteilG = n.g / sum;
    if (anteilG >= .45) { sterne++; punkte.push(["✓", "Etwa die Hälfte Gemüse und Obst. Prima!"]); }
    else punkte.push(["+", `Mehr Gemüse: ${Math.round(anteilG * 100)} % statt etwa der Hälfte. Gemüse zuerst gegessen bremst den Blutzucker.`]);
    if (n.e > 0) { sterne++; punkte.push(["✓", "Eiweiß ist dabei, das macht lange satt."]); }
    else punkte.push(["+", "Ein Viertel Eiweiß fehlt noch, zum Beispiel Linsen, Ei, Fisch oder Joghurt."]);
    const kh = teller.filter(t => gi(t) != null && KAT[t] !== "g" || ["Wassermelone", "Banane"].includes(t));
    const hoch = teller.filter(t => (gi(t) ?? 0) >= 70);
    if (n.s / sum <= .34 && !hoch.length) { sterne++; punkte.push(["✓", "Die Beilage ist maßvoll und eher langsam."]); }
    else if (hoch.length) {
      const t = hoch.find(h => TAUSCH[h]) || hoch[0];
      punkte.push(["↻", TAUSCH[t] ? `Tausch-Idee: ${KURZ(t)} (GI ${gi(t)}) gegen ${KURZ(TAUSCH[t])} (GI ${gi(TAUSCH[t])}).` : `${KURZ(t)} hat einen hohen GI (${gi(t)}). Kombiniere es mit viel Gemüse.`]);
    } else punkte.push(["+", "Viel Beilage: Ein Viertel des Tellers reicht meist."]);
    if (n.x > 1) punkte.push(["♡", "Extras sind erlaubt. Genieß sie bewusst und nicht jeden Tag in großen Mengen."]);
    return {sterne, punkte, kh};
  }

  let alteSterne = null;
  function zeig(neu) {
    $("tb-teller").innerHTML = teller_svg();
    $("tb-auf").innerHTML = teller.map((t, i) => `<li><button type="button" data-i="${i}" style="--tint:${FARBE[KAT[t]]}" aria-label="${esc(KURZ(t))} wegnehmen">${esc(KURZ(t))} ×</button></li>`).join("");
    const b = bewerten();
    $("tb-sterne").innerHTML = teller.length ? `<span class="tb-s">${"💚".repeat(b.sterne)}${"🤍".repeat(3 - b.sterne)}</span><small>${["Guter Anfang", "Auf dem Weg", "Fast perfekt", "Blutzuckerfreundlich!"][b.sterne]}</small>` : "";
    $("tb-rueck").innerHTML = b.punkte.map(([i, t]) => `<p><b>${i}</b> ${esc(t)}</p>`).join("");
    if (neu && alteSterne !== null && b.sterne === 3 && alteSterne < 3) feiern();
    alteSterne = b.sterne;
  }
  let tt;
  function toast(t) { const e = $("g-toast"); e.textContent = t; e.classList.add("zeigen"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("zeigen"), 2600); }
  function feiern() {
    toast("Blutzuckerfreundlicher Teller! 💚");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const k = $("g-konfetti");
    for (let i = 0; i < 18; i++) { const e = document.createElement("i"); e.textContent = ["🥦", "💚", "✨", "🥕"][i % 4];
      e.style.left = Math.random() * 100 + "vw"; e.style.setProperty("--r", (Math.random() * 360 - 180) + "deg"); e.style.animationDelay = Math.random() * .5 + "s";
      k.appendChild(e); setTimeout(() => e.remove(), 2500); }
  }
  auswahl(); zeig();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
