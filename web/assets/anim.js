// Kluglinge erwachen, sobald sie ins Bild kommen; Antippen lässt sie hüpfen.
// In Kapiteln gleiten Kästen und Ampeln sanft herein.
(() => {
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const figs = document.querySelectorAll("svg.k-anim");
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("k-sicht"); io.unobserve(e.target); }
  }), {threshold: .35}) : null;
  figs.forEach(s => {
    io ? io.observe(s) : s.classList.add("k-sicht");
    s.addEventListener("click", () => { s.classList.remove("k-tipp"); void s.getBoundingClientRect(); s.classList.add("k-tipp");
      setTimeout(() => s.classList.remove("k-tipp"), 1200); });
  });
  if (!document.body.dataset.kapitel || ruhig || !("IntersectionObserver" in window)) return;
  const sel = ".box, .karte, figure, details.app-mehr, .amp, .ampel, table";
  const els = [...document.querySelectorAll(sel)].filter(el => !el.parentElement.closest(sel.replace(/, \.amp, \.ampel/, "")) || el.matches(".amp, .ampel"));
  const unten = innerHeight * .9;
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("k-da"); io2.unobserve(e.target); }
  }), {threshold: .08});
  document.documentElement.classList.add("k-js");
  els.forEach(el => { if (el.getBoundingClientRect().top > unten) { el.classList.add("k-rein"); io2.observe(el); } });
})();
