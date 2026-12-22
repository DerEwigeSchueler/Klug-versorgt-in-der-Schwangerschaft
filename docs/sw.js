// Offline-Modus: alle Seiten werden beim ersten Besuch gespeichert.
const CACHE = "klug-versorgt-1c4c47445a";
const DATEIEN = ["./", "assets/anim.js", "assets/app.css", "assets/app.js", "assets/fonts.css", "assets/fonts/Lora-Italic.woff2", "assets/fonts/Lora.woff2", "assets/fonts/Poppins-Italic.woff2", "assets/fonts/Poppins-Medium.woff2", "assets/fonts/Poppins-Regular.woff2", "assets/fonts/Poppins-SemiBold.woff2", "assets/fragen.js", "assets/garten.css", "assets/garten.js", "assets/icon.svg", "assets/icons/icon-180.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/icon-maskable-512.png", "assets/icons/icon.svg", "assets/kurzinfo.css", "assets/kurzinfo.js", "assets/mitmachen.css", "assets/quiz.js", "assets/start.css", "assets/start.js", "assets/teller.js", "assets/tour.css", "assets/tour.js", "fragen.html", "garten.html", "index.html", "kapitel/bewegung-schlaf.html", "kapitel/ernaehrung.html", "kapitel/good-to-know.html", "kapitel/krankheiten.html", "kapitel/medikamente.html", "kapitel/organisatorisches.html", "manifest.webmanifest", "quiz.html", "suche.json", "teller.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
