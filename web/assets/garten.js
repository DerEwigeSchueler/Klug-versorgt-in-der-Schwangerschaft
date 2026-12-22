(() => {
  "use strict";
  const KEY = "gv:spiel";
  const ZIEL = 5;                       // Tropfen pro Tag: klein und erreichbar
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // ---------- Daten ----------
  const leer = () => ({v: 2, name: "", gw: [], plaene: {}, tage: {}, abz: {}, rueck: {}});
  let D;
  try { D = Object.assign(leer(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { D = leer(); }
  D.plaene ||= {}; D.rueck ||= {};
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
    ["spaziergang", "Verdauungs-Spaziergang", "Wenn ich vom Essen aufstehe, gehe ich 10 Minuten.", "y"],
    ["sitzpause", "Sitz-Unterbrecher", "Wenn ich 30 Minuten gesessen habe, gehe ich 2–5 Minuten.", "y"],
    ["beckenboden", "Beckenboden beim Zähneputzen", "Wenn ich die Zahnbürste nehme, spanne ich 10-mal sanft an.", "g"],
    ["telefon", "Telefonieren im Gehen", "Wenn das Telefon klingelt, stehe ich auf und gehe.", "y"],
    ["theraband", "Theraband zur Serie", "Wenn der Vorspann läuft, mache ich 10 sanfte Züge.", "g"],
    ["tablette", "Folsäure + Jod zum Anker", "Nachdem ich den Wasserkocher anschalte, nehme ich meine Tablette.", "o"],
    ["gemuese", "Gemüse zuerst", "Wenn ich mir den Teller fülle, kommt zuerst das Gemüse drauf.", "o"],
    ["wasser", "Wasserglas in Sicht", "Wenn ich mich an den Tisch setze, steht ein Glas Wasser da.", "y"],
    ["seite", "Seiten-Routine (ab 28. SSW)", "Wenn ich das Licht ausmache, lege ich mich auf die Seite.", "y"],
    ["gedanken", "Gedanken parken", "Wenn ich mich abends hinsetze, schreibe ich 5 Minuten auf, was morgen ansteht.", "o"],
    ["licht", "Morgens ans Licht", "Wenn mein Wecker klingelt, gehe ich zuerst ans Fenster.", "y"],
    ["koffein", "Koffein im Rahmen", "Wenn ich mir Kaffee mache, zähle ich mit: höchstens 200 mg.", "g"]
  ];
  const AMPEL = {g: "gut belegt", y: "teilweise belegt", o: "kaum untersucht"};

  // Alte Vorauswahl ohne Plan in Pläne umwandeln (Einträge bleiben erhalten)
  D.gw = D.gw.filter(id => {
    if (D.plaene[id]) return true;
    const g = GEWOHNHEITEN.find(x => x[0] === id); if (!g) return false;
    D.plaene[id] = {name: g[1], dann: g[2], quelle: id};
    return true;
  });

  // ---------- Punkte ----------
  function tropfen(s) {
    const t = D.tage[s]; if (!t) return 0;
    const min = t.bew.reduce((a, b) => a + b.m, 0);
    const p = Math.min(4, Math.floor(min / 10));
    const teller = Object.values(t.teller).reduce((a, m) => a + Object.values(m).filter(Boolean).length, 0);
    const gw = Object.entries(t.gw).filter(([k, v]) => v && D.gw.includes(k)).length * 2;   // Mini-Version zählt voll
    return p + Math.min(teller, 6) + gw + Math.min(t.pfl.length, 3);
  }
  const minuten = s => (D.tage[s]?.bew || []).reduce((a, b) => a + b.m, 0);
  const aktiv = s => tropfen(s) > 0;
  const pause = s => !!D.tage[s]?.pause;

  // Kette: ein einzelner verpasster Tag ist erlaubt (Lally 2010), zwei hintereinander beenden sie.
  function kette() {
    let n = 0, luecke = 0, s = heute;
    if (!aktiv(s) && !pause(s)) s = plus(s, -1);      // heute noch offen: zählt nicht als Lücke
    for (let i = 0; i < 400; i++, s = plus(s, -1)) {
      if (aktiv(s)) { n++; luecke = 0; }
      else if (pause(s)) continue;          // Pause-Tag: zählt nicht, reißt aber auch nichts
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
    ["plan", "🛠️", "Plan geschmiedet", "Deine erste Gewohnheit selbst geplant.", () => Object.values(D.plaene).some(p => p.wann && p.mini)],
    ["planb", "☂️", "Plan B", "Du weißt, was du tust, wenn etwas dazwischenkommt.", () => Object.values(D.plaene).some(p => p.planB)],
    ["mini", "🐣", "Mini zählt", "An einem schweren Tag die Mini-Version gemacht.", () => Object.values(D.tage).some(t => Object.values(t.gw).includes("mini"))],
    ["team", "🤝", "Gemeinsam", "Jemanden zu deinem Plan eingeladen.", () => Object.values(D.plaene).some(p => p.wer)],
    ["pause", "🌙", "Gut für mich gesorgt", "Einen Pause-Tag genommen, statt dich zu quälen.", () => Object.values(D.tage).some(t => t.pause)],
    ["rueck", "🪞", "Rückblick", "Einen Wochenrückblick geschrieben.", () => Object.values(D.rueck).some(r => Object.values(r).some(v => v && v.trim()))],
    ["tage21", "🌳", "21 Gartentage", "An 21 Tagen etwas eingetragen.", () => Object.keys(D.tage).filter(aktiv).length >= 21],
    ["tage66", "🏡", "66 Gartentage", "Im Mittel wurde eine Gewohnheit nach 66 Tagen automatisch.", () => Object.keys(D.tage).filter(aktiv).length >= 66]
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
      if (pause(d) && t === 0) p.innerHTML += `<text x="${x}" y="${boden - 8}" text-anchor="middle" font-size="12">🌙</text>`;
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
    $("g-pause").setAttribute("aria-pressed", pause(tag) ? "true" : "false");
    $("g-pause").textContent = pause(tag) ? "🌙 Pause-Tag (antippen zum Aufheben)" : "🌙 Heute ist ein Pause-Tag";
    const n = D.name ? ", " + D.name : "";
    const gruss = pause(tag) ? `Heute ist Pause${n}. Dein Garten wartet geduldig. 🌙` : t === 0 ? `Schön, dass du da bist${n}.` :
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
    if (!D.gw.length) h.innerHTML = `<p class="g-leer">Noch keine Gewohnheit. Plane deine eigene oder hol dir eine Idee aus der Broschüre. Starte mit einer.</p>`;
    D.gw.forEach(id => {
      const p = D.plaene[id]; if (!p) return;
      const st = T(tag).gw[id];               // "voll", "mini", true (alt) oder leer
      const d = document.createElement("div"); d.className = "g-gw" + (st ? " fertig" : "");
      const wenn = p.wann ? `Wenn ${p.wann}, dann ${p.dann || p.name}` : (p.dann || "");
      d.innerHTML = `<div class="g-gw-text"><b>${esc(p.name)}</b><small>${esc(wenn)}${p.wo ? " · " + esc(p.wo) : ""}</small>
        ${p.warum ? `<small class="warum">💗 ${esc(p.warum)}</small>` : ""}</div>
        <div class="g-gw-knoepfe"><button type="button" class="voll" aria-pressed="${st === "voll" || st === true}">✓ Geschafft</button>
        <button type="button" class="mini" aria-pressed="${st === "mini"}" title="${esc(p.mini || "die kleinste Version")}">🐣 Mini</button></div>
        <button type="button" class="g-gw-plan" aria-label="Plan ansehen und ändern">Plan ✎</button>`;
      const setz = wert => {
        const neu = T(tag).gw[id] === wert || (wert === "voll" && T(tag).gw[id] === true) ? false : wert;
        T(tag).gw[id] = neu; speichern();
        if (neu) {
          huepf();
          toast(neu === "mini" ? `Mini zählt voll! ${p.mini ? "(" + p.mini + ") " : ""}So bleibt der Weg im Gehirn offen.` :
            (p.belohnung ? `Geschafft! Zeit für deine Belohnung: ${p.belohnung} 🎉` :
            ["Geschafft! Jede Wiederholung macht den Weg im Gehirn breiter.", "Häkchen! Genau so werden Gewohnheiten automatisch.", "Super. Klein anfangen ist der Trick."][Math.floor(Math.random() * 3)]));
        }
        alles(!!neu);
      };
      d.querySelector(".voll").onclick = () => setz("voll");
      d.querySelector(".mini").onclick = () => setz("mini");
      d.querySelector(".g-gw-plan").onclick = () => werkstatt(id);
      h.appendChild(d);
    });
    $("g-gw-neu").disabled = D.gw.length >= 3;
    $("g-gw-neu").textContent = D.gw.length >= 3 ? "Drei Gewohnheiten sind genug für den Anfang 🌱" : "+ Eigene Gewohnheit planen";
    const w = $("g-gw-wahl"); w.innerHTML = "";
    GEWOHNHEITEN.forEach(([id, name, wenn, amp]) => {
      const aktivSchon = D.gw.some(g => D.plaene[g]?.quelle === id);
      const b = document.createElement("button"); b.type = "button"; b.className = "g-idee";
      b.disabled = aktivSchon || D.gw.length >= 3;
      b.innerHTML = `<b>${esc(name)}</b> <span class="amp ${amp}">${AMPEL[amp]}</span><small>${esc(wenn)}</small>${aktivSchon ? "<em>schon dabei ✓</em>" : ""}`;
      b.onclick = () => {
        const m = wenn.match(/^(?:Wenn|Nachdem) (.+?), (?:dann )?(.+)$/);
        werkstatt(null, {name, wann: m ? m[1].replace(/^ich /, "ich ") : "", dann: m ? m[2].replace(/\.$/, "") : wenn, quelle: id});
      };
      w.appendChild(b);
    });
  }

  // ---------- Gewohnheits-Werkstatt (Volition: von der Absicht zur Handlung) ----------
  const WARUM = ["für mein Baby", "für meinen Blutzucker", "mehr Energie", "besser schlafen", "weniger Stress", "mich wohlfühlen", "Vorbild sein"];
  const ANKER = ["ich vom Frühstück aufstehe", "ich vom Mittagessen aufstehe", "ich vom Abendessen aufstehe", "ich mir die Zähne putze", "ich Feierabend mache", "ich den Wasserkocher anschalte", "ich ins Bett gehe"];
  const HINDERNISSE = ["müde", "Übelkeit", "keine Lust", "Sorgen im Kopf", "Regen", "Besuch", "volle Tage", "Rückenschmerzen", "vergessen"];
  const BELOHNUNG = ["Lieblingslied", "Häkchen setzen", "Tasse Tee", "„Gut gemacht“ zu mir sagen", "kurz die Sonne genießen", "jemandem erzählen"];
  const ROLLEN = ["macht mit", "erinnert mich freundlich", "fragt nach, wie es läuft", "freut sich mit mir"];
  const SCHRITTE = [
    {t: "Was möchtest du?", f: "#c9bcec", bild: "w1", ampel: ["g", "Zuversicht ist einer der stärksten Motoren fürs Dranbleiben (HAPA, Zhang et al. 2019, 95 Studien)."],
      html: p => `<p class="w-frage">Gib deiner Gewohnheit einen Namen.</p>
        <input class="g-feld" data-f="name" maxlength="50" placeholder="z. B. Abendrunde, Gemüse zuerst" value="${esc(p.name || "")}">
        <p class="w-frage">Was genau möchtest du tun? Möglichst konkret.</p>
        <textarea class="g-feld" data-f="ziel" rows="2" maxlength="200" placeholder="z. B. an 5 Abenden pro Woche 10 Minuten spazieren gehen">${esc(p.ziel || "")}</textarea>
        <p class="w-frage">Warum ist dir das wichtig?</p>
        <div class="g-chips" data-chips="warum">${WARUM.map(w => `<button type="button" class="g-chip" aria-pressed="${(p.warum || "").includes(w)}">${w}</button>`).join("")}</div>
        <input class="g-feld" data-f="warum" maxlength="120" placeholder="oder mit deinen Worten" value="${esc(p.warum || "")}">
        <p class="w-frage">Wie sicher bist du, dass du das schaffst? <output id="w-zv">${p.zuversicht ?? 7}</output>/10</p>
        <input type="range" min="0" max="10" data-f="zuversicht" value="${p.zuversicht ?? 7}" class="w-regler">
        <p class="w-tipp" id="w-zv-tipp"></p>`},
    {t: "Klein anfangen und festlegen", f: "#a9d8bf", ampel: ["g", "Wenn-Dann-Pläne mit festem Auslöser, Ort und Zeit: mittlerer Effekt (Gollwitzer & Sheeran 2006, 94 Studien)."],
      html: p => `<p class="w-frage">Deine Mini-Version: so klein, dass sie auch an müden Tagen klappt.</p>
        <input class="g-feld" data-f="mini" maxlength="80" placeholder="z. B. einmal um das Haus gehen" value="${esc(p.mini || "")}">
        <p class="w-frage">Wann? Häng es an etwas, das du sowieso tust.</p>
        <div class="w-satz"><b>Wenn</b><input class="g-feld" data-f="wann" maxlength="80" list="w-anker" placeholder="ich vom Abendessen aufstehe" value="${esc(p.wann || "")}"></div>
        <datalist id="w-anker">${ANKER.map(a => `<option value="${a}">`).join("")}</datalist>
        <div class="g-chips klein" data-setze="wann">${ANKER.slice(0, 5).map(a => `<button type="button" class="g-chip">${a.replace(/^ich /, "")}</button>`).join("")}</div>
        <div class="w-satz"><b>dann</b><input class="g-feld" data-f="dann" maxlength="100" placeholder="gehe ich 10 Minuten um den Block" value="${esc(p.dann || "")}"></div>
        <div class="w-zwei"><label>Wo?<input class="g-feld" data-f="wo" maxlength="50" placeholder="Runde um den Block" value="${esc(p.wo || "")}"></label>
        <label>Wie lange?<input class="g-feld" data-f="dauer" maxlength="30" placeholder="10 Minuten" value="${esc(p.dauer || "")}"></label></div>`},
    {t: "Was könnte dazwischenkommen?", f: "#f8c5a2", ampel: ["y", "Ein Plan für Hindernisse hilft, in Studien zur Bewegung aber nicht immer mehr als ein Wenn-Dann-Plan allein."],
      html: p => `<p class="w-frage">Was könnte dich aufhalten? Tipp alles an, was passt.</p>
        <div class="g-chips" data-chips="hind">${HINDERNISSE.map(w => `<button type="button" class="g-chip" aria-pressed="${(p.hind || "").includes(w)}">${w}</button>`).join("")}</div>
        <input class="g-feld" data-f="hind" maxlength="120" placeholder="oder mit deinen Worten" value="${esc(p.hind || "")}">
        <p class="w-frage">Dein Plan B</p>
        <div class="w-satz"><b>Wenn</b><input class="g-feld" data-f="planBwenn" maxlength="80" placeholder="es regnet" value="${esc(p.planBwenn || "")}"></div>
        <div class="w-satz"><b>dann</b><input class="g-feld" data-f="planB" maxlength="100" placeholder="mache ich 10 Minuten Yoga im Wohnzimmer" value="${esc(p.planB || "")}"></div>
        <p class="w-frage">Welche Situation hat dich bisher immer rausgebracht, und was machst du diesmal anders?</p>
        <textarea class="g-feld" data-f="anders" rows="2" maxlength="200">${esc(p.anders || "")}</textarea>
        <p class="w-tipp">Und wenn gar nichts geht: Nimm dir einen Pause-Tag. Dein Garten wartet.</p>`},
    {t: "Passt das zu dir?", f: "#f3b9c8", ampel: ["y", "Selbst gewählte Gewohnheiten werden eher automatisch; bisher gibt es dazu aber nur wenige Studien."],
      html: p => `<p class="w-frage">Vervollständige den Satz:</p>
        <div class="w-satz"><b>Ich bin jemand, die</b><input class="g-feld" data-f="selbst" maxlength="100" placeholder="gut für sich und ihr Baby sorgt" value="${esc(p.selbst || "")}"></div>
        <label class="w-check"><input type="checkbox" data-f="gewaehlt" ${p.gewaehlt ? "checked" : ""}> Ich habe mir das selbst ausgesucht, nicht weil ich muss.</label>
        <p class="w-frage">Was brauchst du, damit du dir selbst treu bleibst, auch wenn es mal unbequem wird?</p>
        <textarea class="g-feld" data-f="treu" rows="2" maxlength="200">${esc(p.treu || "")}</textarea>`},
    {t: "Kleine Erfolge feiern", f: "#f6db82", ampel: ["g", "Fortschritt festhalten wirkt, am stärksten, wenn man ihn aufschreibt oder erzählt (Harkin et al. 2016, 138 Studien)."],
      html: p => `<p class="w-frage">Wie feierst du, wenn du es geschafft hast?</p>
        <div class="g-chips" data-setze="belohnung">${BELOHNUNG.map(w => `<button type="button" class="g-chip">${w}</button>`).join("")}</div>
        <input class="g-feld" data-f="belohnung" maxlength="60" placeholder="meine Belohnung" value="${esc(p.belohnung || "")}">
        <p class="w-frage">Was würde dir helfen, auch an schwierigen Tagen dranzubleiben?</p>
        <textarea class="g-feld" data-f="hilft" rows="2" maxlength="200">${esc(p.hilft || "")}</textarea>
        <p class="w-tipp">Jedes Häkchen in deinem Garten ist schon ein kleines Fest. 🌸</p>`},
    {t: "Wer geht mit?", f: "#b4d6eb", ampel: ["y", "Unterstützung hängt mit mehr Bewegung zusammen, aber nur schwach (Laird et al. 2016). Ganz freiwillig."],
      html: p => `<p class="w-frage">Magst du jemanden einladen? Ganz freiwillig. Manches macht man lieber allein, und das ist völlig in Ordnung.</p>
        <input class="g-feld" data-f="wer" maxlength="40" placeholder="z. B. Partner, Schwester, Freundin" value="${esc(p.wer || "")}">
        <div class="g-chips" data-chips="rolle">${ROLLEN.map(w => `<button type="button" class="g-chip" aria-pressed="${(p.rolle || "").includes(w)}">${w}</button>`).join("")}</div>
        <input type="hidden" data-f="rolle" value="${esc(p.rolle || "")}">
        <label class="w-check"><input type="checkbox" data-f="erzaehlt" ${p.erzaehlt ? "checked" : ""}> Ich erzähle dieser Person von meinem Plan.</label>
        <button type="button" class="knopf-leise" id="w-teilen">Plan als Nachricht teilen</button>`}
  ];
  let wPlan = null, wId = null, wSchritt = 0;
  const dlg = $("g-werkstatt");
  function werkstatt(id, vorlage) {
    wId = id; wPlan = Object.assign({}, id ? D.plaene[id] : vorlage || {}); wSchritt = 0;
    zeigeSchritt();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function liesSchritt() {
    $("w-schritt").querySelectorAll("[data-f]").forEach(e => {
      wPlan[e.dataset.f] = e.type === "checkbox" ? e.checked : e.type === "range" ? +e.value : e.value.trim();
    });
  }
  function zeigeSchritt() {
    const S = SCHRITTE[wSchritt];
    $("w-punkte").innerHTML = SCHRITTE.map((x, i) => `<li class="${i < wSchritt ? "fertig" : i === wSchritt ? "jetzt" : ""}" style="--f:${x.f}" title="${x.t}"></li>`).join("");
    $("w-schritt").innerHTML = `<p class="kicker">Schritt ${wSchritt + 1} von ${SCHRITTE.length}</p><h2>${S.t}</h2>${S.html(wPlan)}
      <p class="w-ampel"><span class="amp ${S.ampel[0]}">${AMPEL[S.ampel[0]]}</span> ${S.ampel[1]}</p>`;
    $("w-schritt").style.setProperty("--f", S.f);
    $("w-zurueck").style.visibility = wSchritt ? "visible" : "hidden";
    $("w-weiter").textContent = wSchritt === SCHRITTE.length - 1 ? "Plan speichern 🌱" : "Weiter";
    if (wId && wSchritt === SCHRITTE.length - 1) {
      const raus = document.createElement("button"); raus.type = "button"; raus.className = "w-raus";
      raus.textContent = "Diese Gewohnheit aus meiner Liste nehmen";
      raus.onclick = () => { dlg.close(); beende(wId); toast("Erledigt. Deine bisherigen Häkchen bleiben im Garten."); };
      $("w-schritt").appendChild(raus);
    }
    const box = $("w-schritt");
    // Mehrfachauswahl-Chips schreiben in ihr Textfeld
    box.querySelectorAll("[data-chips]").forEach(c => c.addEventListener("click", e => {
      const b = e.target.closest(".g-chip"); if (!b) return;
      const f = box.querySelector(`[data-f="${c.dataset.chips}"]`);
      let teile = f.value.split(/,\s*/).filter(Boolean);
      const an = b.getAttribute("aria-pressed") === "true";
      teile = an ? teile.filter(x => x !== b.textContent) : [...teile, b.textContent];
      b.setAttribute("aria-pressed", String(!an)); f.value = teile.join(", ");
    }));
    box.querySelectorAll("[data-setze]").forEach(c => c.addEventListener("click", e => {
      const b = e.target.closest(".g-chip"); if (!b) return;
      const f = box.querySelector(`[data-f="${c.dataset.setze}"]`);
      f.value = c.dataset.setze === "wann" ? "ich " + b.textContent : b.textContent;
    }));
    const r = box.querySelector(".w-regler");
    if (r) { const tipp = () => { $("w-zv").textContent = r.value; $("w-zv-tipp").textContent = r.value < 7 ? "Unter 7? Mach den Schritt noch kleiner. Das ist kein Rückschritt, sondern der Trick." : "Prima, das klingt machbar."; }; r.oninput = tipp; tipp(); }
    const t = $("w-teilen");
    if (t) t.onclick = () => { liesSchritt(); teilen(wPlan); };
    const erstes = box.querySelector("input:not([type=hidden]),textarea"); if (erstes && !wPlan.name && wSchritt === 0) setTimeout(() => erstes.focus(), 60);
  }
  function plantext(p) {
    return [`Mein Dranbleib-Plan: ${p.name}`, p.warum && `Warum: ${p.warum}`, p.wann && `Wenn ${p.wann}, dann ${p.dann || p.name}.`,
      p.mini && `Mini-Version: ${p.mini}`, p.planB && `Plan B: Wenn ${p.planBwenn || "etwas dazwischenkommt"}, dann ${p.planB}.`,
      p.wer && `Ich würde mich freuen, wenn du ${p.rolle || "mitmachst"}. 💗`].filter(Boolean).join("\n");
  }
  function teilen(p) {
    const text = plantext(p);
    if (navigator.share) navigator.share({text}).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("Plan kopiert. Du kannst ihn jetzt in eine Nachricht einfügen."), () => toast(text));
    else toast(text);
  }
  $("w-zurueck").onclick = () => { liesSchritt(); if (wSchritt > 0) { wSchritt--; zeigeSchritt(); } };
  $("w-weiter").onclick = () => {
    liesSchritt();
    if (wSchritt === 0 && !wPlan.name) { toast("Gib deiner Gewohnheit zuerst einen Namen."); return; }
    if (wSchritt < SCHRITTE.length - 1) { wSchritt++; zeigeSchritt(); $("w-schritt").scrollTop = 0; return; }
    const id = wId || "p" + Date.now().toString(36);
    D.plaene[id] = wPlan;
    if (!D.gw.includes(id)) D.gw.push(id);
    speichern(); dlg.close ? dlg.close() : dlg.removeAttribute("open");
    feiern(wId ? "Plan aktualisiert. 🌱" : `Dein Plan für „${wPlan.name}“ steht! Viel Freude beim Dranbleiben.`);
    alles(true);
  };
  $("g-gw-neu").onclick = () => werkstatt(null, {});

  // Gewohnheit beenden (aus dem Plan heraus)
  function beende(id) { D.gw = D.gw.filter(x => x !== id); speichern(); alles(); }

  // Pause-Tag
  $("g-pause").onclick = () => {
    const t = T(tag); t.pause = !t.pause; speichern();
    if (t.pause) toast("Pause ist auch Fürsorge. Deine Kette bleibt, dein Garten wartet. 🌙");
    alles();
  };

  // Wochenrückblick
  function rueckblick() {
    const w = montag(tag), r = D.rueck[w] || {};
    document.querySelectorAll("[data-r]").forEach(t => {
      t.value = r[t.dataset.r] || "";
      t.oninput = () => { (D.rueck[w] ||= {})[t.dataset.r] = t.value; speichern(); };
      t.onblur = () => { if (t.value.trim()) abzeichen(); };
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

  function alles(neu) { kopf(neu); bewegung(); essen(); gewohnheiten(); woche(); rueckblick(); abzeichen(); }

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
