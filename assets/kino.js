// Kino-Entwurf: passendes Video für Quer- oder Hochformat und die ablaufende Uhr beim Einbruch.
(function () {
  var v = document.getElementById("kopfvideo");
  if (v) {
    var hoch = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    if (hoch) v.poster = v.getAttribute("data-poster-hoch");
    var reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduziert) {
      v.src = v.getAttribute(hoch ? "data-hoch" : "data-quer");
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
  var uhr = document.getElementById("uhr");
  if (uhr && "IntersectionObserver" in window) {
    var gestartet = false;
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting || gestartet) return;
      gestartet = true; o.disconnect();
      var rest = 180;
      var t = setInterval(function () {
        rest -= 1;
        if (rest <= 150) { clearInterval(t); }
        uhr.textContent = Math.floor(rest / 60) + ":" + String(rest % 60).padStart(2, "0");
      }, 1000);
    }, { threshold: 0.6 }).observe(uhr);
  }
})();
