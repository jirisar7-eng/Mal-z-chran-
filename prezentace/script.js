// Bezpečně se Samem — prezentační web. Jen drobnosti:
// mobilní menu (otevřít / zavřít). Bez JavaScriptu je celý obsah čitelný.
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("mainnav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.addEventListener("click", function (e) {
    if (e.target && e.target.tagName === "A") {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
})();

// Kontaktní formulář (1.18.4) — stejná pravidla jako v aplikaci:
// jméno nepovinné (max. 100), e-mail povinný, kategorie z nabídky,
// zpráva 10–1000 znaků. Odesílá se na stejný backend jako aplikace
// (POST /api/tickets, stejná doména).
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("contact-status");
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function show(msg, isError) {
    status.hidden = false;
    status.textContent = msg;
    status.classList.toggle("error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var category = form.elements.category.value;
    var message = form.elements.message.value.trim();
    if (name.length > 100) return show("Jméno je moc dlouhé — nejvíc 100 znaků.", true);
    if (!email) return show("E-mail je povinný — jinak vám nemůžeme odpovědět.", true);
    if (!emailRe.test(email)) return show("E-mail nevypadá správně — zkontrolujte ho, prosím.", true);
    if (["bug", "question", "idea", "other"].indexOf(category) === -1) {
      return show("Vyberte kategorii zprávy.", true);
    }
    if (message.length < 10) return show("Zpráva je moc krátká — napište aspoň 10 znaků.", true);
    if (message.length > 1000) return show("Zpráva je moc dlouhá — nejvíc 1000 znaků.", true);
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    fetch("/api/tickets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name || undefined, email: email, category: category, message: message }),
    })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function () {
        form.reset();
        show("Děkujeme! Zpráva je odeslaná, ozveme se na zadaný e-mail.", false);
      })
      .catch(function () {
        show("Zprávu se teď nepodařilo odeslat — server není dostupný. Zkuste to prosím za chvíli znovu.", true);
      })
      .finally(function () {
        btn.disabled = false;
      });
  });
})();

// Přepínač jazyka CZ/SK: volba se pamatuje, výchozí čeština.
(function () {
  var links = document.querySelectorAll(".lang-switch a[data-lang]");
  if (!links.length) return;
  var current = document.documentElement.lang === "sk" ? "sk" : "cs";
  var stored = null;
  try { stored = localStorage.getItem("mz-lang"); } catch (e) {}
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem("mz-lang", a.getAttribute("data-lang")); } catch (e) {}
    });
  });
  if (stored && stored !== current) {
    var target = document.querySelector('.lang-switch a[data-lang="' + stored + '"]');
    if (target) location.replace(target.getAttribute("href"));
  }
})();
