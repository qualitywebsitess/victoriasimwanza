// A page you scroll. It only plays by itself after the visitor presses the play icon at the top.
(function () {
  var VOICE = false; // true once voice/1.m4a to voice/8.m4a exist

  // split words into letters, as the film does
  document.querySelectorAll("[data-letters], [data-type]").forEach(function (el) {
    var kind = el.hasAttribute("data-type") ? "t" : "l", i = 0, words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach(function (w, n) {
      var word = document.createElement("span");
      word.className = "word";
      Array.from(w).forEach(function (c) {
        var s = document.createElement("span");
        s.className = kind;
        s.style.setProperty("--i", i++);
        s.textContent = c;
        word.appendChild(s);
      });
      el.appendChild(word);
      if (n < words.length - 1) { el.appendChild(document.createTextNode(" ")); i++; }
    });
  });


  var detail = document.querySelector(".detail"), hintTimer, turn, here = 0;
  var pages = Array.from(document.querySelectorAll(".scene")).map(function (s) {
    var d = parseFloat(s.style.getPropertyValue("--e")) - parseFloat(s.style.getPropertyValue("--s"));
    s.style.setProperty("--s", 0);
    s.style.setProperty("--e", d);
    return { id: s.dataset.id, scene: s, box: s.parentNode };
  });
  // seconds each screen stays when playing, and the voice clip that starts on it
  var stay = { search: 4, hello: 5, map: 7, student: 4, analyse: 3.5, model: 3, code: 3, intern: 5, education: 9, rain: 7, trunk: 6, mortgage: 9, credit: 8, skills: 7, chain: 5, around: 4, thanks: 7 };
  var clips = { search: 1, student: 2, education: 3, rain: 4, mortgage: 5, credit: 6, skills: 7, around: 8 };
  var hints = { rain: "Press a formula to see its course.", mortgage: "Press a number to see what it means.", credit: "Press a box to see more.", skills: "Press a circle to see what I do with it." };

  var column = [0, 0, 0, 0, 0];
  document.querySelectorAll(".rain i").forEach(function (el) { el.style.setProperty("--row", column[+el.style.getPropertyValue("--c")]++); });

  var down = document.getElementById("down"), play = document.getElementById("play");
  var music = document.getElementById("music"), voice = document.getElementById("voice");
  var song = new Audio("song.m4a"), talk = new Audio();
  song.loop = true; song.preload = "none";

  function index(el) { var box = el.closest(".film"); return pages.findIndex(function (p) { return p.box === box; }); }
  function to(i) {
    i = i >= pages.length || i < 0 ? 0 : i;
    pages[i].box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function say() {
    var clip = clips[pages[here].id];
    if (voice.getAttribute("aria-pressed") !== "true") { talk.pause(); return; }
    if (clip) { talk.src = "voice/" + clip + ".m4a"; talk.play().catch(function () {}); }
  }
  function playing() { return play.getAttribute("aria-pressed") === "true"; }
  function wait() {
    clearTimeout(turn);
    if (!playing()) return;
    if (here === pages.length - 1) { stop(); return; }
    turn = setTimeout(function () { to(here + 1); }, (stay[pages[here].id] || 5) * 1000);
  }
  function stop() { clearTimeout(turn); play.setAttribute("aria-pressed", "false"); }

  // a screen comes alive the first time most of it is in view
  var watch = new IntersectionObserver(function (seen) {
    seen.forEach(function (e) {
      if (!e.isIntersecting) return;
      here = pages.findIndex(function (p) { return p.box === e.target; });
      var p = pages[here];
      p.scene.classList.add("on");
      document.querySelectorAll(".chosen").forEach(function (c) { c.classList.remove("chosen"); });
      clearTimeout(hintTimer);
      detail.textContent = "";
      if (hints[p.id]) hintTimer = setTimeout(function () { detail.textContent = hints[p.id]; }, 1500);
      down.textContent = here === pages.length - 1 ? "Top \u2191" : "Next \u2193";
      say();
      wait();
    });
  }, { threshold: 0.6 });
  pages.forEach(function (p) { watch.observe(p.box); });

  down.addEventListener("click", function () { to(here + 1); });
  play.addEventListener("click", function () {
    if (playing()) { stop(); return; }
    play.setAttribute("aria-pressed", "true");
    if (here === pages.length - 1) to(0); else wait();
  });
  // the visitor taking over ends the presentation
  ["wheel", "touchstart", "keydown"].forEach(function (kind) {
    addEventListener(kind, function (e) { if (!e.target.closest || !e.target.closest(".top")) stop(); }, { passive: true });
  });

  // things the visitor can press inside a scene
  function pressable(el, act) {
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    el.addEventListener("click", act);
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  }
  function choose(el, text) {
    el.parentNode.querySelectorAll(".chosen").forEach(function (o) { if (o !== el) o.classList.remove("chosen"); });
    el.classList.add("chosen");
    clearTimeout(hintTimer);
    detail.textContent = text;
  }
  function all(selector, texts) {
    document.querySelectorAll(selector).forEach(function (el, i) { pressable(el, function () { choose(el, texts[i]); }); });
  }
  document.querySelectorAll(".rain i").forEach(function (el) {
    pressable(el, function () {
      clearTimeout(hintTimer); detail.textContent = "";
      var was = el.classList.contains("chosen");
      document.querySelectorAll(".rain .chosen").forEach(function (o) { o.classList.remove("chosen"); });
      if (!was) { el.classList.add("chosen"); detail.innerHTML = el.querySelector("b").innerHTML + " \u00b7 " + el.querySelector("em").textContent; }
    });
  });
  all(".figures li", [
    "About 38 of every 100 subprime borrowers did not pay back their loans.",
    "About 7 of every 100 super prime borrowers did not pay back their loans."
  ]);
  all(".chips li", [
    "Logistic regression estimates the chance that a borrower will not pay.",
    "Random Forest lets many decision trees vote. We compared it with logistic regression.",
    "The tools we used for the data and the models.",
    "I worked on this with four others."
  ]);
  all(".wheel b", [
    "R: logistic regression, Random Forest, statistical modelling, data cleaning and charts.",
    "Python: logistic regression, Random Forest, statistical modelling, data cleaning and charts.",
    "Excel: Power Query, formulas, pivot tables, charts, dashboards and data cleaning.",
    "LaTeX: reports and proposals, equations, tables and presentation slides."
  ]);

  document.querySelectorAll("[data-next]").forEach(function (el) { pressable(el, function () { to(index(el) + 1); }); });
  document.querySelectorAll("[data-go]").forEach(function (el) { pressable(el, function () { var id = el.dataset.go === "hello" ? "search" : el.dataset.go; to(pages.findIndex(function (p) { return p.id === id; })); }); });

  music.addEventListener("click", function () {
    var on = song.paused;
    if (on) song.play().catch(function () {}); else song.pause();
    music.setAttribute("aria-pressed", on);
  });
  voice.hidden = !VOICE;
  voice.addEventListener("click", function () {
    var on = voice.getAttribute("aria-pressed") !== "true";
    voice.setAttribute("aria-pressed", on);
    song.volume = on ? 0.2 : 1;
    say();
  });
})();
