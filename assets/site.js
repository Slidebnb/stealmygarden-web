// Steal My Garden – kleine Seiten-Helfer: Einblenden beim Scrollen + Leitsatz Wort für Wort.
document.documentElement.classList.remove("no-js");
// Navigationsleiste: beim Runterscrollen ausblenden, beim Hochscrollen zeigen (über requestAnimationFrame gedrosselt).
(function () {
  var nav = document.querySelector(".nav");
  if (!nav) return;
  var letzte = window.scrollY, wartet = false;
  window.addEventListener("scroll", function () {
    if (wartet) return;
    wartet = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (y > letzte + 6 && y > 120) nav.classList.add("weg");
      else if (y < letzte - 6 || y <= 120) nav.classList.remove("weg");
      letzte = y;
      wartet = false;
    });
  }, { passive: true });
  nav.addEventListener("focusin", function () { nav.classList.remove("weg"); });
})();
(function () {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".rein").forEach(function (el) { el.classList.add("da"); });
    document.querySelectorAll(".leitsatz .w").forEach(function (el) { el.classList.add("an"); });
    return;
  }
  var einblenden = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("da"); einblenden.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".rein").forEach(function (el) { einblenden.observe(el); });

  // Leitsatz: jedes Wort wird hell, sobald es die Linie bei 65 % der Bildschirmhöhe überquert.
  var woerter = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("an"); woerter.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -35% 0px", threshold: 1 });
  document.querySelectorAll(".leitsatz [data-woerter]").forEach(function (p) {
    p.querySelectorAll("span[data-teil]").forEach(function (teil) {
      var gold = teil.hasAttribute("data-gold");
      var text = teil.textContent.trim().split(/\s+/);
      teil.textContent = "";
      text.forEach(function (wort, i) {
        var s = document.createElement("span");
        s.className = "w" + (gold ? " gold" : "");
        s.textContent = wort;
        teil.appendChild(s);
        teil.appendChild(document.createTextNode(i < text.length - 1 ? " " : ""));
        woerter.observe(s);
      });
    });
  });
})();

// Newsletter-Anmeldung: prüft Eingaben, sendet erst beim Absenden an MailerLite (Double-Opt-in dort eingeschaltet).
(function () {
  var form = document.getElementById("anmelden");
  if (!form) return;
  var mail = form.querySelector("#mail");
  var haken = form.querySelector('input[name="zustimmung"]');
  var knopf = form.querySelector('button[type="submit"]');
  var meldung = form.querySelector("#meldung");
  function zeige(text, art) { meldung.textContent = text; meldung.className = "meldung " + art; }
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = en ? {
    mail: "Please enter a valid email address, for example name@example.com.",
    haken: "Please tick the box so we are allowed to email you.",
    fehlt: "Sign-up is not set up yet. Please try again soon.",
    sendet: "Sending …",
    ok: "Almost done: we sent you an email. Please click the confirmation link in it.",
    netz: "Sending failed. Please check your connection and try again.",
    knopf: "Sign up"
  } : {
    mail: "Bitte gib eine gültige E-Mail Adresse ein, zum Beispiel name@beispiel.de.",
    haken: "Bitte setze den Haken, damit wir dir schreiben dürfen.",
    fehlt: "Die Anmeldung ist noch nicht eingerichtet. Bitte versuche es bald noch einmal.",
    sendet: "Wird gesendet …",
    ok: "Fast geschafft: Wir haben dir eine Mail geschickt. Bitte klicke dort auf den Bestätigungslink.",
    netz: "Das Senden hat nicht geklappt. Bitte prüfe deine Verbindung und versuche es noch einmal.",
    knopf: "Eintragen"
  };
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var wert = mail.value.trim();
    mail.removeAttribute("aria-invalid");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(wert)) {
      mail.setAttribute("aria-invalid", "true");
      zeige(T.mail, "fehler");
      mail.focus();
      return;
    }
    if (!haken.checked) {
      zeige(T.haken, "fehler");
      haken.focus();
      return;
    }
    if (form.action.indexOf("[[") !== -1) {
      zeige(T.fehlt, "fehler");
      return;
    }
    knopf.disabled = true;
    knopf.textContent = T.sendet;
    fetch(form.action, { method: "POST", body: new FormData(form), mode: "no-cors" })
      .then(function () {
        form.reset();
        zeige(T.ok, "ok");
      })
      .catch(function () {
        zeige(T.netz, "fehler");
      })
      .finally(function () { knopf.disabled = false; knopf.textContent = T.knopf; });
  });
})();
