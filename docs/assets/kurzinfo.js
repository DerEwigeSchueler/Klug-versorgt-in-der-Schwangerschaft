// Kurzinfo: Begriffe antippen → kurze Erklärung, dann "Mehr dazu" zur passenden Stelle.
(() => {
  const roh = document.getElementById("app-begriffe"); if (!roh) return;
  const B = JSON.parse(roh.textContent);
  const box = document.createElement("div");
  box.className = "ki"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-live", "polite");
  box.innerHTML = '<button class="ki-zu" type="button" aria-label="Schließen">×</button><h3></h3><p></p><div class="ki-wo"><a class="ki-mehr"></a><button type="button" class="ki-frage">❓ Frage merken</button></div>';
  document.body.appendChild(box);
  let zuletzt = null, aktuell = null;
  const zu = () => { box.hidden = true; if (zuletzt) zuletzt.focus(); };
  box.querySelector(".ki-zu").onclick = zu;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) zu(); });
  document.addEventListener("click", e => {
    const a = e.target.closest("a.app-ql");
    if (a) {
      e.preventDefault();
      const b = B[+a.dataset.b]; if (!b) return;
      aktuell = b; zuletzt = a;
      box.querySelector("h3").textContent = b.n;
      box.querySelector("p").textContent = b.e;
      const m = box.querySelector(".ki-mehr");
      m.href = a.getAttribute("href"); m.textContent = `Mehr dazu: ${b.w} →`;
      box.hidden = false; m.focus({preventScroll: true});
      return;
    }
    if (!box.hidden && !box.contains(e.target)) box.hidden = true;
  });
  box.querySelector(".ki-frage").onclick = () => {
    if (!aktuell) return;
    window.dispatchEvent(new CustomEvent("frage-merken", {detail: {text: `Was bedeutet ${aktuell.n} für mich?`, ort: document.title.split(" · ")[0]}}));
    box.hidden = true;
  };
})();
