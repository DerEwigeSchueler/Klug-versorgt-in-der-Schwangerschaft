// Kluglinge erwachen, sobald sie ins Bild kommen; Antippen lässt sie hüpfen.
(() => {
  const figs = document.querySelectorAll("svg.k-anim");
  if (!figs.length) return;
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("k-sicht"); io.unobserve(e.target); }
  }), {threshold: .35}) : null;
  figs.forEach(s => {
    io ? io.observe(s) : s.classList.add("k-sicht");
    s.addEventListener("click", () => { s.classList.remove("k-tipp"); void s.getBoundingClientRect(); s.classList.add("k-tipp");
      setTimeout(() => s.classList.remove("k-tipp"), 1200); });
  });
})();
