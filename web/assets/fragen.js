// Meine Fragen: sammeln beim Lesen (Knopf ❓ oder "Frage merken"), Liste auf fragen.html.
(() => {
  "use strict";
  const KEY = "gv:fragen";
  const lies = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const schreib = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const merke = (text, ort) => { const l = lies(); l.push({t: text.trim().slice(0, 300), o: ort || "", d: Date.now(), x: false}); schreib(l); };
  const toastEl = () => document.getElementById("g-toast") || document.querySelector(".app-gespeichert");
  function toast(t) { const e = toastEl(); if (!e) return; const alt = e.textContent; e.textContent = t; e.classList.add("zeigen"); setTimeout(() => { e.classList.remove("zeigen"); if (e.classList.contains("app-gespeichert")) e.textContent = "Gespeichert ✓"; }, 2200); }

  // ---- Seite "Meine Fragen" ----
  if (document.getElementById("f-offen")) {
    const zeig = () => {
      const l = lies();
      const zeile = (f, i) => `<li class="${f.x ? "x" : ""}"><button type="button" class="f-haken" data-i="${i}" aria-pressed="${f.x}" aria-label="${f.x ? "wieder öffnen" : "als besprochen abhaken"}">${f.x ? "✓" : ""}</button>
        <span>${esc(f.t)}${f.o ? `<small>${esc(f.o)}</small>` : ""}</span><button type="button" class="f-weg" data-w="${i}" aria-label="löschen">×</button></li>`;
      document.getElementById("f-offen").innerHTML = l.map((f, i) => [f, i]).filter(([f]) => !f.x).map(([f, i]) => zeile(f, i)).join("") || '<li class="f-leer">Noch keine Fragen. Was beschäftigt dich?</li>';
      document.getElementById("f-erledigt").innerHTML = l.map((f, i) => [f, i]).filter(([f]) => f.x).map(([f, i]) => zeile(f, i)).join("");
      document.getElementById("f-erledigt-box").hidden = !l.some(f => f.x);
    };
    document.getElementById("f-form").onsubmit = e => { e.preventDefault(); const v = document.getElementById("f-neu").value; if (v.trim()) { merke(v, ""); document.getElementById("f-neu").value = ""; zeig(); } };
    document.addEventListener("click", e => {
      const h = e.target.closest("[data-i]"), w = e.target.closest("[data-w]");
      if (h) { const l = lies(); l[+h.dataset.i].x = !l[+h.dataset.i].x; schreib(l); zeig(); }
      if (w) { const l = lies(); l.splice(+w.dataset.w, 1); schreib(l); zeig(); }
      const idee = e.target.closest(".karte-info li");
      if (idee) { merke(idee.textContent, "Idee"); zeig(); toast("Übernommen ✓"); }
    });
    document.getElementById("f-teilen").onclick = () => {
      const text = "Meine Fragen für die Vorsorge:\n" + lies().filter(f => !f.x).map(f => "• " + f.t).join("\n");
      if (navigator.share) navigator.share({text}).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("Liste kopiert ✓"));
    };
    zeig();
    return;
  }

  // ---- Kapitel und andere Seiten: Knopf ❓ und Ereignis "frage-merken" ----
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "f-fab"; fab.setAttribute("aria-label", "Frage für die Vorsorge merken"); fab.textContent = "❓";
  const blatt = document.createElement("div"); blatt.className = "f-blatt"; blatt.hidden = true; blatt.setAttribute("role", "dialog");
  blatt.innerHTML = `<h3>Frage für die Vorsorge</h3><textarea rows="3" maxlength="300" aria-label="Deine Frage"></textarea>
    <div class="f-blatt-k"><button type="button" class="f-ab">Abbrechen</button><button type="button" class="f-ok">Merken</button></div>
    <a class="f-alle" href="${document.body.dataset.kapitel ? "../" : ""}fragen.html">Alle meine Fragen ansehen →</a>`;
  document.body.append(fab, blatt);
  const ta = blatt.querySelector("textarea");
  let ort = "";
  const oeffne = (text, o) => { ort = o || document.title.split(" · ")[0]; ta.value = text || ""; blatt.hidden = false; ta.focus(); };
  const aktuellerAbschnitt = () => {
    const secs = [...document.querySelectorAll("section[id]")];
    const s = secs.filter(x => x.getBoundingClientRect().top < innerHeight / 2).pop();
    const h = s && s.querySelector("h1,h2"); return h ? h.textContent.trim() : "";
  };
  fab.onclick = () => { const a = aktuellerAbschnitt(); oeffne("", document.title.split(" · ")[0] + (a ? " · " + a : "")); };
  blatt.querySelector(".f-ab").onclick = () => { blatt.hidden = true; };
  blatt.querySelector(".f-ok").onclick = () => { if (ta.value.trim()) { merke(ta.value, ort); toast("Frage gemerkt ✓"); } blatt.hidden = true; };
  window.addEventListener("frage-merken", e => oeffne(e.detail.text, e.detail.ort));
})();
