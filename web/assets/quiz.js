(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ALLE = JSON.parse($("q-daten").textContent).filter(m => !m.fakt.endsWith("?"));
  const AMPEL = {g: "gut belegt", y: "teilweise belegt", o: "kaum untersucht"};
  const RUNDE = Math.min(10, ALLE.length);
  let fragen = [], i = 0, richtig = 0;
  const mische = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  function start() {
    // Abwechselnd die richtige Aussage und den Mythos zeigen
    fragen = mische(ALLE).slice(0, RUNDE).map((m, n) => ({m, wahr: Math.random() < .45}));
    i = 0; richtig = 0; frage();
  }
  function frage() {
    const {m, wahr} = fragen[i];
    $("q-stand").textContent = `${i + 1} / ${fragen.length}`;
    $("q-inhalt").innerHTML = `<p class="kicker">Stimmt das?</p><p class="q-satz">„${esc(wahr ? m.fakt : m.mythos)}“</p>
      <div class="q-knoepfe"><button type="button" class="q-ja" data-a="1">👍 Stimmt</button><button type="button" class="q-nein" data-a="0">🙅 Mythos</button></div>
      <div class="q-fortschritt">${fragen.map((_, n) => `<i class="${n < i ? "fertig" : n === i ? "jetzt" : ""}"></i>`).join("")}</div>`;
    $("q-inhalt").querySelectorAll("[data-a]").forEach(b => b.onclick = () => aufloesen(b.dataset.a === "1"));
    $("q-inhalt").querySelector(".q-ja").focus({preventScroll: true});
  }
  function aufloesen(antwort) {
    const {m, wahr} = fragen[i], ok = antwort === wahr;
    if (ok) richtig++;
    const svg = document.querySelector(".q-bild svg"); if (svg && ok) { svg.classList.remove("k-tipp"); void svg.getBoundingClientRect(); svg.classList.add("k-tipp"); }
    $("q-inhalt").innerHTML = `<p class="q-urteil ${ok ? "ok" : "fast"}">${ok ? "Richtig! 🎉" : "Knapp daneben, jetzt weißt du's 💡"}</p>
      <p class="q-satz klein">${wahr ? "Das stimmt:" : "Das ist ein Mythos. Richtig ist:"}</p>
      <h3 class="q-fakt">${esc(m.fakt)}</h3>
      <p>${esc(m.warum)}</p>
      ${m.ampel ? `<p><span class="amp ${m.ampel}">${AMPEL[m.ampel]}</span></p>` : ""}
      <div class="q-knoepfe"><a class="q-mehr" href="kapitel/good-to-know.html#${esc(m.id)}">Zur Karte</a>
      <button type="button" class="q-weiter">${i + 1 < fragen.length ? "Nächste Frage →" : "Ergebnis"}</button></div>`;
    $("q-inhalt").querySelector(".q-weiter").onclick = () => { i++; i < fragen.length ? frage() : ende(); };
    $("q-inhalt").querySelector(".q-weiter").focus({preventScroll: true});
  }
  function ende() {
    let best = 0; try { best = +localStorage.getItem("gv:quiz-best") || 0; if (richtig > best) localStorage.setItem("gv:quiz-best", richtig); } catch {}
    $("q-stand").textContent = "";
    const satz = richtig === fragen.length ? "Alles richtig, du Mythen-Detektivin! 🕵️‍♀️" : richtig >= fragen.length * .7 ? "Stark! Du kennst dich richtig gut aus." : "Gut gemacht! Jede Runde bleibt mehr hängen.";
    $("q-inhalt").innerHTML = `<p class="kicker">Geschafft</p><p class="q-ergebnis"><b>${richtig}</b> von ${fragen.length}</p><p class="q-satz">${satz}</p>
      ${best && richtig <= best ? `<p class="g-klein">Dein bestes Ergebnis bisher: ${Math.max(best, richtig)} von ${fragen.length}</p>` : ""}
      <div class="q-knoepfe"><button type="button" class="q-weiter" id="q-neu">Neue Runde</button><a class="q-mehr" href="kapitel/good-to-know.html">Alle Mythen lesen</a></div>`;
    $("q-neu").onclick = start;
    if (richtig >= fragen.length * .7 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const k = $("g-konfetti");
      for (let n = 0; n < 20; n++) { const e = document.createElement("i"); e.textContent = ["✨", "💡", "🌸"][n % 3]; e.style.left = Math.random() * 100 + "vw";
        e.style.setProperty("--r", (Math.random() * 360 - 180) + "deg"); e.style.animationDelay = Math.random() * .5 + "s"; k.appendChild(e); setTimeout(() => e.remove(), 2500); }
    }
  }
  start();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
