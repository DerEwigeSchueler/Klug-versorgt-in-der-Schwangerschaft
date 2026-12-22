// Vorstellung der App: erscheint beim ersten Öffnen, später über "Anleitung ansehen".
(() => {
  const tour = document.getElementById("tour"); if (!tour) return;
  const bahn = tour.querySelector(".t-bahn"), folien = [...tour.querySelectorAll(".t-folie")];
  const punkte = tour.querySelector(".t-punkte"), weiter = tour.querySelector(".t-weiter"), zurueck = tour.querySelector(".t-zurueck");
  const KEY = "gv:tour-gesehen";
  let i = 0, zuletzt = null;
  punkte.innerHTML = folien.map((f, n) => `<button type="button" aria-label="Schritt ${n + 1}: ${f.querySelector("h2").textContent}"></button>`).join("");
  const geh = (n, sanft = true) => { i = Math.max(0, Math.min(folien.length - 1, n)); folien[i].scrollIntoView({behavior: sanft ? "smooth" : "instant", inline: "center", block: "nearest"}); zeig(); };
  function zeig() {
    [...punkte.children].forEach((p, n) => p.setAttribute("aria-current", n === i ? "true" : "false"));
    zurueck.hidden = i === 0;
    weiter.textContent = i === folien.length - 1 ? "Los geht's" : "Weiter";
    folien.forEach((f, n) => f.setAttribute("aria-hidden", n === i ? "false" : "true"));
    const svg = folien[i].querySelector("svg.k-anim"); if (svg) { svg.classList.remove("k-sicht"); void svg.getBoundingClientRect(); svg.classList.add("k-sicht"); }
  }
  let st;
  bahn.addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(() => { const n = Math.round(bahn.scrollLeft / bahn.clientWidth); if (n !== i) { i = n; zeig(); } }, 80); });
  punkte.addEventListener("click", e => { const b = e.target.closest("button"); if (b) geh([...punkte.children].indexOf(b)); });
  const schliessen = () => { tour.hidden = true; document.body.style.overflow = ""; try { localStorage.setItem(KEY, "1"); } catch {} if (zuletzt) zuletzt.focus(); };
  weiter.onclick = () => i === folien.length - 1 ? schliessen() : geh(i + 1);
  zurueck.onclick = () => geh(i - 1);
  tour.querySelector(".t-ueber").onclick = schliessen;
  tour.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") geh(i + 1); else if (e.key === "ArrowLeft") geh(i - 1); else if (e.key === "Escape") schliessen();
  });
  function oeffne(start = 0) {
    zuletzt = document.activeElement; tour.hidden = false; document.body.style.overflow = "hidden";
    requestAnimationFrame(() => { geh(start, false); weiter.focus(); });
  }
  document.querySelectorAll("[data-tour]").forEach(b => b.addEventListener("click", () => oeffne(+b.dataset.tour || 0)));
  let gesehen = false; try { gesehen = !!localStorage.getItem(KEY); } catch {}
  if (!gesehen) oeffne(+tour.dataset.start || 0);
})();
