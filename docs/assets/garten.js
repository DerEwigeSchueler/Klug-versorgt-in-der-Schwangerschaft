(() => {
  "use strict";
  const KEY = "gv:spiel";
  const ZIEL = 5;                       // Tropfen pro Tag: klein und erreichbar
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // ---------- Daten ----------
  const leer = () => ({v: 1, name: "", gw: ["spaziergang", "tablette"], tage: {}, abz: {}});
  let D;
  try { D = Object.assign(leer(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { D = leer(); }
  const speichern = () => localStorage.setItem(KEY, JSON.stringify(D));

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const heute = iso(new Date());
  let tag = heute;
  const plus = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const T = s => (D.tage[s] ||= {bew: [], teller: {}, pfl: [], gw: {}});
  const montag = s => { const d = new Date(s + "T12:00:00"); const w = (d.getDay() + 6) % 7; return plus(s, -w); };
  const wochenTage = s => Array.from({length: 7}, (_, i) => plus(montag(s), i));

  // ---------- Inhalte ----------
  const ARTEN = [
    ["spazieren", "Spazieren", "#bcdcc6"], ["treppe", "Treppe", "#f6dc94"], ["yoga", "Yoga", "#d7ccef"],
    ["schwimmen", "Schwimmen", "#c6dfec"], ["rad", "Rad (Ergometer)", "#f8d2b6"], ["kraft", "Theraband", "#f3c0c9"],
    ["tanzen", "Tanzen", "#f6c3a4"], ["haushalt", "Garten/Haushalt", "#e7dfc4"]
  ];
  const MAHLZEITEN = [["f", "Frühstück"], ["m", "Mittag"], ["a", "Abend"]];
  const TELLER = [["g", "½ Gemüse/Obst"], ["v", "Vollkorn"], ["e", "Eiweiß"], ["w", "Wasser dazu"], ["s", "Spaziergang danach"]];
  const PFLANZEN = ["Brokkoli", "Karotte", "Paprika", "Tomate", "Gurke", "Spinat", "Apfel", "Beeren", "Banane", "Haferflocken",
    "Vollkornbrot", "Linsen", "Kichererbsen", "Bohnen", "Walnüsse", "Leinsamen", "Kräuter", "Zwiebel"];
  const GEWOHNHEITEN = [
    ["spaziergang", "Verdauungs-Spaziergang", "Wenn ich vom Essen aufstehe, gehe ich 10 Minuten.", "g"],
    ["sitzpause", "Sitz-Unterbrecher", "Wenn ich 30 Minuten gesessen habe, gehe ich 2–5 Minuten.", "y"],
    ["beckenboden", "Beckenboden beim Zähneputzen", "Wenn ich die Zahnbürste nehme, spanne ich 10-mal sanft an.", "g"],
    ["telefon", "Telefonieren im Gehen", "Wenn das Telefon klingelt, stehe ich auf und gehe.", "y"],
    ["theraband", "Theraband zur Serie", "Wenn der Vorspann läuft, mache ich 10 sanfte Züge.", "g"],
    ["tablette", "Folsäure + Jod zum Anker", "Nachdem ich den Wasserkocher anschalte, nehme ich meine Tablette.", "o"],
    ["gemuese", "Gemüse zuerst", "Wenn ich mir den Teller fülle, kommt zuerst das Gemüse drauf.", "y"],
    ["wasser", "Wasserglas in Sicht", "Wenn ich mich an den Tisch setze, steht ein Glas Wasser da.", "y"],
    ["seite", "Seiten-Routine (ab 28. SSW)", "Wenn ich das Licht ausmache, lege ich mich auf die Seite.", "y"],
    ["gedanken", "Gedanken parken", "Wenn ich mich abends hinsetze, schreibe ich 5 Minuten auf, was morgen ansteht.", "o"],
    ["licht", "Morgens ans Licht", "Wenn mein Wecker klingelt, gehe ich zuerst ans Fenster.", "y"],
    ["koffein", "Koffein im Rahmen", "Wenn ich mir Kaffee mache, zähle ich mit: höchstens 200 mg.", "g"]
  ];
  const AMPEL = {g: "gut belegt", y: "teilweise belegt", o: "kaum untersucht"};

  // ---------- Punkte ----------
  function tropfen(s) {
    const t = D.tage[s]; if (!t) return 0;
    const min = t.bew.reduce((a, b) => a + b.m, 0);
    const p = Math.min(4, Math.floor(min / 10));
    const teller = Object.values(t.teller).reduce((a, m) => a + Object.values(m).filter(Boolean).length, 0);
    const gw = Object.entries(t.gw).filter(([k, v]) => v && D.gw.includes(k)).length * 2;
    return p + Math.min(teller, 6) + gw + Math.min(t.pfl.length, 3);
  }
  const minuten = s => (D.tage[s]?.bew || []).reduce((a, b) => a + b.m, 0);
  const aktiv = s => tropfen(s) > 0;

  // Kette: ein einzelner verpasster Tag ist erlaubt (Lally 2010), zwei hintereinander beenden sie.
  function kette() {
    let n = 0, luecke = 0, s = heute;
    if (!aktiv(s)) s = plus(s, -1);      // heute noch offen: zählt nicht als Lücke
    for (let i = 0; i < 400; i++, s = plus(s, -1)) {
      if (aktiv(s)) { n++; luecke = 0; }
      else if (++luecke >= 2) break;
    }
    return n;
  }
  const wochenPflanzen = s => new Set(wochenTage(s).flatMap(d => D.tage[d]?.pfl || []).map(p => p.toLowerCase())).size;

  // ---------- Abzeichen ----------
  const ABZ = [
    ["start", "🌱", "Erster Tropfen", "Du hast angefangen.", () => Object.keys(D.tage).some(aktiv)],
    ["ziel", "💧", "Tagesziel", "5 Tropfen an einem Tag.", () => Object.keys(D.tage).some(s => tropfen(s) >= ZIEL)],
    ["drei", "🌼", "3 Tage dran", "Kette von 3 Tagen.", () => kette() >= 3],
    ["woche", "🌻", "Eine Woche", "Kette von 7 Tagen.", () => kette() >= 7],
    ["min150", "🚶‍♀️", "150 Minuten", "Bewegungsziel einer Woche.", () => Object.keys(D.tage).some(s => wochenTage(s).reduce((a, d) => a + minuten(d), 0) >= 150)],
    ["bunt20", "🌈", "Bunter Garten", "20 Pflanzen in einer Woche.", () => Object.keys(D.tage).some(s => wochenPflanzen(s) >= 20)],
    ["bunt30", "🦋", "30 Pflanzen", "Vielfalt-Profi in einer Woche.", () => Object.keys(D.tage).some(s => wochenPflanzen(s) >= 30)],
    ["teller", "🍽️", "Teller-Held", "Alle drei Mahlzeiten mit ½ Gemüse.", () => Object.values(D.tage).some(t => MAHLZEITEN.every(([m]) => t.teller[m]?.g))],
    ["comeback", "💗", "Wieder da", "Nach einer Pause weitergemacht. Genau so geht's!", () => {
      const ks = Object.keys(D.tage).filter(aktiv).sort();
      return ks.some((s, i) => i > 0 && plus(ks[i - 1], 2) <= s);
    }],
    ["tage21", "🌳", "21 Gartentage", "An 21 Tagen etwas eingetragen.", () => Object.keys(D.tage).filter(aktiv).length >= 21],
    ["tage66", "🏡", "66 Gartentage", "So lange dauert eine Gewohnheit im Mittel.", () => Object.keys(D.tage).filter(aktiv).length >= 66]
  ];

  // ---------- Garten (SVG) ----------
  const NS = "http://www.w3.org/2000/svg";
  const FARBEN = ["#f3b9c8", "#f6db82", "#c9bcec", "#a9d8bf", "#f8c5a2", "#b4d6eb"];
  function zufall(seed) { let x = seed; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
  function wackel(pts, r) { return pts.map(([x, y]) => [x + (r() - .5) * 1.2, y + (r() - .5) * 1.2]); }
  function pfad(pts, zu) { return "M" + pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" L") + (zu ? "Z" : ""); }

  function pflanze(x, boden, stufe, seed, heuteTag) {
    const r = zufall(seed), g = document.createElementNS(NS, "g");
    g.setAttribute("class", "pfl" + (stufe > 0 ? " wiegen" : "") + (heuteTag ? " heute" : ""));
    g.style.animationDelay = (-r() * 4).toFixed(2) + "s";
    let s = "";
    if (stufe === 0) {
      s += `<ellipse cx="${x}" cy="${boden + 1}" rx="5" ry="2.4" fill="#d9c2ae"/><ellipse cx="${x - .8}" cy="${boden}" rx="5" ry="2.4" fill="none" stroke="#3f3a47" stroke-width="1.2"/>`;
    } else {
      const h = [0, 14, 26, 38, 50][stufe];
      const stiel = wackel([[x, boden], [x + 2 * (r() - .5), boden - h / 2], [x, boden - h]], r);
      s += `<path d="M${stiel[0].join(",")} Q${stiel[1].join(",")} ${stiel[2].join(",")}" fill="none" stroke="#3f3a47" stroke-width="1.5" stroke-linecap="round"/>`;
      for (let i = 0; i < Math.min(stufe, 3); i++) {
        const yy = boden - h * (.3 + i * .22), seite = i % 2 ? 1 : -1;
        s += `<path d="M${x},${yy} q${seite * 8},-8 ${seite * 14},-3 q${-seite * 6},6 ${-seite * 14},3z" fill="#a9d8bf" transform="translate(1.5,1.5)"/>`;
        s += `<path d="M${x},${yy} q${seite * 8},-8 ${seite * 14},-3 q${-seite * 6},6 ${-seite * 14},3z" fill="none" stroke="#3f3a47" stroke-width="1.2"/>`;
      }
      if (stufe >= 3) {
        const f = FARBEN[Math.floor(r() * FARBEN.length)], rr = stufe === 4 ? 9 : 6, cy = boden - h - rr * .4;
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2, px = x + Math.cos(a) * rr * .8, py = cy + Math.sin(a) * rr * .8;
          s += `<circle cx="${(px + 1.5).toFixed(1)}" cy="${(py + 1.5).toFixed(1)}" r="${rr * .55}" fill="${f}"/>`;
          s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rr * .55}" fill="none" stroke="#3f3a47" stroke-width="1.1"/>`;
        }
        s += `<circle cx="${x}" cy="${cy}" r="${rr * .38}" fill="#f6db82" stroke="#3f3a47" stroke-width="1.1"/>`;
      }
    }
    g.innerHTML = s;
    return g;
  }

  function garten(neu) {
    const svg = $("g-garten"), boden = 124;
    const r = zufall(7);
    let s = `<g class="wolke"><path d="M20,24 q6,-12 18,-6 q8,-10 18,0 q10,0 8,8 l-44,0 q-6,-1 0,-2z" fill="#fff" opacity=".8"/></g>`;
    s += `<path d="${pfad(wackel(Array.from({length: 37}, (_, i) => [i * 10, boden + Math.sin(i * .7) * 1.5]), r))}" fill="none" stroke="#3f3a47" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<path d="M0,${boden + 3} L360,${boden + 3} L360,142 L0,142Z" fill="#e8d3bf" opacity=".6"/>`;
    svg.innerHTML = s;
    // 14 Tage: jede Pflanze ist ein Tag, Größe nach Tropfen
    const TAGE = 12;
    if (!Object.keys(D.tage).some(aktiv)) {
      s = `<text x="130" y="78" text-anchor="middle" font-family="Poppins" font-size="12" fill="#8a7268">Jeder Tag wird eine Pflanze.</text><text x="130" y="94" text-anchor="middle" font-family="Poppins" font-size="12" fill="#8a7268">Je mehr Tropfen, desto größer.</text>`;
      svg.insertAdjacentHTML("beforeend", s);
    }
    for (let i = TAGE - 1; i >= 0; i--) {
      const d = plus(tag, -i), t = tropfen(d);
      const stufe = t === 0 ? 0 : t < 3 ? 1 : t < ZIEL ? 2 : t < 9 ? 3 : 4;
      const x = 14 + (TAGE - 1 - i) * 23;
      const p = pflanze(x, boden, stufe, 11 + d.split("-").join("") % 997, d === tag);
      if (d === tag && neu) { p.classList.add("wachsen"); }
      svg.appendChild(p);
      if (d === tag) {
        const m = document.createElementNS(NS, "path");
        m.setAttribute("d", `M${x - 7},${boden + 11} h14`); m.setAttribute("fill", "none");
        m.setAttribute("stroke", "#c47a5e"); m.setAttribute("stroke-width", "2.4"); m.setAttribute("stroke-linecap", "round");
        svg.appendChild(m);
      }
    }

    // Mama steht rechts im Garten auf der Linie
    const quelle = document.querySelector("#g-mama svg");
    if (quelle) {
      const n = document.createElementNS(NS, "svg");
      n.setAttribute("viewBox", quelle.getAttribute("viewBox"));
      n.setAttribute("x", "268"); n.setAttribute("y", "18"); n.setAttribute("width", "94"); n.setAttribute("height", String(boden - 18 + 4));
      n.setAttribute("preserveAspectRatio", "xMidYMax meet");
      n.innerHTML = quelle.innerHTML;
      const g = document.createElementNS(NS, "g"); g.setAttribute("id", "g-mama-fig"); g.appendChild(n);
      svg.appendChild(g);
    }
  }

  // ---------- Darstellung ----------
  const fmt = s => new Date(s + "T12:00:00").toLocaleDateString("de-DE", {weekday: "long", day: "numeric", month: "long"});
  let letzterStand = null;

  function kopf(neu) {
    const t = tropfen(tag), wm = wochenTage(tag).reduce((a, d) => a + minuten(d), 0);
    $("g-tropfen").textContent = t;
    $("g-ziel").textContent = ZIEL;
    $("g-kette").textContent = kette();
    $("g-woche-min").textContent = wm;
    $("g-balken").style.width = Math.min(100, t / ZIEL * 100) + "%";
    $("g-datum").textContent = tag === heute ? "Heute, " + fmt(tag) : fmt(tag);
    $("g-tag-vor").disabled = tag >= heute;
    const n = D.name ? ", " + D.name : "";
    const gruss = t === 0 ? `Schön, dass du da bist${n}.` :
      t < ZIEL ? `Gut gemacht${n}! Noch ${ZIEL - t} Tropfen bis zum Tagesziel.` :
      `Tagesziel geschafft${n}! Dein Garten blüht. 🌸`;
    $("g-gruss").textContent = gruss;
    garten(neu);
    // Belohnung, wenn das Tagesziel gerade erreicht wurde
    if (letzterStand !== null && letzterStand < ZIEL && t >= ZIEL) feiern("Tagesziel geschafft! Kleine Schritte, große Wirkung. 💧");
    letzterStand = t;
  }

  function chip(text, an, farbe) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "g-chip"; b.textContent = text;
    b.setAttribute("aria-pressed", an ? "true" : "false");
    if (farbe) b.style.setProperty("--tint", farbe);
    return b;
  }

  let art = "spazieren", min = 10;
  function bewegung() {
    const box = $("g-arten"); box.innerHTML = "";
    ARTEN.forEach(([id, name, f]) => {
      const b = chip(name, id === art, f);
      b.onclick = () => { art = id; bewegung(); };
      box.appendChild(b);
    });
    $("g-min").textContent = min;
    const l = $("g-bew-liste"); l.innerHTML = "";
    T(tag).bew.forEach((e, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${esc(ARTEN.find(a => a[0] === e.a)?.[1] || e.a)} · <b>${e.m} Min.</b></span>`;
      const x = document.createElement("button"); x.textContent = "×"; x.setAttribute("aria-label", "Eintrag löschen");
      x.onclick = () => { T(tag).bew.splice(i, 1); speichern(); alles(); };
      li.appendChild(x); l.appendChild(li);
    });
  }
  document.querySelectorAll(".g-rund").forEach(b => b.onclick = () => { min = Math.max(5, Math.min(120, min + +b.dataset.d)); $("g-min").textContent = min; });
  $("g-bew-dazu").onclick = () => {
    T(tag).bew.push({a: art, m: min}); speichern();
    huepf(); toast(min >= 10 ? `${min} Minuten! Dein Kreislauf und dein Blutzucker sagen danke.` : "Jede Minute zählt!");
    alles(true);
  };

  function essen() {
    const box = $("g-mahlzeiten"); box.innerHTML = "";
    MAHLZEITEN.forEach(([m, name]) => {
      const d = document.createElement("div"); d.className = "g-mz";
      d.innerHTML = `<h3>${name}</h3>`;
      const c = document.createElement("div"); c.className = "g-chips";
      TELLER.forEach(([k, txt]) => {
        const an = !!T(tag).teller[m]?.[k];
        const b = chip(txt, an, k === "g" ? "#bcdcc6" : k === "v" ? "#f6dc94" : k === "e" ? "#f3c0c9" : k === "w" ? "#c6dfec" : "#f8d2b6");
        b.onclick = () => { const t = T(tag); (t.teller[m] ||= {})[k] = !an; speichern(); if (!an) huepf(); alles(!an); };
        c.appendChild(b);
      });
      d.appendChild(c); box.appendChild(d);
    });
    const p = $("g-pflanzen"); p.innerHTML = "";
    const heuteP = T(tag).pfl.map(x => x.toLowerCase());
    [...new Set([...PFLANZEN, ...T(tag).pfl])].forEach(name => {
      const an = heuteP.includes(name.toLowerCase());
      const b = chip(name, an, "#a9d8bf");
      b.onclick = () => {
        const t = T(tag), i = t.pfl.findIndex(x => x.toLowerCase() === name.toLowerCase());
        if (i >= 0) t.pfl.splice(i, 1); else t.pfl.push(name);
        speichern(); alles(i < 0);
      };
      p.appendChild(b);
    });
    $("g-pfl-woche").textContent = wochenPflanzen(tag);
  }
  $("g-pflanze-form").onsubmit = e => {
    e.preventDefault();
    const v = $("g-pflanze-neu").value.trim().slice(0, 30);
    if (v && !T(tag).pfl.some(x => x.toLowerCase() === v.toLowerCase())) { T(tag).pfl.push(v); speichern(); alles(true); }
    $("g-pflanze-neu").value = "";
  };

  function gewohnheiten() {
    const h = $("g-gw-heute"); h.innerHTML = "";
    if (!D.gw.length) h.innerHTML = `<p class="g-leer">Noch keine gewählt. Tipp unten auf „Gewohnheiten auswählen“.</p>`;
    D.gw.forEach(id => {
      const g = GEWOHNHEITEN.find(x => x[0] === id); if (!g) return;
      const an = !!T(tag).gw[id];
      const b = document.createElement("button"); b.type = "button"; b.className = "g-gw";
      b.setAttribute("aria-pressed", an ? "true" : "false");
      b.innerHTML = `<span class="haken">${an ? "✓" : ""}</span><span><b>${esc(g[1])}</b><small>${esc(g[2])}</small></span>`;
      b.onclick = () => {
        T(tag).gw[id] = !an; speichern();
        if (!an) { huepf(); toast(["Geschafft! Jede Wiederholung macht den Weg im Gehirn breiter.", "Häkchen! Genau so werden Gewohnheiten automatisch.", "Super. Klein anfangen ist der Trick."][Math.floor(Math.random() * 3)]); }
        alles(!an);
      };
      h.appendChild(b);
    });
    const w = $("g-gw-wahl"); w.innerHTML = "";
    GEWOHNHEITEN.forEach(([id, name, wenn, amp]) => {
      const l = document.createElement("label");
      const c = document.createElement("input"); c.type = "checkbox"; c.checked = D.gw.includes(id);
      c.disabled = !c.checked && D.gw.length >= 3;
      c.onchange = () => { D.gw = c.checked ? [...D.gw, id] : D.gw.filter(x => x !== id); speichern(); alles(); };
      l.appendChild(c);
      const s = document.createElement("span");
      s.innerHTML = `<b>${esc(name)}</b> <span class="amp ${amp}">${AMPEL[amp]}</span><br><small>${esc(wenn)}</small>`;
      l.appendChild(s); w.appendChild(l);
    });
  }

  function woche() {
    const box = $("g-woche"); box.innerHTML = "";
    const tage = wochenTage(tag), max = Math.max(30, ...tage.map(minuten));
    tage.forEach(d => {
      const t = D.tage[d], m = minuten(d);
      const teller = t ? Object.values(t.teller).reduce((a, x) => a + Object.values(x).filter(Boolean).length, 0) : 0;
      const gw = t ? Object.entries(t.gw).filter(([k, v]) => v && D.gw.includes(k)).length : 0;
      const el = document.createElement("div"); el.className = "g-tag" + (d === heute ? " heute" : "");
      el.innerHTML = `<em>${m || ""}</em><div class="b" style="height:${Math.round(m / max * 90)}px"></div>
        <div class="p">${"<i></i>".repeat(Math.min(teller, 6))}</div><div class="p">${'<i class="gw"></i>'.repeat(gw)}</div>
        <span>${new Date(d + "T12:00:00").toLocaleDateString("de-DE", {weekday: "short"}).replace(".", "")}</span>`;
      el.title = `${fmt(d)}: ${m} Min. Bewegung, ${teller} Teller-Häkchen, ${gw} Gewohnheiten`;
      box.appendChild(el);
    });
    // Freundliche, konkrete Rückmeldung
    const wm = tage.reduce((a, d) => a + minuten(d), 0);
    const tageBew = tage.filter(d => minuten(d) > 0).length;
    const gTeller = tage.reduce((a, d) => a + MAHLZEITEN.filter(([m]) => D.tage[d]?.teller[m]?.g).length, 0);
    const pf = wochenPflanzen(tag);
    const fb = [];
    fb.push(wm >= 150 ? [`Du hast diese Woche <b>${wm} Minuten</b> bewegt. Das Wochenziel von 150 Minuten ist erreicht! 🎉`, "#bcdcc6"] :
      [`<b>${wm} von 150 Minuten</b> Bewegung diese Woche, an ${tageBew} ${tageBew === 1 ? "Tag" : "Tagen"}. ${wm ? "Jeder Spaziergang zählt." : "Wie wäre es heute mit 10 Minuten nach dem Essen?"} <a href="kapitel/bewegung-schlaf.html?q=Wie%20viel%20ist%20genug">Wie viel ist genug?</a>`, "#c6dfec"]);
    fb.push([gTeller ? `<b>${gTeller}-mal</b> war diese Woche ein halber Teller Gemüse oder Obst dabei.` :
      `Tipp: Starte mit einer Mahlzeit, bei der der halbe Teller Gemüse ist. <a href="kapitel/ernaehrung.html?q=Tellermodell">Zum Tellermodell</a>`, "#f6dc94"]);
    fb.push([`<b>${pf} ${pf === 1 ? "Pflanze" : "verschiedene Pflanzen"}</b> diese Woche. ${pf >= 30 ? "Dein Darmgarten feiert! 🦋" : pf >= 15 ? "Schon richtig bunt." : "Jede neue Pflanze bringt Vielfalt."} <a href="kapitel/ernaehrung.html?q=Dein%20innerer%20Garten">Dein innerer Garten</a>`, "#a9d8bf"]);
    const k = kette();
    if (k > 0) fb.push([`Deine Kette: <b>${k} ${k === 1 ? "Tag" : "Tage"}</b>. Ein ausgelassener Tag ist erlaubt, erst zwei Tage hintereinander beenden die Kette.`, "#f3c0c9"]);
    $("g-feedback").innerHTML = fb.map(([t, f]) => `<p style="--tint:${f}">${t}</p>`).join("");
  }

  function abzeichen() {
    const box = $("g-abzeichen"); box.innerHTML = "";
    let neu = null;
    ABZ.forEach(([id, icon, name, txt, test], i) => {
      let hat = !!D.abz[id];
      if (!hat && test()) { D.abz[id] = heute; hat = true; neu = name; speichern(); }
      const d = document.createElement("div"); d.className = "g-abz" + (hat ? " hat" : "") + (neu === name ? " neu" : "");
      d.style.setProperty("--tint", FARBEN[i % FARBEN.length]);
      d.innerHTML = `<div class="m">${icon}</div><b>${esc(name)}</b>${esc(txt)}`;
      box.appendChild(d);
    });
    if (neu) setTimeout(() => feiern(`Neues Abzeichen: ${neu}! 🏅`), 400);
  }

  // ---------- Belohnungen ----------
  function huepf() { const m = $("g-mama-fig") || $("g-mama"); m.classList.remove("huepf"); void m.offsetWidth; m.classList.add("huepf"); }
  let tt;
  function toast(t) { const e = $("g-toast"); e.textContent = t; e.classList.add("zeigen"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("zeigen"), 2600); }
  function feiern(t) {
    toast(t); huepf();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const k = $("g-konfetti");
    for (let i = 0; i < 26; i++) {
      const e = document.createElement("i");
      e.textContent = ["💗", "🌸", "✨", "💧", "🌼"][i % 5];
      e.style.left = Math.random() * 100 + "vw"; e.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
      e.style.animationDelay = Math.random() * .6 + "s";
      k.appendChild(e); setTimeout(() => e.remove(), 2600);
    }
  }

  function alles(neu) { kopf(neu); bewegung(); essen(); gewohnheiten(); woche(); abzeichen(); }

  // Tag wechseln (nachtragen)
  $("g-tag-zurueck").onclick = () => { tag = plus(tag, -1); letzterStand = null; alles(); };
  $("g-tag-vor").onclick = () => { if (tag < heute) { tag = plus(tag, 1); letzterStand = null; alles(); } };

  // Name, Sicherung
  $("g-name").value = D.name || "";
  $("g-name").oninput = e => { D.name = e.target.value.trim().slice(0, 30); speichern(); kopf(); };
  $("g-export").onclick = () => {
    const alle = {}; Object.keys(localStorage).filter(k => k.startsWith("gv:")).forEach(k => alle[k] = localStorage.getItem(k));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(alle)], {type: "application/json"}));
    a.download = `klug-versorgt-sicherung-${heute}.json`; a.click();
  };
  $("g-import").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => {
      try {
        const o = JSON.parse(t);
        Object.entries(o).forEach(([k, v]) => { if (k.startsWith("gv:") && typeof v === "string") localStorage.setItem(k, v); });
        location.reload();
      } catch { toast("Diese Datei konnte nicht gelesen werden."); }
    });
  };

  alles();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
})();
